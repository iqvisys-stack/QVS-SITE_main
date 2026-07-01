import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { brands } from "@db/schema";
import { eq } from "drizzle-orm";

export const brandRouter = createRouter({
  list: publicQuery.query(async () => {
    const db = getDb();
    return db.select().from(brands).where(eq(brands.isActive, true));
  }),

  bySlug: publicQuery
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const db = getDb();
      return db.query.brands.findFirst({
        where: eq(brands.slug, input.slug),
      });
    }),
});
