function renderOrders() {
  const search = document.getElementById("order-search").value.toLowerCase();
  const status = document.getElementById("order-status").value;

  const list = data.orders.filter(function (o) {
    const matchesSearch = (o.id + " " + o.customer)
      .toLowerCase()
      .includes(search);
    const matchesStatus = status === "all" || o.status === status;
    return matchesSearch && matchesStatus;
  });

  const box = document.getElementById("order-table");
  if (list.length === 0) {
    box.innerHTML =
      '<p class="empty">No orders found. Create an order or change the filters.</p>';
    return;
  }
  let html = '<div class="table-wrap"><table>';
  html +=
    "<tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th><th></th></tr>";
  for (const o of list) {
    html += "<tr>";
    html += "<td>#" + o.id + "</td>";
    html += "<td>" + safe(o.customer) + "</td>";
    html += "<td>" + o.time + "</td>";
    html += "<td>" + formatMoney(o.total) + "</td>";
    html += "<td>" + statusBadge(o.status) + "</td>";
    html +=
      '<td><button class="btn light small" onclick="viewOrder(' +
      o.id +
      ')">Details</button></td>';
    html += "</tr>";
  }
  html += "</table></div>";
  box.innerHTML = html;
}

function openOrderForm() {
  let hasStock = false;
  for (const p of data.products) {
    if (p.stock > 0) hasStock = true;
  }
  if (!hasStock) return showMessage("No products are in stock.", "error");

  let html = "<h3>Create order</h3>";
  html += '<label>Customer name <input id="f-customer"></label>';
  html += '<div id="order-lines"></div>';
  html +=
    '<button class="btn light small" onclick="addOrderLine()">+ Add product</button>';
  html +=
    '<p id="order-summary" class="order-summary">Items: <b>0</b> &nbsp;|&nbsp; Total: <b>$0.00</b></p>';
  html += '<p id="form-error" class="error-text"></p>';
  html += '<div class="buttons">';
  html += '<button class="btn light" onclick="closeModal()">Cancel</button>';
  html += '<button class="btn" onclick="saveOrder()">Place order</button>';
  html += "</div>";
  openModal(html);
  addOrderLine();
}

function addOrderLine() {
  let options = '<option value="" data-price="0">Choose product</option>';
  for (const p of data.products) {
    if (p.stock > 0) {
      options +=
        '<option value="' +
        p.id +
        '" data-price="' +
        p.price +
        '">' +
        safe(p.name) +
        " - " +
        formatMoney(p.price) +
        " (" +
        p.stock +
        " in stock)</option>";
    }
  }
  let line = '<div class="order-line">';
  line += '<select onchange="updateOrderTotal()">' + options + "</select>";
  line +=
    '<input type="number" min="1" value="1" oninput="updateOrderTotal()">';
  line += '<span class="line-total">$0.00</span>';
  line +=
    '<button class="btn light small" onclick="this.parentElement.remove(); updateOrderTotal()">X</button>';
  line += "</div>";
  document.getElementById("order-lines").insertAdjacentHTML("beforeend", line);
}

// Recalculates every row subtotal and the order total
function updateOrderTotal() {
  const rows = document.querySelectorAll("#order-lines .order-line");
  let totalItems = 0;
  let totalPrice = 0;

  for (const row of rows) {
    const select = row.querySelector("select");
    const price = Number(select.options[select.selectedIndex].dataset.price);
    let qty = Number(row.querySelector("input").value);
    if (!Number.isInteger(qty) || qty < 1) qty = 0; // ignore invalid quantities

    const lineTotal = price * qty;
    row.querySelector(".line-total").textContent = formatMoney(lineTotal);
    totalItems += qty;
    totalPrice += lineTotal;
  }

  document.getElementById("order-summary").innerHTML =
    "Items: <b>" +
    totalItems +
    "</b> &nbsp;|&nbsp; Total: <b>" +
    formatMoney(totalPrice) +
    "</b>";
}

