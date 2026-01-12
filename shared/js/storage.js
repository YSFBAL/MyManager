import { APP, ROLES, ORDER_STATUS } from "./config.js";
import { uid, nowISO, safeParseJSON } from "./utils.js";

const DEFAULT_DB = {
  users: [],
  categories: [],
  products: [],
  orders: [],
  orderItems: [],
  invoices: [],
};

function loadRaw(){
  const s = localStorage.getItem(APP.storageKey);
  if (!s) return null;
  return safeParseJSON(s, null);
}
function saveRaw(db){
  localStorage.setItem(APP.storageKey, JSON.stringify(db));
}

export async function ensureSeed(){
  const existing = loadRaw();
  if (existing) return existing;

  const seedUrl = new URL("../../data/seed.json", import.meta.url);

  const res = await fetch(seedUrl, { cache: "no-store" });

  if (!res.ok) {
   throw new Error(`seed.json introuvable: ${res.status} ${res.statusText} -> ${seedUrl}`);
}
  const seed = await res.json();

  const db = { ...DEFAULT_DB, ...seed };  
  db.users = (db.users || []).map(u => {
    if (!u.passwordHash && u.password) {
      return { ...u, passwordHash: hash(u.password), password: undefined };
    }
    return u;
  });


  if (!db.users?.some(u => u.role === ROLES.ADMIN)) {
    db.users = db.users || [];
    db.users.push({
      id: uid("u"),
      role: ROLES.ADMIN,
      name: "Admin",
      email: "admin@mymanager.com",
      passwordHash: hash("admin123"),
      avatar: "",
      createdAt: nowISO(),
    });
  }

  db.orders = (db.orders || []).map(o => ({ ...o, status: o.status || ORDER_STATUS.PENDING }));

  saveRaw(db);
  return db;
}

export function getDB(){
  return loadRaw() || structuredClone(DEFAULT_DB);
}
export function setDB(db){
  saveRaw(db);
}

export function hash(str){
  let h = 0;
  for (let i=0;i<str.length;i++) h = (h<<5) - h + str.charCodeAt(i);
  return `h_${(h>>>0).toString(16)}`;
}

export function findUserByEmail(email){
  const db = getDB();
  return db.users.find(u => u.email.toLowerCase() === String(email).toLowerCase());
}
export function createClient({ name, email, password, avatarBase64 }){
  const db = getDB();
  if (db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error("Email déjà utilisé");
  }
  const user = {
    id: uid("u"),
    role: ROLES.CLIENT,
    name,
    email,
    passwordHash: hash(password),
    avatar: avatarBase64 || "",
    createdAt: nowISO(),
  };
  db.users.push(user);
  setDB(db);
  return user;
}

export function listCategories(){
  return getDB().categories;
}
export function listProducts(){
  return getDB().products;
}
export function getProduct(id){
  return getDB().products.find(p => p.id === id);
}

export function getCart(userId){
  const db = getDB();
  db.usersCart = db.usersCart || {};
  return db.usersCart[userId] || [];
}
export function setCart(userId, cart){
  const db = getDB();
  db.usersCart = db.usersCart || {};
  db.usersCart[userId] = cart;
  setDB(db);
}
export function clearCart(userId){
  setCart(userId, []);
}

export function createOrder({ userId, items }){
  const db = getDB();
  const orderId = uid("o");
  const createdAt = nowISO();

  let total = 0;
  const orderItems = [];

  for (const it of items){
    const p = db.products.find(x => x.id === it.productId);
    if (!p) throw new Error("Produit introuvable");
    if (p.stock < it.qty) throw new Error(`Stock insuffisant pour ${p.name}`);
    const unitPrice = Number(p.price);
    total += unitPrice * it.qty;

    orderItems.push({
      id: uid("oi"),
      orderId,
      productId: p.id,
      qty: Number(it.qty),
      unitPrice,
    });

    p.stock -= Number(it.qty);
  }

  const order = {
    id: orderId,
    userId,
    status: ORDER_STATUS.PENDING,
    total: Number(total.toFixed(2)),
    createdAt,
  };

  db.orders.push(order);
  db.orderItems.push(...orderItems);

  const invNumber = `INV-${new Date().getFullYear()}-${String(db.invoices.length + 1).padStart(4,"0")}`;
  db.invoices.push({
    id: uid("inv"),
    orderId,
    number: invNumber,
    issuedAt: createdAt,
  });

  setDB(db);
  return order;
}

export function listOrdersByUser(userId){
  const db = getDB();
  return db.orders
    .filter(o => o.userId === userId)
    .sort((a,b) => b.createdAt.localeCompare(a.createdAt));
}

export function listOrdersAll(){
  const db = getDB();
  return [...db.orders].sort((a,b) => b.createdAt.localeCompare(a.createdAt));
}

export function getOrderDetails(orderId){
  const db = getDB();
  const order = db.orders.find(o => o.id === orderId);
  if (!order) return null;
  const user = db.users.find(u => u.id === order.userId);
  const items = db.orderItems
    .filter(oi => oi.orderId === orderId)
    .map(oi => {
      const p = db.products.find(x => x.id === oi.productId);
      return { ...oi, productName: p?.name || "?", product: p || null };
    });
  const invoice = db.invoices.find(i => i.orderId === orderId) || null;
  return { order, user, items, invoice };
}

export function updateOrderStatus(orderId, status){
  const db = getDB();
  const o = db.orders.find(x => x.id === orderId);
  if (!o) throw new Error("Commande introuvable");
  o.status = status;
  setDB(db);
  return o;
}

export function adminUpsertCategory({ id, name }){
  const db = getDB();
  if (!id){
    db.categories.push({ id: uid("cat"), name });
  } else {
    const c = db.categories.find(x => x.id === id);
    if (c) c.name = name;
  }
  setDB(db);
}

export function adminDeleteCategory(id){
  const db = getDB();
  db.categories = db.categories.filter(c => c.id !== id);
  setDB(db);
}

export function adminUpsertProduct(p){
  const db = getDB();
  if (!p.id){
    db.products.push({
      id: uid("p"),
      categoryId: p.categoryId || "",
      name: p.name,
      price: Number(p.price || 0),
      stock: Number(p.stock || 0),
      images: p.images || [],
      status: p.status || "active",
      createdAt: nowISO(),
    });
  } else {
    const x = db.products.find(pp => pp.id === p.id);
    if (x){
      x.categoryId = p.categoryId;
      x.name = p.name;
      x.price = Number(p.price || 0);
      x.stock = Number(p.stock || 0);
      x.images = p.images || [];
      x.status = p.status || "active";
    }
  }
  setDB(db);
}

export function adminDeleteProduct(id){
  const db = getDB();
  db.products = db.products.filter(p => p.id !== id);
  setDB(db);
}

export function adminListClients(){
  const db = getDB();
  return db.users.filter(u => u.role === ROLES.CLIENT);
}
// ✅ Compteur persistant (évite réutilisation d'IDs après suppression)
export function nextProductIdPersistent(){
  const db = readDB();

  db.meta = db.meta || {};

  // init: si jamais le compteur n'existe pas, on le calcule une seule fois depuis la DB
  if (typeof db.meta.lastProductNo !== "number") {
    let max = 0;
    for (const p of (db.products || [])) {
      const m = String(p.id || "").match(/^p_(\d+)$/i);
      if (m) max = Math.max(max, parseInt(m[1], 10));
    }
    db.meta.lastProductNo = max;
  }

  db.meta.lastProductNo += 1;
  writeDB(db);

  return `p_${db.meta.lastProductNo}`;
}
