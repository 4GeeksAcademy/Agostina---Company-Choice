import type { Carrier, Product, Shipment } from "../types/index.js";

export function validateProduct(product: Product): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (product === null || typeof product !== "object") {
    return { valid: false, errors: ["product must be an object"] };
  }

  if (typeof product.sku !== "string" || product.sku.trim() === "") errors.push("sku must not be empty");
  if (!Number.isFinite(product.weightKg) || product.weightKg <= 0 || product.weightKg > 100) {
    errors.push("weightKg must be greater than 0 and at most 100");
  }

  if (product.dimensions === null || typeof product.dimensions !== "object") {
    errors.push("dimensions must be an object");
  } else {
    for (const dimension of ["lengthCm", "widthCm", "heightCm"] as const) {
      const value = product.dimensions[dimension];
      if (!Number.isFinite(value) || value <= 0 || value > 200) {
        errors.push(`${dimension} must be greater than 0 and at most 200`);
      }
    }
  }

  if (!Number.isFinite(product.stockQuantity) || product.stockQuantity < 0) {
    errors.push("stockQuantity must be at least 0");
  }
  if (!Number.isFinite(product.minStockThreshold) || product.minStockThreshold < 0) {
    errors.push("minStockThreshold must be at least 0");
  }
  if (!Number.isFinite(product.unitCostUSD) || product.unitCostUSD <= 0) {
    errors.push("unitCostUSD must be greater than 0");
  }

  return { valid: errors.length === 0, errors };
}

export function validateShipment(shipment: Shipment): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (shipment === null || typeof shipment !== "object") {
    return { valid: false, errors: ["shipment must be an object"] };
  }

  if (!Number.isFinite(shipment.quantity) || shipment.quantity <= 0) {
    errors.push("quantity must be greater than 0");
  }
  if (!Number.isFinite(shipment.declaredValueUSD) || shipment.declaredValueUSD <= 0) {
    errors.push("declaredValueUSD must be greater than 0");
  }
  if (
    !shipment.destination ||
    !Number.isFinite(shipment.destination.distanceKm) ||
    shipment.destination.distanceKm < 0
  ) {
    errors.push("distanceKm must be at least 0");
  }

  return { valid: errors.length === 0, errors };
}

export function validateCarrier(carrier: Carrier): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (carrier === null || typeof carrier !== "object") {
    return { valid: false, errors: ["carrier must be an object"] };
  }

  const rates: Array<[string, number]> = [
    ["baseRateUSD", carrier.baseRateUSD],
    ["ratePerKgUSD", carrier.ratePerKgUSD],
    ["ratePerKmUSD", carrier.ratePerKmUSD],
  ];

  for (const [field, value] of rates) {
    if (!Number.isFinite(value) || value < 0) errors.push(`${field} must be at least 0`);
  }
  if (!Number.isFinite(carrier.avgDeliveryDays) || carrier.avgDeliveryDays <= 0) {
    errors.push("avgDeliveryDays must be greater than 0");
  }
  if (!Number.isFinite(carrier.onTimeRate) || carrier.onTimeRate < 0 || carrier.onTimeRate > 100) {
    errors.push("onTimeRate must be between 0 and 100");
  }
  if (!Number.isFinite(carrier.maxWeightKg) || carrier.maxWeightKg <= 0) {
    errors.push("maxWeightKg must be greater than 0");
  }
  if (!Array.isArray(carrier.operatesIn) || carrier.operatesIn.length < 1) {
    errors.push("operatesIn must contain at least 1 country");
  }

  return { valid: errors.length === 0, errors };
}
