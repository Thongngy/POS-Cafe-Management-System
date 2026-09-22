import { Request, Response } from 'express';
import prisma from '../config/db';
import { AuthRequest } from '../middleware/auth';
import { createABAPayWayTransaction } from '../utils/payway';
import { sendOrderNotification } from '../services/telegram.service';

export const createOrder = async (req: AuthRequest, res: Response) => {
  try {
    const { tableId, items, paymentMethod, discount = 0, location, notes = '' } = req.body;

    // items should be array of { menuItemId, quantity }
    if (!items || !items.length) {
      return res.status(400).json({ message: 'Order must contain at least one item' });
    }

    const staffId = req.user!.id;

    // Calculate total price
    let total = 0;
    const orderItemsData: any[] = [];

    for (const item of items) {
      const menuItem = await prisma.menuItem.findUnique({ where: { id: item.menuItemId } });
      if (!menuItem) {
        return res.status(400).json({ message: `Menu item not found: ${item.menuItemId}` });
      }
      const itemDiscount = menuItem.discount || 0;
      const finalItemPrice = Math.max(0, menuItem.price - itemDiscount);
      total += finalItemPrice * item.quantity;

      orderItemsData.push({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        price: finalItemPrice, // record discounted price at the time of order
        sugar: item.sugar,
        ice: item.ice
      });
    }

    // Apply discount
    const finalTotal = Math.max(0, total - discount);

    // Create order, order items, and payment in a transaction
    const newOrder = await prisma.$transaction(async (tx) => {
      // 1. Calculate daily order number
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const lastOrder = await tx.order.findFirst({
        where: { createdAt: { gte: today } },
        orderBy: { orderNumber: 'desc' }
      });

      const newOrderNumber = lastOrder && lastOrder.orderNumber ? lastOrder.orderNumber + 1 : 1;

      const isPayWay = paymentMethod === 'ABA_PAYWAY';

      // 2. Create Order first to get the Order ID for history tracking
      const order = await tx.order.create({
        data: {
          orderNumber: newOrderNumber,
          tableId: tableId || null,
          staffId,
          total: finalTotal,
          discount: discount,
          location: location || null,
          notes: notes,
          status: isPayWay ? 'PENDING' : 'COMPLETED',
          orderItems: {
            create: orderItemsData
          }
        },
        include: {
          table: true,
          staff: { select: { name: true } },
          orderItems: {
            include: { menuItem: true }
          },
          payments: true
        }
      });

      if (!isPayWay) {
        let dbPaymentMethod = (paymentMethod || 'CASH').toUpperCase().replace(' ', '_');
        if (!['CASH', 'CARD', 'MOBILE_PAYMENT', 'ABA_PAYWAY'].includes(dbPaymentMethod)) {
          dbPaymentMethod = 'CASH';
        }

        const payment = await tx.payment.create({
          data: {
            orderId: order.id,
            method: dbPaymentMethod as any,
            amount: finalTotal
          }
        });
        // Manually inject the payment into the returned order object
        (order as any).payments = [payment];
      } else {
        (order as any).payments = [];
      }

      // 3. Calculate required inventory from recipes
      const inventoryNeeded = new Map<string, number>();
      for (const item of items) {
        const recipeIngredients = await tx.recipeIngredient.findMany({
          where: { menuItemId: item.menuItemId }
        });
        for (const ingredient of recipeIngredients) {
          const needed = ingredient.quantityUsed * item.quantity;
          const current = inventoryNeeded.get(ingredient.inventoryItemId) || 0;
          inventoryNeeded.set(ingredient.inventoryItemId, current + needed);
        }
      }

      // 2. Deduct from StockBatches using FEFO/FIFO
      for (const [inventoryItemId, totalNeeded] of inventoryNeeded.entries()) {
        let remainingNeeded = totalNeeded;

        const batches = await tx.stockBatch.findMany({
          where: { inventoryItemId, quantity: { gt: 0 } },
          orderBy: [
            { expiresAt: { sort: 'asc', nulls: 'last' } },
            { receivedAt: 'asc' }
          ]
        });

        for (const batch of batches) {
          if (remainingNeeded <= 0) break;
          const deductAmount = Math.min(batch.quantity, remainingNeeded);
          await tx.stockBatch.update({
            where: { id: batch.id },
            data: { quantity: batch.quantity - deductAmount }
          });
          remainingNeeded -= deductAmount;
        }

        await tx.inventoryItem.update({
          where: { id: inventoryItemId },
          data: { quantity: { decrement: totalNeeded } }
        });

        if (totalNeeded > 0) {
          await tx.inventoryTransaction.create({
            data: {
              inventoryItemId,
              type: 'STOCK_OUT',
              quantity: totalNeeded,
              reason: `Order #${order.orderNumber}`
            }
          });
        }
      }

      return order;
    });

    if (paymentMethod === 'ABA_PAYWAY') {
      try {
        const tableLocation = newOrder.table?.location || 'Walk In';
        const staffName = newOrder.staff?.name || 'Staff';

        // Construct items payload for ABA PayWay
        // Structure requires { name, quantity, price }
        const paywayItems = newOrder.orderItems.map((oi: any) => ({
          name: oi.menuItem?.name.replace(/[^a-zA-Z0-9\s]/g, '').slice(0, 50) || 'Item',
          quantity: oi.quantity.toString(),
          price: oi.price.toFixed(2)
        }));

        // If there's an overall discount, ABA PayWay doesn't have a discount field,
        // so we can append a negative item to represent the discount.
        // Wait, PayWay might reject negative prices. Let's just send the items and the total amount.

        const paywayResponse = await createABAPayWayTransaction(newOrder.id, finalTotal, tableLocation, staffName, paywayItems, newOrder.discount);
        return res.status(201).json({ ...newOrder, payway: paywayResponse });
      } catch (err) {
        console.error('Payway transaction failed', err);
        return res.status(500).json({ message: 'Order created but PayWay transaction failed' });
      }
    }

    // Send Telegram Notification for non-PayWay orders (Cash/Card)
    sendOrderNotification(newOrder).catch(console.error);

    res.status(201).json(newOrder);
  } catch (error: any) {
    console.error('Error creating order:', error);
    res.status(500).json({ message: error.message || 'Internal server error' });
  }
};

