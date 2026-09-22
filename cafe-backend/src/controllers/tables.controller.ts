import { Request, Response } from 'express';
import prisma from '../config/db';

export const getTables = async (req: Request, res: Response) => {
  try {
    const tables = await prisma.table.findMany({
      orderBy: { number: 'asc' },
    });
    res.status(200).json(tables);
  } catch (error) {
    console.error('Error fetching tables:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Admin only
export const createTable = async (req: Request, res: Response) => {
  try {
    const { number, location } = req.body;
    
    if (!number) return res.status(400).json({ message: 'Table number is required' });

    const existingTable = await prisma.table.findUnique({ where: { number } });
    if (existingTable) {
      return res.status(409).json({ message: 'Table number already exists' });
    }

    const table = await prisma.table.create({ data: { number, location } });
    res.status(201).json(table);
  } catch (error) {
    console.error('Error creating table:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Admin only
export const deleteTable = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const table = await prisma.table.findUnique({ where: { id: id as string } });
    if (!table) return res.status(404).json({ message: 'Table not found' });

    await prisma.table.delete({ where: { id: id as string } });
    res.status(200).json({ message: 'Table deleted successfully' });
  } catch (error) {
    console.error('Error deleting table:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
