import { requireRole } from "../shared/js/auth.js";
import { ROLES } from "../shared/js/config.js";
import { includeHTML, mountTopbar, setActiveNav } from "../shared/js/ui.js";
import { adminListClients } from "../shared/js/storage.js";

requireRole(ROLES.ADMIN);
await includeHTML("#sidebar","../shared/components/sidebar-admin.html");
await includeHTML("#navbar","../shared/components/navbar.html");
mountTopbar();
setActiveNav();

const qEl = document.getElementById("q");
const tbody = document.getElementById("tbody");

function render(){
  const q = qEl.value.trim().toLowerCase();
  const rows = adminListClients()
    .filter(u => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));

  tbody.innerHTML = "";
  for (const u of rows){
    tbody.innerHTML += `
      <tr>
        <td><img class="avatar-sm" src="${u.avatar || "../assets/img/logo.svg"}"></td>
        <td>${u.name}</td>
        <td>${u.email}</td>
        <td>${new Date(u.createdAt).toLocaleString()}</td>
      </tr>
    `;
  }
}
qEl.addEventListener("input", render);
render();
