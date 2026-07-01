import { z } from "zod";
import { createRouter, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { importLogs, products, categories, brands, machineModels, productMachineCompatibilities } from "@db/schema";
import { eq, desc, count } from "drizzle-orm";

function parseCSV(text: string): Record<string, string>[] {
  const lines = text.trim().split("\n").filter((l) => l.trim());
  if (lines.length < 2) return [];

  const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(",").map((v) => v.trim().replace(/^"|"$/g, ""));
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] || "";
    });
    rows.push(row);
  }

  return rows;
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const importRouter = createRouter({
  process: adminQuery
    .input(
      z.object({
        csvText: z.string(),
        filename: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const rows = parseCSV(input.csvText);

      if (rows.length === 0) {
        throw new Error("No data found in CSV file");
      }

      // Create import log
      const [{ id: importId }] = await db.insert(importLogs).values({
        filename: input.filename,
        fileSize: input.csvText.length,
        status: "PROCESSING",
        totalRows: rows.length,
        processedBy: "admin",
      }).$returningId();

      let successCount = 0;
      const errors: Array<{ row: number; field: string; message: string }> = [];

      // Pre-fetch existing categories and brands
      const allCategories = await db.select().from(categories);
      const allBrands = await db.select().from(brands);
      const allMachineModels = await db.select().from(machineModels);

      const catMap = new Map(allCategories.map((c) => [c.slug, c]));
      const brandMap = new Map(allBrands.map((b) => [b.slug, b]));
      const machineMap = new Map(allMachineModels.map((m) => [`${m.brandId}-${m.model}`, m]));

      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const rowNum = i + 2; // 1-based with header

        // Required fields
        const sku = row.sku || row.SKU || "";
        const name = row.name || row.Name || "";
        const categorySlug = row.category_slug || row.category || row.Category || "";

        if (!sku) {
          errors.push({ row: rowNum, field: "sku", message: "SKU is required" });
          continue;
        }
        if (!name) {
          errors.push({ row: rowNum, field: "name", message: "Name is required" });
          continue;
        }
        if (!categorySlug) {
          errors.push({ row: rowNum, field: "category_slug", message: "Category is required" });
          continue;
        }

        // Resolve category
        let category = catMap.get(slugify(categorySlug));
        if (!category) {
          // Try by name
          category = allCategories.find(
            (c) => c.name.toLowerCase() === categorySlug.toLowerCase()
          );
        }
        if (!category) {
          errors.push({ row: rowNum, field: "category_slug", message: `Category "${categorySlug}" not found` });
          continue;
        }

        // Resolve brand
        const brandSlug = row.brand_slug || row.brand || row.Brand || "";
        let brandId: number | undefined;
        if (brandSlug) {
          const brand = brandMap.get(slugify(brandSlug)) || allBrands.find(
            (b) => b.name.toLowerCase() === brandSlug.toLowerCase()
          );
          if (brand) brandId = brand.id;
        }

        // Parse stock status
        const stockStatus = (row.stock_status || row.stockStatus || "AVAILABLE").toUpperCase();
        const validStatuses = ["AVAILABLE", "LOW_STOCK", "BACKORDER", "DISCONTINUED"] as const;
        const normalizedStockStatus = validStatuses.includes(stockStatus as typeof validStatuses[number])
          ? (stockStatus as typeof validStatuses[number])
          : "AVAILABLE";

        // Parse condition
        const condition = (row.condition || "NEW").toUpperCase();
        const validConditions = ["NEW", "REMAN", "USED", "AFTERMARKET"] as const;
        const normalizedCondition = validConditions.includes(condition as typeof validConditions[number])
          ? (condition as typeof validConditions[number])
          : "NEW";

        // Parse slug
        const slug = row.slug || slugify(name);

        // Parse images and keywords
        const images = row.images ? row.images.split(";").map((s: string) => s.trim()).filter(Boolean) : [];
        const keywords = row.keywords ? row.keywords.split(",").map((s: string) => s.trim()).filter(Boolean) : [];

        // Check if product exists (upsert)
        const existing = await db.query.products.findFirst({
          where: eq(products.sku, sku),
        });

        try {
          if (existing) {
            await db.update(products).set({
              name,
              slug: slug || existing.slug,
              oemNumber: row.oem_number || row.oemNumber || existing.oemNumber,
              aftermarketNo: row.aftermarket_no || row.aftermarketNo || existing.aftermarketNo,
              description: row.description || existing.description,
              shortDescription: row.short_description || row.shortDescription || existing.shortDescription,
              categoryId: category.id,
              brandId: brandId || existing.brandId,
              condition: normalizedCondition,
              priceMin: row.price_min || row.priceMin ? String(row.price_min || row.priceMin) : existing.priceMin,
              priceMax: row.price_max || row.priceMax ? String(row.price_max || row.priceMax) : existing.priceMax,
              currency: row.currency || existing.currency || "USD",
              weight: row.weight ? String(row.weight) : existing.weight,
              weightUnit: row.weight_unit || row.weightUnit || existing.weightUnit,
              material: row.material || existing.material,
              dimensions: row.dimensions || existing.dimensions,
              stockStatus: normalizedStockStatus,
              stockQuantity: row.stock_quantity || row.stockQuantity ? parseInt(row.stock_quantity || row.stockQuantity) : existing.stockQuantity,
              leadTimeDays: row.lead_time_days || row.leadTimeDays ? parseInt(row.lead_time_days || row.leadTimeDays) : existing.leadTimeDays,
              warrantyMonths: row.warranty_months || row.warrantyMonths ? parseInt(row.warranty_months || row.warrantyMonths) : existing.warrantyMonths,
              moq: row.moq ? parseInt(row.moq) : existing.moq,
              images: images.length > 0 ? images : existing.images,
              keywords: keywords.length > 0 ? keywords : existing.keywords,
              isActive: row.is_active !== "false" && row.is_active !== "0",
              updatedAt: new Date(),
            }).where(eq(products.id, existing.id));
          } else {
            const [{ id: newProductId }] = await db.insert(products).values({
              sku,
              name,
              slug,
              oemNumber: row.oem_number || row.oemNumber || null,
              aftermarketNo: row.aftermarket_no || row.aftermarketNo || null,
              description: row.description || null,
              shortDescription: row.short_description || row.shortDescription || null,
              categoryId: category.id,
              brandId: brandId || null,
              condition: normalizedCondition,
              priceMin: row.price_min || row.priceMin ? String(row.price_min || row.priceMin) : null,
              priceMax: row.price_max || row.priceMax ? String(row.price_max || row.priceMax) : null,
              currency: row.currency || "USD",
              weight: row.weight ? String(row.weight) : null,
              weightUnit: row.weight_unit || row.weightUnit || "kg",
              material: row.material || null,
              dimensions: row.dimensions || null,
              stockStatus: normalizedStockStatus,
              stockQuantity: row.stock_quantity || row.stockQuantity ? parseInt(row.stock_quantity || row.stockQuantity) : 0,
              leadTimeDays: row.lead_time_days || row.leadTimeDays ? parseInt(row.lead_time_days || row.leadTimeDays) : 1,
              warrantyMonths: row.warranty_months || row.warrantyMonths ? parseInt(row.warranty_months || row.warrantyMonths) : 12,
              moq: row.moq ? parseInt(row.moq) : 1,
              images: images.length > 0 ? images : null,
              keywords: keywords.length > 0 ? keywords : null,
              isActive: row.is_active !== "false" && row.is_active !== "0",
            }).$returningId();

            // Handle machine compatibility
            const machineBrandName = row.machine_brand || row.machineBrand || "";
            const machineModelName = row.machine_model || row.machineModel || "";
            if (machineBrandName && machineModelName) {
              const machineBrand = brandMap.get(slugify(machineBrandName)) || allBrands.find(
                (b) => b.name.toLowerCase() === machineBrandName.toLowerCase()
              );
              if (machineBrand) {
                const machineKey = `${machineBrand.id}-${machineModelName}`;
                let mm = machineMap.get(machineKey);
                if (!mm) {
                  // Create new machine model
                  const [{ id: newMmId }] = await db.insert(machineModels).values({
                    brandId: machineBrand.id,
                    model: machineModelName,
                    isActive: true,
                  }).$returningId();
                  mm = { id: newMmId, brandId: machineBrand.id, model: machineModelName, serialPattern: null, yearFrom: null, yearTo: null, machineType: null, isActive: true, createdAt: new Date() };
                  machineMap.set(machineKey, mm);
                }
                await db.insert(productMachineCompatibilities).values({
                  productId: newProductId,
                  machineModelId: mm.id,
                  notes: null,
                });
              }
            }
          }
          successCount++;
        } catch (err: any) {
          errors.push({ row: rowNum, field: "general", message: err.message || "Insert/update failed" });
        }
      }

      // Update import log
      await db.update(importLogs).set({
        status: errors.length === 0 ? "COMPLETED" : errors.length < successCount ? "COMPLETED" : "FAILED",
        successCount,
        errorCount: errors.length,
        errors,
        completedAt: new Date(),
      }).where(eq(importLogs.id, importId));

      return {
        importId,
        totalRows: rows.length,
        successCount,
        errorCount: errors.length,
        errors: errors.slice(0, 20),
      };
    }),

  status: adminQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      return db.query.importLogs.findFirst({
        where: eq(importLogs.id, input.id),
      });
    }),

  history: adminQuery
    .input(
      z.object({
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(50).default(20),
      }).optional()
    )
    .query(async ({ input }) => {
      const db = getDb();
      const { page, limit } = input || { page: 1, limit: 20 };
      const skip = (page - 1) * limit;

      const [rows, totalResult] = await Promise.all([
        db.select().from(importLogs).orderBy(desc(importLogs.createdAt)).limit(limit).offset(skip),
        db.select({ count: count() }).from(importLogs),
      ]);

      const total = totalResult[0]?.count ?? 0;
      return { imports: rows, total, page, pages: Math.ceil(total / limit) };
    }),
});
