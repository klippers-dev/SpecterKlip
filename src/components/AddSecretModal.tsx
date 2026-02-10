
import React, { useState } from 'react';
import {
    X,
    Plus,
    FileKey,
    StickyNote,
    Key,
    Server,
    Sparkles,
    ShieldCheck,
    AlertCircle,
    AlertTriangle,
    Clock,
    Pencil,
    Eye,
    EyeOff,
    RefreshCw
} from 'lucide-react';
import type { SecretType, Environment, Secret, ValidationResult } from '../types';
import { SECRET_TYPE_OPTIONS, SECRET_COLORS } from '../constants';
import { validateSecret } from '../lib/validation';
import { generatePassword } from '../lib/utils';

const TYPE_CONFIG: Record<string, {
    label: string;
    placeholder: string;
    namePlaceholder: string;
    helper?: string
}> = {
    password: {
        label: 'Password',
        placeholder: '••••••••••••',
        namePlaceholder: 'My Account Password',
    },
    api_key: {
        label: 'API Key',
        placeholder: 'sk_xxx... or pk_xxx...',
        namePlaceholder: 'Stripe API Key',
    },
    oauth_token: {
        label: 'OAuth Token',
        placeholder: 'Bearer token...',
        namePlaceholder: 'Google OAuth Token',
    },
    jwt: {
        label: 'JWT Token',
        placeholder: 'eyJhbGciOiJ...',
        namePlaceholder: 'Auth JWT Secret',
    },
    ssh_key: {
        label: 'Private Key',
        placeholder: '-----BEGIN OPENSSH PRIVATE KEY-----...',
        namePlaceholder: 'Server SSH Key',
    },
    pem_cert: {
        label: 'Certificate',
        placeholder: '-----BEGIN CERTIFICATE-----...',
        namePlaceholder: 'SSL Certificate',
    },
    env_variable: {
        label: 'Environment Variable',
        placeholder: 'KEY=value',
        namePlaceholder: 'DATABASE_URL',
    },
    secure_note: {
        label: 'Note Content',
        placeholder: 'Your private notes...',
        namePlaceholder: 'Private Notes',
    },
    recovery_code: {
        label: 'Recovery Codes',
        placeholder: 'XXXX-XXXX-XXXX',
        namePlaceholder: 'Google 2FA Codes',
    },
    wallet_seed: {
        label: 'Seed Phrase',
        placeholder: 'word1 word2 word3...',
        namePlaceholder: 'Bitcoin Wallet',
    },
    database_url: {
        label: 'Connection String',
        placeholder: 'postgres://user:pass@host:5432/db',
        namePlaceholder: 'Postgres DB',
    },
    wifi_password: {
        label: 'WiFi Password',
        placeholder: 'Network password',
        namePlaceholder: 'Home WiFi',
    },
    license_key: {
        label: 'License Key',
        placeholder: 'XXXX-XXXX-XXXX-XXXX',
        namePlaceholder: 'JetBrains License',
    },
    github: {
        label: 'Personal Access Token',
        placeholder: 'ghp_xxxxxxxxxxxx',
        namePlaceholder: 'GitHub PAT',
        helper: 'Generate in GitHub Developer Settings.'
    },
    aws: {
        label: 'AWS Credentials',
        placeholder: 'AKIA...',
        namePlaceholder: 'AWS Credentials',
        helper: 'Your Access Key ID or JSON with both keys.'
    },
    stripe: {
        label: 'Secret Key',
        placeholder: 'sk_live_... or sk_test_...',
        namePlaceholder: 'Stripe Secret Key',
        helper: 'Found in Stripe Dashboard > API keys.'
    },
};

// Types that should NOT show Environment field
const NO_ENV_TYPES = ['secure_note', 'wallet_seed', 'wifi_password', 'license_key', 'ssh_key', 'pem_cert', 'github', 'recovery_code'];

// Types that should NOT show Tags field
const NO_TAG_TYPES = ['recovery_code', 'wallet_seed', 'wifi_password', 'oauth_token', 'jwt'];

