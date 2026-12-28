import type {
  Carrier,
  Product,
  ProductCategory,
  Shipment,
  ShipmentStatus,
} from "../types/index.js";

function roundToTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculateShippingCost(shipment: Shipment, product: Product, carrier: Carrier): number {
  const baseCost =
    carrier.baseRateUSD +
    product.weightKg * carrier.ratePerKgUSD * shipment.quantity +
    shipment.destination.distanceKm * carrier.ratePerKmUSD;
  const priorityMultiplier =
    shipment.priority === "Express" ? 1.3 : shipment.priority === "Same-day" ? 1.6 : 1;

  // Apply the priority surcharge to the combined base, weight, and distance cost.
  return roundToTwoDecimals(baseCost * priorityMultiplier);
}

export function scoreCarrierForShipment(carrier: Carrier, shipment: Shipment, product: Product): number {
  // These components follow the official 20/20/15/15/30-point scoring rubric.
  const countryScore = carrier.operatesIn.includes(shipment.destination.country) ? 20 : 0;
  const weightScore = product.weightKg * shipment.quantity <= carrier.maxWeightKg ? 20 : 0;
  const priorityScore = carrier.acceptsPriority.includes(shipment.priority) ? 15 : 0;
  const fragileScore = !product.isFragile || carrier.handlesFragile ? 15 : 0;
  const reliabilityScore = carrier.onTimeRate * 0.3;

  return roundToTwoDecimals(countryScore + weightScore + priorityScore + fragileScore + reliabilityScore);
}

export function selectBestCarrier(
  carriers: Carrier[],
  shipment: Shipment,
  product: Product,
): { carrier: Carrier; score: number; cost: number } | null {
  let best: { carrier: Carrier; score: number; cost: number } | null = null;

  for (const carrier of carriers) {
    const score = scoreCarrierForShipment(carrier, shipment, product);
    if (score < 50) continue;

    const cost = calculateShippingCost(shipment, product, carrier);
    if (best === null || cost < best.cost) best = { carrier, score, cost };
  }

  return best;
}

export function countProductsByCategory(products: Product[]): Record<ProductCategory, number> {
  const counts: Record<ProductCategory, number> = {
    Fashion: 0,
    Electronics: 0,
    Cosmetics: 0,
    Home: 0,
    Other: 0,
  };

  for (const product of products) counts[product.category] += 1;
  return counts;
}

export function calculateTotalInventoryValue(products: Product[]): number {
  const total = products.reduce((sum, product) => sum + product.stockQuantity * product.unitCostUSD, 0);
  return roundToTwoDecimals(total);
}

export function calculateAverageShipmentDistance(shipments: Shipment[]): number {
  if (shipments.length === 0) return 0;
  const totalDistance = shipments.reduce((sum, shipment) => sum + shipment.destination.distanceKm, 0);
  return roundToTwoDecimals(totalDistance / shipments.length);
}

export function groupShipmentsByStatus(shipments: Shipment[]): Record<ShipmentStatus, Shipment[]> {
  const groups: Record<ShipmentStatus, Shipment[]> = {
    Pending: [],
    Assigned: [],
    "In transit": [],
    Delivered: [],
    Failed: [],
  };

  for (const shipment of shipments) groups[shipment.status].push(shipment);
  return groups;
}

export function findTopCarriers(shipments: Shipment[], topN: number): Array<{ carrier: string; count: number }> {
  if (topN <= 0) return [];

  const counts = new Map<string, number>();
  for (const shipment of shipments) {
    if (shipment.carrier === null) continue;
    counts.set(shipment.carrier, (counts.get(shipment.carrier) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([carrier, count]) => ({ carrier, count }))
    .sort((left, right) => right.count - left.count)
    .slice(0, topN);
}
