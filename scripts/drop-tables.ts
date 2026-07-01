import { getDb } from "../api/queries/connection";

async function main() {
  const db = getDb();
  await db.execute(
    "DROP TABLE IF EXISTS product_machine_compatibilities, quote_items, quote_requests, import_logs, products, machine_models, brands, categories"
  );
  console.log("Dropped all non-auth tables");
}

main().catch(console.error);
