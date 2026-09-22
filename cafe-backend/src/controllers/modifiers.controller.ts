import { Request, Response } from 'express';
import prisma from '../config/db';

export const getModifiers = async (req: Request, res: Response) => {
  try {
    const [sugarLevels, iceLevels] = await Promise.all([
      prisma.sugarLevel.findMany({ orderBy: { createdAt: 'asc' } }),
      prisma.iceLevel.findMany({ orderBy: { createdAt: 'asc' } })
    ]);
    res.status(200).json({ sugarLevels, iceLevels });
  } catch (error) {
    console.error('Error fetching modifiers:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const createSugarLevel = async (req: Request, res: Response) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Sugar level name is required' });

    const existing = await prisma.sugarLevel.findUnique({ where: { name } });
    if (existing) return res.status(409).json({ message: 'Sugar level already exists' });

    const sugarLevel = await prisma.sugarLevel.create({ data: { name } });
    res.status(201).json(sugarLevel);
  } catch (error) {
    console.error('Error creating sugar level:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const deleteSugarLevel = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.sugarLevel.delete({ where: { id: id as string } });
    res.status(200).json({ message: 'Sugar level deleted' });
  } catch (error) {
    console.error('Error deleting sugar level:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const createIceLevel = async (req: Request, res: Response) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Ice level name is required' });

    const existing = await prisma.iceLevel.findUnique({ where: { name } });
    if (existing) return res.status(409).json({ message: 'Ice level already exists' });

    const iceLevel = await prisma.iceLevel.create({ data: { name } });
    res.status(201).json(iceLevel);
  } catch (error) {
    console.error('Error creating ice level:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const deleteIceLevel = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.iceLevel.delete({ where: { id: id as string } });
    res.status(200).json({ message: 'Ice level deleted' });
  } catch (error) {
    console.error('Error deleting ice level:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
