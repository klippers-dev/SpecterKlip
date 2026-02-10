
import React, { useState } from 'react';
import {
    X,
    Shield,
    Moon,
    Sun,
    Info,
    Clock,
    Check,
    Activity
} from 'lucide-react';
import { changePassword } from '../lib/vault';
import { toast } from 'sonner';
import { VaultHealth } from './VaultHealth';
import type { Secret } from '../types';
import { DeleteVaultDialog } from './DeleteVaultDialog';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    theme: 'dark' | 'light';
    setTheme: (theme: 'dark' | 'light') => void;
    onLogout: () => void;
    autoLockTimer: number;
    setAutoLockTimer: (minutes: number) => void;
    secrets: Secret[];
}

type Tab = 'security' | 'appearance' | 'data' | 'about' | 'health';

const SettingsModal: React.FC<SettingsModalProps> = ({
    isOpen,
    onClose,
    theme,
    setTheme,
    onLogout,
    autoLockTimer,
    setAutoLockTimer,
    secrets
}) => {
    if (!isOpen) return null;

    const [activeTab, setActiveTab] = useState<Tab>('security');

    // Change Password State
    const [currentPass, setCurrentPass] = useState('');
    const [newPass, setNewPass] = useState('');
    const [confirmPass, setConfirmPass] = useState('');
    const [isChangingPass, setIsChangingPass] = useState(false);

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPass !== confirmPass) {
            toast.error('New passwords do not match');
            return;
        }
        if (newPass.length < 4) {
            toast.error('Password too short (min 4 chars)');
            return;
        }

        setIsChangingPass(true);
        try {
            await changePassword(currentPass, newPass);
            toast.success('Password changed successfully! Please login again.');
            onLogout(); // Force re-login with new password
            onClose();
        } catch (err) {
            console.error(err);
            toast.error('Failed to change password', {
                description: err instanceof Error ? err.message : 'Unknown error (check current password)'
            });
        } finally {
            setIsChangingPass(false);
            setCurrentPass('');
            setNewPass('');
            setConfirmPass('');
        }
    };

    const [showDeleteDialog, setShowDeleteDialog] = useState(false);

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal settings-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Settings</h2>
                    <button className="btn-icon close-btn" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <div className="settings-container">
                    {/* Sidebar */}
                    <div className="settings-sidebar">
                        <button
                            className={`settings-tab ${activeTab === 'security' ? 'active' : ''}`}
                            onClick={() => setActiveTab('security')}
                        >
                            <Shield size={18} /> Security
                        </button>
                        <button
                            className={`settings-tab ${activeTab === 'health' ? 'active' : ''}`}
                            onClick={() => setActiveTab('health')}
                        >
                            <Activity size={18} /> Health Check
                        </button>
                        <button
                            className={`settings-tab ${activeTab === 'appearance' ? 'active' : ''}`}
                            onClick={() => setActiveTab('appearance')}
                        >
                            <Moon size={18} /> Appearance
                        </button>
                        <button
                            className={`settings-tab ${activeTab === 'data' ? 'active' : ''}`}
                            onClick={() => setActiveTab('data')}
                        >
                            <DatabaseIcon /> Data
                        </button>
                        <button
                            className={`settings-tab ${activeTab === 'about' ? 'active' : ''}`}
                            onClick={() => setActiveTab('about')}
                        >
                            <Info size={18} /> About
                        </button>
                    </div>

                    {/* Content */}
                    <div className="settings-content">

                        {activeTab === 'security' && (
                            <div className="settings-section">
                                <h3>Change Master Password</h3>
                                <form onSubmit={handleChangePassword} className="change-pass-form">
                                    <div className="form-group">
                                        <label>Current Password</label>
                                        <input
                                            type="password"
                                            value={currentPass}
                                            onChange={e => setCurrentPass(e.target.value)}
                                            placeholder="Verify current password"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>New Password</label>
                                        <input
                                            type="password"
                                            value={newPass}
                                            onChange={e => setNewPass(e.target.value)}
                                            placeholder="Min 4 chars"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Confirm New Password</label>
                                        <input
                                            type="password"
                                            value={confirmPass}
                                            onChange={e => setConfirmPass(e.target.value)}
                                            placeholder="Repeat new password"
                                            required
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={isChangingPass}
                                    >
                                        {isChangingPass ? 'Updating...' : 'Update Password'}
                                    </button>
                                </form>

                                <hr className="divider" />

                                <h3>Auto-Lock Timer</h3>
                                <div className="form-group">
                                    <div className="select-wrapper">
                                        <Clock size={16} className="select-icon" />
                                        <select
                                            value={autoLockTimer}
                                            onChange={(e) => setAutoLockTimer(Number(e.target.value))}
                                            className="form-select"
                                        >
                                            <option value="1">1 Minute</option>
                                            <option value="5">5 Minutes</option>
                                            <option value="15">15 Minutes</option>
                                            <option value="60">1 Hour</option>
                                        </select>
                                    </div>
                                    <p className="help-text">Vault will lock after inactivity.</p>
                                </div>
                            </div>
                        )}

                        {activeTab === 'appearance' && (
                            <div className="settings-section">
                                <h3>Theme</h3>
                                <div className="theme-options">
                                    <button
                                        className={`theme-option ${theme === 'dark' ? 'active' : ''}`}
                                        onClick={() => setTheme('dark')}
                                    >
                                        <Moon size={24} />
                                        <span>Dark</span>
                                        {theme === 'dark' && <Check size={16} className="check-badge" />}
                                    </button>
                                    <button
                                        className={`theme-option ${theme === 'light' ? 'active' : ''}`}
                                        onClick={() => setTheme('light')}
                                    >
                                        <Sun size={24} />
                                        <span>Light</span>
                                        {theme === 'light' && <Check size={16} className="check-badge" />}
                                    </button>
                                </div>
                            </div>
                        )}

                        {activeTab === 'data' && (
                            <div className="settings-section">
                                <h3>Data Management</h3>
                                <div className="data-row">
                                    <div className="data-info">
                                        <h4>Reset Vault</h4>
                                        <p>Permanently delete all secrets and start fresh.</p>
                                    </div>
                                    <button className="btn btn-outline-danger" onClick={() => setShowDeleteDialog(true)}>
                                        Delete
                                    </button>
                                </div>
                            </div>
                        )}

                        {activeTab === 'about' && (
                            <div className="settings-section about-section">
                                <div className="about-logo">
                                    Specter
                                </div>
                                <p className="version">Version 1.0.0 (Phase 1)</p>
                                <p>Zero-knowledge, client-side encryption.</p>
                                <div className="about-links">
                                    <a href="#" className="link">GitHub</a>
                                    <a href="#" className="link">Privacy Policy</a>
                                </div>
                            </div>
                        )}

                        {activeTab === 'health' && (
                            <div className="settings-section">
                                <h3>Vault Health Dashboard</h3>
                                <VaultHealth secrets={secrets} />
                            </div>
                        )}
                    </div>
                </div>

                <DeleteVaultDialog
                    isOpen={showDeleteDialog}
                    onClose={() => setShowDeleteDialog(false)}
                />
            </div>
            <style>{`
                .data-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 1rem;
                    background: var(--bg-secondary);
                    border-radius: 0.75rem;
                    border: 1px solid var(--border-color);
                }
                .data-info h4 {
                    font-size: 1rem;
                    margin-bottom: 0.25rem;
                }
                .data-info p {
                    font-size: 0.85rem;
                    color: var(--text-secondary);
                    margin: 0;
                }
                .btn-outline-danger {
                    background: transparent;
                    border: 1px solid var(--border-color);
                    color: var(--text-primary);
                    padding: 0.5rem 1rem;
                    border-radius: 0.5rem;
                    font-size: 0.9rem;
                    transition: all 0.2s;
                }
                .btn-outline-danger:hover {
                    border-color: var(--danger);
                    color: var(--danger);
                    background: rgba(239, 68, 68, 0.05);
                }
            `}</style>
        </div>
    );
};

// Helper Icon
function DatabaseIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
            <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path>
            <path d="M3 5v14c0 1.66 4 3 9 3s 9-1.34 9-3V5"></path>
        </svg>
    );
}

export default SettingsModal;
