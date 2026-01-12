export function downloadCSV(filename, rows){
  const esc = (v)=> `"${String(v ?? "").replace(/"/g,'""')}"`;
  const headers = Object.keys(rows[0] || {});
  const csv = [
    headers.map(esc).join(","),
    ...rows.map(r => headers.map(h => esc(r[h])).join(","))
  ].join("\n");

  const blob = new Blob([csv], { type:"text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
