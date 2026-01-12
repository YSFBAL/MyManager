import { requireRole } from "../shared/js/auth.js";
import { ROLES } from "../shared/js/config.js";
import { includeHTML, mountTopbar, setActiveNav } from "../shared/js/ui.js";
import { getDB } from "../shared/js/storage.js";

requireRole(ROLES.ADMIN);
await includeHTML("#sidebar","../shared/components/sidebar-admin.html");
await includeHTML("#navbar","../shared/components/navbar.html");
mountTopbar();
setActiveNav();

const db = getDB();
const clients = db.users.filter(u=>u.role==="client");
const orders = db.orders;

document.getElementById("kpiClients").textContent = clients.length;
document.getElementById("kpiOrders").textContent = orders.length;
document.getElementById("kpiPending").textContent = orders.filter(o=>o.status==="pending").length;
document.getElementById("kpiRevenue").textContent = orders.reduce((s,o)=>s+Number(o.total||0),0).toFixed(2);

const counts = {
  pending: orders.filter(o=>o.status==="pending").length,
  validated: orders.filter(o=>o.status==="validated").length,
  canceled: orders.filter(o=>o.status==="canceled").length,
};

new Chart(document.getElementById("pie"), {
  type: "pie",
  data: {
    labels: ["pending","validated","canceled"],
    datasets: [{ data: [counts.pending, counts.validated, counts.canceled] }]
  }
});

const byDay = new Map();
for (const o of orders){
  const d = new Date(o.createdAt);
  const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  byDay.set(key, (byDay.get(key)||0) + Number(o.total||0));
}
const labels = [...byDay.keys()].sort();
const values = labels.map(k=>byDay.get(k));

new Chart(document.getElementById("line"), {
  type: "line",
  data: {
    labels,
    datasets: [{ label: "Revenue", data: values }]
  }
});
