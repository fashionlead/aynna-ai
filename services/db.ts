import { WardrobeItem, UserPhoto } from '../types';

const DB_NAME = 'AynnaDB';
const WARDROBE_STORE = 'wardrobe';
const PHOTOS_STORE = 'user_photos';
const DB_VERSION = 2; // Bumped version for new store

export const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      
      // Create Wardrobe Store if not exists
      if (!db.objectStoreNames.contains(WARDROBE_STORE)) {
        db.createObjectStore(WARDROBE_STORE, { keyPath: 'id' });
      }

      // Create User Photos Store if not exists
      if (!db.objectStoreNames.contains(PHOTOS_STORE)) {
        db.createObjectStore(PHOTOS_STORE, { keyPath: 'id' });
      }
    };
  });
};

// --- Wardrobe Operations ---

export const saveItem = async (item: WardrobeItem): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(WARDROBE_STORE, 'readwrite');
    const store = transaction.objectStore(WARDROBE_STORE);
    const request = store.put(item);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const deleteItem = async (id: string): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(WARDROBE_STORE, 'readwrite');
    const store = transaction.objectStore(WARDROBE_STORE);
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const getAllItems = async (): Promise<WardrobeItem[]> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(WARDROBE_STORE, 'readonly');
    const store = transaction.objectStore(WARDROBE_STORE);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

// --- User Photo Operations ---

export const saveUserPhoto = async (photo: UserPhoto): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PHOTOS_STORE, 'readwrite');
    const store = transaction.objectStore(PHOTOS_STORE);
    const request = store.put(photo);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const deleteUserPhoto = async (id: string): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PHOTOS_STORE, 'readwrite');
    const store = transaction.objectStore(PHOTOS_STORE);
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const getAllUserPhotos = async (): Promise<UserPhoto[]> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PHOTOS_STORE, 'readonly');
    const store = transaction.objectStore(PHOTOS_STORE);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};