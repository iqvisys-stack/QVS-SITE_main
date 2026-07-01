import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  bigint,
  int,
  boolean,
  decimal,
  json,
} from "drizzle-orm/mysql-core";

// ─── Users (auth) ───────────────────────────────────────────
export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Categories ─────────────────────────────────────────────
export const categories = mysqlTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  description: text("description"),
  image: varchar("image", { length: 255 }),
  parentId: bigint("parentId", { mode: "number", unsigned: true }),
  sortOrder: int("sortOrder").default(0).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type Category = typeof categories.$inferSelect;

// ─── Brands ─────────────────────────────────────────────────
export const brands = mysqlTable("brands", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  logo: varchar("logo", { length: 255 }),
  description: text("description"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Brand = typeof brands.$inferSelect;

// ─── Machine Models ─────────────────────────────────────────
export const machineModels = mysqlTable("machine_models", {
  id: serial("id").primaryKey(),
  brandId: bigint("brandId", { mode: "number", unsigned: true }).notNull(),
  model: varchar("model", { length: 100 }).notNull(),
  serialPattern: varchar("serialPattern", { length: 100 }),
  yearFrom: int("yearFrom"),
  yearTo: int("yearTo"),
  machineType: varchar("machineType", { length: 50 }),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type MachineModel = typeof machineModels.$inferSelect;

// ─── Products ───────────────────────────────────────────────
export const products = mysqlTable("products", {
  id: serial("id").primaryKey(),
  sku: varchar("sku", { length: 100 }).notNull().unique(),
  oemNumber: varchar("oemNumber", { length: 100 }),
  aftermarketNo: varchar("aftermarketNo", { length: 100 }),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  shortDescription: varchar("shortDescription", { length: 500 }),
  categoryId: bigint("categoryId", { mode: "number", unsigned: true }).notNull(),
  brandId: bigint("brandId", { mode: "number", unsigned: true }),
  condition: mysqlEnum("condition", ["NEW", "REMAN", "USED", "AFTERMARKET"])
    .default("NEW")
    .notNull(),
  priceMin: decimal("priceMin", { precision: 10, scale: 2 }),
  priceMax: decimal("priceMax", { precision: 10, scale: 2 }),
  currency: varchar("currency", { length: 3 }).default("USD"),
  weight: decimal("weight", { precision: 8, scale: 2 }),
  weightUnit: varchar("weightUnit", { length: 10 }).default("kg"),
  material: varchar("material", { length: 100 }),
  dimensions: varchar("dimensions", { length: 100 }),
  stockStatus: mysqlEnum("stockStatus", [
    "AVAILABLE",
    "LOW_STOCK",
    "BACKORDER",
    "DISCONTINUED",
  ])
    .default("AVAILABLE")
    .notNull(),
  stockQuantity: int("stockQuantity").default(0),
  leadTimeDays: int("leadTimeDays").default(1),
  warrantyMonths: int("warrantyMonths").default(12),
  moq: int("moq").default(1),
  isActive: boolean("isActive").default(true).notNull(),
  isFeatured: boolean("isFeatured").default(false).notNull(),
  images: json("images").$type<string[]>(),
  keywords: json("keywords").$type<string[]>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type Product = typeof products.$inferSelect;

// ─── Product-Machine Compatibility (junction) ───────────────
export const productMachineCompatibilities = mysqlTable(
  "product_machine_compatibilities",
  {
    id: serial("id").primaryKey(),
    productId: bigint("productId", { mode: "number", unsigned: true }).notNull(),
    machineModelId: bigint("machineModelId", {
      mode: "number",
      unsigned: true,
    }).notNull(),
    notes: varchar("notes", { length: 255 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  }
);

export type ProductMachineCompatibility =
  typeof productMachineCompatibilities.$inferSelect;

// ─── Quote Requests ─────────────────────────────────────────
export const quoteRequests = mysqlTable("quote_requests", {
  id: serial("id").primaryKey(),
  quoteNumber: varchar("quoteNumber", { length: 50 }).notNull().unique(),
  customerName: varchar("customerName", { length: 255 }).notNull(),
  customerEmail: varchar("customerEmail", { length: 320 }).notNull(),
  customerPhone: varchar("customerPhone", { length: 50 }),
  customerCompany: varchar("customerCompany", { length: 255 }),
  customerCountry: varchar("customerCountry", { length: 100 }),
  machineBrand: varchar("machineBrand", { length: 100 }),
  machineModel: varchar("machineModel", { length: 100 }),
  machineSerial: varchar("machineSerial", { length: 100 }),
  machineYear: int("machineYear"),
  status: mysqlEnum("status", [
    "NEW",
    "IN_REVIEW",
    "QUOTED",
    "ACCEPTED",
    "DECLINED",
    "EXPIRED",
  ])
    .default("NEW")
    .notNull(),
  priority: mysqlEnum("priority", ["LOW", "NORMAL", "HIGH", "URGENT"])
    .default("NORMAL")
    .notNull(),
  notes: text("notes"),
  internalNotes: text("internalNotes"),
  validUntil: timestamp("validUntil"),
  total: decimal("total", { precision: 12, scale: 2 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type QuoteRequest = typeof quoteRequests.$inferSelect;

// ─── Quote Items ────────────────────────────────────────────
export const quoteItems = mysqlTable("quote_items", {
  id: serial("id").primaryKey(),
  quoteId: bigint("quoteId", { mode: "number", unsigned: true }).notNull(),
  productId: bigint("productId", { mode: "number", unsigned: true }),
  partName: varchar("partName", { length: 255 }).notNull(),
  partOemNumber: varchar("partOemNumber", { length: 100 }),
  partSku: varchar("partSku", { length: 100 }),
  quantity: int("quantity").notNull(),
  quantityUnit: varchar("quantityUnit", { length: 20 }).default("pcs"),
  unitPrice: decimal("unitPrice", { precision: 10, scale: 2 }),
  lineTotal: decimal("lineTotal", { precision: 10, scale: 2 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type QuoteItem = typeof quoteItems.$inferSelect;

// ─── Import Logs ────────────────────────────────────────────
export const importLogs = mysqlTable("import_logs", {
  id: serial("id").primaryKey(),
  filename: varchar("filename", { length: 255 }).notNull(),
  fileSize: int("fileSize").notNull(),
  status: mysqlEnum("status", ["PENDING", "PROCESSING", "COMPLETED", "FAILED"])
    .default("PENDING")
    .notNull(),
  totalRows: int("totalRows").default(0),
  successCount: int("successCount").default(0),
  errorCount: int("errorCount").default(0),
  warningCount: int("warningCount").default(0),
  errors: json("errors").$type<Array<{ row: number; field: string; message: string }>>(),
  processedBy: varchar("processedBy", { length: 255 }),
  startedAt: timestamp("startedAt").defaultNow().notNull(),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ImportLog = typeof importLogs.$inferSelect;
