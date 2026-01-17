import { requireRole } from "../shared/js/auth.js";
import { ROLES } from "../shared/js/config.js";
import { includeHTML, mountTopbar, setActiveNav, confirmModal, toast } from "../shared/js/ui.js";
import { adminListClients, adminDeleteClient, createClient,adminUpdateClient } from "../shared/js/storage.js";

requireRole(ROLES.ADMIN);
await includeHTML("#sidebar", "../shared/components/sidebar-admin.html");
await includeHTML("#navbar", "../shared/components/navbar.html");
mountTopbar();
setActiveNav();

const qEl = document.getElementById("q");
const tbody = document.getElementById("tbody");

// Drawer refs
const btnAdd = document.getElementById("addClient");
const drawer = document.getElementById("clientDrawer");
const form = document.getElementById("clientForm");


const titleEl = document.getElementById("drawerTitle");

function openDrawerAdd(){
  titleEl.textContent = "Ajouter un client";
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden","false");
  form.reset();
  form.elements.id.value = "";
}

function openDrawerEdit(u){
  titleEl.textContent = "Modifier le client";
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden","false");
  form.reset();

  form.elements.id.value = u.id;
  form.elements.name.value = u.name || "";
  form.elements.email.value = u.email || "";
  form.elements.password.value = ""; // ne pas afficher le mdp
}




function openDrawer(){
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
  form.reset();
}
function closeDrawer(){
  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
}

btnAdd.addEventListener("click", openDrawerAdd);

// fermer quand click backdrop ou bouton X ou Annuler
drawer.addEventListener("click", (e) => {
  if (e.target.matches("[data-close]")) closeDrawer();
});

// fermer ESC
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && drawer.classList.contains("is-open")) closeDrawer();
});

// file -> base64
function fileToBase64(file){
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result || ""));
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

// ✅ submit add client
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const fd = new FormData(form);
  const id = String(fd.get("id") || "").trim();

  const name = String(fd.get("name") || "").trim();
  const email = String(fd.get("email") || "").trim();
  const password = String(fd.get("password") || ""); // optionnel
  const avatarFile = fd.get("avatar");

  if (!name || !email){
    toast("Nom et email obligatoires.", "error");
    return;
  }

  let avatarBase64;
  if (avatarFile instanceof File && avatarFile.size > 0){
    avatarBase64 = await fileToBase64(avatarFile);
  }

  try{
    if (!id){
      // ✅ ADD
      if (!password) {
        toast("Mot de passe obligatoire pour créer.", "error");
        return;
      }
      createClient({ name, email, password, avatarBase64: avatarBase64 || "" });
      toast("Client ajouté.", "success");
    } else {
      // ✅ EDIT
      adminUpdateClient(id, {
        name,
        email,
        password: password.trim() ? password : "", // vide => pas changer
        ...(typeof avatarBase64 === "string" ? { avatarBase64 } : {}),
      });
      toast("Client modifié.", "success");
    }

    closeDrawer();
    render();
  }catch(err){
    toast(err?.message || "Erreur.", "error");
  }
});


// ✅ delete client (delegation)
tbody.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-del]");
  if (!btn) return;

  const id = btn.getAttribute("data-del");
  const ok = await confirmModal({ title: "Suppression", message: "Supprimer ce client ?" });
  if (!ok) return;

  const editBtn = e.target.closest("[data-edit]");
  if (editBtn){
    const id = editBtn.getAttribute("data-edit");
    const u = adminListClients().find(x => x.id === id);
    if (!u) return;
    openDrawerEdit(u);
    return;
  }

  try{
    adminDeleteClient(id);
    toast("Client supprimé.", "success");
    render();
  }catch(err){
    toast(err?.message || "Erreur suppression client.", "error");
  }
});

function render() {
  const q = qEl.value.trim().toLowerCase();
  const rows = adminListClients()
    .filter(u => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));

  tbody.innerHTML = rows.map(u => `
    <tr>
      <td><img class="avatar-sm" src="${u.avatar || "../assets/img/logo.svg"}"></td>
      <td>${u.name}</td>
      <td>${u.email}</td>
      <td>${new Date(u.createdAt).toLocaleString()}</td>
      <td class="az-row" style="gap:8px">
        <button class="az-btn" data-edit="${u.id}">Modifier</button>
        <button class="az-btn danger" data-del="${u.id}">Supprimer</button>
     </td>
    </tr>
  `).join("");
}

qEl.addEventListener("input", render);
render();
