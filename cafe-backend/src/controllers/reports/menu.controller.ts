import { Request, Response } from 'express';
import prisma from '../../config/db';

export const getMenuReport = async (req: Request, res: Response) => {
  try {
    const { startDate, endDate, status } = req.query;
    let whereClause: any = {};

    if (status && status !== 'ALL') {
      whereClause.order = { status };
    } else if (!status) {
      whereClause.order = { status: 'COMPLETED' };
    }

    if (startDate && endDate) {
      const end = new Date(endDate as string);
      end.setHours(23, 59, 59, 999);
      if (!whereClause.order) whereClause.order = {};
      whereClause.order.createdAt = {
        gte: new Date(startDate as string),
        lte: end
      };
    }

    const orderItems = await prisma.orderItem.findMany({
      where: whereClause,
      include: {
        menuItem: {
          include: { category: true }
        }
      }
    });

    const itemMap = new Map();
    let totalItemsSold = 0;

    orderItems.forEach(item => {
      const itemId = item.menuItemId;
      if (!itemMap.has(itemId)) {
        itemMap.set(itemId, {
          name: (item.menuItem?.name || 'Unknown Item').replace(' [Deleted]', ''),
          category: item.menuItem?.category?.name || 'Uncategorized',
          quantity: 0,
          revenue: 0
        });
      }
      const data = itemMap.get(itemId);
      data.quantity += item.quantity;
      data.revenue += item.price * item.quantity;
      totalItemsSold += item.quantity;
    });

    const data = Array.from(itemMap.values()).sort((a, b) => b.quantity - a.quantity);
    
    // Calculate top category and highest grossing item
    const categoryMap = new Map();
    let highestGrossing = { name: '-', revenue: -1 };
    
    data.forEach(item => {
      categoryMap.set(item.category, (categoryMap.get(item.category) || 0) + item.quantity);
      if (item.revenue > highestGrossing.revenue) {
        highestGrossing = item;
      }
    });
    
    const topCategory = Array.from(categoryMap.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';

    res.status(200).json({
      metrics: { 
        totalItemsSold, 
        topCategory, 
        highestGrossingItem: highestGrossing.revenue > 0 ? highestGrossing.name : '-' 
      },
      data
    });
  } catch (error) {
    console.error('Error in getMenuReport:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
