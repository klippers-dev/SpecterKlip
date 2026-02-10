/* ============================================
   Specter - TypeScript Type Definitions
   ============================================ */

/**
 * Secret type categories
 * Each type enables smart behavior and validation
 */
export type SecretType =
  | 'password'
  | 'api_key'
  | 'oauth_token'
  | 'jwt'
  | 'ssh_key'
  | 'pem_cert'
  | 'env_variable'
  | 'secure_note'
  | 'recovery_code'
  | 'wallet_seed'
  | 'database_url'
  | 'wifi_password'
  | 'license_key'
  | 'github'
  | 'aws'
  | 'stripe';

/**
 * Environment types for .env workspaces
 */
export type Environment = 'dev' | 'staging' | 'prod';

/**
 * Secret entry in the vault
 */
export interface Secret {
  id: string;
  type: SecretType;
  name: string;
  value: string; // Encrypted when stored
  environment?: Environment;
  tags?: string[];
  isFavorite?: boolean; // Pin to top
  createdAt: number;
  updatedAt: number;
  lastAccessedAt?: number;
  expiresAt?: number; // Timestamp when secret expires
  history?: SecretVersion[]; // Version history (max 5)
  metadata?: SecretMetadata;
}

/**
 * Version history entry for a secret
 */
export interface SecretVersion {
  value: string;
  createdAt: number;
  note?: string; // Optional change note
}

/**
 * Optional metadata for secrets
 */
export interface SecretMetadata {
  username?: string;
  url?: string;
  notes?: string;
  customFields?: Record<string, string>;
}

/**
 * Vault configuration
 */
export interface VaultConfig {
  version: number;
  createdAt: number;
  lastUnlockedAt?: number;
  settings: VaultSettings;
}

/**
 * User configurable vault settings
 */
export interface VaultSettings {
  autoLockTimeout: number; // ms
  clipboardClearTimeout: number; // ms
  showEntropyMeter: boolean;
  enableFocusBlur: boolean;
  enableClipboardGuard: boolean;
  defaultEnvironment: Environment;
}

/**
 * Vault state for the app
 */
export interface VaultState {
  isLocked: boolean;
  isInitialized: boolean;
  secrets: Secret[];
  config: VaultConfig | null;
  searchQuery: string;
  selectedEnvironment: Environment | 'all';
  selectedType: SecretType | 'all';
}

/**
 * Password strength levels
 */
export type PasswordStrength = 'weak' | 'fair' | 'good' | 'strong' | 'excellent';

/**
 * Secret validation result
 */
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  passwordStrength?: PasswordStrength;
  entropyBits?: number;
}

/**
 * Secret type configuration
 */
export interface SecretTypeConfig {
  type: SecretType;
  label: string;
  description: string;
  icon: string;
  color: string;
  validator?: (value: string) => ValidationResult;
}

/**
 * Default vault settings
 */
export const DEFAULT_VAULT_SETTINGS: VaultSettings = {
  autoLockTimeout: 5 * 60 * 1000, // 5 minutes
  clipboardClearTimeout: 30 * 1000, // 30 seconds
  showEntropyMeter: true,
  enableFocusBlur: true,
  enableClipboardGuard: true,
  defaultEnvironment: 'dev',
};

/**
 * Secret type configurations
 */
export const SECRET_TYPE_CONFIGS: SecretTypeConfig[] = [
  {
    type: 'password',
    label: 'Password',
    description: 'Login password or passphrase',
    icon: 'KeyRound',
    color: '#7c3aed',
  },
  {
    type: 'api_key',
    label: 'API Key',
    description: 'REST API authentication key',
    icon: 'Key',
    color: '#2563eb',
  },
  {
    type: 'oauth_token',
    label: 'OAuth Token',
    description: 'OAuth 2.0 access or refresh token',
    icon: 'Shield',
    color: '#06b6d4',
  },
  {
    type: 'jwt',
    label: 'JWT Secret',
    description: 'JSON Web Token signing secret',
    icon: 'FileKey',
    color: '#10b981',
  },
  {
    type: 'ssh_key',
    label: 'SSH Key',
    description: 'SSH private key for server access',
    icon: 'Terminal',
    color: '#f59e0b',
  },
  {
    type: 'pem_cert',
    label: 'PEM Certificate',
    description: 'SSL/TLS certificate in PEM format',
    icon: 'Award',
    color: '#ef4444',
  },
  {
    type: 'env_variable',
    label: 'Env Variable',
    description: 'Environment configuration variable',
    icon: 'FileCode',
    color: '#8b5cf6',
  },
  {
    type: 'secure_note',
    label: 'Secure Note',
    description: 'Encrypted text note',
    icon: 'StickyNote',
    color: '#ec4899',
  },
  {
    type: 'recovery_code',
    label: 'Recovery Code',
    description: '2FA backup or recovery codes',
    icon: 'LifeBuoy',
    color: '#14b8a6',
  },
  {
    type: 'wallet_seed',
    label: 'Wallet Seed',
    description: 'Crypto wallet seed phrase',
    icon: 'Wallet',
    color: '#eab308',
  },
  {
    type: 'database_url',
    label: 'Database URL',
    description: 'Database connection string',
    icon: 'Database',
    color: '#475569',
  },
  {
    type: 'wifi_password',
    label: 'WiFi Password',
    description: 'WiFi network credentials',
    icon: 'Wifi',
    color: '#0ea5e9',
  },
  {
    type: 'license_key',
    label: 'License Key',
    description: 'Software license key',
    icon: 'FileBadge',
    color: '#f97316',
  },
];
