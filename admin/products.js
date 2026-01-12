import { requireRole } from "../shared/js/auth.js";
import { ROLES } from "../shared/js/config.js";
import { includeHTML, mountTopbar, setActiveNav, confirmModal } from "../shared/js/ui.js";
import { listCategories, listProducts, adminUpsertProduct, adminDeleteProduct } from "../shared/js/storage.js";
import { toBase64 } from "../shared/js/utils.js";

requireRole(ROLES.ADMIN);
await includeHTML("#sidebar","../shared/components/sidebar-admin.html");
await includeHTML("#navbar","../shared/components/navbar.html");
mountTopbar();
setActiveNav();

const tbody = document.getElementById("tbody");
const addBtn = document.getElementById("add");
const formBox = document.getElementById("formBox");
const cancelBtn = document.getElementById("cancel");
const saveBtn = document.getElementById("save");

const nameEl = document.getElementById("name");
const catEl = document.getElementById("cat");
const priceEl = document.getElementById("price");
const stockEl = document.getElementById("stock");
const statusEl = document.getElementById("status");
const imagesEl = document.getElementById("images"); // ✅ <input type="file" multiple>

let editId = null;

// ✅ On garde les images existantes lors de l’édition si l’admin ne choisit pas de nouvelles images
let currentImages = [];

function fillCats(){
  catEl.innerHTML = "";
  for (const c of listCategories()){
    const o = document.createElement("option");
    o.value = c.id;
    o.textContent = c.name;
    catEl.appendChild(o);
  }
}

// ✅ Convertit les fichiers choisis en base64 (tableau)
async function filesToBase64Array(fileInput){
  const files = [...(fileInput.files || [])];
  if (!files.length) return [];
  const arr = [];
  for (const f of files){
    // optionnel: limite simple (éviter localStorage trop lourd)
    // if (f.size > 1024 * 1024 * 1.5) throw new Error("Image trop lourde (max ~1.5MB)");
    arr.push(await toBase64(f));
  }
  return arr;
}

function openForm(p=null){
  editId = p?.id || null;

  nameEl.value = p?.name || "";
  fillCats();
  catEl.value = p?.categoryId || (catEl.options[0]?.value || "");
  priceEl.value = p?.price ?? 0;
  stockEl.value = p?.stock ?? 0;
  statusEl.value = p?.status || "active";

  // ✅ images existantes
  currentImages = Array.isArray(p?.images) ? [...p.images] : [];

  // ✅ reset input file (important)
  if (imagesEl) imagesEl.value = "";

  formBox.style.display = "block";
}

function closeForm(){
  editId = null;
  currentImages = [];
  if (imagesEl) imagesEl.value = "";
  formBox.style.display = "none";
}

addBtn.addEventListener("click", ()=> openForm(null));
cancelBtn.addEventListener("click", closeForm);

saveBtn.addEventListener("click", async ()=>{
  try{
    // ✅ si l’admin a choisi de nouvelles images, on les remplace
    const newImgs = await filesToBase64Array(imagesEl);
    const images = newImgs.length ? newImgs : currentImages;

    adminUpsertProduct({
      id: editId,
      name: nameEl.value.trim(),
      categoryId: catEl.value,
      price: priceEl.value,
      stock: stockEl.value,
      status: statusEl.value,
      images
    });

    closeForm();
    render();
  }catch(err){
    alert(err?.message || "Erreur lors de l'ajout des images");
  }
});

async function render(){
  const cats = listCategories();
  const catName = (id)=> cats.find(c=>c.id===id)?.name || "-";
  const rows = listProducts();

  tbody.innerHTML = "";

  for (const p of rows){
    const cover = (Array.isArray(p.images) && p.images.length)
      ? p.images[0]
      : "../assets/img/logo.svg";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <img src="${cover}"
             alt="img"
             style="width:46px;height:46px;object-fit:cover;border-radius:12px;border:1px solid rgba(255,255,255,.14)">
      </td>
      <td>${p.id}</td>
      <td>${p.name}</td>
      <td>${Number(p.price).toFixed(2)}</td>
      <td>${p.stock}</td>
      <td>${catName(p.categoryId)}</td>
      <td class="az-row">
        <button class="az-btn" data-edit="${p.id}">Éditer</button>
        <button class="az-btn danger" data-del="${p.id}">Supprimer</button>
      </td>`;
    tbody.appendChild(tr);
  }

  tbody.querySelectorAll("[data-edit]").forEach(b=>{
    b.addEventListener("click", ()=>{
      const id = b.getAttribute("data-edit");
      const p = rows.find(x=>x.id===id);
      openForm(p);
    });
  });

  tbody.querySelectorAll("[data-del]").forEach(b=>{
    b.addEventListener("click", async ()=>{
      const id = b.getAttribute("data-del");
      const ok = await confirmModal({ title:"Suppression", message:"Supprimer ce produit ?" });
      if (!ok) return;
      adminDeleteProduct(id);
      render();
    });
  });
}

render();





