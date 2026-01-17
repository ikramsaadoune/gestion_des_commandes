// fallback showToast
if (typeof showToast !== "function") {
  window.showToast = function(msg, type="info"){
    console.log(`[${type}] ${msg}`);
  }
}

const dashboardData = {
  users: [],
  products: [],
  orders: [],
  clients: [],
  invoices: [],
};

async function initDashboard(){
  await loadData();
  updateKPIs();
  createCharts();
}

async function loadData(){
  try{
    // Users
    const storedUsers = localStorage.getItem("users");
    if (storedUsers) {
      dashboardData.users = JSON.parse(storedUsers);
    } else {
      const usersRes = await fetch("https://jsonplaceholder.typicode.com/users");
      dashboardData.users = await usersRes.json();
      localStorage.setItem("users", JSON.stringify(dashboardData.users));
    }

    // Products
    const storedProducts = localStorage.getItem("products");
    if (storedProducts) {
      dashboardData.products = JSON.parse(storedProducts);
    } else {
      let prodRes = await fetch("https://fakestoreapi.com/products");
      let products = await prodRes.json();
      products = products.map(p => ({
        ...p,
        rating: p.rating || { rate: Math.random()*5, count: Math.floor(Math.random()*50) }
      }));
      dashboardData.products = products;
      localStorage.setItem("products", JSON.stringify(products));
    }

    // Orders
    const storedOrders = localStorage.getItem("orders::local");
    if (storedOrders) {
      dashboardData.orders = JSON.parse(storedOrders);
    } else {
      dashboardData.orders = generateOrders(50);
      localStorage.setItem("orders::local", JSON.stringify(dashboardData.orders));
    }

    // Clients
    dashboardData.clients = dashboardData.users;

    // Invoices
    dashboardData.invoices = generateInvoices(30);

  } catch(err){
    console.error(err);
    showToast("Erreur lors du chargement des données","danger");
  }
}

function generateOrders(count){
  const statuses = ["pending","processing","completed","cancelled"];
  const orders = [];
  for(let i=1;i<=count;i++){
    const userId = Math.floor(Math.random()*dashboardData.users.length)+1;
    const productsCount = Math.floor(Math.random()*3)+1;
    const products = Array.from({length:productsCount}, ()=>Math.floor(Math.random()*dashboardData.products.length)+1);
    const total = products.reduce((sum,pid)=>{
      const p = dashboardData.products.find(pr=>pr.id===pid);
      return sum + (p ? parseFloat(p.price) : 0);
    },0);
    orders.push({
      id:i,
      userId,
      products,
      total: total.toFixed(2),
      status: statuses[Math.floor(Math.random()*statuses.length)],
      date: new Date(Date.now()-Math.random()*90*24*60*60*1000).toISOString()
    });
  }
  return orders;
}

function generateInvoices(count){
  const statuses = ["paid","pending","overdue"];
  const invoices = [];
  for(let i=1;i<=count;i++){
    const clientId = Math.floor(Math.random()*dashboardData.clients.length)+1;
    const amount = Math.floor(Math.random()*1000+100);
    invoices.push({
      id:i,
      clientId,
      amount,
      date: new Date(Date.now()-Math.random()*90*24*60*60*1000).toISOString(),
      status: statuses[Math.floor(Math.random()*statuses.length)]
    });
  }
  return invoices;
}

function updateKPIs(){
  document.getElementById("totalUsers").textContent = dashboardData.users.length;
  document.getElementById("totalProducts").textContent = dashboardData.products.length;
  document.getElementById("totalOrders").textContent = dashboardData.orders.length;

  const totalRevenue = dashboardData.orders.reduce((sum,o)=>sum+parseFloat(o.total),0);
  document.getElementById("totalRevenue").textContent = totalRevenue.toLocaleString("fr-FR",{style:"currency",currency:"EUR"});
}

