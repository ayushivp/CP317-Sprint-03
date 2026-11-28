// Unit tests for ADMIN-02 (inventory). Run with:  node inventory.test.js

const assert = require("assert");
const Inv = require("./inventory.js");

const machine1 = { id: "espresso-machine-1", name: "Espresso Machine No. 01", priceCents: 24999, stock: 5 };
const machine2 = { id: "espresso-machine-2", name: "Espresso Machine No. 02", priceCents: 15999, stock: 0 };
const noStockSet = { id: "grinder-1", name: "Grinder", priceCents: 9999 };
const products = [machine1, machine2, noStockSet];

const tests = {
  "products without a stock value get the default (10)": () => {
    assert.strictEqual(Inv.stockOf(noStockSet), 10);
    assert.strictEqual(Inv.stockOf(machine1), 5);
  },

  "stock status: in stock, low, out": () => {
    assert.strictEqual(Inv.stockStatus(10), "In stock");
    assert.strictEqual(Inv.stockStatus(3), "Low stock");
    assert.strictEqual(Inv.stockStatus(0), "Out of stock");
  },

  "available to add takes the cart into account": () => {
    assert.strictEqual(Inv.availableToAdd(machine1, []), 5);
    assert.strictEqual(Inv.availableToAdd(machine1, [{ id: "espresso-machine-1", quantity: 4 }]), 1);
    assert.strictEqual(Inv.availableToAdd(machine1, [{ id: "espresso-machine-1", quantity: 5 }]), 0);
    assert.strictEqual(Inv.availableToAdd(machine2, []), 0);
  },

  "cart within stock has no problems": () => {
    assert.deepStrictEqual(Inv.checkCartStock([{ id: "espresso-machine-1", name: "M1", quantity: 5 }], products), []);
  },

  "cart over stock is reported": () => {
    const problems = Inv.checkCartStock([
      { id: "espresso-machine-1", name: "M1", quantity: 6 },
      { id: "espresso-machine-2", name: "M2", quantity: 1 },
    ], products);
    assert.strictEqual(problems.length, 2);
    assert.deepStrictEqual(problems[0], { id: "espresso-machine-1", name: "M1", wanted: 6, available: 5 });
  },

  "product deleted by admin counts as unavailable": () => {
    const problems = Inv.checkCartStock([{ id: "gone", name: "Old item", quantity: 1 }], products);
    assert.strictEqual(problems[0].available, 0);
  },

  "placing an order reduces stock": () => {
    const after = Inv.reduceStockForOrder(products, [
      { id: "espresso-machine-1", quantity: 2 },
      { id: "grinder-1", quantity: 1 },
    ]);
    assert.strictEqual(after[0].stock, 3);
    assert.strictEqual(after[2].stock, 9);
    assert.strictEqual(after[1].stock, 0);
    assert.strictEqual(products[0].stock, 5, "original list must not change");
  },

  "admin can set stock; invalid values rejected": () => {
    const after = Inv.setProductStock(products, "espresso-machine-2", 8);
    assert.strictEqual(after[1].stock, 8);
    assert.throws(() => Inv.setProductStock(products, "espresso-machine-2", -1));
    assert.throws(() => Inv.setProductStock(products, "espresso-machine-2", 2.5));
  },
};

let passed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log("PASS  " + name); passed++; }
  catch (e) { console.log("FAIL  " + name + "\n      " + e.message); }
}
console.log(`\n${passed}/${Object.keys(tests).length} tests passed`);
process.exitCode = passed === Object.keys(tests).length ? 0 : 1;
