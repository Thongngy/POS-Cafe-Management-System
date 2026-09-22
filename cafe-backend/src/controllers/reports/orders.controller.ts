import { Request, Response } from 'express';
import prisma from '../../config/db';

export const getOrdersReport = async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    let whereClause: any = {}; // Removed status: 'COMPLETED' to fetch all orders

    if (startDate && endDate) {
      const end = new Date(endDate as string);
      end.setHours(23, 59, 59, 999);
      whereClause.createdAt = {
        gte: new Date(startDate as string),
        lte: end
      };
    }

    const orders = await prisma.order.findMany({
      where: whereClause,
      include: {
        table: true,
        staff: true,
        payments: true
      },
      orderBy: { createdAt: 'desc' }
    });

    // Only count completed orders for revenue metrics
    const completedOrders = orders.filter(o => o.status === 'COMPLETED');
    const totalOrders = completedOrders.length;
    const totalRevenue = completedOrders.reduce((sum, order) => sum + order.total, 0);
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    res.status(200).json({
      metrics: { totalOrders, totalRevenue, averageOrderValue },
      data: orders
    });
  } catch (error) {
    console.error('Error in getOrdersReport:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
