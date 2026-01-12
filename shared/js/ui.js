import { applyI18n, getLang, setLang } from "./i18n.js";
import { clearSession, getSession } from "./auth.js";
import { getCart } from "./storage.js";

export async function includeHTML(selector, url){
  const host = document.querySelector(selector);
  if (!host) return;
  const res = await fetch(url, { cache:"no-store" });
  host.innerHTML = await res.text();
}

export function mountTopbar(){
  const s = getSession();
  const nameEl = document.querySelector("[data-session-name]");
  if (nameEl) nameEl.textContent = s?.name || "";

  const langSel = document.querySelector("[data-lang]");
  if (langSel){
    langSel.value = getLang();
    langSel.addEventListener("change", (e)=> setLang(e.target.value));
  }

  const logoutBtn = document.querySelector("[data-logout]");
  if (logoutBtn){
    logoutBtn.addEventListener("click", ()=>{
      clearSession();
      location.href = "../auth/login.html";
    });
  }

  applyI18n();
}

export function setActiveNav(){
  const path = location.pathname.split("/").pop();
  document.querySelectorAll(".az-nav a").forEach(a=>{
    const href = a.getAttribute("href") || "";
    if (href.endsWith(path)) a.classList.add("active");
  });
}

export function confirmModal({ title="Confirmer", message="Tu es sûr ?", okText="Oui", cancelText="Annuler" }){
  let backdrop = document.querySelector(".az-modal-backdrop");
  if (!backdrop){
    backdrop = document.createElement("div");
    backdrop.className = "az-modal-backdrop";
    backdrop.innerHTML = `
      <div class="az-modal">
        <h3 data-modal-title></h3>
        <p data-modal-message></p>
        <div class="az-row" style="justify-content:flex-end;margin-top:10px">
          <button class="az-btn ghost" data-modal-cancel></button>
          <button class="az-btn danger" data-modal-ok></button>
        </div>
      </div>`;
    document.body.appendChild(backdrop);
  }

  backdrop.querySelector("[data-modal-title]").textContent = title;
  backdrop.querySelector("[data-modal-message]").textContent = message;
  backdrop.querySelector("[data-modal-cancel]").textContent = cancelText;
  backdrop.querySelector("[data-modal-ok]").textContent = okText;

  return new Promise((resolve)=>{
    const cancel = ()=>{ backdrop.classList.remove("show"); cleanup(); resolve(false); };
    const ok = ()=>{ backdrop.classList.remove("show"); cleanup(); resolve(true); };

    const cleanup = ()=>{
      backdrop.querySelector("[data-modal-cancel]").removeEventListener("click", cancel);
      backdrop.querySelector("[data-modal-ok]").removeEventListener("click", ok);
      backdrop.removeEventListener("click", onOutside);
    };

    const onOutside = (e)=>{ if (e.target === backdrop) cancel(); };

    backdrop.querySelector("[data-modal-cancel]").addEventListener("click", cancel);
    backdrop.querySelector("[data-modal-ok]").addEventListener("click", ok);
    backdrop.addEventListener("click", onOutside);

    backdrop.classList.add("show");
  });
}

// ✅ Toast top-right (slide in/out)
export function toast(message, type = "success", ms = 1600){
  // inject styles une seule fois
  if (!document.getElementById("azToastStyle")) {
    const style = document.createElement("style");
    style.id = "azToastStyle";
    style.textContent = `
      .az-toast-wrap{
        position:fixed; top:18px; right:18px;
        z-index:9999; display:flex; flex-direction:column; gap:10px;
        pointer-events:none;
      }
      .az-toast{
        pointer-events:none;
        min-width:220px;
        max-width:360px;
        padding:12px 14px;
        border-radius:14px;
        border:1px solid rgba(255,255,255,.14);
        background: rgba(16,18,24,.85);
        color:#fff;
        backdrop-filter: blur(12px);
        box-shadow: 0 18px 50px rgba(0,0,0,.35);
        transform: translateX(120%);
        opacity: 0;
        animation: azToastIn .32s ease forwards;
      }
      .az-toast .t-title{ font-weight:700; font-size:13px; }
      .az-toast .t-msg{ font-size:13px; opacity:.85; margin-top:2px; }
      .az-toast.success{ border-color: rgba(110,231,183,.35); }
      .az-toast.warn{ border-color: rgba(251,191,36,.35); }
      .az-toast.error{ border-color: rgba(248,113,113,.35); }

      @keyframes azToastIn { to { transform: translateX(0); opacity:1; } }
      @keyframes azToastOut { to { transform: translateX(120%); opacity:0; } }
    `;
    document.head.appendChild(style);
  }

  let wrap = document.querySelector(".az-toast-wrap");
  if (!wrap) {
    wrap = document.createElement("div");
    wrap.className = "az-toast-wrap";
    document.body.appendChild(wrap);
  }

  const el = document.createElement("div");
  el.className = `az-toast ${type}`;
  const title =
    type === "success" ? "✅ Ajouté" :
    type === "warn" ? "⚠️ Info" :
    "⛔ Erreur";

  el.innerHTML = `
    <div class="t-title">${title}</div>
    <div class="t-msg">${message}</div>
  `;

  wrap.appendChild(el);

  window.setTimeout(() => {
    el.style.animation = "azToastOut .28s ease forwards";
    window.setTimeout(() => el.remove(), 280);
  }, ms);
}

export function updateCartBadge(){
  const s = getSession?.();
  const countEl = document.getElementById("navCartCount");
  if (!countEl) return;

  if (!s || s.role !== "client") {
    countEl.textContent = "0";
    return;
  }

  const cart = getCart(s.userId) || [];
  const totalQty = cart.reduce((sum, it) => sum + Number(it.qty || 0), 0);
  countEl.textContent = String(totalQty);
}