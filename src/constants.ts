
import {
    KeyRound,
    Key,
    Shield,
    FileKey,
    Terminal,
    Award,
    FileCode,
    StickyNote,
    LifeBuoy,
    Wallet,
    Database,
    Wifi,
    FileBadge,
    Server,
    Cloud,
    Github,
    CreditCard,
    type LucideIcon
} from 'lucide-react';
import type { SecretType, Environment } from './types';

// Icon mapping for secret types
export const SECRET_ICONS: Record<SecretType, LucideIcon> = {
    password: KeyRound,
    api_key: Key,
    oauth_token: Shield,
    jwt: FileKey,
    ssh_key: Terminal,
    pem_cert: Award,
    env_variable: FileCode,
    secure_note: StickyNote,
    recovery_code: LifeBuoy,
    wallet_seed: Wallet,
    database_url: Database,
    wifi_password: Wifi,
    license_key: FileBadge,
    github: Github,
    aws: Cloud,
    stripe: CreditCard,
};

// Color mapping for secret types (Premium palette)
export const SECRET_COLORS: Record<SecretType, { from: string; to: string }> = {
    password: { from: '#cba6f7', to: '#a78bfa' }, // Lavender -> Purple
    api_key: { from: '#89b4fa', to: '#60a5fa' }, // Blue -> Sky
    oauth_token: { from: '#89dceb', to: '#22d3ee' }, // Sky -> Cyan
    jwt: { from: '#a6e3a1', to: '#4ade80' }, // Green -> Emerald
    ssh_key: { from: '#f9e2af', to: '#fbbf24' }, // Yellow -> Amber
    pem_cert: { from: '#f38ba8', to: '#fb7185' }, // Pink -> Rose
    env_variable: { from: '#ddb6f2', to: '#c084fc' }, // Mauve -> Violet
    secure_note: { from: '#e879f9', to: '#d946ef' }, // Fuchsia - more vibrant
    recovery_code: { from: '#94e2d5', to: '#2dd4bf' }, // Teal -> Emerald
    wallet_seed: { from: '#fcd34d', to: '#f59e0b' }, // Amber -> Orange
    database_url: { from: '#94a3b8', to: '#475569' }, // Slate -> Dark Slate
    wifi_password: { from: '#38bdf8', to: '#0284c7' }, // Sky -> Blue
    license_key: { from: '#fb923c', to: '#ea580c' }, // Orange -> Red
    github: { from: '#24292e', to: '#181717' }, // Github Dark
    aws: { from: '#ff9900', to: '#ff5500' }, // AWS Orange
    stripe: { from: '#635bff', to: '#00d4ff' }, // Stripe Blurple
};

// Environment labels with icons
export const ENV_CONFIG: Record<Environment, { label: string; icon: LucideIcon }> = {
    dev: { label: 'Development', icon: Terminal },
    staging: { label: 'Staging', icon: Cloud },
    prod: { label: 'Production', icon: Server },
};

// Secret type options for the form - Using string keys for select options
export const SECRET_TYPE_OPTIONS = Object.entries(SECRET_ICONS).map(([key, icon]) => {
    // Generate readable label from snake_case key
    const label = key
        .split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ')
        .replace('Api', 'API')
        .replace('Jwt', 'JWT')
        .replace('Ssh', 'SSH')
        .replace('Pem', 'PEM')
        .replace('Url', 'URL')
        .replace('Wifi', 'WiFi');

    return {
        value: key as SecretType,
        label,
        icon
    };
});
