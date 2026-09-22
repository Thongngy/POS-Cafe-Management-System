import { Request, Response } from 'express';
import prisma from '../config/db';

export const getInventory = async (req: Request, res: Response) => {
  try {
    const inventory = await prisma.inventoryItem.findMany({
      include: {
        batches: {
          where: { quantity: { gt: 0 } },
          orderBy: [{ expiresAt: { sort: 'asc', nulls: 'last' } }, { receivedAt: 'asc' }]
        }
      },
      orderBy: { name: 'asc' }
    });
    res.status(200).json(inventory);
  } catch (error) {
    console.error('Error fetching inventory:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const createInventoryItem = async (req: Request, res: Response) => {
  try {
    const { name, quantity, unit, reorderLevel } = req.body;
    
    if (!name || quantity === undefined || !unit || reorderLevel === undefined) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const newItem = await prisma.inventoryItem.create({
      data: {
        name,
        quantity,
        unit,
        reorderLevel,
        batches: quantity > 0 ? {
          create: [{ quantity, originalQuantity: quantity }]
        } : undefined
      },
      include: { batches: true }
    });

    res.status(201).json(newItem);
  } catch (error) {
    console.error('Error creating inventory item:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateInventoryItem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, quantity, unit, reorderLevel } = req.body;

    const updatedItem = await prisma.inventoryItem.update({
      where: { id: id as string },
      data: { 
        ...(name !== undefined && { name }),
        // Notice we don't automatically update quantity from direct edit anymore if we use batches strictly
        // But for fallback editing, we can still allow it:
        ...(quantity !== undefined && { quantity }),
        ...(unit !== undefined && { unit }),
        ...(reorderLevel !== undefined && { reorderLevel })
      },
      include: { batches: true }
    });

    res.status(200).json(updatedItem);
  } catch (error) {
    console.error('Error updating inventory item:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const deleteInventoryItem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.inventoryItem.delete({
      where: { id: id as string }
    });
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting inventory item:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const addStockBatch = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { quantity, expiresAt } = req.body;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({ message: 'Quantity must be greater than 0' });
    }

    const newBatch = await prisma.$transaction(async (tx) => {
      const batch = await tx.stockBatch.create({
        data: {
          inventoryItemId: id as string,
          quantity: parseFloat(quantity),
          originalQuantity: parseFloat(quantity),
          expiresAt: expiresAt ? new Date(expiresAt) : null,
        }
      });

      await tx.inventoryItem.update({
        where: { id: id as string },
        data: { quantity: { increment: parseFloat(quantity) } }
      });

      await tx.inventoryTransaction.create({
        data: {
          inventoryItemId: id as string,
          type: 'STOCK_IN',
          quantity: parseFloat(quantity),
          reason: 'Received Batch'
        }
      });



      return batch;
    });

    res.status(201).json(newBatch);
  } catch (error) {
    console.error('Error adding stock batch:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getRecipes = async (req: Request, res: Response) => {
  try {
    const menuItems = await prisma.menuItem.findMany({
      where: {
        NOT: { name: { endsWith: ' [Deleted]' } }
      },
      include: {
        recipe: {
          include: {
            inventoryItem: true
          }
        }
      },
      orderBy: { name: 'asc' }
    });
    res.status(200).json(menuItems);
  } catch (error) {
    console.error('Error fetching recipes:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const addRecipeIngredient = async (req: Request, res: Response) => {
  try {
    const { menuItemId, inventoryItemId, quantityUsed } = req.body;
    
    if (!menuItemId || !inventoryItemId || quantityUsed === undefined) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const recipeIngredient = await prisma.recipeIngredient.create({
      data: { menuItemId, inventoryItemId, quantityUsed }
    });

    res.status(201).json(recipeIngredient);
  } catch (error) {
    console.error('Error adding recipe ingredient:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const removeRecipeIngredient = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.recipeIngredient.delete({
      where: { id: id as string }
    });
    res.status(204).send();
  } catch (error) {
    console.error('Error removing recipe ingredient:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getInventoryHistory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const history = await prisma.inventoryTransaction.findMany({
      where: { inventoryItemId: id as string },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json(history);
  } catch (error) {
    console.error('Error fetching inventory history:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
