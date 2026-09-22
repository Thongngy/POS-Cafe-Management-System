import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Migrating inventory items to stock batches...');
  const items = await prisma.inventoryItem.findMany();
  let migratedCount = 0;

  for (const item of items) {
    // Check if a batch already exists for this item
    const existingBatches = await prisma.stockBatch.findMany({
      where: { inventoryItemId: item.id }
    });

    if (existingBatches.length === 0 && item.quantity > 0) {
      await prisma.stockBatch.create({
        data: {
          inventoryItemId: item.id,
          quantity: item.quantity,
          originalQuantity: item.quantity,
          receivedAt: new Date(),
        }
      });
      migratedCount++;
    }
  }

  console.log(`Migrated ${migratedCount} inventory items to initial stock batches.`);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
