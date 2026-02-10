/**
 * Specter Vault Module
 * 
 * Main vault logic for managing secrets
 * Combines crypto and storage modules
 */

import type { Secret } from '../types';
import {
    deriveKey,
    generateSalt,
    encryptObject,
    decryptObject,
    uint8ToBase64,
    base64ToUint8,
} from './crypto';
import {
    saveVault,
    loadVault,
    clearVault,
    vaultExists,
} from './storage';

// In-memory vault state (cleared on lock)
let currentKey: CryptoKey | null = null;
let currentSalt: Uint8Array | null = null;
let secretsCache: Secret[] = [];

// Failed attempt tracking for lockout
let failedAttempts = 0;
let lockoutUntil: number | null = null;

/**
 * Get lockout status
 */
export function getLockoutStatus(): { isLocked: boolean; remainingSeconds: number } {
    if (!lockoutUntil) {
        return { isLocked: false, remainingSeconds: 0 };
    }
    const remaining = Math.max(0, Math.ceil((lockoutUntil - Date.now()) / 1000));
    if (remaining <= 0) {
        lockoutUntil = null;
        return { isLocked: false, remainingSeconds: 0 };
    }
    return { isLocked: true, remainingSeconds: remaining };
}

/**
 * Calculate lockout duration based on failed attempts
 */
function getLockoutDuration(attempts: number): number {
    if (attempts >= 10) return 5 * 60 * 1000; // 5 minutes
    if (attempts >= 5) return 60 * 1000; // 1 minute
    return 0;
}

/**
 * Check if vault is unlocked
 */
export function isVaultUnlocked(): boolean {
    return currentKey !== null;
}

/**
 * Get cached secrets (only when unlocked)
 */
export function getSecrets(): Secret[] {
    if (!isVaultUnlocked()) {
        throw new Error('Vault is locked');
    }
    return [...secretsCache];
}

/**
 * Check if a vault already exists
 */
export async function hasExistingVault(): Promise<boolean> {
    return await vaultExists();
}

/**
 * Create a new vault with a master password
 */
export async function createVault(password: string): Promise<void> {
    // Check minimum password length
    if (password.length < 4) {
        throw new Error('Password must be at least 4 characters');
    }

    // Generate new salt
    const salt = generateSalt();

    // Derive encryption key from password
    const key = await deriveKey(password, salt);

    // Initialize empty secrets array
    const secrets: Secret[] = [];

    // Encrypt the empty vault
    const { iv, ciphertext } = await encryptObject(secrets, key);

    // Save to IndexedDB
    await saveVault(uint8ToBase64(salt), iv, ciphertext);

    // Set in-memory state
    currentKey = key;
    currentSalt = salt;
    secretsCache = secrets;
}

/**
 * Unlock an existing vault with the master password
 */
export async function unlockVault(password: string): Promise<Secret[]> {
    // Check if locked out
    const lockoutStatus = getLockoutStatus();
    if (lockoutStatus.isLocked) {
        throw new Error(`Too many failed attempts. Try again in ${lockoutStatus.remainingSeconds} seconds.`);
    }

    // Load encrypted vault from storage
    const vaultData = await loadVault();

    if (!vaultData) {
        throw new Error('No vault found. Create a new vault first.');
    }

    // Get salt from stored data
    const salt = base64ToUint8(vaultData.salt);

    // Derive key from password
    const key = await deriveKey(password, salt);

    try {
        // Try to decrypt
        const secrets = await decryptObject<Secret[]>(
            { iv: vaultData.iv, ciphertext: vaultData.ciphertext },
            key
        );

        // Success! Reset failed attempts and set in-memory state
        failedAttempts = 0;
        lockoutUntil = null;
        currentKey = key;
        currentSalt = salt;
        secretsCache = secrets;

        return secrets;
    } catch {
        // Failed attempt
        failedAttempts++;
        const lockoutDuration = getLockoutDuration(failedAttempts);
        if (lockoutDuration > 0) {
            lockoutUntil = Date.now() + lockoutDuration;
        }
        throw new Error('Wrong password or corrupted vault');
    }
}

/**
 * Lock the vault (clear in-memory data)
 */
export function lockVault(): void {
    currentKey = null;
    currentSalt = null;
    secretsCache = [];
}

/**
 * Save current secrets to storage
 */
async function persistVault(): Promise<void> {
    if (!currentKey || !currentSalt) {
        throw new Error('Vault is locked');
    }

    const { iv, ciphertext } = await encryptObject(secretsCache, currentKey);
    await saveVault(uint8ToBase64(currentSalt), iv, ciphertext);
}

/**
 * Add a new secret
 */
