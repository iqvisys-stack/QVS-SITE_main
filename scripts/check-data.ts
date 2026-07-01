import { getDb } from "../api/queries/connection";
import { categories, brands, products } from "../db/schema";

async function main() {
  const db = getDb();
  const cats = await db.select().from(categories);
  const brs = await db.select().from(brands);
  const prods = await db.select().from(products);
  console.log("Categories:", cats.length);
  console.log("Brands:", brs.length);
  console.log("Products:", prods.length);
}
main().catch(console.error);
