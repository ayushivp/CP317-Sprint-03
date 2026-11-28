/*
 * ADMIN-02: Inventory management
 * The Espresso Edit - CP317A Group 28, Sprint 3
 *
 * Stock is kept as a `stock` number on each product in the shared product
 * list that admin.html (ADMIN-01) saves under "espresso-edit-products".
 * The storefront, cart and checkout all read stock from here.
 */

const INVENTORY_PRODUCTS_KEY = "espresso-edit-products";
const DEFAULT_STOCK = 10;   // used for products that have no stock set yet
const LOW_STOCK_LEVEL = 3;  // at or below this, shown as "Low stock"

// ---------- Pure functions (tested in inventory.test.js)

function stockOf(product) {
  return product && Number.isInteger(product.stock) && product.stock >= 0
    ? product.stock
    : DEFAULT_STOCK;
}

function stockStatus(stock) {
  if (stock <= 0) return "Out of stock";
  if (stock <= LOW_STOCK_LEVEL) return "Low stock";
  return "In stock";
}

// How many more of this product can go in the cart.
function availableToAdd(product, cartItems) {
  const inCart = (cartItems || [])
    .filter((item) => item.id === product.id)
    .reduce((sum, item) => sum + item.quantity, 0);
  return Math.max(0, stockOf(product) - inCart);
}

// Returns a list of problems, e.g. [{ id, name, wanted, available }].
// An empty list means every cart item is in stock.
function checkCartStock(cartItems, products) {
  const problems = [];
  (cartItems || []).forEach((item) => {
    const product = products.find((p) => p.id === item.id);
    const available = product ? stockOf(product) : 0;
    if (item.quantity > available) {
      problems.push({ id: item.id, name: item.name, wanted: item.quantity, available });
    }
  });
  return problems;
}

// Returns a NEW product list with stock lowered by the ordered quantities.
function reduceStockForOrder(products, orderItems) {
  return products.map((product) => {
    const ordered = (orderItems || [])
      .filter((item) => item.id === product.id)
      .reduce((sum, item) => sum + item.quantity, 0);
    if (ordered === 0) return { ...product };
    return { ...product, stock: Math.max(0, stockOf(product) - ordered) };
  });
}

// Returns a NEW product list with one product's stock set.
function setProductStock(products, productId, stock) {
  if (!Number.isInteger(stock) || stock < 0) {
    throw new Error("Stock must be a whole number, 0 or more.");
  }
  return products.map((p) => (p.id === productId ? { ...p, stock } : { ...p }));
}

// ---------- Browser storage helpers

function loadInventoryProducts() {
  try {
    const saved = JSON.parse(localStorage.getItem(INVENTORY_PRODUCTS_KEY));
    if (Array.isArray(saved)) return saved;
  } catch (e) { /* fall through */ }
  // Nothing saved yet: use the storefront's built-in list if it's on the page.
  return typeof products !== "undefined" && Array.isArray(products) ? products : [];
}

function saveInventoryProducts(list) {
  try {
    localStorage.setItem(INVENTORY_PRODUCTS_KEY, JSON.stringify(list));
  } catch (e) { /* storage unavailable */ }
}

const Inventory = {
  DEFAULT_STOCK, LOW_STOCK_LEVEL,
  stockOf, stockStatus, availableToAdd, checkCartStock, reduceStockForOrder, setProductStock,
  loadInventoryProducts, saveInventoryProducts,
};

if (typeof window !== "undefined") window.Inventory = Inventory;
if (typeof module !== "undefined" && module.exports) module.exports = Inventory;