function saveOrder() {
  const customer = document.getElementById("f-customer").value.trim();
  if (customer === "") return showFormError("Customer name is required.");

  const rows = document.querySelectorAll("#order-lines .order-line");
  if (rows.length === 0) return showFormError("Add at least one product.");

  const wanted = {}; // product id -> quantity
  for (const row of rows) {
    const productId = Number(row.querySelector("select").value);
    const qty = Number(row.querySelector("input").value);
    if (productId === 0)
      return showFormError("Choose a product on every line.");
    if (!Number.isInteger(qty) || qty < 1)
      return showFormError("Quantity must be a whole number of 1 or more.");
    wanted[productId] = (wanted[productId] || 0) + qty;
  }

  for (const id in wanted) {
    const product = getProduct(Number(id));
    if (product.stock < wanted[id]) {
      return showFormError(
        "Not enough stock for " +
          product.name +
          ". Available: " +
          product.stock +
          ", requested: " +
          wanted[id] +
          ".",
      );
    }
  }

  const orderId = data.nextOrderId;
  data.nextOrderId = data.nextOrderId + 1;
  const items = [];
  let total = 0;
  for (const id in wanted) {
    const product = getProduct(Number(id));
    changeStock(product, -wanted[id], "Order #" + orderId);
    items.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      qty: wanted[id],
    });
    total += product.price * wanted[id];
  }
  total = Math.round(total * 100) / 100;

  data.orders.unshift({
    id: orderId,
    customer: customer,
    items: items,
    total: total,
    status: "pending",
    time: now(),
  });
  addLog(
    "Created order #" +
      orderId +
      " for " +
      customer +
      " (" +
      formatMoney(total) +
      ")",
  );
  closeModal();
  refresh();
  showMessage("Order created and stock reduced.", "success");
}
function getOrder(id) {
  return data.orders.find(function (o) {
    return o.id === id;
  });
}

function viewOrder(id) {
  const order = getOrder(id);
  const isFinal = order.status === "completed" || order.status === "cancelled";

  let html = "<h3>Order #" + order.id + " - " + safe(order.customer) + "</h3>";
  html += "<p>" + order.time + " " + statusBadge(order.status) + "</p>";
  html +=
    '<div class="table-wrap"><table><tr><th>Item</th><th>Price</th><th>Qty</th><th>Subtotal</th></tr>';
  for (const item of order.items) {
    html +=
      "<tr><td>" +
      safe(item.name) +
      "</td><td>" +
      formatMoney(item.price) +
      "</td><td>" +
      item.qty +
      "</td><td>" +
      formatMoney(item.price * item.qty) +
      "</td></tr>";
  }
  html += "</table></div>";
  html += "<p><b>Total: " + formatMoney(order.total) + "</b></p>";

  if (!isFinal) {
    html += '<label>Status <select id="f-status">';
    for (const s of ["pending", "processing", "completed"]) {
      const selected = s === order.status ? " selected" : "";
      html += '<option value="' + s + '"' + selected + ">" + s + "</option>";
    }
    html += "</select></label>";
  }

  html += '<p id="form-error" class="error-text"></p>';
  html += '<div class="buttons">';
  html += '<button class="btn light" onclick="closeModal()">Close</button>';
  if (!isFinal) {
    html +=
      '<button class="btn red" onclick="cancelOrder(' +
      order.id +
      ')">Cancel order</button>';
    html +=
      '<button class="btn" onclick="updateStatus(' +
      order.id +
      ')">Update status</button>';
  }
  html += "</div>";
  openModal(html);
}

function updateStatus(id) {
  const order = getOrder(id);
  const newStatus = document.getElementById("f-status").value;

  if (order.status === "completed" || order.status === "cancelled") {
    return showFormError(
      "This order is " + order.status + " and can no longer be changed.",
    );
  }
  if (newStatus === order.status) return closeModal();

  addLog(
    "Order #" +
      order.id +
      " status changed from " +
      order.status +
      " to " +
      newStatus,
  );
  order.status = newStatus;
  closeModal();
  refresh();
  showMessage("Status updated.", "success");
}

function cancelOrder(id) {
  const order = getOrder(id);

  if (order.status === "cancelled")
    return showFormError("This order is already cancelled.");
  if (order.status === "completed")
    return showFormError("Completed orders cannot be cancelled.");
  if (
    !confirm(
      "Cancel order #" +
        order.id +
        "? Its stock will be returned to inventory.",
    )
  )
    return;

  for (const item of order.items) {
    const product = getProduct(item.productId);
    if (product) {
      changeStock(product, item.qty, "Order #" + order.id + " cancelled");
    }
  }
  order.status = "cancelled";
  addLog("Cancelled order #" + order.id + " and restored stock");
  closeModal();
  refresh();
  showMessage("Order cancelled and stock restored.", "success");
}

function exportOrders() {
  const rows = [["Order", "Customer", "Date", "Status", "Total"]];
  for (const o of data.orders) {
    rows.push([o.id, o.customer, o.time, o.status, o.total]);
  }
  downloadCsv("orders.csv", rows);
}