interface AddSecretModalProps {
    onClose: () => void;
    onAdd: (secret: Omit<Secret, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
    isOpen?: boolean;
    editingSecret?: Secret | null;
}

const AddSecretModal: React.FC<AddSecretModalProps> = ({ onClose, onAdd, editingSecret }) => {
    const isEditMode = !!editingSecret;

    const [newSecret, setNewSecret] = useState(() => {
        if (editingSecret) {
            return {
                type: editingSecret.type,
                name: editingSecret.name,
                value: editingSecret.value,
                environment: editingSecret.environment || 'dev' as Environment,
                tags: editingSecret.tags?.join(', ') || '',
                expiresAt: editingSecret.expiresAt
                    ? new Date(editingSecret.expiresAt).toISOString().split('T')[0]
                    : '',
            };
        }
        return {
            type: 'api_key' as SecretType,
            name: '',
            value: '',
            environment: 'dev' as Environment,
            tags: '',
            expiresAt: '',
        };
    });
    const [validation, setValidation] = useState<ValidationResult>({ isValid: true, errors: [], warnings: [] });
    const [showValue, setShowValue] = useState(false);

    React.useEffect(() => {
        if (newSecret.value) {
            setValidation(validateSecret(newSecret.type, newSecret.value));
        } else {
            setValidation({ isValid: true, errors: [], warnings: [] });
        }
    }, [newSecret.type, newSecret.value]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newSecret.name || !newSecret.value) return;
        if (!validation.isValid) return;

        const tags = newSecret.tags
            .split(',')
            .map(t => t.trim())
            .filter(Boolean);

        const expiresAtTimestamp = newSecret.expiresAt ? new Date(newSecret.expiresAt).getTime() : undefined;

        // Only include environment if the type supports it
        const shouldIncludeEnv = !NO_ENV_TYPES.includes(newSecret.type);

        await onAdd({
            type: newSecret.type,
            name: newSecret.name,
            value: newSecret.value,
            environment: shouldIncludeEnv ? newSecret.environment : undefined,
            tags,
            expiresAt: expiresAtTimestamp,
        });
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <div className="modal-title">
                        {isEditMode ? (
                            <Pencil size={20} className="modal-title-icon" aria-hidden="true" />
                        ) : (
                            <Plus size={20} className="modal-title-icon" aria-hidden="true" />
                        )}
                        <h2>{isEditMode ? 'Edit Secret' : 'Add New Secret'}</h2>
                    </div>
                    <button
                        className="btn btn-ghost btn-icon"
                        onClick={onClose}
                        aria-label="Close modal"
                    >
                        <X size={20} aria-hidden="true" />
                    </button>
                </div>
                <form className="modal-body" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="secret-type">
                            <FileKey size={14} strokeWidth={1.5} aria-hidden="true" />
                            Type
                        </label>
                        <div className="secret-type-grid">
                            {SECRET_TYPE_OPTIONS.map((type) => {
                                const TypeIcon = type.icon;
                                const colors = SECRET_COLORS[type.value];
                                const isSelected = newSecret.type === type.value;
                                return (
                                    <button
                                        key={type.value}
                                        type="button"
                                        className={`type-option ${isSelected ? 'selected' : ''}`}
                                        onClick={() => setNewSecret({ ...newSecret, type: type.value })}
                                        style={isSelected ? {
                                            borderColor: colors.from,
                                            background: `linear-gradient(135deg, ${colors.from}15, ${colors.to}08)`,
                                        } : undefined}
                                    >
                                        <div
                                            className="type-icon"
                                            style={{ background: `linear-gradient(135deg, ${colors.from}, ${colors.to})` }}
                                        >
                                            <TypeIcon size={16} />
                                        </div>
                                        <span className="type-label">{type.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                    <div className="form-group">
                        <label htmlFor="secret-name">
                            <StickyNote size={14} aria-hidden="true" />
                            Name
                        </label>
                        <input
                            id="secret-name"
                            type="text"
                            className="input"
                            placeholder={TYPE_CONFIG[newSecret.type]?.namePlaceholder || 'Secret Name'}
                            value={newSecret.name}
                            onChange={(e) => setNewSecret({ ...newSecret, name: e.target.value })}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <div className="flex justify-between items-center mb-2">
                            <label htmlFor="secret-value" style={{ marginBottom: 0 }}>
                                <Key size={14} aria-hidden="true" />
                                {TYPE_CONFIG[newSecret.type]?.label || 'Value'}
                            </label>
                            {/* Generator Button (Only for password/text types) */}
                            {newSecret.type !== 'secure_note' && newSecret.type !== 'ssh_key' && newSecret.type !== 'pem_cert' && (
                                <button
                                    type="button"
                                    className="generate-btn"
                                    onClick={() => {
                                        const pass = generatePassword(20);
                                        setNewSecret({ ...newSecret, value: pass });
                                        setShowValue(true);
                                    }}
                                    title="Generate Strong Password"
                                >
                                    <RefreshCw size={14} />
                                    <span className="text-xs">Generate</span>
                                </button>
                            )}
                        </div>
                        {newSecret.type === 'secure_note' || newSecret.type === 'ssh_key' || newSecret.type === 'pem_cert' ? (
                            <textarea
                                id="secret-value"
                                className="input input-mono"
                                placeholder={TYPE_CONFIG[newSecret.type]?.placeholder || "Enter your secret content..."}
                                value={newSecret.value}
                                onChange={(e) => setNewSecret({ ...newSecret, value: e.target.value })}
                                required
                                rows={5}
                                style={{ resize: 'vertical', minHeight: '120px' }}
                            />
                        ) : (
                            <div className="input-with-toggle">
                                <input
                                    id="secret-value"
                                    type={showValue ? "text" : "password"}
                                    className="input input-mono"
                                    placeholder={TYPE_CONFIG[newSecret.type]?.placeholder || "Your secret value"}
                                    value={newSecret.value}
                                    onChange={(e) => setNewSecret({ ...newSecret, value: e.target.value })}
                                    required
                                />
                                <button
                                    type="button"
                                    className="input-toggle-btn"
                                    onClick={() => setShowValue(!showValue)}
                                    aria-label={showValue ? "Hide value" : "Show value"}
                                    title={showValue ? "Hide" : "Show"}
                                >
                                    {showValue ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        )}
                        {TYPE_CONFIG[newSecret.type]?.helper && (
                            <p className="form-helper">{TYPE_CONFIG[newSecret.type]?.helper}</p>
                        )}
                    </div>

                    {/* Validation Feedback */}
                    {(newSecret.value && (validation.errors.length > 0 || validation.warnings.length > 0)) && (
                        <div className={`validation-feedback ${!validation.isValid ? 'error' : 'warning'}`}>
                            {!validation.isValid ? (
                                <div className="validation-header error">
                                    <AlertCircle size={14} />
                                    <span>Invalid Format</span>
                                </div>
                            ) : (
                                <div className="validation-header warning">
                                    <AlertTriangle size={14} />
                                    <span>Security Warning</span>
                                </div>
                            )}

                            <ul className="validation-list">
                                {validation.errors.map((err, i) => (
                                    <li key={`err-${i}`} className="error-text">{err}</li>
                                ))}
                                {validation.warnings.map((warn, i) => (
                                    <li key={`warn-${i}`} className="warning-text">{warn}</li>
                                ))}
                            </ul>

                            {validation.passwordStrength && (
                                <div className="strength-meter">
                                    <div className="strength-label">
                                        <span>Strength</span>
                                        <span className={`strength-value ${validation.passwordStrength}`}>
                                            {validation.passwordStrength}
                                        </span>
                                    </div>
                                    <div className="strength-bar">
                                        <div
                                            className={`strength-fill ${validation.passwordStrength}`}
                                            style={{
                                                width: validation.passwordStrength === 'excellent' ? '100%' :
                                                    validation.passwordStrength === 'strong' ? '80%' :
                                                        validation.passwordStrength === 'good' ? '60%' :
                                                            validation.passwordStrength === 'fair' ? '40%' : '20%'
                                            }}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                    <div className="form-row">
                        {!NO_ENV_TYPES.includes(newSecret.type) && (
                            <div className="form-group">
                                <label htmlFor="secret-env">
                                    <Server size={14} aria-hidden="true" />
                                    Environment
                                </label>
                                <select
                                    id="secret-env"
                                    className="input"
                                    value={newSecret.environment}
                                    onChange={(e) => setNewSecret({ ...newSecret, environment: e.target.value as Environment })}
                                >
                                    <option value="dev">Development</option>
                                    <option value="staging">Staging</option>
                                    <option value="prod">Production</option>
                                </select>
                            </div>
                        )}
                        {!NO_TAG_TYPES.includes(newSecret.type) && (
                            <div className="form-group" style={{ flex: NO_ENV_TYPES.includes(newSecret.type) ? '1 1 100%' : undefined }}>
                                <label htmlFor="secret-tags">
                                    <Sparkles size={14} aria-hidden="true" />
                                    Tags
                                </label>
                                <input
                                    id="secret-tags"
                                    type="text"
                                    className="input"
                                    placeholder="github, api"
                                    value={newSecret.tags}
                                    onChange={(e) => setNewSecret({ ...newSecret, tags: e.target.value })}
                                />
                            </div>
                        )}
                    </div>
                    <div className="form-group">
                        <label htmlFor="secret-expiry">
                            <Clock size={14} aria-hidden="true" />
                            Expires At (Optional)
                        </label>
                        <input
                            id="secret-expiry"
                            type="date"
                            className="input"
                            min={new Date().toISOString().split('T')[0]}
                            value={newSecret.expiresAt}
                            onChange={(e) => setNewSecret({ ...newSecret, expiresAt: e.target.value })}
                        />
                    </div>
                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={!newSecret.name || !newSecret.value || !validation.isValid}
                        >
                            <ShieldCheck size={18} aria-hidden="true" />
                            {isEditMode ? 'Update Secret' : 'Save Secret'}
                        </button>
                    </div>
                </form>
            </div >
        </div >
    );
};

export default AddSecretModal;
