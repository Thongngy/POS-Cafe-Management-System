import { Request, Response } from 'express';
import prisma from '../../config/db';

export const getSummary = async (req: Request, res: Response) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Revenue today
    const ordersToday = await prisma.order.findMany({
      where: {
        createdAt: { gte: today },
        status: 'COMPLETED'
      }
    });

    const revenueToday = ordersToday.reduce((sum, order) => sum + order.total, 0);
    const ordersCountToday = ordersToday.length;

    // Total tables
    const activeTables = await prisma.table.count();

    res.status(200).json({
      revenueToday,
      ordersCountToday,
      activeTables
    });
  } catch (error) {
    console.error('Error in getSummary:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getSalesTrend = async (req: Request, res: Response) => {
  try {
    // Get sales for the last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const orders = await prisma.order.findMany({
      where: {
        createdAt: { gte: sevenDaysAgo },
        status: 'COMPLETED'
      },
      select: {
        total: true,
        createdAt: true
      }
    });

    // Initialize map for the last 7 days
    const trendMap = new Map();
    for (let i = 0; i < 7; i++) {
      const d = new Date(sevenDaysAgo);
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      trendMap.set(dateStr, 0);
    }

    // Aggregate
    orders.forEach(order => {
      const dateStr = order.createdAt.toISOString().split('T')[0];
      if (trendMap.has(dateStr)) {
        trendMap.set(dateStr, trendMap.get(dateStr) + order.total);
      }
    });

    const trend = Array.from(trendMap.entries()).map(([date, revenue]) => ({
      date,
      revenue
    }));

    res.status(200).json(trend);
  } catch (error) {
    console.error('Error in getSalesTrend:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getTopItems = async (req: Request, res: Response) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const orderItems = await prisma.orderItem.findMany({
      where: {
        order: {
          createdAt: { gte: thirtyDaysAgo },
          status: 'COMPLETED'
        }
      },
      include: {
        menuItem: true
      }
    });

    const itemMap = new Map();

    orderItems.forEach(item => {
      if (!itemMap.has(item.menuItemId)) {
        itemMap.set(item.menuItemId, {
          name: (item.menuItem?.name || 'Unknown Item').replace(' [Deleted]', ''),
          quantity: 0,
          revenue: 0
        });
      }
      const data = itemMap.get(item.menuItemId);
      data.quantity += item.quantity;
      data.revenue += item.price * item.quantity;
    });

    const topItems = Array.from(itemMap.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5); // top 5 items

    res.status(200).json(topItems);
  } catch (error) {
    console.error('Error in getTopItems:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
