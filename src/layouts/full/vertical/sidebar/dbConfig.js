import { openDB } from 'idb';

const dbPromise = openDB('app-db', 1, {
  upgrade(db) {
    if (!db.objectStoreNames.contains('menu')) {
      db.createObjectStore('menu');
    }
  },
});

// Save menu items
export const setMenuCache = async (menuItems) => {
  const db = await dbPromise;
  await db.put('menu', menuItems, 'menuItems'); // key = 'menuItems'
};

// Get menu items
export const getMenuCache = async () => {
  const db = await dbPromise;
  return await db.get('menu', 'menuItems');
};

// Remove menu items (for logout)
export const clearMenuCache = async () => {
  const db = await dbPromise;
  await db.delete('menu', 'menuItems'); // deletes only the menu cache
};

// Clear all stores (optional)
export const clearAllCache = async () => {
  const db = await dbPromise;
  const tx = db.transaction(db.objectStoreNames, 'readwrite');
  for (const storeName of db.objectStoreNames) {
    await tx.objectStore(storeName).clear();
  }
  await tx.done;
};
