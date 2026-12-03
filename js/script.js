// Data version for cache busting
const VERSION = "v6"; 

let products = [];
let customers = [];
let orders = [];
let revenueChartInstance = null;
let categoryChartInstance = null;

const productList = document.getElementById("product-list");
const customerList = document.getElementById("customer-list");
const orderList = document.getElementById("order-list");
const modal = document.getElementById("modal");
const form = document.getElementById("product-form");

// ==============================
// INITIALIZE APP
// ==============================
async function init() {
  const localData = localStorage.getItem("shop_data_" + VERSION);
  
  if (localData) {
    const data = JSON.parse(localData);
    products = data.products;
    customers = data.customers;
    orders = data.orders;
  } else {
    try {
      const response = await fetch("./db.json");
      const data = await response.json();
      products = data.products;
      customers = data.customers;
      orders = data.orders;
      saveToLocalStorage();
    } catch (error) {
      console.error("Error loading db.json. Make sure you are using Live Server.", error);
    }
  }

  renderProducts();
  renderCustomers();
  renderOrders();
  renderCharts(); // Build the BI charts
}

function saveToLocalStorage() {
  localStorage.setItem("shop_data_" + VERSION, JSON.stringify({ products, customers, orders }));
}

// ==============================
// RENDER PRODUCTS
// ==============================
function renderProducts(filteredProducts = products) {
  productList.innerHTML = "";
  if (filteredProducts.length === 0) {
    productList.innerHTML = `<tr><td colspan="5" style="text-align:center; padding: 30px; color: gray;">No products found.</td></tr>`;
    return;
  }

  filteredProducts.forEach((product) => {
    let stockBadge = product.stock === 0 
      ? `<span class="badge badge-outstock">Out of Stock</span>`
      : product.stock <= 10 
      ? `<span class="badge badge-lowstock">Low: ${product.stock}</span>`
      : `<span class="badge badge-instock">In Stock: ${product.stock}</span>`;

    const imageUrl = product.image || "https://via.placeholder.com/50?text=No+Img";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <div class="product-info">
          <img src="${imageUrl}" class="product-img" onerror="this.src='https://via.placeholder.com/50?text=Error'">
          <div class="product-details"><h4>${product.name}</h4><p>ID: ${product.id}</p></div>
        </div>
      </td>
      <td>${product.category}</td>
      <td>$${Number(product.price).toFixed(2)}</td>
      <td>${stockBadge}</td>
      <td>
        <button class="action-btn edit" onclick="editProduct(${product.id})"><i class="fa-solid fa-pen"></i></button>
        <button class="action-btn delete" onclick="deleteProduct(${product.id})"><i class="fa-solid fa-trash"></i></button>
      </td>
    `;
    productList.appendChild(tr);
  });
}

// ==============================
// RENDER CUSTOMERS
// ==============================
function renderCustomers() {
  customerList.innerHTML = "";
  customers.forEach((customer) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${customer.name}</strong></td>
      <td>${customer.email}</td>
      <td>${customer.phone}</td>
      <td><strong>$${Number(customer.totalSpent).toFixed(2)}</strong></td>
    `;
    customerList.appendChild(tr);
  });
}

