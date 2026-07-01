import { authRouter } from "./auth-router";
import { productRouter } from "./productRouter";
import { categoryRouter } from "./categoryRouter";
import { brandRouter } from "./brandRouter";
import { machineModelRouter } from "./machineModelRouter";
import { quoteRouter } from "./quoteRouter";
import { searchRouter } from "./searchRouter";
import { importRouter } from "./importRouter";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  product: productRouter,
  category: categoryRouter,
  brand: brandRouter,
  machineModel: machineModelRouter,
  quote: quoteRouter,
  search: searchRouter,
  import: importRouter,
});

export type AppRouter = typeof appRouter;
