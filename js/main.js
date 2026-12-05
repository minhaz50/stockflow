let currentPage = "dashboard";

function showPage(name) {
  currentPage = name;

  const pages = document.querySelectorAll(".page");
  for (const page of pages) {
    page.classList.add("hidden");
  }
  document.getElementById("page-" + name).classList.remove("hidden");

  const buttons = document.querySelectorAll(".nav");
  for (const button of buttons) {
    button.classList.remove("active");
    if (button.dataset.page === name) {
      button.classList.add("active");
    }
    // draw the page content
    if (name === "dashboard") renderDashboard();
    if (name === "products") {
      fillCategories();
      renderProducts();
    }
    if (name === "inventory") renderInventory();
    if (name === "orders") renderOrders();
    if (name === "activity") renderActivity();
  }
}

function refresh() {
  saveData();
  showPage(currentPage);
}

function startApp() {
  loadData();
  showPage("dashboard");
}

document.getElementById("page-dashboard").innerHTML =
  '<p class="loading">Loading StockFlow...</p>';
setTimeout(startApp, 300);

function toggleDark() {
  document.body.classList.toggle("dark");
  if (document.body.classList.contains("dark")) {
    localStorage.setItem("stockflow-dark", "yes");
  } else {
    localStorage.setItem("stockflow-dark", "no");
  }
}

if (localStorage.getItem("stockflow-dark") === "yes") {
  document.body.classList.add("dark");
}
