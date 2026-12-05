const DB = "moon-blobs";
function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore("b");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
export async function putBlob(key: string, blob: Blob) {
  const db = await open();
  return new Promise<void>((res, rej) => { const t = db.transaction("b", "readwrite"); t.objectStore("b").put(blob, key); t.oncomplete = () => res(); t.onerror = () => rej(t.error); });
}
export async function getBlobUrl(key: string): Promise<string | null> {
  const db = await open();
  return new Promise(res => { const r = db.transaction("b").objectStore("b").get(key); r.onsuccess = () => res(r.result ? URL.createObjectURL(r.result as Blob) : null); r.onerror = () => res(null); });
}
export async function delBlob(key: string) {
  const db = await open();
  return new Promise<void>(res => { const t = db.transaction("b", "readwrite"); t.objectStore("b").delete(key); t.oncomplete = () => res(); });
}
export async function clearBlobs() {
  await new Promise<void>(res => { const r = indexedDB.deleteDatabase(DB); r.onsuccess = () => res(); r.onerror = () => res(); r.onblocked = () => res(); });
}
