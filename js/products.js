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
