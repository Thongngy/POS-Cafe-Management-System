import { Request, Response } from 'express';
import prisma from '../../config/db';

export const getStockReport = async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    let whereClause: any = {};

    if (startDate && endDate) {
      const end = new Date(endDate as string);
      end.setHours(23, 59, 59, 999);
      whereClause.createdAt = {
        gte: new Date(startDate as string),
        lte: end
      };
    }

    const transactions = await prisma.inventoryTransaction.findMany({
      where: whereClause,
      include: {
        inventoryItem: true
      },
      orderBy: { createdAt: 'desc' }
    });

    let stockIn = 0;
    let stockOut = 0;

    transactions.forEach(t => {
      if (t.type === 'STOCK_IN') stockIn += t.quantity;
      if (t.type === 'STOCK_OUT') stockOut += t.quantity;
    });

    const data = transactions.map(t => ({
      id: t.id,
      date: t.createdAt,
      itemName: t.inventoryItem.name,
      type: t.type,
      quantity: t.quantity,
      unit: t.inventoryItem.unit,
      reason: t.reason || '-'
    }));

    res.status(200).json({
      metrics: { 
        stockIn, 
        stockOut, 
        netFlow: stockIn - stockOut 
      },
      data
    });
  } catch (error) {
    console.error('Error in getStockReport:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
