/**
 * Specter Storage Module
 * 
 * IndexedDB wrapper for storing encrypted vault data
 * Stores: encrypted vault blob, salt, IV, metadata
 */

const DB_NAME = 'specter-vault';
const DB_VERSION = 1;
const STORE_NAME = 'vault';

export interface VaultStorage {
    id: string;
    salt: string; // base64
    iv: string; // base64
    ciphertext: string; // base64 encrypted vault
    createdAt: number;
    updatedAt: number;
    version: number;
}

export interface SettingsStorage {
    id: string;
    autoLockMinutes: number;
    lockOnBlur: boolean;
    clipboardClearSeconds: number;
    theme: 'dark' | 'light' | 'system';
}

/**
 * Open the IndexedDB database
 */
function openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => {
            reject(new Error('Failed to open database'));
        };

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onupgradeneeded = (event) => {
            const db = (event.target as IDBOpenDBRequest).result;

            // Create vault store
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            }

            // Create settings store
            if (!db.objectStoreNames.contains('settings')) {
                db.createObjectStore('settings', { keyPath: 'id' });
            }
        };
    });
}

/**
 * Check if a vault exists
 */
export async function vaultExists(): Promise<boolean> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get('main');

        request.onerror = () => {
            db.close();
            reject(new Error('Failed to check vault'));
        };

        request.onsuccess = () => {
            db.close();
            resolve(!!request.result);
        };
    });
}

/**
 * Save the encrypted vault
 */
export async function saveVault(
    salt: string,
    iv: string,
    ciphertext: string
): Promise<void> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);

        const existing = store.get('main');

        existing.onsuccess = () => {
            const now = Date.now();
            const vaultData: VaultStorage = {
                id: 'main',
                salt,
                iv,
                ciphertext,
                createdAt: existing.result?.createdAt || now,
                updatedAt: now,
                version: 1,
            };

            const putRequest = store.put(vaultData);

            putRequest.onerror = () => {
                db.close();
                reject(new Error('Failed to save vault'));
            };

            putRequest.onsuccess = () => {
                db.close();
                resolve();
            };
        };

        existing.onerror = () => {
            db.close();
            reject(new Error('Failed to check existing vault'));
        };
    });
}

/**
 * Load the encrypted vault
 */
export async function loadVault(): Promise<VaultStorage | null> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get('main');

        request.onerror = () => {
            db.close();
            reject(new Error('Failed to load vault'));
        };

        request.onsuccess = () => {
            db.close();
            resolve(request.result || null);
        };
    });
}

/**
 * Delete the vault (for reset/clear)
 */
export async function clearVault(): Promise<void> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.delete('main');

        request.onerror = () => {
            db.close();
            reject(new Error('Failed to clear vault'));
        };

        request.onsuccess = () => {
            db.close();
            resolve();
        };
    });
}

/**
 * Save settings
 */
export async function saveSettings(settings: Omit<SettingsStorage, 'id'>): Promise<void> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction('settings', 'readwrite');
        const store = transaction.objectStore('settings');
        const request = store.put({ id: 'main', ...settings });

        request.onerror = () => {
            db.close();
            reject(new Error('Failed to save settings'));
        };

        request.onsuccess = () => {
            db.close();
            resolve();
        };
    });
}

/**
 * Load settings
 */
export async function loadSettings(): Promise<SettingsStorage | null> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction('settings', 'readonly');
        const store = transaction.objectStore('settings');
        const request = store.get('main');

        request.onerror = () => {
            db.close();
            reject(new Error('Failed to load settings'));
        };

        request.onsuccess = () => {
            db.close();
            resolve(request.result || null);
        };
    });
}

/**
 * Get default settings
 */
export function getDefaultSettings(): Omit<SettingsStorage, 'id'> {
    return {
        autoLockMinutes: 5,
        lockOnBlur: true,
        clipboardClearSeconds: 30,
        theme: 'dark',
    };
}

/**
 * Export vault data for backup
 */
export async function exportVaultBlob(): Promise<string | null> {
    const vault = await loadVault();
    if (!vault) return null;

    return JSON.stringify({
        magic: 'SPECTER_V1',
        salt: vault.salt,
        iv: vault.iv,
        ciphertext: vault.ciphertext,
        timestamp: vault.updatedAt,
    });
}

/**
 * Import vault data from backup
 */
export async function importVaultBlob(blob: string): Promise<boolean> {
    try {
        const data = JSON.parse(blob);

        if (data.magic !== 'SPECTER_V1') {
            throw new Error('Invalid backup file');
        }

        await saveVault(data.salt, data.iv, data.ciphertext);
        return true;
    } catch {
        return false;
    }
}
