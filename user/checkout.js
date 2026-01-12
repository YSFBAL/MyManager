import { requireRole } from "../shared/js/auth.js";
import { ROLES } from "../shared/js/config.js";
import { includeHTML, mountTopbar, setActiveNav,updateCartBadge } from "../shared/js/ui.js";
import { getCart, getProduct, createOrder, clearCart } from "../shared/js/storage.js";
import { money } from "../shared/js/utils.js";

const s = requireRole(ROLES.CLIENT);
await includeHTML("#sidebar","../shared/components/sidebar-user.html");
await includeHTML("#navbar","../shared/components/navbar.html");
mountTopbar();
updateCartBadge();
setActiveNav();

const box = document.getElementById("box");

function render(){
  const cart = getCart(s.userId);
  if (!cart.length){
    box.innerHTML = `<p class="muted">Panier vide.</p><a class="az-btn" href="./catalog.html">Aller au catalogue</a>`;
    return;
  }

  let total = 0;
  const lines = cart.map(it=>{
    const p = getProduct(it.productId);
    const line = (p?.price||0) * it.qty;
    total += line;
    return `<li>${p?.name||"?"} — ${it.qty} × ${money(p?.price||0)} = <b>${money(line)}</b> DH</li>`;
  }).join("");

  box.innerHTML = `
    <ul style="margin:0 0 10px 18px">${lines}</ul>
    <div class="az-row" style="justify-content:space-between">
      <div class="badge">Total: <b>${money(total)}</b> DH</div>
      <div class="az-row">
        <a class="az-btn" href="./cart.html">← Retour panier</a>
        <button class="az-btn primary" id="confirm">Confirmer</button>
      </div>
    </div>
    <div id="msg" class="muted" style="margin-top:10px"></div>
  `;

  document.getElementById("confirm").addEventListener("click", ()=>{
    const msg = document.getElementById("msg");
    try{
      const order = createOrder({ userId: s.userId, items: cart });
      clearCart(s.userId);
      msg.textContent = `Commande créée: ${order.id}`;
      setTimeout(()=> location.href = "./orders.html", 700);
    }catch(err){
      msg.textContent = err.message || "Erreur";
    }
  });
}

render();
