const assert = require("node:assert/strict");
const test = require("node:test");
const {
  binarySearchProductByWeight,
  calculateAverageShipmentDistance,
  calculateShippingCost,
  calculateTotalInventoryValue,
  countProductsByCategory,
  filterByCriteria,
  filterLowStockProducts,
  filterProductsByCategory,
  filterProductsByWarehouse,
  findMaximumBy,
  findMinimumBy,
  findProductBySKU,
  findShipmentById,
  findTopCarriers,
  groupShipmentsByStatus,
  sampleCarriers,
  sampleProducts,
  sampleShipment,
  sampleShipments,
  scoreCarrierForShipment,
  selectBestCarrier,
  sortByCriteria,
  sortCarriersByReliability,
  sortProductsByStock,
  validateCarrier,
  validateProduct,
  validateShipment,
} = require("../dist/index.js");

test("collection filters use official sample data and retain matching records", () => {
  assert.deepEqual(filterProductsByWarehouse(sampleProducts, "Los Angeles").map(({ sku }) => sku), [
    "SHOE-BLK-42",
    "PERFUME-COCO-50",
  ]);
  assert.deepEqual(filterProductsByCategory(sampleProducts, "Electronics").map(({ sku }) => sku), [
    "LAPTOP-DELL-15",
  ]);
  assert.deepEqual(filterLowStockProducts(sampleProducts).map(({ sku }) => sku), ["LAPTOP-DELL-15"]);
  const atThreshold = { ...sampleProducts[0], sku: "TEST-THRESHOLD", stockQuantity: 20, minStockThreshold: 20 };
  assert.deepEqual(filterLowStockProducts([atThreshold]), [atThreshold]);
  assert.deepEqual(filterProductsByWarehouse([], "Zaragoza"), []);
  assert.deepEqual(filterProductsByCategory([], "Home"), []);
  assert.deepEqual(filterLowStockProducts([]), []);
});

test("sort functions order without mutating their inputs", () => {
  const products = [...sampleProducts];
  const carriers = [...sampleCarriers];
  assert.deepEqual(sortProductsByStock(products, "asc").map(({ stockQuantity }) => stockQuantity), [8, 45, 120]);
  assert.deepEqual(sortProductsByStock(products, "desc").map(({ stockQuantity }) => stockQuantity), [120, 45, 8]);
  assert.deepEqual(sortCarriersByReliability(carriers, "desc").map(({ name }) => name), [
    "DHL Express",
    "SEUR",
    "UPS",
  ]);
  assert.deepEqual(sortCarriersByReliability(carriers, "asc").map(({ name }) => name), [
    "UPS",
    "SEUR",
    "DHL Express",
  ]);
  assert.deepEqual(sortProductsByStock([], "asc"), []);
  assert.deepEqual(sortCarriersByReliability([], "asc"), []);
  assert.deepEqual(products, sampleProducts);
  assert.deepEqual(carriers, sampleCarriers);
});

test("generic helpers combine filters, compare multiple keys, and find extrema", () => {
  const matching = filterByCriteria(sampleProducts, [
    (product) => product.warehouse === "Los Angeles",
    (product) => product.stockQuantity > 50,
  ]);
  assert.deepEqual(matching.map(({ sku }) => sku), ["PERFUME-COCO-50"]);

  const sorted = sortByCriteria(sampleProducts, [
    (left, right) => left.category.localeCompare(right.category),
    (left, right) => left.stockQuantity - right.stockQuantity,
  ]);
  assert.deepEqual(sorted.map(({ sku }) => sku), [
    "PERFUME-COCO-50",
    "LAPTOP-DELL-15",
    "SHOE-BLK-42",
  ]);
  assert.equal(findMinimumBy(sampleProducts, (product) => product.stockQuantity).sku, "LAPTOP-DELL-15");
  assert.equal(findMaximumBy(sampleProducts, (product) => product.stockQuantity).sku, "PERFUME-COCO-50");
  assert.equal(findMinimumBy([], (value) => value), null);
  assert.equal(findMaximumBy([], (value) => value), null);
});

test("search functions find records and handle misses", () => {
  assert.equal(findProductBySKU(sampleProducts, "laptop-dell-15"), sampleProducts[1]);
  assert.equal(findProductBySKU(sampleProducts, "missing"), null);
  assert.equal(findProductBySKU([], "missing"), null);
  assert.equal(findShipmentById(sampleShipments, "SH-2024-8821"), sampleShipment);
  assert.equal(findShipmentById([], "missing"), null);

  const sorted = [...sampleProducts].sort((left, right) => left.weightKg - right.weightKg);
  assert.equal(binarySearchProductByWeight(sorted, 2.3), 2);
  assert.equal(binarySearchProductByWeight(sorted, 1), -1);
  assert.equal(binarySearchProductByWeight([], 1), -1);
});

