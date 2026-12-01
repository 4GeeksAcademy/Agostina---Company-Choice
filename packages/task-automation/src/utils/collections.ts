import type { Carrier, Product, ProductCategory, WarehouseLocation } from "../types/index.js";

export function filterByCriteria<T>(items: T[], predicates: Array<(item: T) => boolean>): T[] {
  return items.filter((item) => predicates.every((predicate) => predicate(item)));
}

export function sortByCriteria<T>(items: T[], comparators: Array<(left: T, right: T) => number>): T[] {
  return [...items].sort((left, right) => {
    for (const compare of comparators) {
      const result = compare(left, right);
      if (result !== 0) return result;
    }
    return 0;
  });
}

export function findMinimumBy<T>(items: T[], selector: (item: T) => number): T | null {
  if (items.length === 0) return null;
  return items.reduce((minimum, item) => (selector(item) < selector(minimum) ? item : minimum));
}

export function findMaximumBy<T>(items: T[], selector: (item: T) => number): T | null {
  if (items.length === 0) return null;
  return items.reduce((maximum, item) => (selector(item) > selector(maximum) ? item : maximum));
}

export function filterProductsByWarehouse(products: Product[], warehouse: WarehouseLocation): Product[] {
  return products.filter((product) => product.warehouse === warehouse);
}

export function filterProductsByCategory(products: Product[], category: ProductCategory): Product[] {
  return products.filter((product) => product.category === category);
}

export function filterLowStockProducts(products: Product[]): Product[] {
  return products.filter((product) => product.stockQuantity <= product.minStockThreshold);
}

export function sortProductsByStock(products: Product[], order: "asc" | "desc"): Product[] {
  const direction = order === "asc" ? 1 : -1;
  return [...products].sort((left, right) => direction * (left.stockQuantity - right.stockQuantity));
}

export function sortCarriersByReliability(carriers: Carrier[], order: "asc" | "desc"): Carrier[] {
  const direction = order === "asc" ? 1 : -1;
  return [...carriers].sort((left, right) => direction * (left.onTimeRate - right.onTimeRate));
}
