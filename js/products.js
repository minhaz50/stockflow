let editingProductId = null; // null means "adding a new product"

// Fill the category dropdown from the products we have
function fillCategories() {
  const select = document.getElementById("product-category");
  const current = select.value || "all";
  const categories = [];
  for (const p of data.products) {
    if (!categories.includes(p.category)) categories.push(p.category);
  }
  let html = '<option value="all">All categories</option>';
  for (const c of categories) {
    html += '<option value="' + safe(c) + '">' + safe(c) + "</option>";
  }
  select.innerHTML = html;
  select.value = current;
  if (select.value !== current) select.value = "all"; // chosen category no longer exists
}

function renderProducts() {
  const search = document.getElementById("product-search").value.toLowerCase();
  const category = document.getElementById("product-category").value;
  const sort = document.getElementById("product-sort").value;

  // 1. filter
  const list = data.products.filter(function (p) {
    const matchesSearch = (p.name + " " + p.sku).toLowerCase().includes(search);
    const matchesCategory = category === "all" || p.category === category;
    return matchesSearch && matchesCategory;
  });

  // 2. sort
  if (sort === "name")
    list.sort(function (a, b) {
      return a.name.localeCompare(b.name);
    });
  if (sort === "price-low")
    list.sort(function (a, b) {
      return a.price - b.price;
    });
  if (sort === "price-high")
    list.sort(function (a, b) {
      return b.price - a.price;
    });
  if (sort === "stock-low")
    list.sort(function (a, b) {
      return a.stock - b.stock;
    });
  if (sort === "stock-high")
    list.sort(function (a, b) {
      return b.stock - a.stock;
    });

  // 3. draw
  const box = document.getElementById("product-table");
  if (list.length === 0) {
    box.innerHTML =
      '<p class="empty">No products found. Add a product or clear the filters.</p>';
    return;
  }
  let html = '<div class="table-wrap"><table>';
  html +=
    "<tr><th>Name</th><th>SKU</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr>";
  for (const p of list) {
    html += "<tr>";
    html += "<td>" + safe(p.name) + "</td>";
    html += "<td>" + safe(p.sku) + "</td>";
    html += "<td>" + safe(p.category) + "</td>";
    html += "<td>" + formatMoney(p.price) + "</td>";
    html += "<td>" + p.stock + "</td>";
    html += "<td>";
    html +=
      '<button class="btn light small" onclick="openProductForm(' +
      p.id +
      ')">Edit</button> ';
    html +=
      '<button class="btn red small" onclick="deleteProduct(' +
      p.id +
      ')">Delete</button>';
    html += "</td></tr>";
  }
  html += "</table></div>";
  box.innerHTML = html;
}
function openProductForm(id) {
  let product = {
    name: "",
    sku: "",
    category: "",
    price: "",
    stock: 0,
    threshold: 5,
  };
  if (id === undefined) {
    editingProductId = null;
  } else {
    editingProductId = id;
    product = getProduct(id);
  }

  let html =
    "<h3>" +
    (editingProductId === null ? "Add product" : "Edit product") +
    "</h3>";
  html +=
    '<label>Name <input id="f-name" value="' +
    safe(product.name) +
    '"></label>';
  html +=
    '<label>SKU <input id="f-sku" value="' + safe(product.sku) + '"></label>';
  html +=
    '<label>Category <input id="f-category" value="' +
    safe(product.category) +
    '"></label>';
  html +=
    '<label>Price <input id="f-price" type="number" step="0.01" value="' +
    product.price +
    '"></label>';
  if (editingProductId === null) {
    html +=
      '<label>Initial stock <input id="f-stock" type="number" value="0"></label>';
  }
  html +=
    '<label>Low-stock threshold <input id="f-threshold" type="number" value="' +
    product.threshold +
    '"></label>';
  html += '<p id="form-error" class="error-text"></p>';
  html += '<div class="buttons">';
  html += '<button class="btn light" onclick="closeModal()">Cancel</button>';
  html += '<button class="btn" onclick="saveProduct()">Save</button>';
  html += "</div>";
  openModal(html);
}

function skuExists(sku, ignoreId) {
  for (const p of data.products) {
    if (p.sku.toLowerCase() === sku.toLowerCase() && p.id !== ignoreId)
      return true;
  }
  return false;
}

function saveProduct() {
  const name = document.getElementById("f-name").value.trim();
  const sku = document.getElementById("f-sku").value.trim();
  const category = document.getElementById("f-category").value.trim();
  const price = Number(document.getElementById("f-price").value);
  const threshold = Number(document.getElementById("f-threshold").value);
  let stock = 0;
  if (editingProductId === null) {
    stock = Number(document.getElementById("f-stock").value);
  }

  if (name === "") return showFormError("Name is required.");
  if (sku === "") return showFormError("SKU is required.");
  if (skuExists(sku, editingProductId))
    return showFormError("This SKU is already used by another product.");
  if (category === "") return showFormError("Category is required.");
  if (!(price > 0)) return showFormError("Price must be more than 0.");
  if (!Number.isInteger(stock) || stock < 0)
    return showFormError("Stock must be a whole number, 0 or more.");
  if (!Number.isInteger(threshold) || threshold < 0)
    return showFormError("Threshold must be a whole number, 0 or more.");

  if (editingProductId === null) {
    const product = {
      id: Date.now(),
      name: name,
      sku: sku,
      category: category,
      price: price,
      stock: 0,
      threshold: threshold,
    };
    data.products.push(product);
    if (stock > 0) changeStock(product, stock, "Initial stock");
    addLog("Created product " + name + " (" + sku + ")");
    showMessage("Product added.", "success");
  } else {
    const product = getProduct(editingProductId);
    product.name = name;
    product.sku = sku;
    product.category = category;
    product.price = price;
    product.threshold = threshold;
    addLog("Updated product " + name);
    showMessage("Product updated.", "success");
  }
  closeModal();
  refresh();
}

function deleteProduct(id) {
  const product = getProduct(id);
  if (!confirm('Delete "' + product.name + '"? This cannot be undone.')) return;
  data.products = data.products.filter(function (p) {
    return p.id !== id;
  });
  addLog("Deleted product " + product.name);
  showMessage("Product deleted.", "success");
  refresh();
}

function exportProducts() {
  const rows = [["Name", "SKU", "Category", "Price", "Stock", "Threshold"]];
  for (const p of data.products) {
    rows.push([p.name, p.sku, p.category, p.price, p.stock, p.threshold]);
  }
  downloadCsv("products.csv", rows);
}
