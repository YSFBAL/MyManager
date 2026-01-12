import { APP } from "./config.js";

const dict = {
  fr: {
    "app.name":"MyManager",
    "nav.dashboard":"Dashboard",
    "nav.clients":"Clients",
    "nav.categories":"Catégories",
    "nav.products":"Produits",
    "nav.orders":"Commandes",
    "nav.invoice":"Facture",
    "nav.catalog":"Catalogue",
    "nav.cart":"Panier",
    "nav.myorders":"Mes commandes",
    "nav.profile":"Profil",
    "auth.login":"Connexion",
    "auth.signup":"Inscription",
    "auth.logout":"Déconnexion",
  },
  en: {
    "app.name":"MyManager",
    "nav.dashboard":"Dashboard",
    "nav.clients":"Clients",
    "nav.categories":"Categories",
    "nav.products":"Products",
    "nav.orders":"Orders",
    "nav.invoice":"Invoice",
    "nav.catalog":"Catalog",
    "nav.cart":"Cart",
    "nav.myorders":"My orders",
    "nav.profile":"Profile",
    "auth.login":"Login",
    "auth.signup":"Sign up",
    "auth.logout":"Logout",
  },
  ar: {
    "app.name":"MyManager",
    "nav.dashboard":"لوحة التحكم",
    "nav.clients":"العملاء",
    "nav.categories":"الفئات",
    "nav.products":"المنتجات",
    "nav.orders":"الطلبات",
    "nav.invoice":"الفاتورة",
    "nav.catalog":"الكتالوج",
    "nav.cart":"السلة",
    "nav.myorders":"طلباتي",
    "nav.profile":"الملف الشخصي",
    "auth.login":"تسجيل الدخول",
    "auth.signup":"إنشاء حساب",
    "auth.logout":"تسجيل الخروج",
  }
};

export function getLang(){
  const v = localStorage.getItem("mymanager_lang");
  return APP.supportedLangs.includes(v) ? v : APP.defaultLang;
}
export function setLang(lang){
  localStorage.setItem("mymanager_lang", lang);
  applyI18n();
}

export function t(key){
  const lang = getLang();
  return dict[lang]?.[key] || dict.fr[key] || key;
}

export function applyI18n(){
  const lang = getLang();
  document.documentElement.lang = lang;
  document.documentElement.dir = (lang === "ar") ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach(el=>{
    const key = el.getAttribute("data-i18n");
    el.textContent = t(key);
  });
}