function createCharts(){
  createPieChart();
  createDonutChart();
  createLineChart();
  createBarChart();
  createScatterChart();
  createHistogramChart();
}

// Pie Chart - Ventes par Catégorie
function createPieChart(){
  const ctx = document.getElementById("pieChart").getContext("2d");
  const categories = {};
  dashboardData.products.forEach(p=>{
    const cat = p.category || "other";
    categories[cat] = (categories[cat]||0)+1;
  });
  new Chart(ctx,{
    type:"pie",
    data:{
      labels:Object.keys(categories),
      datasets:[{data:Object.values(categories), backgroundColor:["#4f46e5","#10b981","#f59e0b","#ef4444","#8b5cf6"]}]
    }
  });
}

// Donut Chart - Statut des Commandes
function createDonutChart(){
  const ctx = document.getElementById("donutChart").getContext("2d");
  const statuses = {};
  dashboardData.orders.forEach(o=>{
    statuses[o.status] = (statuses[o.status]||0)+1;
  });
  new Chart(ctx,{
    type:"doughnut",
    data:{
      labels:Object.keys(statuses),
      datasets:[{data:Object.values(statuses), backgroundColor:["#f59e0b","#3b82f6","#10b981","#ef4444"]}]
    }
  });
}

// Line Chart - Revenus Mensuels
function createLineChart(){
  const ctx = document.getElementById("lineChart").getContext("2d");
  const monthly = {};
  dashboardData.orders.forEach(o=>{
    const month = new Date(o.date).toLocaleDateString("fr-FR",{month:"short",year:"numeric"});
    monthly[month] = (monthly[month]||0)+parseFloat(o.total);
  });
  const sortedMonths = Object.keys(monthly).sort((a,b)=>new Date(a)-new Date(b));
  new Chart(ctx,{
    type:"line",
    data:{
      labels:sortedMonths,
      datasets:[{
        label:"Revenus",
        data:sortedMonths.map(m=>monthly[m]),
        borderColor:"#4f46e5",
        backgroundColor:"rgba(79,70,229,0.1)",
        tension:0.3,
        fill:true
      }]
    }
  });
}

// Bar Chart - Comparaison des Produits (Prix)
function createBarChart(){
  const ctx = document.getElementById("barChart").getContext("2d");
  const topProducts = dashboardData.products.slice(0,8);
  new Chart(ctx,{
    type:"bar",
    data:{
      labels: topProducts.map(p=>p.title.substring(0,15)+"..."),
      datasets:[{label:"Prix", data:topProducts.map(p=>p.price), backgroundColor:"#10b981"}]
    }
  });
}

// Scatter Chart - Prix vs Note
function createScatterChart(){
  const ctx = document.getElementById("scatterChart").getContext("2d");
  const scatterData = dashboardData.products.map(p=>({x:p.price, y:p.rating?.rate||Math.random()*5}));
  new Chart(ctx,{
    type:"scatter",
    data:{datasets:[{label:"Prix vs Note", data:scatterData, backgroundColor:"#8b5cf6"}]}
  });
}

// Histogram - Distribution des Commandes
function createHistogramChart(){
  const ctx = document.getElementById("histogramChart").getContext("2d");
  const ranges = {"0-100":0,"100-200":0,"200-300":0,"300-400":0,"400+":0};
  dashboardData.orders.forEach(o=>{
    const t = parseFloat(o.total);
    if(t<100) ranges["0-100"]++;
    else if(t<200) ranges["100-200"]++;
    else if(t<300) ranges["200-300"]++;
    else if(t<400) ranges["300-400"]++;
    else ranges["400+"]++;
  });
  new Chart(ctx,{
    type:"bar",
    data:{labels:Object.keys(ranges), datasets:[{label:"Nombre de commandes", data:Object.values(ranges), backgroundColor:"#ef4444"}]}
  });
}

function applyFilters(){
  createCharts();
}

document.addEventListener("DOMContentLoaded", initDashboard);
