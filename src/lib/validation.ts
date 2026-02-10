
import type { SecretType, ValidationResult } from '../types';

/**
 * Validate secret value based on its type
 */
export const validateSecret = (type: SecretType, value: string): ValidationResult => {
    const result: ValidationResult = {
        isValid: true,
        errors: [],
        warnings: [],
    };

    if (!value) {
        result.isValid = false;
        result.errors.push('Value is required');
        return result;
    }

    switch (type) {
        case 'password':
            if (value.length < 8) {
                result.isValid = false;
                result.errors.push('Password must be at least 8 characters long');
            }
            // Simple strength check
            if (!/[A-Z]/.test(value)) result.warnings.push('Add uppercase letters for better security');
            if (!/[0-9]/.test(value)) result.warnings.push('Add numbers for better security');
            if (!/[^A-Za-z0-9]/.test(value)) result.warnings.push('Add special characters for better security');

            // Calculate basic entropy (very rough approximation)
            result.entropyBits = value.length * 4;
            if (result.entropyBits < 40) result.passwordStrength = 'weak';
            else if (result.entropyBits < 60) result.passwordStrength = 'fair';
            else if (result.entropyBits < 80) result.passwordStrength = 'good';
            else if (result.entropyBits < 100) result.passwordStrength = 'strong';
            else result.passwordStrength = 'excellent';
            break;

        case 'api_key':
            if (value.length < 16) {
                result.warnings.push('This API key seems too short');
            }
            if (value.startsWith('sk_')) {
                // Stripe-like key
                if (!value.startsWith('sk_live_') && !value.startsWith('sk_test_')) {
                    result.warnings.push('Unrecognized Stripe key format');
                }
            }
            break;

        case 'jwt':
            if (value.split('.').length !== 3) {
                // Only if it looks like a token, but sometimes people store just the secret key
                // If it's the *signing secret*, it can be anything. 
                // If it's the *token itself*, it has 3 parts.
                // Let's assume user might store either, so just warn.
                result.warnings.push('If this is a JWT token, it should have 3 parts separated by dots');
            }
            break;

        case 'ssh_key':
            if (!value.includes('BEGIN') || !value.includes('PRIVATE KEY')) {
                result.isValid = false;
                result.errors.push('Invalid SSH private key format (missing header)');
            }
            break;

        case 'pem_cert':
            if (!value.includes('BEGIN CERTIFICATE')) {
                result.isValid = false;
                result.errors.push('Invalid PEM certificate format (missing header)');
            }
            break;

        case 'wallet_seed':
            const words = value.trim().split(/\s+/);
            if (![12, 15, 18, 24].includes(words.length)) {
                result.warnings.push(`Standard seed phrases usually have 12, 15, 18, or 24 words (found ${words.length})`);
            }
            break;

        case 'database_url':
            if (!value.includes('://')) {
                result.isValid = false;
                result.errors.push('Invalid database URL format (missing protocol like postgres://)');
            }
            break;

        case 'wifi_password':
            if (value.length < 8) {
                result.warnings.push('WPA2 passwords must be at least 8 characters');
            }
            break;

        case 'license_key':
            if (value.length < 10) {
                result.warnings.push('License key seems too short');
            }
            break;

        case 'github':
            if (!value.startsWith('ghp_') && !value.startsWith('github_pat_')) {
                result.warnings.push('GitHub Personal Access Tokens usually start with "ghp_" or "github_pat_"');
            }
            break;

        case 'aws':
            // Check for Access Key ID format (AKIA/ASIA...)
            // Or JSON format
            if (value.trim().startsWith('{')) {
                try {
                    const json = JSON.parse(value);
                    if (!json.accessKeyId || !json.secretAccessKey) {
                        result.warnings.push('JSON should contain "accessKeyId" and "secretAccessKey"');
                    }
                } catch (e) {
                    result.errors.push('Invalid JSON format for AWS credentials');
                }
            } else {
                if (!value.startsWith('AKIA') && !value.startsWith('ASIA')) {
                    result.warnings.push('AWS Access Key IDs usually start with "AKIA" or "ASIA"');
                }
                if (value.length < 16) {
                    result.errors.push('AWS Access Key ID seems too short');
                }
            }
            break;

        case 'stripe':
            if (!value.startsWith('sk_live_') && !value.startsWith('sk_test_') && !value.startsWith('rk_')) {
                result.warnings.push('Stripe Secret Keys usually start with "sk_live_" or "sk_test_"');
            }
            break;
    }

    return result;
};
