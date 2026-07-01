import "dotenv/config";
import mysql from "mysql2/promise";

async function main() {
  const dbUrl = process.env.DATABASE_URL!;
  const url = new URL(dbUrl.replace("mysql://", "http://"));
  const host = dbUrl.split("@")[1].split("/")[0].split(":")[0];
  const port = parseInt(dbUrl.split("@")[1].split("/")[0].split(":")[1] || "4000");
  const database = dbUrl.split("/").pop()!.split("?")[0];
  
  const conn = await mysql.createConnection({
    host: "ep-t4ni387b5e83b7519dc8.epsrv-t4n281l4mrmemi4zls9a.ap-southeast-1.privatelink.aliyuncs.com",
    port: 4000,
    user: "4UjPFjKdQ84w2gR.root",
    password: "jbvSbY8d21M5NvdBSoDrjK3ZU6EqQeaz",
    database: "19f1c013-a3f2-8082-8000-092456d4a320",
    ssl: { rejectUnauthorized: false },
    connectTimeout: 15000,
  });
  
  await conn.execute("DROP TABLE IF EXISTS product_machine_compatibilities");
  await conn.execute("DROP TABLE IF EXISTS quote_items");
  await conn.execute("DROP TABLE IF EXISTS quote_requests");
  await conn.execute("DROP TABLE IF EXISTS import_logs");
  await conn.execute("DROP TABLE IF EXISTS products");
  await conn.execute("DROP TABLE IF EXISTS machine_models");
  await conn.execute("DROP TABLE IF EXISTS brands");
  await conn.execute("DROP TABLE IF EXISTS categories");
  await conn.execute("DROP TABLE IF EXISTS users");
  console.log("All tables dropped successfully");
  await conn.end();
}
main().catch((e) => { console.error(e); process.exit(1); });
