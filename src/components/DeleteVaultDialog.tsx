
import React, { useState } from 'react';
import { X, Trash2, Lock, AlertTriangle } from 'lucide-react';
import { unlockVault, deleteVault } from '../lib/vault';
import { toast } from 'sonner';

interface DeleteVaultDialogProps {
    isOpen: boolean;
    onClose: () => void;
}

export const DeleteVaultDialog: React.FC<DeleteVaultDialogProps> = ({ isOpen, onClose }) => {
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleDelete = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            // Verify password by attempting to unlock
            await unlockVault(password);

            // If success, proceed to delete
            await deleteVault();
            toast.success('Vault deleted successfully');
            window.location.reload();
        } catch (err) {
            setError('Incorrect master password');
            setIsLoading(false);
        }
    };

    return (
        <div className="modal-overlay" style={{ zIndex: 2000 }}>
            <div className="modal delete-vault-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 style={{ color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <AlertTriangle size={20} /> Delete Vault
                    </h2>
                    <button className="btn-icon close-btn" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleDelete} className="delete-form">
                    <p className="delete-warning">
                        This action is <strong>irreversible</strong>. All secrets will be permanently erased.
                    </p>
                    <p className="delete-instruction">
                        Please enter your master password to confirm ownership.
                    </p>

                    <div className="form-group">
                        <div className="input-with-icon">
                            <input
                                type="password"
                                className="password-input"
                                placeholder="Master Password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                autoFocus
                            />
                            {!password && <Lock size={16} className="input-icon right" />}
                        </div>
                    </div>

                    {error && <p className="error-text">{error}</p>}

                    <div className="modal-actions">
                        <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
                        <button
                            type="submit"
                            className="btn btn-danger"
                            disabled={!password || isLoading}
                        >
                            {isLoading ? 'Deleting...' : <><Trash2 size={16} /> Delete Forever</>}
                        </button>
                    </div>
                </form>
            </div>
            <style>{`
                .delete-vault-modal {
                    max-width: 400px;
                    width: 90%;
                }
                .delete-form {
                    padding: 1.5rem;
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }
                .delete-warning {
                    font-size: 0.9rem;
                    color: var(--text-secondary);
                    line-height: 1.5;
                }
                .delete-warning strong {
                    color: var(--danger);
                }
                .delete-instruction {
                    font-size: 0.9rem;
                    margin-bottom: 0.5rem;
                }
                .input-with-icon {
                    position: relative;
                    display: flex;
                    align-items: center;
                }
                .input-icon {
                    position: absolute;
                    right: 1rem;
                    color: var(--text-secondary);
                    pointer-events: none;
                    transition: opacity 0.2s;
                }
                .password-input {
                    width: 100%;
                    padding: 0.75rem 2.5rem 0.75rem 1rem;
                    background: var(--bg-secondary);
                    border: 1px solid var(--border-color);
                    border-radius: 0.5rem;
                    color: var(--text-primary);
                    font-size: 1rem;
                    transition: all 0.2s;
                }
                .password-input:focus {
                    border-color: var(--danger);
                    outline: none;
                    box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.1);
                }
                .error-text {
                    color: var(--danger);
                    font-size: 0.85rem;
                    margin-top: -0.5rem;
                }
                .modal-actions {
                    display: flex;
                    justify-content: flex-end;
                    gap: 0.75rem;
                    margin-top: 1rem;
                }
                .btn-danger {
                    background: var(--danger);
                    color: white;
                }
                .btn-danger:hover {
                    background: #dc2626; /* Darker red */
                }
                .btn-danger:disabled {
                    opacity: 0.7;
                    cursor: not-allowed;
                }
            `}</style>
        </div>
    );
};