export async function addSecret(secret: Omit<Secret, 'id' | 'createdAt' | 'updatedAt'>): Promise<Secret> {
    if (!isVaultUnlocked()) {
        throw new Error('Vault is locked');
    }

    const now = Date.now();
    const newSecret: Secret = {
        ...secret,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
    };

    secretsCache.push(newSecret);
    await persistVault();

    return newSecret;
}

/**
 * Update an existing secret
 * Saves previous value to history (max 5 versions)
 */
export async function updateSecret(
    id: string,
    updates: Partial<Omit<Secret, 'id' | 'createdAt'>>
): Promise<Secret> {
    if (!isVaultUnlocked()) {
        throw new Error('Vault is locked');
    }

    const index = secretsCache.findIndex(s => s.id === id);
    if (index === -1) {
        throw new Error('Secret not found');
    }

    const currentSecret = secretsCache[index];

    // If value is changing, save current value to history
    let newHistory = currentSecret.history || [];
    if (updates.value && updates.value !== currentSecret.value) {
        const historyEntry = {
            value: currentSecret.value,
            createdAt: currentSecret.updatedAt,
        };
        newHistory = [historyEntry, ...newHistory].slice(0, 5); // Keep max 5 versions
    }

    const updatedSecret: Secret = {
        ...currentSecret,
        ...updates,
        history: newHistory,
        updatedAt: Date.now(),
    };

    secretsCache[index] = updatedSecret;
    await persistVault();

    return updatedSecret;
}

/**
 * Toggle favorite status for a secret
 */
export async function toggleFavorite(id: string): Promise<Secret> {
    if (!isVaultUnlocked()) {
        throw new Error('Vault is locked');
    }

    const index = secretsCache.findIndex(s => s.id === id);
    if (index === -1) {
        throw new Error('Secret not found');
    }

    const secret = secretsCache[index];
    const updatedSecret: Secret = {
        ...secret,
        isFavorite: !secret.isFavorite,
        updatedAt: Date.now(),
    };

    secretsCache[index] = updatedSecret;
    await persistVault();

    return updatedSecret;
}

/**
 * Delete a secret
 */
export async function deleteSecret(id: string): Promise<void> {
    if (!isVaultUnlocked()) {
        throw new Error('Vault is locked');
    }

    const index = secretsCache.findIndex(s => s.id === id);
    if (index === -1) {
        throw new Error('Secret not found');
    }

    secretsCache.splice(index, 1);
    await persistVault();
}

/**
 * Get a single secret by ID
 */
export function getSecret(id: string): Secret | undefined {
    if (!isVaultUnlocked()) {
        throw new Error('Vault is locked');
    }
    return secretsCache.find(s => s.id === id);
}

/**
 * Search secrets by name or tags
 */
export function searchSecrets(query: string): Secret[] {
    if (!isVaultUnlocked()) {
        throw new Error('Vault is locked');
    }

    const lowerQuery = query.toLowerCase();
    return secretsCache.filter(secret =>
        secret.name.toLowerCase().includes(lowerQuery) ||
        secret.tags?.some(tag => tag.toLowerCase().includes(lowerQuery))
    );
}

/**
 * Change the master password
 */
export async function changePassword(
    currentPassword: string,
    newPassword: string
): Promise<void> {
    // First, verify current password by unlocking
    await unlockVault(currentPassword);

    // Generate new salt
    const newSalt = generateSalt();

    // Derive new key
    const newKey = await deriveKey(newPassword, newSalt);

    // Re-encrypt with new key
    const { iv, ciphertext } = await encryptObject(secretsCache, newKey);

    // Save with new encryption
    await saveVault(uint8ToBase64(newSalt), iv, ciphertext);

    // Update in-memory state
    currentKey = newKey;
    currentSalt = newSalt;
}

/**
 * Delete the entire vault (reset)
 */
export async function deleteVault(): Promise<void> {
    await clearVault();
    lockVault();
}

/**
 * Export secrets as .env format
 */
export function exportAsEnv(environment?: string): string {
    if (!isVaultUnlocked()) {
        throw new Error('Vault is locked');
    }

    let secrets = secretsCache;
    if (environment) {
        secrets = secrets.filter(s => s.environment === environment);
    }

    return secrets
        .map(s => `${s.name.toUpperCase().replace(/\s+/g, '_')}=${s.value}`)
        .join('\n');
}

/**
 * Export secrets as JSON
 */
export function exportAsJson(environment?: string): string {
    if (!isVaultUnlocked()) {
        throw new Error('Vault is locked');
    }

    let secrets = secretsCache;
    if (environment) {
        secrets = secrets.filter(s => s.environment === environment);
    }

    const exportData = secrets.map(s => ({
        name: s.name,
        value: s.value,
        type: s.type,
        environment: s.environment,
        tags: s.tags,
    }));

    return JSON.stringify({ secrets: exportData }, null, 2);
}

