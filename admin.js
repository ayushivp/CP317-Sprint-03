const PRODUCTS_KEY = "espresso-edit-products";

const defaultProducts = [
  {
    id: "espresso-machine-1",
    name: "Espresso Machine No. 01",
    category: "machines",
    categoryLabel: "ESPRESSO MACHINE",
    priceCents: 24999,
    image: "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=900&q=85",
    tag: "THE FIRST EDIT"
  },
  {
    id: "espresso-machine-2",
    name: "Espresso Machine No. 02",
    category: "machines",
    categoryLabel: "ESPRESSO MACHINE",
    priceCents: 15999,
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85",
    tag: "THE SECOND EDIT"
  }
];

function getProducts() {
  const saved = localStorage.getItem(PRODUCTS_KEY);

  if (saved === null) {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(defaultProducts));
    return [...defaultProducts];
  }

  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [...defaultProducts];
  } catch {
    return [...defaultProducts];
  }
}

function saveProducts(products) {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

function renderAdminProducts() {
  const list = document.getElementById("admin-product-list");
  const products = getProducts();

  list.innerHTML = "";

  if (products.length === 0) {
    list.textContent = "No products in the catalogue.";
    return;
  }

  products.forEach(product => {
    const item = document.createElement("div");
    item.style.padding = "16px";
    item.style.marginBottom = "12px";
    item.style.border = "1px solid #ccc";

    const details = document.createElement("p");
    details.textContent =
      `${product.name} | ${product.categoryLabel} | $${(product.priceCents / 100).toFixed(2)}`;

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "EDIT";
    editButton.addEventListener("click", () => editProduct(product.id));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "DELETE";
    deleteButton.style.marginLeft = "10px";
    deleteButton.addEventListener("click", () => deleteProduct(product.id));

    item.append(details, editButton, deleteButton);
    list.appendChild(item);
  });
}

function resetForm() {
  document.getElementById("product-form").reset();
  document.getElementById("edit-product-id").value = "";
  document.getElementById("save-product").textContent = "ADD PRODUCT";
}

function editProduct(id) {
  const product = getProducts().find(item => item.id === id);

  if (!product) return;

  document.getElementById("edit-product-id").value = product.id;
  document.getElementById("admin-name").value = product.name;
  document.getElementById("admin-category").value = product.category;
  document.getElementById("admin-price").value = (product.priceCents / 100).toFixed(2);
  document.getElementById("admin-image").value = product.image;
  document.getElementById("admin-tag").value = product.tag;

  document.getElementById("save-product").textContent = "UPDATE PRODUCT";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteProduct(id) {
  if (!confirm("Are you sure you want to delete this product?")) return;

  const products = getProducts().filter(item => item.id !== id);

  saveProducts(products);
  renderAdminProducts();

  document.getElementById("admin-message").textContent = "Product deleted.";
}

document.getElementById("product-form").addEventListener("submit", event => {
  event.preventDefault();

  const id = document.getElementById("edit-product-id").value;
  const name = document.getElementById("admin-name").value.trim();
  const category = document.getElementById("admin-category").value;
  const price = Number(document.getElementById("admin-price").value);
  const image = document.getElementById("admin-image").value.trim();
  const tag = document.getElementById("admin-tag").value.trim();

  if (!name || !image || !tag || !Number.isFinite(price) || price <= 0) {
    document.getElementById("admin-message").textContent = "Please enter valid product details.";
    return;
  }

  const categoryLabels = {
    machines: "ESPRESSO MACHINE",
    grinders: "GRINDER",
    accessories: "ACCESSORY"
  };

  const products = getProducts();

  const product = {
    id: id || `product-${Date.now()}`,
    name,
    category,
    categoryLabel: categoryLabels[category],
    priceCents: Math.round(price * 100),
    image,
    tag
  };

  const updatedProducts = id
    ? products.map(item => item.id === id ? product : item)
    : [...products, product];

  saveProducts(updatedProducts);
  resetForm();
  renderAdminProducts();

  document.getElementById("admin-message").textContent =
    id ? "Product updated successfully." : "Product added successfully.";
});

document.getElementById("cancel-edit").addEventListener("click", resetForm);

renderAdminProducts();
