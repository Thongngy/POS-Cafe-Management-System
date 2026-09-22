import { Request, Response } from 'express';
import prisma from '../config/db';

// Get all menu items with categories
export const getMenu = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        menuItems: {
          where: {
            NOT: { name: { endsWith: ' [Deleted]' } }
          }
        }
      }
    });
    
    const uncategorizedItems = await prisma.menuItem.findMany({
      where: { 
        categoryId: null,
        NOT: { name: { endsWith: ' [Deleted]' } }
      }
    });
    
    if (uncategorizedItems.length > 0) {
      categories.push({
        id: "UNCATEGORIZED",
        name: "Uncategorized",
        menuItems: uncategorizedItems,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }

    res.status(200).json(categories);
  } catch (error) {
    console.error('Error fetching menu:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Create a new menu item
export const createMenuItem = async (req: Request, res: Response) => {
  try {
    let { name, categoryId, price, isAvailable, imageUrl } = req.body;
    
    if (!name || !categoryId || price === undefined) {
      return res.status(400).json({ message: 'Name, categoryId, and price are required' });
    }

    if (categoryId === "UNCATEGORIZED") {
      categoryId = null;
    }

    const newItem = await prisma.menuItem.create({
      data: {
        name,
        categoryId,
        price,
        discount: req.body.discount ? parseFloat(req.body.discount) : 0,
        isAvailable: isAvailable !== undefined ? isAvailable : true,
        imageUrl: imageUrl || null,
      }
    });

    res.status(201).json(newItem);
  } catch (error) {
    console.error('Error creating menu item:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update a menu item
export const updateMenuItem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    let { name, categoryId, price, discount, isAvailable, imageUrl } = req.body;

    if (categoryId === "UNCATEGORIZED") {
      categoryId = null;
    }

    const updatedItem = await prisma.menuItem.update({
      where: { id: id as string },
      data: {
        name,
        categoryId,
        price,
        ...(discount !== undefined && { discount: parseFloat(discount) }),
        isAvailable,
        ...(imageUrl !== undefined && { imageUrl })
      }
    });

    res.status(200).json(updatedItem);
  } catch (error) {
    console.error('Error updating menu item:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Delete a menu item
export const deleteMenuItem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    // Check if the item has been ordered before
    const orderCount = await prisma.orderItem.count({
      where: { menuItemId: id as string }
    });

    if (orderCount > 0) {
      // Soft delete: hide it from the menu but keep it for order history
      const item = await prisma.menuItem.findUnique({ where: { id: id as string } });
      await prisma.menuItem.update({
        where: { id: id as string },
        data: {
          isAvailable: false,
          name: item?.name.endsWith(' [Deleted]') ? item.name : `${item?.name} [Deleted]`,
          categoryId: null
        }
      });
    } else {
      // Safe to hard delete since it has no orders
      await prisma.menuItem.delete({
        where: { id: id as string }
      });
    }
    
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting menu item:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Create a category
export const createCategory = async (req: Request, res: Response) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Category name is required' });

    const newCat = await prisma.category.create({ data: { name } });
    res.status(201).json(newCat);
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update a category
export const updateCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Category name is required' });

    const updatedCat = await prisma.category.update({
      where: { id: id as string },
      data: { name }
    });
    res.status(200).json(updatedCat);
  } catch (error) {
    console.error('Error updating category:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Delete a category
export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    await prisma.category.delete({
      where: { id: id as string }
    });
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Handle image upload
export const uploadImage = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    const imageUrl = `/uploads/${req.file.filename}`;
    res.status(200).json({ imageUrl });
  } catch (error) {
    console.error('Error uploading image:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
