import { APP, ROLES } from "./config.js";
import { findUserByEmail, hash } from "./storage.js";

export function getSession(){
  const raw = localStorage.getItem(APP.sessionKey);
  return raw ? JSON.parse(raw) : null;
}
export function setSession(user){
  localStorage.setItem(APP.sessionKey, JSON.stringify({
    userId: user.id,
    role: user.role,
    email: user.email,
    name: user.name,
  }));
}
export function clearSession(){
  localStorage.removeItem(APP.sessionKey);
}

export function requireAuth(){
  const s = getSession();
  if (!s) {
    location.href = "../auth/login.html";
    return null;
  }
  return s;
}

export function requireRole(role){
  const s = requireAuth();
  if (!s) return null;
  if (s.role !== role){
    location.href = s.role === ROLES.ADMIN ? "../admin/dashboard.html" : "../user/catalog.html";
    return null;
  }
  return s;
} 

export function login(email, password){
  const u = findUserByEmail(email);
  if (!u) throw new Error("Email ou mot de passe incorrect");
  if (u.passwordHash !== hash(password)) throw new Error("Email ou mot de passe incorrect");
  setSession(u);
  return u;
}

export function redirectAfterLogin(user){
  if (user.role === ROLES.ADMIN) location.href = "../admin/dashboard.html";
  else location.href = "../user/catalog.html";
}
