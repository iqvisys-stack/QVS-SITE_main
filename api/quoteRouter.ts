import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { quoteRequests, quoteItems } from "@db/schema";
import { eq, and, desc, sql, count } from "drizzle-orm";

function generateQuoteNumber(): string {
  const prefix = "QP-2025-";
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${random}`;
}

export const quoteRouter = createRouter({
  create: publicQuery
    .input(
      z.object({
        customerName: z.string().min(2, "Name is required"),
        customerEmail: z.string().email("Valid email required"),
        customerPhone: z.string().optional(),
        customerCompany: z.string().optional(),
        customerCountry: z.string().default("US"),
        machineBrand: z.string().optional(),
        machineModel: z.string().optional(),
        machineSerial: z.string().optional(),
        machineYear: z.number().optional(),
        notes: z.string().max(2000).optional(),
        items: z.array(
          z.object({
            partName: z.string().min(1, "Part name is required"),
            partOemNumber: z.string().optional(),
            partSku: z.string().optional(),
            quantity: z.number().min(1, "Minimum 1"),
            quantityUnit: z.string().default("pcs"),
            notes: z.string().max(500).optional(),
          })
        ).min(1, "At least one item required"),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();

      // Generate unique quote number
      let quoteNumber = generateQuoteNumber();
      let attempts = 0;
      while (attempts < 5) {
        const existing = await db.query.quoteRequests.findFirst({
          where: eq(quoteRequests.quoteNumber, quoteNumber),
        });
        if (!existing) break;
        quoteNumber = generateQuoteNumber();
        attempts++;
      }

      const [{ id: quoteId }] = await db.insert(quoteRequests).values({
        quoteNumber,
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        customerPhone: input.customerPhone,
        customerCompany: input.customerCompany,
        customerCountry: input.customerCountry,
        machineBrand: input.machineBrand,
        machineModel: input.machineModel,
        machineSerial: input.machineSerial,
        machineYear: input.machineYear,
        status: "NEW",
        priority: "NORMAL",
        notes: input.notes,
      }).$returningId();

      // Insert items
      for (const item of input.items) {
        await db.insert(quoteItems).values({
          quoteId,
          partName: item.partName,
          partOemNumber: item.partOemNumber,
          partSku: item.partSku,
          quantity: item.quantity,
          quantityUnit: item.quantityUnit,
          notes: item.notes,
        });
      }

      return { quoteId, quoteNumber };
    }),

  list: adminQuery
    .input(
      z.object({
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(20),
        status: z.string().optional(),
        search: z.string().optional(),
        sortBy: z.string().default("createdAt"),
        sortOrder: z.enum(["asc", "desc"]).default("desc"),
      }).optional()
    )
    .query(async ({ input }) => {
      const db = getDb();
      const params = input || { page: 1, limit: 20, sortBy: "createdAt", sortOrder: "desc" as const };
      const { page, limit, status, search } = params;
      const skip = (page - 1) * limit;

      const conditions = [];
      if (status) {
        conditions.push(eq(quoteRequests.status, status as "NEW" | "IN_REVIEW" | "QUOTED" | "ACCEPTED" | "DECLINED" | "EXPIRED"));
      }
      if (search) {
        const searchLower = search.toLowerCase();
        conditions.push(
          sql`LOWER(${quoteRequests.customerName}) LIKE ${`%${searchLower}%`} OR LOWER(${quoteRequests.customerEmail}) LIKE ${`%${searchLower}%`} OR LOWER(${quoteRequests.quoteNumber}) LIKE ${`%${searchLower}%`}`
        );
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

      const [rows, totalResult] = await Promise.all([
        db
          .select()
          .from(quoteRequests)
          .where(whereClause)
          .orderBy(desc(quoteRequests.createdAt))
          .limit(limit)
          .offset(skip),
        db
          .select({ count: count() })
          .from(quoteRequests)
          .where(whereClause),
      ]);

      // Fetch items for each quote
      const quotesWithItems = await Promise.all(
        rows.map(async (quote) => {
          const items = await db
            .select()
            .from(quoteItems)
            .where(eq(quoteItems.quoteId, quote.id));
          return { ...quote, items };
        })
      );

      const total = totalResult[0]?.count ?? 0;
      return {
        quotes: quotesWithItems,
        total,
        page,
        pages: Math.ceil(total / limit),
      };
    }),

  byId: adminQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const quote = await db.query.quoteRequests.findFirst({
        where: eq(quoteRequests.id, input.id),
      });
      if (!quote) return null;

      const items = await db
        .select()
        .from(quoteItems)
        .where(eq(quoteItems.quoteId, quote.id));

      return { ...quote, items };
    }),

  updateStatus: adminQuery
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["NEW", "IN_REVIEW", "QUOTED", "ACCEPTED", "DECLINED", "EXPIRED"]),
        internalNotes: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, status, internalNotes } = input;
      await db
        .update(quoteRequests)
        .set({ status, internalNotes: internalNotes ?? undefined, updatedAt: new Date() })
        .where(eq(quoteRequests.id, id));

      const items = await db
        .select()
        .from(quoteItems)
        .where(eq(quoteItems.quoteId, id));

      return { ...await db.query.quoteRequests.findFirst({ where: eq(quoteRequests.id, id) }), items };
    }),

  stats: adminQuery.query(async () => {
    const db = getDb();
    const [newCount, inReviewCount, quotedCount, totalCount] = await Promise.all([
      db.select({ count: count() }).from(quoteRequests).where(eq(quoteRequests.status, "NEW")),
      db.select({ count: count() }).from(quoteRequests).where(eq(quoteRequests.status, "IN_REVIEW")),
      db.select({ count: count() }).from(quoteRequests).where(eq(quoteRequests.status, "QUOTED")),
      db.select({ count: count() }).from(quoteRequests),
    ]);

    return {
      new: newCount[0]?.count ?? 0,
      inReview: inReviewCount[0]?.count ?? 0,
      quoted: quotedCount[0]?.count ?? 0,
      total: totalCount[0]?.count ?? 0,
    };
  }),
});
