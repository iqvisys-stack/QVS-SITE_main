import { relations } from "drizzle-orm";
import {
  categories,
  brands,
  machineModels,
  products,
  productMachineCompatibilities,
  quoteRequests,
  quoteItems,
} from "./schema";

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const brandsRelations = relations(brands, ({ many }) => ({
  products: many(products),
  machineModels: many(machineModels),
}));

export const machineModelsRelations = relations(machineModels, ({ one, many }) => ({
  brand: one(brands, { fields: [machineModels.brandId], references: [brands.id] }),
  compatibilities: many(productMachineCompatibilities),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
  brand: one(brands, { fields: [products.brandId], references: [brands.id] }),
  compatibilities: many(productMachineCompatibilities),
}));

export const productMachineCompatibilitiesRelations = relations(
  productMachineCompatibilities,
  ({ one }) => ({
    product: one(products, {
      fields: [productMachineCompatibilities.productId],
      references: [products.id],
    }),
    machineModel: one(machineModels, {
      fields: [productMachineCompatibilities.machineModelId],
      references: [machineModels.id],
    }),
  })
);

export const quoteRequestsRelations = relations(quoteRequests, ({ many }) => ({
  items: many(quoteItems),
}));

export const quoteItemsRelations = relations(quoteItems, ({ one }) => ({
  quote: one(quoteRequests, { fields: [quoteItems.quoteId], references: [quoteRequests.id] }),
  product: one(products, { fields: [quoteItems.productId], references: [products.id] }),
}));
