import { getOrderDetails } from "../shared/js/storage.js";
import { money } from "../shared/js/utils.js";

const orderId = new URLSearchParams(location.search).get("orderId");
const box = document.getElementById("box");

const d = getOrderDetails(orderId);
if (!d){
  box.innerHTML = `<h3>Facture introuvable</h3>`;
} else {
  const { order, user, items, invoice } = d;

  const lines = items.map(i=>{
    const line = i.qty * i.unitPrice;
    return `
      <tr>
        <td>${i.productName}</td>
        <td>${money(i.unitPrice)} DH</td>
        <td>${i.qty}</td>
        <td>${money(line)} DH</td>
      </tr>
    `;
  }).join("");

  box.innerHTML = `
    <div class="az-row" style="justify-content:space-between;align-items:flex-start">
      <div>
        <h2 style="margin:0">Facture</h2>
        <p class="muted" style="margin:6px 0 0">N° ${invoice?.number || "-"}</p>
        <p class="muted" style="margin:6px 0 0">Date: ${new Date(order.createdAt).toLocaleString()}</p>
      </div>
      <div class="print-actions">
        <button class="az-btn" id="print">Imprimer / PDF</button>
      </div>
    </div>

    <hr style="border:none;border-top:1px solid rgba(255,255,255,.12);margin:12px 0">

    <div class="az-row" style="justify-content:space-between">
      <div>
        <div class="muted">Client</div>
        <div><b>${user?.name || ""}</b></div>
        <div class="muted">${user?.email || ""}</div>
      </div>
      <div>
        <div class="muted">Commande</div>
        <div><b>${order.id}</b></div>
        <div class="muted">Status: ${order.status}</div>
      </div>
    </div>

    <div style="margin-top:12px">
      <table class="az-table">
        <thead><tr><th>Produit</th><th>Prix</th><th>Qté</th><th>Total</th></tr></thead>
        <tbody>${lines}</tbody>
      </table>
    </div>

    <div class="az-row" style="justify-content:flex-end;margin-top:12px">
      <div class="badge">TOTAL: <b>${money(order.total)}</b> DH</div>
    </div>
  `;

  document.getElementById("print").addEventListener("click", ()=> window.print());
}