/**
 * Create an encrypted backup of the vault
 */
export async function createBackup(password: string, secrets: Secret[]): Promise<any> {
    // Generate new salt for the backup
    const salt = generateSalt();

    // Derive key from backup password
    const key = await deriveKey(password, salt);

    // Encrypt the secrets
    const { iv, ciphertext } = await encryptObject(secrets, key);

    // Construct backup object
    return {
        version: 1,
        created: new Date().toISOString(),
        salt: uint8ToBase64(salt),
        iv: iv, // Already base64 string
        data: ciphertext // Already base64 string
    };
}

/**
 * Restore vault from backup
 * Verifies password before restoring
 */
export async function restoreBackup(backupContent: string, password: string): Promise<Secret[]> {
    try {
        const data = JSON.parse(backupContent);

        // Basic validation
        if (!data.salt || !data.iv || !data.data) {
            throw new Error('Invalid backup file format');
        }

        // Convert base64 salt to Uint8Array for key derivation
        const salt = base64ToUint8(data.salt);

        // Derive key from provided password
        const key = await deriveKey(password, salt);

        // Try to decrypt to verify password and data integrity
        const secrets = await decryptObject<Secret[]>(
            { iv: data.iv, ciphertext: data.data },
            key
        );

        // If successful, save to storage (replace current vault)
        // We save the original encrypted data from the backup
        await saveVault(data.salt, data.iv, data.data);

        // Update in-memory state to match the restored vault
        currentKey = key;
        currentSalt = salt;
        secretsCache = secrets;

        return secrets;
    } catch (err) {
        console.error('Restore failed:', err);
        throw new Error('Failed to restore backup: Wrong password or corrupted file');
    }
}

/**
 * Merge secrets from backup into existing vault (Add mode)
 * Updates existing secrets by name, adds new ones
 */
export async function mergeSecrets(backupContent: string, password: string): Promise<Secret[]> {
    if (!isVaultUnlocked()) {
        throw new Error('Vault is locked');
    }

    try {
        const data = JSON.parse(backupContent);

        // Basic validation
        if (!data.salt || !data.iv || !data.data) {
            throw new Error('Invalid backup file format');
        }

        // Convert base64 salt to Uint8Array for key derivation
        const salt = base64ToUint8(data.salt);

        // Derive key from provided password
        const key = await deriveKey(password, salt);

        // Try to decrypt to verify password and data integrity
        const importedSecrets = await decryptObject<Secret[]>(
            { iv: data.iv, ciphertext: data.data },
            key
        );

        // Merge logic: update existing by name, add new ones
        const now = Date.now();
        const existingNames = new Set(secretsCache.map(s => s.name.toLowerCase()));

        for (const imported of importedSecrets) {
            const existingIndex = secretsCache.findIndex(
                s => s.name.toLowerCase() === imported.name.toLowerCase()
            );

            if (existingIndex !== -1) {
                // Update existing secret (keep original id, createdAt)
                const existing = secretsCache[existingIndex];
                secretsCache[existingIndex] = {
                    ...existing,
                    ...imported,
                    id: existing.id, // Keep original ID
                    createdAt: existing.createdAt, // Keep original creation time
                    updatedAt: now,
                };
            } else {
                // Add new secret with fresh ID
                secretsCache.push({
                    ...imported,
                    id: crypto.randomUUID(),
                    createdAt: now,
                    updatedAt: now,
                });
            }
        }

        // Persist merged vault
        await persistVault();

        return [...secretsCache];
    } catch (err) {
        console.error('Merge failed:', err);
        throw new Error('Failed to merge backup: Wrong password or corrupted file');
    }
}

/**
 * Preview backup contents without modifying vault
 * Decrypts and returns secrets for display only
 */
export async function previewBackup(backupContent: string, password: string): Promise<Secret[]> {
    try {
        const data = JSON.parse(backupContent);

        // Basic validation
        if (!data.salt || !data.iv || !data.data) {
            throw new Error('Invalid backup file format');
        }

        // Convert base64 salt to Uint8Array for key derivation
        const salt = base64ToUint8(data.salt);

        // Derive key from provided password
        const key = await deriveKey(password, salt);

        // Try to decrypt to verify password and data integrity
        const secrets = await decryptObject<Secret[]>(
            { iv: data.iv, ciphertext: data.data },
            key
        );

        // Return secrets without modifying vault state
        return secrets;
    } catch (err) {
        console.error('Preview failed:', err);
        throw new Error('Failed to preview backup: Wrong password or corrupted file');
    }
}
