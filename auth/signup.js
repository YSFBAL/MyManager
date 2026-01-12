import { ensureSeed, createClient } from "../shared/js/storage.js";
import { setSession, redirectAfterLogin } from "../shared/js/auth.js";
import { toBase64 } from "../shared/js/utils.js";
import { applyI18n } from "../shared/js/i18n.js";

await ensureSeed();
applyI18n();

const form = document.getElementById("form");
const msg = document.getElementById("msg");

form.addEventListener("submit", async (e)=>{
  e.preventDefault();
  msg.textContent = "";
  const fd = new FormData(form);

  const name = String(fd.get("name")||"").trim();
  const email = String(fd.get("email")||"").trim();
  const password = String(fd.get("password")||"");

  let avatarBase64 = "";
  const file = fd.get("avatar");
  if (file && file.size) avatarBase64 = await toBase64(file);

  try{
    const u = createClient({ name, email, password, avatarBase64 });
    setSession(u);
    redirectAfterLogin(u);
  }catch(err){
    msg.textContent = err.message || "Erreur";
  }
});
