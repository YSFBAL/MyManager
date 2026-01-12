export function uid(prefix="id"){
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}
export function nowISO(){ return new Date().toISOString(); }

export function money(n){
  const x = Number(n || 0);
  return x.toFixed(2);
}

export function qs(sel, root=document){ return root.querySelector(sel); }
export function qsa(sel, root=document){ return [...root.querySelectorAll(sel)]; }

export function toBase64(file){
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

export function safeParseJSON(s, fallback){
  try{ return JSON.parse(s); }catch{ return fallback; }
}
