import { requireRole } from "../shared/js/auth.js";
import { ROLES } from "../shared/js/config.js";
import { includeHTML, mountTopbar, setActiveNav, confirmModal } from "../shared/js/ui.js";
import { listCategories, adminUpsertCategory, adminDeleteCategory } from "../shared/js/storage.js";

requireRole(ROLES.ADMIN);
await includeHTML("#sidebar","../shared/components/sidebar-admin.html");
await includeHTML("#navbar","../shared/components/navbar.html");
mountTopbar();
setActiveNav();

const tbody = document.getElementById("tbody");
const addBtn = document.getElementById("add");
const formBox = document.getElementById("formBox");
const nameEl = document.getElementById("name");
const cancelBtn = document.getElementById("cancel");
const saveBtn = document.getElementById("save");

let editId = null;

function openForm(id=null, name=""){
  editId = id;
  nameEl.value = name;
  formBox.style.display = "block";
}
function closeForm(){
  editId = null;
  formBox.style.display = "none";
}

addBtn.addEventListener("click", ()=> openForm(null,""));
cancelBtn.addEventListener("click", closeForm);

saveBtn.addEventListener("click", ()=>{
  const name = nameEl.value.trim();
  if (!name) return;
  adminUpsertCategory({ id: editId, name });
  closeForm();
  render();
});

async function render(){
  const rows = listCategories();
  tbody.innerHTML = "";
  for (const c of rows){
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${c.id}</td>
      <td>${c.name}</td>
      <td class="az-row">
        <button class="az-btn" data-edit="${c.id}">Éditer</button>
        <button class="az-btn danger" data-del="${c.id}">Supprimer</button>
      </td>`;
    tbody.appendChild(tr);
  }

  tbody.querySelectorAll("[data-edit]").forEach(b=>{
    b.addEventListener("click", ()=>{
      const id = b.getAttribute("data-edit");
      const cat = rows.find(x=>x.id===id);
      openForm(cat.id, cat.name);
    });
  });

  tbody.querySelectorAll("[data-del]").forEach(b=>{
    b.addEventListener("click", async ()=>{
      const id = b.getAttribute("data-del");
      const ok = await confirmModal({ title:"Suppression", message:"Supprimer cette catégorie ?" });
      if (!ok) return;
      adminDeleteCategory(id);
      render();
    });
  });
}
render();