export const updateOrder = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { tableId, items, paymentMethod, discount = 0, location, notes = '' } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ message: 'Order must contain at least one item' });
    }

    const existingOrder = await prisma.order.findUnique({
      where: { id: id as string },
      include: { orderItems: true }
    });

    if (!existingOrder) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (existingOrder.status !== 'PENDING') {
      return res.status(400).json({ message: 'Only PENDING orders can be edited.' });
    }

    let total = 0;
    const orderItemsData: any[] = [];

    for (const item of items) {
      const menuItem = await prisma.menuItem.findUnique({ where: { id: item.menuItemId } });
      if (!menuItem) {
        return res.status(400).json({ message: `Menu item not found: ${item.menuItemId}` });
      }
      const itemDiscount = menuItem.discount || 0;
      const finalItemPrice = Math.max(0, menuItem.price - itemDiscount);
      total += finalItemPrice * item.quantity;

      orderItemsData.push({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        price: finalItemPrice,
        sugar: item.sugar,
        ice: item.ice
      });
    }

    const finalTotal = Math.max(0, total - discount);

    const updatedOrder = await prisma.$transaction(async (tx) => {
      // 1. Refund old inventory
      const refundInventory = new Map<string, number>();
      for (const item of existingOrder.orderItems) {
        const recipeIngredients = await tx.recipeIngredient.findMany({
          where: { menuItemId: item.menuItemId }
        });
        for (const ingredient of recipeIngredients) {
          const needed = ingredient.quantityUsed * item.quantity;
          const current = refundInventory.get(ingredient.inventoryItemId) || 0;
          refundInventory.set(ingredient.inventoryItemId, current + needed);
        }
      }

      for (const [inventoryItemId, totalRefund] of refundInventory.entries()) {
        await tx.inventoryItem.update({
          where: { id: inventoryItemId },
          data: { quantity: { increment: totalRefund } }
        });

        await tx.stockBatch.create({
          data: {
            inventoryItemId,
            quantity: totalRefund,
            originalQuantity: totalRefund,
            costPerUnit: 0,
            receivedAt: new Date()
          }
        });

        await tx.inventoryTransaction.create({
          data: {
            inventoryItemId,
            type: 'STOCK_IN',
            quantity: totalRefund,
            reason: `Refund for edited Order #${existingOrder.orderNumber}`
          }
        });
      }

      // 2. Delete old order items
      await tx.orderItem.deleteMany({
        where: { orderId: existingOrder.id }
      });

      // 3. Deduct new inventory
      const inventoryNeeded = new Map<string, number>();
      for (const item of items) {
        const recipeIngredients = await tx.recipeIngredient.findMany({
          where: { menuItemId: item.menuItemId }
        });
        for (const ingredient of recipeIngredients) {
          const needed = ingredient.quantityUsed * item.quantity;
          const current = inventoryNeeded.get(ingredient.inventoryItemId) || 0;
          inventoryNeeded.set(ingredient.inventoryItemId, current + needed);
        }
      }

      for (const [inventoryItemId, totalNeeded] of inventoryNeeded.entries()) {
        let remainingNeeded = totalNeeded;
        const batches = await tx.stockBatch.findMany({
          where: { inventoryItemId, quantity: { gt: 0 } },
          orderBy: [
            { expiresAt: { sort: 'asc', nulls: 'last' } },
            { receivedAt: 'asc' }
          ]
        });

        for (const batch of batches) {
          if (remainingNeeded <= 0) break;
          const deductAmount = Math.min(batch.quantity, remainingNeeded);
          await tx.stockBatch.update({
            where: { id: batch.id },
            data: { quantity: batch.quantity - deductAmount }
          });
          remainingNeeded -= deductAmount;
        }

        await tx.inventoryItem.update({
          where: { id: inventoryItemId },
          data: { quantity: { decrement: totalNeeded } }
        });

        if (totalNeeded > 0) {
          await tx.inventoryTransaction.create({
            data: {
              inventoryItemId,
              type: 'STOCK_OUT',
              quantity: totalNeeded,
              reason: `Edited Order #${existingOrder.orderNumber}`
            }
          });
        }
      }

      // 4. Update the order with new items and status
      const isPayWay = paymentMethod === 'ABA_PAYWAY';

      const updatedOrderRec = await tx.order.update({
        where: { id: existingOrder.id },
        data: {
          tableId: tableId || null,
          total: finalTotal,
          discount: discount,
          location: location || null,
          notes: notes,
          status: isPayWay ? 'PENDING' : 'COMPLETED',
          orderItems: {
            create: orderItemsData
          }
        },
        include: {
          table: true,
          staff: { select: { name: true } },
          orderItems: {
            include: { menuItem: true }
          },
          payments: true
        }
      });

      if (!isPayWay) {
        let dbPaymentMethod = (paymentMethod || 'CASH').toUpperCase().replace(' ', '_');
        if (!['CASH', 'CARD', 'MOBILE_PAYMENT', 'ABA_PAYWAY'].includes(dbPaymentMethod)) {
          dbPaymentMethod = 'CASH';
        }

        // Delete existing payments if any (since we are replacing it)
        await tx.payment.deleteMany({ where: { orderId: existingOrder.id } });

        const payment = await tx.payment.create({
          data: {
            orderId: existingOrder.id,
            method: dbPaymentMethod as any,
            amount: finalTotal
          }
        });
        (updatedOrderRec as any).payments = [payment];
      } else {
        (updatedOrderRec as any).payments = [];
      }

      return updatedOrderRec;
    });

    if (paymentMethod === 'ABA_PAYWAY') {
      try {
        const tableLocation = updatedOrder.table?.location || 'Walk In';
        const staffName = updatedOrder.staff?.name || 'Staff';

        const paywayItems = updatedOrder.orderItems.map((oi: any) => ({
          name: oi.menuItem?.name.replace(/[^a-zA-Z0-9\s]/g, '').slice(0, 50) || 'Item',
          quantity: oi.quantity.toString(),
          price: oi.price.toFixed(2)
        }));

        const paywayResponse = await createABAPayWayTransaction(updatedOrder.id, finalTotal, tableLocation, staffName, paywayItems, updatedOrder.discount);
        return res.status(200).json({ ...updatedOrder, payway: paywayResponse });
      } catch (err) {
        console.error('Payway transaction failed', err);
        return res.status(500).json({ message: 'Order updated but PayWay transaction failed' });
      }
    }

    // Send Telegram Notification for non-PayWay updated orders (Cash/Card)
    sendOrderNotification(updatedOrder).catch(console.error);

    res.status(200).json(updatedOrder);
  } catch (error: any) {
    console.error('Error updating order:', error);
    res.status(500).json({ message: error.message || 'Internal server error' });
  }
};

export const getOrders = async (req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        table: true,
        staff: { select: { name: true } },
        orderItems: {
          include: { menuItem: true }
        },
        payments: true
      },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const existingOrder = await prisma.order.findUnique({
      where: { id: id as string }
    });

    const updatedOrder = await prisma.order.update({
      where: { id: id as string },
      data: { status },
      include: {
        table: true,
        staff: { select: { name: true } },
        orderItems: {
          include: { menuItem: true }
        },
        payments: true
      }
    });

    // Send Telegram Notification if order is manually confirmed (PENDING -> COMPLETED)
    if (existingOrder?.status === 'PENDING' && status === 'COMPLETED') {
      sendOrderNotification(updatedOrder).catch(console.error);
    }

    res.status(200).json(updatedOrder);
  } catch (error) {
    console.error('Error updating order:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
