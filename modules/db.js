(() => {
  const DB_NAME = "x-orbit-local";
  const DB_VERSION = 1;
  const STORES = ["posts", "users", "interactions", "restrictions", "snapshots", "logs", "bookmarks"];
  let dbPromise;

  function open() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        for (const name of STORES) {
          if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: "id" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return dbPromise;
  }

  async function transact(store, mode, operation) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, mode);
      const objectStore = tx.objectStore(store);
      let result;
      try { result = operation(objectStore); } catch (error) { reject(error); return; }
      tx.oncomplete = () => resolve(result?.result ?? result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error("数据库事务已中止"));
    });
  }

  window.XOrbitDB = {
    open,
    put: (store, value) => transact(store, "readwrite", s => s.put(value)),
    add: (store, value) => transact(store, "readwrite", s => s.put(value)),
    get: async (store, id) => {
      const db = await open();
      return new Promise((resolve, reject) => {
        const req = db.transaction(store, "readonly").objectStore(store).get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    },
    all: async store => {
      const db = await open();
      return new Promise((resolve, reject) => {
        const req = db.transaction(store, "readonly").objectStore(store).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
    },
    remove: (store, id) => transact(store, "readwrite", s => s.delete(id)),
    clear: store => transact(store, "readwrite", s => s.clear()),
    count: async store => {
      const db = await open();
      return new Promise((resolve, reject) => {
        const req = db.transaction(store, "readonly").objectStore(store).count();
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    },
    exportAll: async () => {
      const output = { exportedAt: new Date().toISOString(), schemaVersion: DB_VERSION, data: {} };
      for (const store of STORES) output.data[store] = await window.XOrbitDB.all(store);
      return output;
    },
    importAll: async payload => {
      if (!payload || payload.schemaVersion !== DB_VERSION || !payload.data) throw new Error("备份格式不兼容");
      for (const store of STORES) {
        if (Array.isArray(payload.data[store])) {
          for (const item of payload.data[store]) if (item && item.id) await window.XOrbitDB.put(store, item);
        }
      }
    },
    stores: STORES
  };
})();