test("shipping cost applies each official priority surcharge and rounds to cents", () => {
  const laptop = sampleProducts[1];
  const seur = sampleCarriers[1];
  assert.equal(calculateShippingCost({ ...sampleShipment, priority: "Standard" }, laptop, seur), 35.55);
  assert.equal(calculateShippingCost({ ...sampleShipment, priority: "Express" }, laptop, seur), 46.22);
  assert.equal(calculateShippingCost({ ...sampleShipment, priority: "Same-day" }, laptop, seur), 56.88);
});

test("carrier scoring and selection use suitability threshold and lowest eligible cost", () => {
  const laptop = sampleProducts[1];
  assert.equal(scoreCarrierForShipment(sampleCarriers[1], sampleShipment, laptop), 97.6);
  assert.equal(scoreCarrierForShipment(sampleCarriers[2], sampleShipment, laptop), 98.5);
  assert.deepEqual(selectBestCarrier(sampleCarriers, sampleShipment, laptop), {
    carrier: sampleCarriers[0],
    score: 76.4,
    cost: 30.89,
  });
  assert.equal(selectBestCarrier([], sampleShipment, laptop), null);

  const unsuitableCarrier = {
    ...sampleCarriers[0],
    operatesIn: ["United States"],
    acceptsPriority: [],
    handlesFragile: false,
    maxWeightKg: 0.1,
    onTimeRate: 0,
  };
  assert.equal(selectBestCarrier([unsuitableCarrier], sampleShipment, laptop), null);
});

test("aggregations include all categories and statuses and handle empty inputs", () => {
  assert.deepEqual(countProductsByCategory(sampleProducts), {
    Fashion: 1,
    Electronics: 1,
    Cosmetics: 1,
    Home: 0,
    Other: 0,
  });
  assert.deepEqual(countProductsByCategory([]), {
    Fashion: 0,
    Electronics: 0,
    Cosmetics: 0,
    Home: 0,
    Other: 0,
  });
  assert.equal(calculateTotalInventoryValue(sampleProducts), 16975);
  assert.equal(calculateTotalInventoryValue([]), 0);
  assert.equal(calculateAverageShipmentDistance(sampleShipments), 320);
  assert.equal(calculateAverageShipmentDistance([]), 0);

  const grouped = groupShipmentsByStatus(sampleShipments);
  assert.deepEqual(Object.keys(grouped), ["Pending", "Assigned", "In transit", "Delivered", "Failed"]);
  assert.deepEqual(grouped.Pending, [sampleShipment]);
  assert.deepEqual(groupShipmentsByStatus([]).Delivered, []);
});

test("top carriers ignore null values and limit the ranked results", () => {
  const assignedShipments = [
    { ...sampleShipment, id: "SH-1", carrier: "UPS" },
    { ...sampleShipment, id: "SH-2", carrier: "SEUR" },
    { ...sampleShipment, id: "SH-3", carrier: "UPS" },
    { ...sampleShipment, id: "SH-4", carrier: null },
  ];
  assert.deepEqual(findTopCarriers(assignedShipments, 2), [
    { carrier: "UPS", count: 2 },
    { carrier: "SEUR", count: 1 },
  ]);
  assert.deepEqual(findTopCarriers(assignedShipments, 0), []);
  assert.deepEqual(findTopCarriers([], 3), []);
});

test("validators accept official examples and report invalid boundaries", () => {
  assert.deepEqual(validateProduct(sampleProducts[0]), { valid: true, errors: [] });
  assert.deepEqual(validateShipment(sampleShipment), { valid: true, errors: [] });
  assert.deepEqual(validateCarrier(sampleCarriers[0]), { valid: true, errors: [] });
  assert.equal(validateProduct(null).valid, false);
  assert.equal(validateProduct({ ...sampleProducts[0], dimensions: null }).valid, false);
  assert.equal(validateShipment({ ...sampleShipment, destination: null }).valid, false);
  assert.equal(validateCarrier({ ...sampleCarriers[0], operatesIn: null }).valid, false);

  const invalidProduct = {
    ...sampleProducts[0],
    sku: " ",
    weightKg: 101,
    dimensions: { ...sampleProducts[0].dimensions, lengthCm: 201 },
    stockQuantity: -1,
    minStockThreshold: -1,
    unitCostUSD: 0,
  };
  assert.equal(validateProduct(invalidProduct).valid, false);
  assert.ok(validateProduct(invalidProduct).errors.length >= 6);

  const invalidShipment = {
    ...sampleShipment,
    quantity: 0,
    declaredValueUSD: 0,
    destination: { ...sampleShipment.destination, distanceKm: -1 },
  };
  assert.deepEqual(validateShipment(invalidShipment).errors, [
    "quantity must be greater than 0",
    "declaredValueUSD must be greater than 0",
    "distanceKm must be at least 0",
  ]);

  const invalidCarrier = {
    ...sampleCarriers[0],
    baseRateUSD: -1,
    avgDeliveryDays: 0,
    onTimeRate: 101,
    maxWeightKg: 0,
    operatesIn: [],
  };
  assert.equal(validateCarrier(invalidCarrier).valid, false);
  assert.ok(validateCarrier(invalidCarrier).errors.length >= 5);
});
