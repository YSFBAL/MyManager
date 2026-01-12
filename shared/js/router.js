import { ensureSeed } from "./storage.js";
import { getSession } from "./auth.js";
import { ROLES } from "./config.js";

export async function boot(){
  await ensureSeed();

  const s = getSession();
  if (!s){
    location.href = "./auth/login.html";
    return;
  }
  location.href = s.role === ROLES.ADMIN ? "./admin/dashboard.html" : "./user/catalog.html";
}
