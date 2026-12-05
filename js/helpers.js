let data = {
  products: [],
  orders: [],
  history: [],
  logs: [],
  nextOrderId: 1001,
};
function saveData() {
  localStorage.setItem("stockflow", JSON.stringify(data));
}

function loadData() {
  const saved = localStorage.getItem("stockflow");
  if (saved) {
    data = JSON.parse(saved);
    return;
  }

  // Some sample products for first visit.
  data.products.push({
    id: 1,
    name: "Wireless Mouse",
    sku: "WM-100",
    category: "Accessories",
    price: 19.99,
    stock: 40,
    threshold: 10,
  });
  data.products.push({
    id: 2,
    name: "Mechanical Keyboard",
    sku: "MK-200",
    category: "Accessories",
    price: 74.5,
    stock: 8,
    threshold: 10,
  });
  data.products.push({
    id: 3,
    name: "USB-C Hub",
    sku: "UH-300",
    category: "Accessories",
    price: 34,
    stock: 0,
    threshold: 5,
  });
  data.products.push({
    id: 4,
    name: "Monitor 27 inch",
    sku: "MN-400",
    category: "Displays",
    price: 219,
    stock: 12,
    threshold: 4,
  });
  data.products.push({
    id: 5,
    name: "Laptop Stand",
    sku: "LS-500",
    category: "Furniture",
    price: 29.9,
    stock: 25,
    threshold: 8,
  });
  saveData();
}

function now() {
  return new Date().toLocaleString();
}

function formatMoney(amount) {
  return "$" + Number(amount).toFixed(2);
}

function safe(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getProduct(id) {
  return data.products.find(function (p) {
    return p.id === id;
  });
}

function addLog(text) {
  data.logs.unshift({ text: text, time: now() });
}

// Changes stock and records it in the history.

function changeStock(product, amount, reason) {
  if (product.stock + amount < 0) {
    return false;
  }
  product.stock = product.stock + amount;
  data.history.unshift({
    productName: product.name,
    amount: amount,
    reason: reason,
    stockAfter: product.stock,
    time: now(),
  });
  return true;
}

function stockBadge(product) {
  if (product.stock === 0) return '<span class="badge out">Out of stock</span>';
  if (product.stock <= product.threshold)
    return '<span class="badge low">Low stock</span>';
  return '<span class="badge ok">In stock</span>';
}

function statusBadge(status) {
  return '<span class="badge ' + status + '">' + status + "</span>";
}

// Success or error message in the corner
function showMessage(text, type) {
  const box = document.getElementById("message");
  box.textContent = text;
  box.className = "message " + type; // type is 'success' or 'error'
  setTimeout(function () {
    box.className = "message hidden";
  }, 3000);
}

function openModal(html) {
  document.getElementById("modal-content").innerHTML = html;
  document.getElementById("modal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal").classList.add("hidden");
}

// Shows a red error inside an open form
function showFormError(text) {
  document.getElementById("form-error").textContent = text;
}

// rows is a list of lists, CSV export
function downloadCsv(filename, rows) {
  let text = "";
  for (const row of rows) {
    const cells = [];
    for (const cell of row) {
      cells.push('"' + String(cell).replace(/"/g, '""') + '"');
    }
    text += cells.join(",") + "\n";
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
  link.download = filename;
  link.click();
}
