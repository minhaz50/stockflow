function renderDashboard() {
  let revenue = 0;
  const sold = {};

  for (const order of data.orders) {
    if (order.status === "cancelled") continue; // cancelled orders don't count
    revenue += order.total;
    for (const item of order.items) {
      sold[item.name] = (sold[item.name] || 0) + item.qty;
    }
  }

  const lowStock = data.products.filter(function (p) {
    return p.stock <= p.threshold;
  });
  const topNames = Object.keys(sold)
    .sort(function (a, b) {
      return sold[b] - sold[a];
    })
    .slice(0, 5);

  let html = "<h2>Dashboard</h2>";
  if (lowStock.length > 0) {
    html +=
      '<div class="alert">' +
      lowStock.length +
      " product(s) need restocking.</div>";
  }

  html += '<div class="cards">';
  html +=
    '<div class="card"><span>Total products</span><b>' +
    data.products.length +
    "</b></div>";
  html +=
    '<div class="card"><span>Total orders</span><b>' +
    data.orders.length +
    "</b></div>";
  html +=
    '<div class="card"><span>Revenue</span><b>' +
    formatMoney(revenue) +
    "</b></div>";
  html +=
    '<div class="card"><span>Low-stock products</span><b>' +
    lowStock.length +
    "</b></div>";
  html += "</div>";

  html += '<div class="columns">';

  html += '<div class="panel"><h3>Recent orders</h3>';
  if (data.orders.length === 0) html += '<p class="empty">No orders yet.</p>';
  for (const order of data.orders.slice(0, 5)) {
    html +=
      "<p>#" +
      order.id +
      " - " +
      safe(order.customer) +
      " " +
      statusBadge(order.status) +
      "</p>";
  }
  html += "</div>";

  html += '<div class="panel"><h3>Top-selling products</h3>';
  if (topNames.length === 0)
    html += '<p class="empty">Sales will appear here.</p>';
  for (const name of topNames) {
    html += "<p>" + safe(name) + " - <b>" + sold[name] + " sold</b></p>";
  }
  html += "</div>";

  html += '<div class="panel"><h3>Low-stock products</h3>';
  if (lowStock.length === 0)
    html += '<p class="empty">All stock levels are healthy.</p>';
  for (const p of lowStock) {
    html +=
      "<p>" +
      safe(p.name) +
      " - " +
      p.stock +
      " left " +
      stockBadge(p) +
      "</p>";
  }
  html += "</div>";

  html += "</div>";
  document.getElementById("page-dashboard").innerHTML = html;
}
