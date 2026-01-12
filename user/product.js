import { requireRole } from "../shared/js/auth.js";
import { ROLES } from "../shared/js/config.js";
import { includeHTML, mountTopbar, setActiveNav,toast, updateCartBadge } from "../shared/js/ui.js"; 
import { getProduct, getCart, setCart } from "../shared/js/storage.js";
import { money } from "../shared/js/utils.js";

const s = requireRole(ROLES.CLIENT);
await includeHTML("#sidebar","../shared/components/sidebar-user.html");
await includeHTML("#navbar","../shared/components/navbar.html");
mountTopbar();
updateCartBadge();
setActiveNav();

const id = new URLSearchParams(location.search).get("id");
const p = getProduct(id);
const box = document.getElementById("box");

if (!p){
  box.innerHTML = `<h3>Produit introuvable</h3><a class="az-btn" href="./catalog.html">← Retour</a>`;
} else {
  // ✅ IMAGE COVER
  const cover = (Array.isArray(p.images) && p.images.length)
    ? p.images[0]
    : "../assets/img/logo.svg";

  box.innerHTML = `
    <div class="az-row" style="justify-content:space-between">
      <div>
        <h3 style="margin:0">${p.name}</h3>
        <p class="muted" style="margin:6px 0 0">
          Prix: <b>${money(p.price)} DH</b> • Stock: ${p.stock}
        </p>
      </div>
      <a class="az-btn" href="./catalog.html">← Catalogue</a>
    </div>

    <div style="margin-top:12px;border:1px solid rgba(255,255,255,.14);border-radius:16px;overflow:hidden">
      <img src="${cover}" alt="${p.name}"
           style="width:100%;max-height:340px;object-fit:cover;display:block">
    </div>

    <div class="az-row" style="margin-top:12px">
      <button id="add" class="az-btn primary" ${p.stock<=0?"disabled":""}>
         ${p.stock<=0 ? "Indisponible" : "+ Ajouter au panier"}
      </button>
      <a class="az-btn" href="./cart.html">Voir panier</a>
    </div>
  `;

  document.getElementById("add").addEventListener("click", ()=>{
  // ✅ stock safety
  const fresh = getProduct(p.id);
  if (!fresh || Number(fresh.stock) <= 0) {
    toast("Ce produit est indisponible.", "warn");
    return;
  }

  const cart = getCart(s.userId);
  const it = cart.find(x => x.productId === fresh.id);
  if (it) it.qty += 1;
  else cart.push({ productId: fresh.id, qty: 1 });
  setCart(s.userId, cart);

  updateCartBadge();
  toast(`"${fresh.name}" ajouté au panier.`, "success", 1500);
  });
}
