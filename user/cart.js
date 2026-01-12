import { requireRole } from "../shared/js/auth.js";
import { ROLES } from "../shared/js/config.js";
import { includeHTML, mountTopbar, setActiveNav,updateCartBadge } from "../shared/js/ui.js";
import { getCart, setCart, getProduct } from "../shared/js/storage.js";
import { money } from "../shared/js/utils.js";

const s = requireRole(ROLES.CLIENT);
await includeHTML("#sidebar","../shared/components/sidebar-user.html");
await includeHTML("#navbar","../shared/components/navbar.html");
mountTopbar();
updateCartBadge();
setActiveNav();

const tbody = document.getElementById("tbody");
const grandTotal = document.getElementById("grandTotal");

function render(){
  const cart = getCart(s.userId);
  tbody.innerHTML = "";
  let total = 0;

  for (const it of cart){
    const p = getProduct(it.productId);
    if (!p) continue;
    const line = p.price * it.qty;
    total += line;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${p.name}</td>
      <td>${money(p.price)} DH</td>
      <td><input class="qty" type="number" min="1" value="${it.qty}" data-qty="${p.id}"></td>
      <td>${money(line)} DH</td>
      <td><button class="az-btn danger" data-del="${p.id}">Supprimer</button></td>
    `;
    tbody.appendChild(tr);
  }

  grandTotal.textContent = `Total: ${money(total)} DH`;

  tbody.querySelectorAll("[data-qty]").forEach(inp=>{
    inp.addEventListener("change", ()=>{
      const pid = inp.getAttribute("data-qty");
      const v = Math.max(1, Number(inp.value||1));
      const cart = getCart(s.userId);
      const item = cart.find(x => x.productId === pid);
      if (item) item.qty = v;
      setCart(s.userId, cart);
      render();
    });
  });

  tbody.querySelectorAll("[data-del]").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const pid = btn.getAttribute("data-del");
      let cart = getCart(s.userId);
      cart = cart.filter(x => x.productId !== pid);
      setCart(s.userId, cart);
      render();
    });
  });
}

render();
