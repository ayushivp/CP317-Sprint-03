/*
 * ADMIN-03: Order management
 * The Espresso Edit - CP317A Group 28, Sprint 3
 *
 * Checkout (cart/checkout.html) saves every order to "espresso-edit-orders",
 * newest first, with status "Placed". This file reads that list and lets the
 * admin change an order's status. Order tracking (CUST-03) can use the same
 * functions to look an order up by number.
 */

const ORDERS_KEY = "espresso-edit-orders";
const ORDER_STATUSES = ["Placed", "Processing", "Shipped", "Delivered", "Cancelled"];

// ---------- Pure functions (tested in orders.test.js)

function findOrder(orders, orderNumber) {
  const wanted = String(orderNumber || "").trim().toUpperCase();
  return (orders || []).find((o) => String(o.orderNumber).toUpperCase() === wanted) || null;
}

// Returns a NEW list with one order's status changed (and the change logged).
function updateOrderStatus(orders, orderNumber, newStatus, now = new Date()) {
  if (!ORDER_STATUSES.includes(newStatus)) {
    throw new Error("Unknown status: " + newStatus);
  }
  if (!findOrder(orders, orderNumber)) {
    throw new Error("Order not found: " + orderNumber);
  }
  return orders.map((o) => {
    if (o.orderNumber !== findOrder(orders, orderNumber).orderNumber) return { ...o };
    const history = Array.isArray(o.statusHistory)
      ? o.statusHistory
      : [{ status: o.status || "Placed", at: o.placedAt }];
    return {
      ...o,
      status: newStatus,
      statusHistory: [...history, { status: newStatus, at: now.toISOString() }],
    };
  });
}

function filterOrdersByStatus(orders, status) {
  if (!status || status === "All") return [...(orders || [])];
  return (orders || []).filter((o) => (o.status || "Placed") === status);
}

// { total, Placed: n, Shipped: n, ... , revenueCents }  (cancelled orders not counted as revenue)
function summarizeOrders(orders) {
  const summary = { total: (orders || []).length, revenueCents: 0 };
  ORDER_STATUSES.forEach((s) => { summary[s] = 0; });
  (orders || []).forEach((o) => {
    const status = o.status || "Placed";
    summary[status] = (summary[status] || 0) + 1;
    if (status !== "Cancelled" && o.totals) summary.revenueCents += o.totals.totalCents;
  });
  return summary;
}

// ---------- Browser storage helpers

function loadOrders() {
  try {
    const saved = JSON.parse(localStorage.getItem(ORDERS_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (e) {
    return [];
  }
}

function saveOrders(orders) {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  } catch (e) { /* storage unavailable */ }
}

const Orders = {
  ORDERS_KEY, ORDER_STATUSES,
  findOrder, updateOrderStatus, filterOrdersByStatus, summarizeOrders,
  loadOrders, saveOrders,
};

if (typeof window !== "undefined") window.Orders = Orders;
if (typeof module !== "undefined" && module.exports) module.exports = Orders;
