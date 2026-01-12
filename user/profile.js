import { requireRole } from "../shared/js/auth.js";
import { ROLES } from "../shared/js/config.js";
import { includeHTML, mountTopbar, setActiveNav } from "../shared/js/ui.js";
import { getDB, setDB } from "../shared/js/storage.js";
import { toBase64 } from "../shared/js/utils.js";

const s = requireRole(ROLES.CLIENT);
await includeHTML("#sidebar","../shared/components/sidebar-user.html");
await includeHTML("#navbar","../shared/components/navbar.html");
mountTopbar();
setActiveNav();

const box = document.getElementById("box");

function render(){
  const db = getDB();
  const u = db.users.find(x=>x.id===s.userId);

  box.innerHTML = `
    <div class="az-row" style="justify-content:space-between">
      <div>
        <h3 style="margin:0">Profil</h3>
        <p class="muted" style="margin:6px 0 0">${u.email}</p>
      </div>
    </div>

    <div class="az-row" style="margin-top:12px;align-items:flex-start">
      <img class="avatar" src="${u.avatar || "../assets/img/logo.svg"}" alt="avatar">
      <div style="flex:1">
        <div class="az-field">
          <label>Nom</label>
          <input id="name" value="${u.name || ""}">
        </div>
        <div class="az-field">
          <label>Changer photo</label>
          <input id="file" type="file" accept="image/*">
        </div>
        <div class="az-row" style="margin-top:10px;justify-content:flex-end">
          <button class="az-btn primary" id="save">Enregistrer</button>
        </div>
        <div id="msg" class="muted" style="margin-top:8px"></div>
      </div>
    </div>
  `;

  document.getElementById("save").addEventListener("click", async ()=>{
    const msg = document.getElementById("msg");
    const name = document.getElementById("name").value.trim();
    const file = document.getElementById("file").files[0];

    if (name) u.name = name;
    if (file) u.avatar = await toBase64(file);

    setDB(db);
    msg.textContent = "Sauvegardé ✓";
    setTimeout(()=>location.reload(), 500);
  });
}

render();
