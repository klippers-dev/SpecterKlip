
import React, { useState, useRef } from 'react';
import { Upload, AlertTriangle, X, KeyRound, Eye, EyeOff, FileText, Search, ChevronDown, ChevronUp, Plus, RefreshCw } from 'lucide-react';
import type { Secret } from '../types';
import { SECRET_ICONS, SECRET_COLORS } from '../constants';

type ImportMode = 'add' | 'replace';

interface ImportDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onImport: (file: File, password: string, mode: ImportMode) => Promise<void>;
    onPreview: (file: File, password: string) => Promise<Secret[]>;
    isImporting: boolean;
}

const ImportDialog: React.FC<ImportDialogProps> = ({ isOpen, onClose, onImport, onPreview, isImporting }) => {
    const [file, setFile] = useState<File | null>(null);
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [previewSecrets, setPreviewSecrets] = useState<Secret[] | null>(null);
    const [isPreviewing, setIsPreviewing] = useState(false);
    const [previewError, setPreviewError] = useState('');
    const [expandedTypes, setExpandedTypes] = useState<Set<string>>(new Set());
    const [importMode, setImportMode] = useState<ImportMode>('add');
    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (file && password) {
            onImport(file, password, importMode);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setPreviewSecrets(null);
            setPreviewError('');
        }
    };

    const handlePreview = async () => {
        if (!file || !password) return;

        setIsPreviewing(true);
        setPreviewError('');

        try {
            const secrets = await onPreview(file, password);
            setPreviewSecrets(secrets);
        } catch (err) {
            setPreviewError(err instanceof Error ? err.message : 'Failed to preview backup');
            setPreviewSecrets(null);
        } finally {
            setIsPreviewing(false);
        }
    };

    const handleClose = () => {
        setFile(null);
        setPassword('');
        setPreviewSecrets(null);
        setPreviewError('');
        setExpandedTypes(new Set());
        setImportMode('add');
        onClose();
    };

    // Group secrets by type
    const groupedSecrets = previewSecrets?.reduce((acc, secret) => {
        const type = secret.type;
        if (!acc[type]) acc[type] = [];
        acc[type].push(secret);
        return acc;
    }, {} as Record<string, Secret[]>) || {};

    const toggleType = (type: string) => {
        const newExpanded = new Set(expandedTypes);
        if (newExpanded.has(type)) {
            newExpanded.delete(type);
        } else {
            newExpanded.add(type);
        }
        setExpandedTypes(newExpanded);
    };

    return (
        <div className="modal-overlay" onClick={handleClose}>
            <div className="modal import-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <div className="modal-title">
                        <Upload size={20} className="modal-title-icon" aria-hidden="true" />
                        <h2>Import Backup</h2>
                    </div>
                    <button className="btn btn-ghost btn-icon" onClick={handleClose} aria-label="Close">
                        <X size={20} aria-hidden="true" />
                    </button>
                </div>

                <form className="modal-body" onSubmit={handleSubmit}>

                    {/* Import Mode Toggle */}
                    <div className="form-group">
                        <label>Import Mode</label>
                        <div className="import-mode-toggle">
                            <button
                                type="button"
                                className={`import-mode-btn ${importMode === 'add' ? 'active' : ''}`}
                                onClick={() => setImportMode('add')}
                            >
                                <Plus size={16} />
                                <span>Add to Vault</span>
                                <small>Merge with existing secrets</small>
                            </button>
                            <button
                                type="button"
                                className={`import-mode-btn ${importMode === 'replace' ? 'active' : ''}`}
                                onClick={() => setImportMode('replace')}
                            >
                                <RefreshCw size={16} />
                                <span>Replace Vault</span>
                                <small>Delete all current secrets</small>
                            </button>
                        </div>
                    </div>

                    {/* Warning for Replace mode */}
                    {importMode === 'replace' && (
                        <div className="validation-feedback error" style={{ background: 'rgba(239, 68, 68, 0.1)', borderColor: 'var(--danger)', color: 'var(--danger)' }}>
                            <div className="validation-header warning">
                                <AlertTriangle size={14} />
                                <span>Warning: Data Overwrite</span>
                            </div>
                            <p className="warning-text">
                                Replace mode will <strong>permanently delete</strong> all current secrets before importing.
                            </p>
                        </div>
                    )}

                    {/* File Selection */}
                    <div className="form-group">
                        <label>Select Backup File (.specter)</label>
                        <div
                            className="file-drop-zone"
                            onClick={() => fileInputRef.current?.click()}
                            style={{
                                border: '2px dashed var(--border)',
                                borderRadius: 'var(--radius-lg)',
                                padding: '1.5rem',
                                textAlign: 'center',
                                cursor: 'pointer',
                                background: file ? 'rgba(16, 185, 129, 0.05)' : 'transparent',
                                borderColor: file ? '#10b981' : 'var(--border)'
                            }}
                        >
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept=".specter,.json"
                                style={{ display: 'none' }}
                            />

                            {file ? (
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                                    <FileText size={28} color="#10b981" />
                                    <span style={{ fontWeight: 600 }}>{file.name}</span>
                                    <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>{(file.size / 1024).toFixed(1)} KB</span>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', opacity: 0.6 }}>
                                    <Upload size={28} />
                                    <span>Click to select file</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Password Prompt */}
                    <div className="form-group">
                        <label htmlFor="import-password">Backup Password</label>
                        <div className="password-field">
                            <div className="input-icon-left">
                                <KeyRound size={16} aria-hidden="true" />
                            </div>
                            <input
                                id="import-password"
                                type={showPassword ? 'text' : 'password'}
                                className="password-input"
                                placeholder="Enter password to decrypt backup"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>

                    {/* Preview Error */}
                    {previewError && (
                        <div className="validation-feedback error">
                            <AlertTriangle size={14} />
                            <span>{previewError}</span>
                        </div>
                    )}

                    {/* Preview Results */}
                    {previewSecrets && (
                        <div className="preview-results">
                            <div className="preview-header">
                                <Search size={16} />
                                <span>Backup contains <strong>{previewSecrets.length}</strong> secrets</span>
                            </div>
                            <div className="preview-list">
                                {Object.entries(groupedSecrets).map(([type, secrets]) => {
                                    const TypeIcon = SECRET_ICONS[type as keyof typeof SECRET_ICONS] || FileText;
                                    const colors = SECRET_COLORS[type as keyof typeof SECRET_COLORS] || { from: '#8b5cf6', to: '#6366f1' };
                                    const isExpanded = expandedTypes.has(type);

                                    return (
                                        <div key={type} className="preview-group">
                                            <button
                                                type="button"
                                                className="preview-group-header"
                                                onClick={() => toggleType(type)}
                                            >
                                                <div className="preview-group-icon" style={{ background: `linear-gradient(135deg, ${colors.from}, ${colors.to})` }}>
                                                    <TypeIcon size={14} />
                                                </div>
                                                <span className="preview-group-name">
                                                    {type.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}
                                                </span>
                                                <span className="preview-group-count">{secrets.length}</span>
                                                {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                            </button>
                                            {isExpanded && (
                                                <div className="preview-group-items">
                                                    {secrets.map(secret => (
                                                        <div key={secret.id} className="preview-item">
                                                            <span className="preview-item-name">{secret.name}</span>
                                                            {secret.environment && (
                                                                <span className="preview-item-env">{secret.environment}</span>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    <div className="modal-footer">
                        <button type="button" className="btn btn-ghost" onClick={handleClose}>Cancel</button>

                        {!previewSecrets ? (
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={handlePreview}
                                disabled={isPreviewing || !file || !password}
                            >
                                {isPreviewing ? <span className="loading-spinner"></span> : (
                                    <>
                                        <Search size={18} />
                                        Preview Contents
                                    </>
                                )}
                            </button>
                        ) : (
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={isImporting}
                            >
                                {isImporting ? <span className="loading-spinner"></span> : (
                                    <>
                                        <Upload size={18} />
                                        Restore {previewSecrets.length} Secrets
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ImportDialog;
