import { Request, Response } from 'express';
import prisma from '../config/db';

export const getSetting = async (req: Request, res: Response) => {
  try {
    const key = req.params.key as string;
    const setting = await prisma.storeSetting.findUnique({
      where: { key }
    });
    
    if (!setting) {
      return res.status(404).json({ message: 'Setting not found' });
    }
    
    res.json(setting);
  } catch (error) {
    console.error('Failed to get setting:', error);
    res.status(500).json({ message: 'Failed to get setting' });
  }
};

export const updateSetting = async (req: Request, res: Response) => {
  try {
    const key = req.params.key as string;
    const { value } = req.body;
    
    const setting = await prisma.storeSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value }
    });
    
    res.json(setting);
  } catch (error) {
    console.error('Failed to update setting:', error);
    res.status(500).json({ message: 'Failed to update setting' });
  }
};

export const uploadSettingImage = async (req: Request, res: Response) => {
  try {
    const key = req.params.key as string;
    if (!req.file) {
      return res.status(400).json({ message: 'No image uploaded' });
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    
    const setting = await prisma.storeSetting.upsert({
      where: { key },
      update: { value: imageUrl },
      create: { key, value: imageUrl }
    });
    
    res.json(setting);
  } catch (error) {
    console.error('Failed to upload setting image:', error);
    res.status(500).json({ message: 'Failed to upload image' });
  }
};
