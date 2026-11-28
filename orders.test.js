// Unit tests for ADMIN-03 (order management). Run with:  node orders.test.js

const assert = require("assert");
const Orders = require("./orders.js");

const order = (num, status, totalCents) => ({
  orderNumber: num,
  placedAt: "2026-11-27T20:00:00.000Z",
  items: [{ id: "espresso-machine-1", name: "Espresso Machine No. 01", priceCents: 24999, quantity: 1 }],
  totals: { subtotalCents: 0, taxCents: 0, shippingCents: 0, totalCents },
  shipTo: { fullName: "Leane David", city: "Waterloo", province: "ON" },
  status,
});
const orders = [order("EE-AAA1", "Placed", 28249), order("EE-BBB2", "Shipped", 18079), order("EE-CCC3", "Cancelled", 10000)];
const NOW = new Date("2026-11-27T21:00:00.000Z");

const tests = {
  "find an order by number (case-insensitive)": () => {
    assert.strictEqual(Orders.findOrder(orders, "ee-bbb2").orderNumber, "EE-BBB2");
    assert.strictEqual(Orders.findOrder(orders, "  EE-AAA1 ").orderNumber, "EE-AAA1");
    assert.strictEqual(Orders.findOrder(orders, "EE-NOPE"), null);
  },

  "admin updates an order status": () => {
    const after = Orders.updateOrderStatus(orders, "EE-AAA1", "Shipped", NOW);
    assert.strictEqual(after[0].status, "Shipped");
    assert.strictEqual(after[1].status, "Shipped", "other orders unchanged");
    assert.strictEqual(orders[0].status, "Placed", "original list must not change");
  },

  "status changes are logged with time": () => {
    const after = Orders.updateOrderStatus(orders, "EE-AAA1", "Shipped", NOW);
    assert.deepStrictEqual(after[0].statusHistory.map((h) => h.status), ["Placed", "Shipped"]);
    assert.strictEqual(after[0].statusHistory[1].at, NOW.toISOString());
  },

  "unknown status or order is rejected": () => {
    assert.throws(() => Orders.updateOrderStatus(orders, "EE-AAA1", "Lost"));
    assert.throws(() => Orders.updateOrderStatus(orders, "EE-NOPE", "Shipped"));
  },

  "filter orders by status": () => {
    assert.strictEqual(Orders.filterOrdersByStatus(orders, "All").length, 3);
    assert.strictEqual(Orders.filterOrdersByStatus(orders, "Shipped").length, 1);
    assert.strictEqual(Orders.filterOrdersByStatus(orders, "Delivered").length, 0);
  },

  "summary counts statuses and excludes cancelled from revenue": () => {
    const s = Orders.summarizeOrders(orders);
    assert.strictEqual(s.total, 3);
    assert.strictEqual(s.Placed, 1);
    assert.strictEqual(s.Cancelled, 1);
    assert.strictEqual(s.revenueCents, 28249 + 18079);
  },

  "no orders gives an empty summary": () => {
    const s = Orders.summarizeOrders([]);
    assert.strictEqual(s.total, 0);
    assert.strictEqual(s.revenueCents, 0);
  },
};

let passed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log("PASS  " + name); passed++; }
  catch (e) { console.log("FAIL  " + name + "\n      " + e.message); }
}
console.log(`\n${passed}/${Object.keys(tests).length} tests passed`);
process.exitCode = passed === Object.keys(tests).length ? 0 : 1;
