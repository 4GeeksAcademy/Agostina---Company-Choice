import {
  calculateShippingCost,
  calculateTotalInventoryValue,
  countProductsByCategory,
  filterLowStockProducts,
  filterProductsByWarehouse,
  findProductBySKU,
  findTopCarriers,
  groupShipmentsByStatus,
  sampleCarriers,
  sampleProducts,
  sampleShipments,
  sampleShipment,
  selectBestCarrier,
  sortProductsByStock,
  validateProduct,
} from "./dist/index.js";

const operationSelect = document.querySelector("#operation");
const warehouseField = document.querySelector("#warehouse-field");
const skuField = document.querySelector("#sku-field");
const resultElement = document.querySelector("#result");
const resultCount = document.querySelector("#result-count");
const runStatus = document.querySelector("#run-status");

const operations = {
  "low-stock": () => filterLowStockProducts(sampleProducts),
  warehouse: () => filterProductsByWarehouse(sampleProducts, document.querySelector("#warehouse").value),
  "sort-stock": () => sortProductsByStock(sampleProducts, "asc"),
  "find-sku": () => findProductBySKU(sampleProducts, document.querySelector("#sku").value),
  "shipping-cost": () => {
    const product = findProductBySKU(sampleProducts, sampleShipment.sku);
    const carrier = sampleCarriers.find(({ name }) => name === "SEUR");
    return { carrier: carrier.name, costUSD: calculateShippingCost(sampleShipment, product, carrier) };
  },
  "best-carrier": () => selectBestCarrier(sampleCarriers, sampleShipment, findProductBySKU(sampleProducts, sampleShipment.sku)),
  "category-count": () => countProductsByCategory(sampleProducts),
  "inventory-value": () => ({ totalValueUSD: calculateTotalInventoryValue(sampleProducts) }),
  "shipment-status": () => groupShipmentsByStatus(sampleShipments),
  "top-carriers": () => findTopCarriers(sampleShipments, 3),
  "validate-product": () => validateProduct(sampleProducts[0]),
};

function updateParameters() {
  const operation = operationSelect.value;
  warehouseField.hidden = operation !== "warehouse";
  skuField.hidden = operation !== "find-sku";
}

function runOperation() {
  try {
    const value = operations[operationSelect.value]();
    resultElement.textContent = JSON.stringify(value, null, 2);
    resultCount.textContent = Array.isArray(value)
      ? `${value.length} result${value.length === 1 ? "" : "s"}`
      : value === null
        ? "No match"
        : "Complete";
    runStatus.textContent = "Operation completed";
  } catch (error) {
    resultElement.textContent = error instanceof Error ? error.message : "Operation failed";
    resultCount.textContent = "Error";
    runStatus.textContent = "Operation failed";
  }
}

operationSelect.addEventListener("change", updateParameters);
document.querySelector("#run-operation").addEventListener("click", runOperation);
updateParameters();
runOperation();
