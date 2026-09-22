import { Request, Response } from 'express';
import prisma from '../config/db';

export const getLocations = async (req: Request, res: Response) => {
  try {
    const locations = await prisma.location.findMany({
      orderBy: { createdAt: 'asc' },
    });
    res.status(200).json(locations);
  } catch (error) {
    console.error('Error fetching locations:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const createLocation = async (req: Request, res: Response) => {
  try {
    const { name } = req.body;
    
    if (!name) return res.status(400).json({ message: 'Location name is required' });

    const existingLocation = await prisma.location.findUnique({ where: { name } });
    if (existingLocation) {
      return res.status(409).json({ message: 'Location already exists' });
    }

    const location = await prisma.location.create({ data: { name } });
    res.status(201).json(location);
  } catch (error) {
    console.error('Error creating location:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const deleteLocation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.location.delete({ where: { id: id as string } });
    res.status(200).json({ message: 'Location deleted' });
  } catch (error) {
    console.error('Error deleting location:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
