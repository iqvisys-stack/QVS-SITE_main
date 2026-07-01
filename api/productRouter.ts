import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { products, categories, brands, machineModels, productMachineCompatibilities } from "@db/schema";
import { eq, and, desc, asc, sql, count } from "drizzle-orm";

export const productRouter = createRouter({
  list: publicQuery
    .input(
      z.object({
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(20),
        categorySlug: z.string().optional(),
        brandSlug: z.string().optional(),
        search: z.string().optional(),
        stockStatus: z.string().optional(),
        sortBy: z.string().default("createdAt"),
        sortOrder: z.enum(["asc", "desc"]).default("desc"),
      }).optional()
    )
    .query(async ({ input }) => {
      const db = getDb();
      const params = input || { page: 1, limit: 20, sortBy: "createdAt", sortOrder: "desc" as const };
      const { page, limit, categorySlug, brandSlug, search, stockStatus, sortBy, sortOrder } = params;
      const skip = (page - 1) * limit;

      const conditions = [];
      conditions.push(eq(products.isActive, true));

      if (categorySlug) {
        const cat = await db.query.categories.findFirst({
          where: eq(categories.slug, categorySlug),
        });
        if (cat) {
          conditions.push(eq(products.categoryId, cat.id));
        }
      }

      if (brandSlug) {
        const br = await db.query.brands.findFirst({
          where: eq(brands.slug, brandSlug),
        });
        if (br) {
          conditions.push(eq(products.brandId, br.id));
        }
      }

      if (stockStatus) {
        conditions.push(eq(products.stockStatus, stockStatus as "AVAILABLE" | "LOW_STOCK" | "BACKORDER" | "DISCONTINUED"));
      }

      if (search) {
        const searchLower = search.toLowerCase();
        conditions.push(
          sql`LOWER(${products.name}) LIKE ${`%${searchLower}%`} OR LOWER(${products.sku}) LIKE ${`%${searchLower}%`} OR LOWER(${products.oemNumber}) LIKE ${`%${searchLower}%`} OR LOWER(COALESCE(${products.keywords}, '')) LIKE ${`%${searchLower}%`}`
        );
      }

      const orderCol = sortBy === "price" ? products.priceMin : sortBy === "name" ? products.name : products.createdAt;
      const orderFn = sortOrder === "asc" ? asc(orderCol) : desc(orderCol);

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
            dimensions: products.dimensions,
            createdAt: products.createdAt,
            category: { name: categories.name, slug: categories.slug },
            brand: { name: brands.name, slug: brands.slug },
          })
          .from(products)
          .leftJoin(categories, eq(products.categoryId, categories.id))
          .leftJoin(brands, eq(products.brandId, brands.id))
          .where(and(...conditions))
          .orderBy(orderFn)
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

  bySlug: publicQuery
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const db = getDb();
      const product = await db
        .select()
        .from(products)
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .leftJoin(brands, eq(products.brandId, brands.id))
        .where(eq(products.slug, input.slug))
        .limit(1);

      if (!product[0]) return null;

      const compatibilities = await db
        .select({
          id: productMachineCompatibilities.id,
          notes: productMachineCompatibilities.notes,
          machineModel: {
            id: machineModels.id,
            model: machineModels.model,
            yearFrom: machineModels.yearFrom,
            yearTo: machineModels.yearTo,
            machineType: machineModels.machineType,
          },
          brand: {
            name: brands.name,
          },
        })
        .from(productMachineCompatibilities)
        .leftJoin(machineModels, eq(productMachineCompatibilities.machineModelId, machineModels.id))
        .leftJoin(brands, eq(machineModels.brandId, brands.id))
        .where(eq(productMachineCompatibilities.productId, product[0].products.id));

      return {
        ...product[0].products,
        category: product[0].categories,
        brand: product[0].brands,
        compatibilities,
      };
    }),

  byId: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      return db.query.products.findFirst({
        where: eq(products.id, input.id),
      });
    }),

  related: publicQuery
    .input(z.object({ productId: z.number(), limit: z.number().default(4) }))
    .query(async ({ input }) => {
      const db = getDb();
      const product = await db.query.products.findFirst({
        where: eq(products.id, input.productId),
      });
      if (!product) return [];

      return db
        .select({
          id: products.id,
          sku: products.sku,
          oemNumber: products.oemNumber,
          name: products.name,
          slug: products.slug,
          priceMin: products.priceMin,
          stockStatus: products.stockStatus,
          images: products.images,
          category: { name: categories.name, slug: categories.slug },
        })
        .from(products)
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .where(
          and(
            eq(products.categoryId, product.categoryId),
            eq(products.isActive, true),
            sql`${products.id} != ${input.productId}`
          )
        )
        .limit(input.limit);
    }),

  create: adminQuery
    .input(
      z.object({
        sku: z.string().min(1),
        oemNumber: z.string().optional(),
        name: z.string().min(1),
        slug: z.string().min(1),
        description: z.string().optional(),
        shortDescription: z.string().optional(),
        categoryId: z.number(),
        brandId: z.number().optional(),
        condition: z.enum(["NEW", "REMAN", "USED", "AFTERMARKET"]).default("NEW"),
        priceMin: z.number().optional(),
        stockStatus: z.enum(["AVAILABLE", "LOW_STOCK", "BACKORDER", "DISCONTINUED"]).default("AVAILABLE"),
        images: z.array(z.string()).default([]),
        keywords: z.array(z.string()).default([]),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { priceMin, ...rest } = input;
      const [{ id }] = await db.insert(products).values({
        ...rest,
        priceMin: priceMin != null ? String(priceMin) : null,
      }).$returningId();
      return db.query.products.findFirst({ where: eq(products.id, id) });
    }),

  update: adminQuery
    .input(
      z.object({
        id: z.number(),
        sku: z.string().min(1).optional(),
        name: z.string().min(1).optional(),
        slug: z.string().min(1).optional(),
        description: z.string().optional(),
        priceMin: z.number().optional(),
        stockStatus: z.enum(["AVAILABLE", "LOW_STOCK", "BACKORDER", "DISCONTINUED"]).optional(),
        stockQuantity: z.number().optional(),
        isActive: z.boolean().optional(),
        images: z.array(z.string()).optional(),
        keywords: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, priceMin, ...data } = input;
      const updateData: Record<string, unknown> = { ...data };
      if (priceMin !== undefined) updateData.priceMin = String(priceMin);
      await db.update(products).set(updateData).where(eq(products.id, id));
      return db.query.products.findFirst({ where: eq(products.id, id) });
    }),

  delete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(products).where(eq(products.id, input.id));
      return { success: true };
    }),

  count: publicQuery.query(async () => {
    const db = getDb();
    const result = await db.select({ count: count() }).from(products).where(eq(products.isActive, true));
    return result[0]?.count ?? 0;
  }),
});
