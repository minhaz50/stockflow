let stockProductId = null;
let stockDirection = 1;
function renderInventory() {
  let html = "<h2>Inventory</h2>";

  if (data.products.length === 0) {
    html += '<p class="empty">No products yet. Add products first.</p>';
  } else {
    html += '<div class="table-wrap"><table>';
    html +=
      "<tr><th>Product</th><th>Stock</th><th>Low-stock threshold</th><th>Status</th><th>Adjust</th></tr>";
    for (const p of data.products) {
      html += "<tr>";
      html += "<td>" + safe(p.name) + "</td>";
      html += "<td>" + p.stock + "</td>";
      html +=
        '<td><input type="number" min="0" style="width:80px" value="' +
        p.threshold +
        '" onchange="updateThreshold(' +
        p.id +
        ', this.value)"></td>';
      html += "<td>" + stockBadge(p) + "</td>";
      html += "<td>";
      html +=
        '<button class="btn small" onclick="openStockForm(' +
        p.id +
        ', 1)">+ Add</button> ';
      html +=
        '<button class="btn light small" onclick="openStockForm(' +
        p.id +
        ', -1)">- Remove</button>';
      html += "</td></tr>";
    }
    html += "</table></div>";
  }

  html += "<h3>Adjustment history</h3>";
  if (data.history.length === 0) {
    html += '<p class="empty">No stock changes yet.</p>';
  } else {
    html += '<div class="table-wrap"><table>';
    html +=
      "<tr><th>When</th><th>Product</th><th>Change</th><th>Stock after</th><th>Reason</th></tr>";
    for (const h of data.history.slice(0, 30)) {
      const sign = h.amount > 0 ? "+" : "";
      html +=
        "<tr><td>" +
        h.time +
        "</td><td>" +
        safe(h.productName) +
        "</td><td>" +
        sign +
        h.amount +
        "</td><td>" +
        h.stockAfter +
        "</td><td>" +
        safe(h.reason) +
        "</td></tr>";
    }
    html += "</table></div>";
  }
  document.getElementById("page-inventory").innerHTML = html;
}

function openStockForm(id, direction) {
  stockProductId = id;
  stockDirection = direction;
  const product = getProduct(id);
  let html =
    "<h3>" +
    (direction === 1 ? "Increase" : "Decrease") +
    " stock: " +
    safe(product.name) +
    "</h3>";
  html += "<p>Current stock: <b>" + product.stock + "</b></p>";
  html += '<label>Quantity <input id="f-qty" type="number" value="1"></label>';
  html +=
    '<label>Reason <input id="f-reason" placeholder="e.g. Supplier delivery"></label>';
  html += '<p id="form-error" class="error-text"></p>';
  html += '<div class="buttons">';
  html += '<button class="btn light" onclick="closeModal()">Cancel</button>';
  html += '<button class="btn" onclick="applyStockChange()">Apply</button>';
  html += "</div>";
  openModal(html);
}

function applyStockChange() {
  const qty = Number(document.getElementById("f-qty").value);
  let reason = document.getElementById("f-reason").value.trim();
  if (reason === "") reason = "Manual adjustment";

  if (!Number.isInteger(qty) || qty < 1)
    return showFormError("Enter a whole number of 1 or more.");

  const product = getProduct(stockProductId);
  const ok = changeStock(product, qty * stockDirection, reason);
  if (!ok)
    return showFormError(
      "Not enough stock. Only " + product.stock + " available.",
    );

  addLog(
    "Stock of " +
      product.name +
      " changed by " +
      qty * stockDirection +
      " (now " +
      product.stock +
      ")",
  );
  closeModal();
  refresh();
  showMessage("Stock updated.", "success");
}

function updateThreshold(id, value) {
  const number = Number(value);
  if (value === "" || !Number.isInteger(number) || number < 0) {
    showMessage("Threshold must be a whole number, 0 or more.", "error");
    refresh();
    return;
  }
  const product = getProduct(id);
  product.threshold = number;
  addLog("Low-stock threshold of " + product.name + " set to " + number);
  refresh();
  showMessage("Threshold saved.", "success");
}
