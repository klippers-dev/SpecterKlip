/**
 * Specter Crypto Module
 * 
 * Provides encryption/decryption using Web Crypto API
 * - Key derivation: PBKDF2 with 100,000 iterations
 * - Encryption: AES-256-GCM (authenticated encryption)
 */

// Constants
const PBKDF2_ITERATIONS = 100000;
const SALT_LENGTH = 16; // 128 bits
const IV_LENGTH = 12; // 96 bits (recommended for GCM)
const KEY_LENGTH = 256; // bits

/**
 * Generate a random salt for key derivation
 */
export function generateSalt(): Uint8Array {
    return crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
}

/**
 * Generate a random IV for encryption
 */
export function generateIV(): Uint8Array {
    return crypto.getRandomValues(new Uint8Array(IV_LENGTH));
}

/**
 * Derive an encryption key from a password using PBKDF2
 * 
 * @param password - The master password
 * @param salt - Random salt (must be stored for decryption)
 * @returns CryptoKey for AES-256-GCM
 */
export async function deriveKey(
    password: string,
    salt: Uint8Array
): Promise<CryptoKey> {
    // Encode password as UTF-8 bytes
    const passwordBuffer = new TextEncoder().encode(password);

    // Import password as a key for PBKDF2
    const passwordKey = await crypto.subtle.importKey(
        'raw',
        passwordBuffer,
        'PBKDF2',
        false,
        ['deriveKey']
    );

    // Derive the actual encryption key
    const derivedKey = await crypto.subtle.deriveKey(
        {
            name: 'PBKDF2',
            salt: salt as BufferSource,
            iterations: PBKDF2_ITERATIONS,
            hash: 'SHA-256',
        },
        passwordKey,
        {
            name: 'AES-GCM',
            length: KEY_LENGTH,
        },
        false, // not extractable
        ['encrypt', 'decrypt']
    );

    return derivedKey;
}

/**
 * Encrypt data using AES-256-GCM
 * 
 * @param data - Plain text data to encrypt
 * @param key - CryptoKey from deriveKey()
 * @returns Object with iv and encrypted ciphertext
 */
export async function encrypt(
    data: string,
    key: CryptoKey
): Promise<{ iv: Uint8Array; ciphertext: ArrayBuffer }> {
    const iv = generateIV();
    const encodedData = new TextEncoder().encode(data);

    const ciphertext = await crypto.subtle.encrypt(
        {
            name: 'AES-GCM',
            iv: iv as BufferSource,
        },
        key,
        encodedData
    );

    return { iv, ciphertext };
}

/**
 * Decrypt data using AES-256-GCM
 * 
 * @param ciphertext - Encrypted data
 * @param key - CryptoKey from deriveKey()
 * @param iv - Initialization vector used during encryption
 * @returns Decrypted plain text
 */
export async function decrypt(
    ciphertext: ArrayBuffer,
    key: CryptoKey,
    iv: Uint8Array
): Promise<string> {
    const decryptedBuffer = await crypto.subtle.decrypt(
        {
            name: 'AES-GCM',
            iv: iv as BufferSource,
        },
        key,
        ciphertext
    );

    return new TextDecoder().decode(decryptedBuffer);
}

/**
 * Convert ArrayBuffer to base64 string for storage
 */
export function bufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

/**
 * Convert base64 string back to ArrayBuffer
 */
export function base64ToBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
}

/**
 * Convert Uint8Array to base64 string
 */
export function uint8ToBase64(uint8: Uint8Array): string {
    return bufferToBase64(uint8.buffer as ArrayBuffer);
}

/**
 * Convert base64 string to Uint8Array
 */
export function base64ToUint8(base64: string): Uint8Array {
    return new Uint8Array(base64ToBuffer(base64));
}

/**
 * Encrypt an object (JSON serializable)
 */
export async function encryptObject<T>(
    data: T,
    key: CryptoKey
): Promise<{ iv: string; ciphertext: string }> {
    const jsonString = JSON.stringify(data);
    const { iv, ciphertext } = await encrypt(jsonString, key);

    return {
        iv: uint8ToBase64(iv),
        ciphertext: bufferToBase64(ciphertext),
    };
}

/**
 * Decrypt an object (JSON serializable)
 */
export async function decryptObject<T>(
    encryptedData: { iv: string; ciphertext: string },
    key: CryptoKey
): Promise<T> {
    const iv = base64ToUint8(encryptedData.iv);
    const ciphertext = base64ToBuffer(encryptedData.ciphertext);

    const jsonString = await decrypt(ciphertext, key, iv);
    return JSON.parse(jsonString) as T;
}
