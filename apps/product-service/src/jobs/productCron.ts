import prisma from "database";
import cron from "node-cron";

cron.schedule("0 * * * *", async () => {
  try {
    const now = new Date();
    // Delete products where `deletedAt` is older than 24 hours
    const deletedProducts = await prisma.products.deleteMany({
      where: {
        isDeleted: true,
        deletedAt: {
          lt: new Date(now.getTime() - 24 * 60 * 60 * 1000), // 24 hours ago
        },
      },
    });
    console.log(`🗑️ ${deletedProducts.count} expired products permanently deleted.`);
  } catch (error) {
    console.log(error)
  }
});