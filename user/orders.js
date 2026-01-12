import { requireRole } from "../shared/js/auth.js";
import { ROLES } from "../shared/js/config.js";
import { includeHTML, mountTopbar, setActiveNav,updateCartBadge } from "../shared/js/ui.js";
import { listOrdersByUser, getOrderDetails } from "../shared/js/storage.js";
import { money } from "../shared/js/utils.js";

const s = requireRole(ROLES.CLIENT);
await includeHTML("#sidebar","../shared/components/sidebar-user.html");
await includeHTML("#navbar","../shared/components/navbar.html");
mountTopbar();
updateCartBadge();
setActiveNav();

const tbody = document.getElementById("tbody");
const orders = listOrdersByUser(s.userId);

function badge(status){
  if (status === "validated") return `<span class="badge ok">validée</span>`;
  if (status === "canceled") return `<span class="badge bad">annulée</span>`;
  return `<span class="badge warn">en attente</span>`;
}

tbody.innerHTML = "";
for (const o of orders){
  getOrderDetails(o.id);
  tbody.innerHTML += `
    <tr>
      <td>${o.id}</td>
      <td>${new Date(o.createdAt).toLocaleString()}</td>
      <td>${badge(o.status)}</td>
      <td>${money(o.total)} DH</td>
      <td><a class="az-btn" href="../admin/invoice.html?orderId=${encodeURIComponent(o.id)}" target="_blank">Voir</a></td>
    </tr>
  `;
}
