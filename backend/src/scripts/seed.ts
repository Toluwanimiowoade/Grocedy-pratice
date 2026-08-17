import 'dotenv/config';
import { connectMongo, disconnectAll } from '../config/database';
import { ProductModel } from '../libs/models/Product';

const SEED_PRODUCTS = [
  { title: 'Basmati Rice 5kg', price: 8500, stock: 25 },
  { title: 'Golden Penny Spaghetti', price: 950, stock: 120 },
  { title: 'Peak Milk 400g', price: 3200, stock: 60 },
  { title: 'Indomie Chicken Carton', price: 6900, stock: 30 },
  { title: 'Milo 900g Tin', price: 5400, stock: 40 },
  { title: 'Dangote Sugar 1kg', price: 1400, stock: 80 },
  { title: 'Honeywell Semovita 2kg', price: 3600, stock: 45 },
  { title: 'Kings Groundnut Oil 5L', price: 12000, stock: 20 },
  { title: 'Lipton Yellow Label 100 bags', price: 2800, stock: 55 },
  { title: 'Nestlé Cerelac Wheat 400g', price: 4500, stock: 35 },
];

const run = async (): Promise<void> => {
  await connectMongo();
  const count = await ProductModel.countDocuments();
  if (count > 0) {
    console.log(`[seed] products collection already has ${count} docs; skipping insert.`);
  } else {
    const inserted = await ProductModel.insertMany(SEED_PRODUCTS);
    console.log(`[seed] inserted ${inserted.length} products`);
  }
  await disconnectAll();
  process.exit(0);
};

run().catch(async (err) => {
  console.error('[seed] failed:', err);
  await disconnectAll();
  process.exit(1);
});