// ==============================
// RENDER ORDERS
// ==============================
function renderOrders() {
  orderList.innerHTML = "";
  orders.forEach((order) => {
    const statusClass = "badge-" + order.status.toLowerCase();
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${order.id}</strong></td>
      <td>${order.customer}</td>
      <td>${order.date}</td>
      <td>$${Number(order.total).toFixed(2)}</td>
      <td><span class="badge ${statusClass}">${order.status}</span></td>
    `;
    orderList.appendChild(tr);
  });
}

// ==============================
// RENDER CHARTS (Business Intelligence)
// ==============================
function renderCharts() {
  // 1. Revenue Chart (Bar)
  const ctxRevenue = document.getElementById('revenueChart').getContext('2d');
  
  if(revenueChartInstance) revenueChartInstance.destroy(); // Clear old chart

  revenueChartInstance = new Chart(ctxRevenue, {
    type: 'bar',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      datasets: [{
        label: 'Revenue ($)',
        data: [12000, 19000, 15000, 22000, 18000, 25000], // Fake data for demo
        backgroundColor: '#4f46e5',
        borderRadius: 6,
        barThickness: 40
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true, grid: { borderDash: [5, 5] } },
        x: { grid: { display: false } }
      }
    }
  });

  // 2. Category Chart (Doughnut)
  const ctxCategory = document.getElementById('categoryChart').getContext('2d');
  
  // Calculate how many products per category dynamically from the data
  const categories = {};
  products.forEach(p => { categories[p.category] = (categories[p.category] || 0) + 1; });

  if(categoryChartInstance) categoryChartInstance.destroy();

  categoryChartInstance = new Chart(ctxCategory, {
    type: 'doughnut',
    data: {
      labels: Object.keys(categories),
      datasets: [{
        data: Object.values(categories),
        backgroundColor: ['#4f46e5', '#10b981', '#f59e0b', '#ef4444'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      cutout: '70%',
      plugins: { legend: { position: 'bottom' } }
    }
  });
}

// ==============================
// PRODUCT CRUD (ADD/EDIT/DELETE)
// ==============================
document.getElementById("add-btn").addEventListener("click", () => {
  form.reset();
  document.getElementById("product-id").value = "";
  document.getElementById("modal-title").textContent = "Add New Product";
  modal.classList.add("active");
});

document.getElementById("close-modal").addEventListener("click", () => modal.classList.remove("active"));
document.getElementById("cancel-btn").addEventListener("click", () => modal.classList.remove("active"));

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("product-id").value;
  const productData = {
    name: document.getElementById("product-name").value,
    category: document.getElementById("product-category").value,
    price: parseFloat(document.getElementById("product-price").value),
    stock: parseInt(document.getElementById("product-stock").value),
    image: document.getElementById("product-image").value,
  };

  if (id) {
    const index = products.findIndex((p) => p.id == id);
    products[index] = { ...products[index], ...productData };
  } else {
    products.push({ id: Date.now(), ...productData });
  }

  saveToLocalStorage();
  renderProducts();
  renderCharts(); // Update chart if category changed
  modal.classList.remove("active");
});

function editProduct(id) {
  const product = products.find((p) => p.id === id);
  if (!product) return;
  document.getElementById("product-id").value = product.id;
  document.getElementById("product-name").value = product.name;
  document.getElementById("product-category").value = product.category;
  document.getElementById("product-price").value = product.price;
  document.getElementById("product-stock").value = product.stock;
  document.getElementById("product-image").value = product.image || "";
  document.getElementById("modal-title").textContent = "Edit Product";
  modal.classList.add("active");
}

function deleteProduct(id) {
  if (confirm("Are you sure you want to delete this product?")) {
    products = products.filter((p) => p.id !== id);
    saveToLocalStorage();
    renderProducts();
    renderCharts();
  }
}

// ==============================
// SEARCH & NAVIGATION
// ==============================
document.getElementById("search-input").addEventListener("input", (e) => {
  const searchTerm = e.target.value.toLowerCase();
  const filtered = products.filter(p => p.name.toLowerCase().includes(searchTerm) || p.category.toLowerCase().includes(searchTerm));
  renderProducts(filtered);
});

const menuItems = document.querySelectorAll(".menu-item");
const pages = document.querySelectorAll(".page");
const pageTitle = document.getElementById("page-title");

menuItems.forEach((item) => {
  item.addEventListener("click", (e) => {
    e.preventDefault();
    menuItems.forEach((m) => m.classList.remove("active"));
    item.classList.add("active");

    const target = item.getAttribute("data-target");
    pages.forEach((p) => p.classList.remove("active"));
    document.getElementById(`${target}-page`).classList.add("active");

    // Update Title based on tab
    if(target === 'dashboard') pageTitle.textContent = "Dashboard Analysis";
    else if(target === 'products') pageTitle.textContent = "Products Management";
    else if(target === 'customers') pageTitle.textContent = "Customers Management";
    else if(target === 'orders') pageTitle.textContent = "Orders Management";
  });
});

// Start!
init();