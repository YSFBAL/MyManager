import { requireRole } from "../shared/js/auth.js";
import { ROLES, ORDER_STATUS } from "../shared/js/config.js";
import { includeHTML, mountTopbar, setActiveNav,confirmModal,toast } from "../shared/js/ui.js";
import { listOrdersAll, getOrderDetails, updateOrderStatus } from "../shared/js/storage.js";
import { downloadCSV } from "../shared/js/export.js";
import { money } from "../shared/js/utils.js";
import { adminDeleteOrder } from "../shared/js/storage.js";
requireRole(ROLES.ADMIN);
await includeHTML("#sidebar","../shared/components/sidebar-admin.html");
await includeHTML("#navbar","../shared/components/navbar.html");
mountTopbar();
setActiveNav();

const tbody = document.getElementById("tbody");
const exportBtn = document.getElementById("export");

function badge(status){
  if (status === "validated") return `<span class="badge ok">validée</span>`;
  if (status === "canceled") return `<span class="badge bad">annulée</span>`;
  return `<span class="badge warn">en attente</span>`;
}

function render(){
  const orders = listOrdersAll();
  tbody.innerHTML = "";

  for (const o of orders){
    const d = getOrderDetails(o.id);
    const clientName = d?.user?.name || "?";
    const products = (d?.items || []).map(i => `${i.productName} (x${i.qty})`).join(", ");

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${o.id}</td>
      <td>${new Date(o.createdAt).toLocaleString()}</td>
      <td>${clientName}</td>
      <td>${products}</td>
      <td>${badge(o.status)}</td>
      <td>${money(o.total)} DH</td>
      <td class="az-row">
        <select class="az-btn" data-status="${o.id}">
          <option value="${ORDER_STATUS.PENDING}">pending</option>
          <option value="${ORDER_STATUS.VALIDATED}">validated</option>
          <option value="${ORDER_STATUS.CANCELED}">canceled</option>
        </select>
        <a class="az-btn" href="./invoice.html?orderId=${encodeURIComponent(o.id)}" target="_blank">Facture</a>
      </td>
      <td><button class="az-btn danger" data-del-order="${o.id}">Supprimer</button>
      </td>
    `;
    tbody.appendChild(tr);
    tr.querySelector(`[data-status="${o.id}"]`).value = o.status;
  }

  tbody.querySelectorAll("[data-status]").forEach(sel=>{
    sel.addEventListener("change", ()=>{
      const orderId = sel.getAttribute("data-status");
      updateOrderStatus(orderId, sel.value);
      render();
    });
  });
  tbody.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-del-order]");
  if (!btn) return;

  const id = btn.getAttribute("data-del-order");
  const ok = window.confirm("Supprimer cette commande ?");
  if (!ok) return;

  adminDeleteOrder(id);
  toast("Commande supprimée.", "success");
  
  render();
});
}

exportBtn.addEventListener("click", ()=>{
  const orders = listOrdersAll().map(o=>{
    const d = getOrderDetails(o.id);
    const products = (d?.items||[]).map(i => `${i.productName} x${i.qty}`).join(" | ");
    return {
      id: o.id,
      date: o.createdAt,
      client: d?.user?.name || "",
      products,
      status: o.status,
      total: o.total
    };
  });
  downloadCSV("orders.csv", orders);
});

render();
