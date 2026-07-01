import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { machineModels, brands, productMachineCompatibilities } from "@db/schema";
import { eq, and, sql } from "drizzle-orm";

export const machineModelRouter = createRouter({
  list: publicQuery
    .input(
      z.object({
        brandSlug: z.string().optional(),
        search: z.string().optional(),
      }).optional()
    )
    .query(async ({ input }) => {
      const db = getDb();
      const conditions = [eq(machineModels.isActive, true)];

      if (input?.brandSlug) {
        const brand = await db.query.brands.findFirst({
          where: eq(brands.slug, input.brandSlug),
        });
        if (brand) {
          conditions.push(eq(machineModels.brandId, brand.id));
        }
      }

      if (input?.search) {
        const searchLower = input.search.toLowerCase();
        conditions.push(sql`LOWER(${machineModels.model}) LIKE ${`%${searchLower}%`}`);
      }

      return db
        .select({
          id: machineModels.id,
          model: machineModels.model,
          yearFrom: machineModels.yearFrom,
          yearTo: machineModels.yearTo,
          machineType: machineModels.machineType,
          brand: { name: brands.name, slug: brands.slug },
        })
        .from(machineModels)
        .leftJoin(brands, eq(machineModels.brandId, brands.id))
        .where(and(...conditions))
        .orderBy(machineModels.model);
    }),

  byProduct: publicQuery
    .input(z.object({ productId: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      return db
        .select({
          id: machineModels.id,
          model: machineModels.model,
          yearFrom: machineModels.yearFrom,
          yearTo: machineModels.yearTo,
          machineType: machineModels.machineType,
          brand: { name: brands.name },
          notes: productMachineCompatibilities.notes,
        })
        .from(productMachineCompatibilities)
        .leftJoin(machineModels, eq(productMachineCompatibilities.machineModelId, machineModels.id))
        .leftJoin(brands, eq(machineModels.brandId, brands.id))
        .where(eq(productMachineCompatibilities.productId, input.productId));
    }),
});
