import { Request, Response } from 'express';
import prisma from '../config/db';

export const getWifiNetworks = async (req: Request, res: Response) => {
  try {
    const networks = await (prisma as any).wifiNetwork.findMany({
      orderBy: { createdAt: 'asc' }
    });
    res.json(networks);
  } catch (error) {
    console.error('Failed to get wifi networks:', error);
    res.status(500).json({ message: 'Failed to get wifi networks' });
  }
};

export const createWifiNetwork = async (req: Request, res: Response) => {
  try {
    const { ssid, password } = req.body;
    const network = await (prisma as any).wifiNetwork.create({
      data: { ssid, password }
    });
    res.status(201).json(network);
  } catch (error) {
    console.error('Failed to create wifi network:', error);
    res.status(500).json({ message: 'Failed to create wifi network' });
  }
};

export const updateWifiNetwork = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { ssid, password } = req.body;
    const network = await (prisma as any).wifiNetwork.update({
      where: { id },
      data: { ssid, password }
    });
    res.json(network);
  } catch (error) {
    console.error('Failed to update wifi network:', error);
    res.status(500).json({ message: 'Failed to update wifi network' });
  }
};

export const deleteWifiNetwork = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await (prisma as any).wifiNetwork.delete({
      where: { id }
    });
    res.status(204).send();
  } catch (error) {
    console.error('Failed to delete wifi network:', error);
    res.status(500).json({ message: 'Failed to delete wifi network' });
  }
};
