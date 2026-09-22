import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');
  
  const existingAdmin = await prisma.user.findUnique({
    where: { email: 'admin@cafe.com' }
  });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('admin123', 10);
    
    await prisma.user.create({
      data: {
        name: 'Admin User',
        email: 'admin@cafe.com',
        passwordHash,
        role: 'ADMIN',
      },
    });
    console.log('Admin user created: admin@cafe.com / admin123');
  } else {
    console.log('Admin user already exists.');
  }

  // Create a default category and menu item for testing
  const existingCategory = await prisma.category.findFirst({
    where: { name: 'Beverages' }
  });

  if (!existingCategory) {
    const category = await prisma.category.create({
      data: { name: 'Beverages' }
    });

    await prisma.menuItem.create({
      data: {
        name: 'Espresso',
        price: 3.50,
        categoryId: category.id,
      }
    });
    console.log('Default category and menu item created.');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
