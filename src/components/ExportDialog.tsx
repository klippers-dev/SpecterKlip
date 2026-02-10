
import React, { useState } from 'react';
import { Download, ShieldCheck, AlertTriangle, FileJson, X, KeyRound, Eye, EyeOff } from 'lucide-react';

interface ExportDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onExport: (format: 'specter' | 'json' | 'env', password?: string) => Promise<void>;
    isExporting: boolean;
}

const ExportDialog: React.FC<ExportDialogProps> = ({ isOpen, onClose, onExport, isExporting }) => {
    const [format, setFormat] = useState<'specter' | 'json' | 'env'>('specter');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onExport(format, password);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <div className="modal-title">
                        <Download size={20} className="modal-title-icon" aria-hidden="true" />
                        <h2>Export Secrets</h2>
                    </div>
                    <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close">
                        <X size={20} aria-hidden="true" />
                    </button>
                </div>

                <form className="modal-body" onSubmit={handleSubmit}>
                    {/* Format Selection */}
                    <div className="form-group">
                        <label>Export Format</label>
                        <div className="type-grid">
                            <button
                                type="button"
                                className={`type-option ${format === 'specter' ? 'selected' : ''}`}
                                onClick={() => setFormat('specter')}
                                style={format === 'specter' ? { borderColor: '#10b981', background: 'rgba(16, 185, 129, 0.1)' } : {}}
                            >
                                <div className="type-icon" style={{ background: '#10b981' }}>
                                    <ShieldCheck size={16} color="white" />
                                </div>
                                <div className="type-details">
                                    <span className="type-label">Encrypted Backup (.specter)</span>
                                    <span className="type-desc">Protected with Master Password</span>
                                </div>
                            </button>

                            <button
                                type="button"
                                className={`type-option ${format === 'json' ? 'selected' : ''}`}
                                onClick={() => setFormat('json')}
                                style={format === 'json' ? { borderColor: '#f59e0b', background: 'rgba(245, 158, 11, 0.1)' } : {}}
                            >
                                <div className="type-icon" style={{ background: '#f59e0b' }}>
                                    <FileJson size={16} color="white" />
                                </div>
                                <div className="type-details">
                                    <span className="type-label">Plaintext JSON</span>
                                    <span className="type-desc">⚠️ Unencrypted, readable by anyone</span>
                                </div>
                            </button>
                        </div>
                    </div>

                    {format !== 'specter' && (
                        <div className="validation-feedback error">
                            <div className="validation-header warning">
                                <AlertTriangle size={14} />
                                <span>Security Warning</span>
                            </div>
                            <p className="warning-text">
                                This file is NOT encrypted. Anyone with access to this file can see your secrets.
                            </p>
                        </div>
                    )}

                    {/* Password Prompt for Encrypted Export */}
                    {format === 'specter' && (
                        <div className="form-group">
                            <label htmlFor="export-password">Confirm Master Password</label>
                            <div className="password-field">
                                <div className="input-icon-left">
                                    <KeyRound size={16} aria-hidden="true" />
                                </div>
                                <input
                                    id="export-password"
                                    type={showPassword ? 'text' : 'password'}
                                    className="password-input"
                                    placeholder="Required for encryption"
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
                            <p className="form-helper">This password will be required to import this backup.</p>
                        </div>
                    )}

                    <div className="modal-footer">
                        <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={isExporting || (format === 'specter' && !password)}
                        >
                            {isExporting ? <span className="loading-spinner"></span> : (
                                <>
                                    <Download size={18} />
                                    {format === 'specter' ? 'Encrypt & Export' : 'Export Plaintext'}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ExportDialog;
