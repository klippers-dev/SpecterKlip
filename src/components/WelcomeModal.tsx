
import React from 'react';
import { Shield, Download, AlertTriangle, X } from 'lucide-react';

interface WelcomeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onDownload: () => void;
}

const WelcomeModal: React.FC<WelcomeModalProps> = ({ isOpen, onClose, onDownload }) => {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1500 }}>
            <div className="modal welcome-modal" onClick={e => e.stopPropagation()}>

                {/* Header with Glow */}
                <div className="welcome-header">
                    <div className="icon-glow-container">
                        <div className="icon-glow"></div>
                        <Shield size={48} className="welcome-icon" />
                    </div>
                    <h2>Welcome to Specter</h2>
                    <p className="welcome-subtitle">Your secure, client-side vault is ready.</p>
                </div>

                <div className="welcome-content">
                    {/* Privacy Warning Card */}
                    <div className="info-card warning-card">
                        <div className="card-icon warning">
                            <AlertTriangle size={24} />
                        </div>
                        <div className="card-text">
                            <h4>Important Privacy Notice</h4>
                            <p>
                                Your secrets are stored <strong>100% locally</strong> in your browser.
                                We cannot recover them if you clear your data.
                            </p>
                        </div>
                    </div>

                    {/* Backup Tip Card */}
                    <div className="info-card tip-card">
                        <div className="card-icon tip">
                            <Download size={24} />
                        </div>
                        <div className="card-text">
                            <h4>Backup Required</h4>
                            <p>
                                Download your encrypted backup file now to prevent data loss.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="welcome-actions">
                    <button className="btn btn-ghost" onClick={onClose}>
                        I'll do it later
                    </button>
                    <button className="btn btn-primary btn-lg btn-glow" onClick={onDownload}>
                        <Download size={20} />
                        Download Backup
                    </button>
                </div>

                <button className="close-absolute" onClick={onClose} aria-label="Close">
                    <X size={20} />
                </button>
            </div>

            <style>{`
                .welcome-modal {
                    max-width: 480px;
                    width: 90%;
                    padding: 0;
                    overflow: hidden;
                    background: var(--card);
                    border: 1px solid var(--border);
                    box-shadow: var(--shadow-xl), 0 0 40px rgba(0, 0, 0, 0.5);
                    position: relative;
                }

                .welcome-header {
                    text-align: center;
                    padding: 2.5rem 2rem 1rem;
                    background: linear-gradient(to bottom, rgba(203, 166, 247, 0.05), transparent);
                    position: relative;
                }

                .icon-glow-container {
                    position: relative;
                    width: 80px;
                    height: 80px;
                    margin: 0 auto 1.5rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .icon-glow {
                    position: absolute;
                    inset: 0;
                    background: radial-gradient(circle, rgba(203, 166, 247, 0.4) 0%, transparent 70%);
                    filter: blur(20px);
                    animation: pulse 3s infinite ease-in-out;
                }

                .welcome-icon {
                    position: relative;
                    color: var(--primary);
                    filter: drop-shadow(0 0 10px rgba(203, 166, 247, 0.5));
                }

                .welcome-header h2 {
                    font-size: 1.75rem;
                    font-weight: 700;
                    margin-bottom: 0.5rem;
                    background: var(--gradient-primary);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }

                .welcome-subtitle {
                    color: var(--muted-foreground);
                    font-size: 1rem;
                }

                .welcome-content {
                    padding: 1rem 2rem;
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }

                .info-card {
                    display: flex;
                    gap: 1rem;
                    padding: 1rem;
                    border-radius: var(--radius-lg);
                    border: 1px solid var(--border);
                    background: var(--bg-secondary);
                    transition: transform 0.2s;
                }

                .info-card:hover {
                    transform: translateY(-2px);
                    border-color: var(--border-hover);
                }

                .warning-card {
                    background: rgba(243, 139, 168, 0.05); /* Red tint */
                    border-color: rgba(243, 139, 168, 0.2);
                }

                .card-icon {
                    width: 40px;
                    height: 40px;
                    border-radius: 10px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                }

                .card-icon.warning {
                    background: rgba(243, 139, 168, 0.2);
                    color: var(--destructive);
                }

                .card-icon.tip {
                    background: rgba(137, 180, 250, 0.2);
                    color: var(--info);
                }

                .card-text h4 {
                    font-size: 0.95rem;
                    font-weight: 600;
                    margin-bottom: 0.25rem;
                    color: var(--foreground);
                }

                .card-text p {
                    font-size: 0.85rem;
                    color: var(--muted-foreground);
                    line-height: 1.4;
                    margin: 0;
                }

                .welcome-actions {
                    padding: 1.5rem 2rem 2rem;
                    display: flex;
                    justify-content: flex-end;
                    gap: 1rem;
                    align-items: center;
                }

                .close-absolute {
                    position: absolute;
                    top: 1rem;
                    right: 1rem;
                    background: none;
                    border: none;
                    color: var(--muted-foreground);
                    cursor: pointer;
                    padding: 0.5rem;
                    border-radius: 50%;
                    transition: all 0.2s;
                    opacity: 0.7;
                }

                .close-absolute:hover {
                    background: rgba(255, 255, 255, 0.1);
                    color: var(--foreground);
                    opacity: 1;
                }

                @keyframes pulse {
                    0%, 100% { opacity: 0.5; transform: scale(1); }
                    50% { opacity: 0.8; transform: scale(1.1); }
                }
            `}</style>
        </div>
    );
};

export default WelcomeModal;
