import { ensureSeed } from "../shared/js/storage.js";
import { login, redirectAfterLogin } from "../shared/js/auth.js";
import { applyI18n } from "../shared/js/i18n.js";

await ensureSeed();
applyI18n();

const form = document.getElementById("form");
const msg = document.getElementById("msg");

form.addEventListener("submit", (e)=>{
  e.preventDefault();
  msg.textContent = "";
  const fd = new FormData(form); 
  const email = String(fd.get("email")||"").trim();
  const password = String(fd.get("password")||"");

  try{
    const u = login(email, password);
    redirectAfterLogin(u);
  }catch(err){
    msg.textContent = err.message || "Erreur";
  }
});
