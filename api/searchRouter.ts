import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { products, categories, brands, machineModels } from "@db/schema";
import { eq, and, sql, count } from "drizzle-orm";

export const searchRouter = createRouter({
  products: publicQuery
    .input(
      z.object({
        q: z.string().min(1),
        categorySlug: z.string().optional(),
        brandSlug: z.string().optional(),
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(50).default(20),
      })
    )
    .query(async ({ input }) => {
      const db = getDb();
      const { q, categorySlug, brandSlug, page, limit } = input;
      const skip = (page - 1) * limit;
      const searchLower = q.toLowerCase();

      const conditions = [eq(products.isActive, true)];

      // Full-text-like search across name, SKU, OEM, aftermarket, keywords
      conditions.push(
        sql`LOWER(${products.name}) LIKE ${`%${searchLower}%`} 
          OR LOWER(${products.sku}) LIKE ${`%${searchLower}%`} 
          OR LOWER(COALESCE(${products.oemNumber}, '')) LIKE ${`%${searchLower}%`} 
          OR LOWER(COALESCE(${products.aftermarketNo}, '')) LIKE ${`%${searchLower}%`}
          OR LOWER(COALESCE(${products.shortDescription}, '')) LIKE ${`%${searchLower}%`}`
      );

      if (categorySlug) {
        const cat = await db.query.categories.findFirst({
          where: eq(categories.slug, categorySlug),
        });
        if (cat) conditions.push(eq(products.categoryId, cat.id));
      }

      if (brandSlug) {
        const br = await db.query.brands.findFirst({
          where: eq(brands.slug, brandSlug),
        });
        if (br) conditions.push(eq(products.brandId, br.id));
      }

      const [rows, totalResult] = await Promise.all([
        db
          .select({
            id: products.id,
            sku: products.sku,
            oemNumber: products.oemNumber,
            name: products.name,
            slug: products.slug,
            shortDescription: products.shortDescription,
            priceMin: products.priceMin,
            currency: products.currency,
            stockStatus: products.stockStatus,
            stockQuantity: products.stockQuantity,
            leadTimeDays: products.leadTimeDays,
            moq: products.moq,
            images: products.images,
            keywords: products.keywords,
            condition: products.condition,
            weight: products.weight,
            material: products.material,
            createdAt: products.createdAt,
            category: { name: categories.name, slug: categories.slug },
            brand: { name: brands.name, slug: brands.slug },
          })
          .from(products)
          .leftJoin(categories, eq(products.categoryId, categories.id))
          .leftJoin(brands, eq(products.brandId, brands.id))
          .where(and(...conditions))
          .orderBy(
            // Prioritize exact SKU/OEM matches
            sql`CASE 
              WHEN LOWER(${products.sku}) = ${searchLower} THEN 0
              WHEN LOWER(${products.oemNumber}) = ${searchLower} THEN 1
              WHEN LOWER(${products.sku}) LIKE ${`${searchLower}%`} THEN 2
              WHEN LOWER(${products.name}) LIKE ${`${searchLower}%`} THEN 3
              ELSE 4
            END`
          )
          .limit(limit)
          .offset(skip),
        db
          .select({ count: count() })
          .from(products)
          .leftJoin(categories, eq(products.categoryId, categories.id))
          .leftJoin(brands, eq(products.brandId, brands.id))
          .where(and(...conditions)),
      ]);

      const total = totalResult[0]?.count ?? 0;
      return {
        products: rows,
        total,
        page,
        pages: Math.ceil(total / limit),
      };
    }),

  suggest: publicQuery
    .input(
      z.object({
        q: z.string().min(1),
        limit: z.number().default(8),
      })
    )
    .query(async ({ input }) => {
      const db = getDb();
      const searchLower = input.q.toLowerCase();
      const limit = input.limit;

      const [productRows, machineRows] = await Promise.all([
        db
          .select({
            name: products.name,
            sku: products.sku,
            oemNumber: products.oemNumber,
            slug: products.slug,
          })
          .from(products)
          .where(
            and(
              eq(products.isActive, true),
              sql`LOWER(${products.name}) LIKE ${`%${searchLower}%`} 
                OR LOWER(${products.sku}) LIKE ${`%${searchLower}%`}
                OR LOWER(COALESCE(${products.oemNumber}, '')) LIKE ${`%${searchLower}%`}`
            )
          )
          .limit(limit),
        db
          .select({
            model: machineModels.model,
            brandName: brands.name,
          })
          .from(machineModels)
          .leftJoin(brands, eq(machineModels.brandId, brands.id))
          .where(
            and(
              eq(machineModels.isActive, true),
              sql`LOWER(${machineModels.model}) LIKE ${`%${searchLower}%`}`
            )
          )
          .limit(4),
      ]);

      return {
        products: productRows,
        machineModels: machineRows,
      };
    }),
});
