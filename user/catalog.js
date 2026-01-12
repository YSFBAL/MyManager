import { requireRole } from "../shared/js/auth.js";
import { ROLES } from "../shared/js/config.js";
import { includeHTML, mountTopbar, setActiveNav,toast, updateCartBadge } from "../shared/js/ui.js";
import { listCategories, listProducts, getCart, setCart } from "../shared/js/storage.js";
import { money } from "../shared/js/utils.js";

const s = requireRole(ROLES.CLIENT);
await includeHTML("#sidebar","../shared/components/sidebar-user.html");
await includeHTML("#navbar","../shared/components/navbar.html");
mountTopbar();
updateCartBadge();
setActiveNav();

const qEl = document.getElementById("q");
const sortEl = document.getElementById("sort");
const catEl = document.getElementById("cat");
const grid = document.getElementById("grid");

const categories = listCategories();
for (const c of categories){
  const o = document.createElement("option");
  o.value = c.id; o.textContent = c.name;
  catEl.appendChild(o);
}

function render(){
  const q = qEl.value.trim().toLowerCase();
  const cat = catEl.value;
  const sort = sortEl.value;

  let products = listProducts()
    .filter(p => (p.status ?? "active") === "active")
    .filter(p => !cat || p.categoryId === cat)
    .filter(p => !q || p.name.toLowerCase().includes(q));

  if (sort === "price_asc") products.sort((a,b)=>a.price-b.price);
  if (sort === "price_desc") products.sort((a,b)=>b.price-a.price);
  if (sort === "new") products.sort((a,b)=> (b.createdAt||"").localeCompare(a.createdAt||""));

  grid.innerHTML = "";
  for (const p of products){
    const div = document.createElement("div");
    div.className = "az-card card-prod";

    // ✅ IMAGE COVER
    const cover = (Array.isArray(p.images) && p.images.length)
      ? p.images[0]
      : "../assets/img/logo.svg";

    div.innerHTML = `
      <div style="border:1px solid rgba(255,255,255,.14);border-radius:14px;overflow:hidden">
        <img src="${cover}" alt="${p.name}"
             style="width:100%;height:170px;object-fit:cover;display:block">
      </div>

      <h4 class="prod-title" style="margin-top:10px">${p.name}</h4>
      <div class="prod-meta">Prix: <b>${money(p.price)} DH</b> • Stock: ${p.stock}</div>

      <div class="az-row" style="margin-top:10px;justify-content:space-between">
        <a class="az-btn" href="./product.html?id=${encodeURIComponent(p.id)}">Détails</a>
        <button class="az-btn primary" ${p.stock<=0?"disabled":""} data-add="${p.id}">
            ${p.stock<=0 ? "Indisponible" : "+ Panier"}
        </button>
      </div>
    `;
    grid.appendChild(div);
  }

  grid.querySelectorAll("[data-add]").forEach(btn=>{
    
  btn.addEventListener("click", ()=>{
    const pid = btn.getAttribute("data-add");

    // ✅ vérifier stock live (sécurité)
    const p = listProducts().find(x => x.id === pid);
    if (!p || Number(p.stock) <= 0) {
      toast("Ce produit est indisponible.", "warn");
      btn.textContent = "Indisponible";
      btn.disabled = true;
      return;
    }

    const cart = getCart(s.userId);
    const it = cart.find(x => x.productId === pid);
    if (it) it.qty += 1;
    else cart.push({ productId: pid, qty: 1 });

    setCart(s.userId, cart);

    // ✅ update badge + toast
    updateCartBadge();
    toast(`"${p.name}" ajouté au panier.`, "success", 1500);

    btn.textContent = "Ajouté ✓";
    setTimeout(()=>btn.textContent="+ Panier", 650);
  });
  });
}

[qEl, sortEl, catEl].forEach(el => el.addEventListener("input", render));
render();
