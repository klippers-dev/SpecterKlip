
import React, { useState, useEffect, useCallback } from 'react';
import { X, Eye, EyeOff, Copy, Check, Shield, Lock, History, Clock } from 'lucide-react';
import type { Secret } from '../types';
import { SECRET_ICONS, SECRET_COLORS } from '../constants';
import { formatRelativeTime } from '../lib/utils';

interface SecretViewModalProps {
    secret: Secret;
    onClose: () => void;
    onCopy: (id: string, value: string) => void;
}

const AUTO_HIDE_SECONDS = 60;

const SecretViewModal: React.FC<SecretViewModalProps> = ({ secret, onClose, onCopy }) => {
    const [isRevealed, setIsRevealed] = useState(false);
    const [countdown, setCountdown] = useState(AUTO_HIDE_SECONDS);
    const [copied, setCopied] = useState(false);
    const [activeTab, setActiveTab] = useState<'secret' | 'history'>('secret');

    // Auto-hide countdown
    useEffect(() => {
        if (!isRevealed) return;

        const timer = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    setIsRevealed(false);
                    return AUTO_HIDE_SECONDS;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isRevealed]);

    // Close on Escape
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleEscape);
        return () => window.removeEventListener('keydown', handleEscape);
    }, [onClose]);

    const handleCopy = useCallback(() => {
        onCopy(secret.id, secret.value);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }, [secret.id, secret.value, onCopy]);

    const handleReveal = () => {
        setIsRevealed(true);
        setCountdown(AUTO_HIDE_SECONDS);
    };

    const TypeIcon = SECRET_ICONS[secret.type];
    const colors = SECRET_COLORS[secret.type];

    // Calculate countdown progress (0 to 1)
    const progress = countdown / AUTO_HIDE_SECONDS;
    const circumference = 2 * Math.PI * 45; // radius = 45
    const strokeDashoffset = circumference * (1 - progress);

    return (
        <div className="modal-overlay reveal-modal-overlay" onClick={onClose}>
            <div
                className="reveal-modal"
                onClick={(e) => e.stopPropagation()}
                style={{
                    '--accent-from': colors.from,
                    '--accent-to': colors.to,
                } as React.CSSProperties}
            >
                {/* Decorative gradient orb */}
                <div className="reveal-modal-orb" aria-hidden="true" />

                {/* Close button */}
                <button className="reveal-close-btn" onClick={onClose} aria-label="Close">
                    <X size={20} />
                </button>

                {/* Header with icon and name */}
                <div className="reveal-header">
                    <div
                        className="reveal-type-icon"
                        style={{ background: `linear-gradient(135deg, ${colors.from}, ${colors.to})` }}
                    >
                        <TypeIcon size={28} strokeWidth={1.5} />
                    </div>
                    <h2 className="reveal-title">{secret.name}</h2>
                    <span className="reveal-type-badge">{secret.type.replace('_', ' ')}</span>
                </div>

                {/* Tab Navigation */}
                {secret.history && secret.history.length > 0 && (
                    <div className="reveal-tabs">
                        <button
                            className={`reveal-tab ${activeTab === 'secret' ? 'active' : ''}`}
                            onClick={() => setActiveTab('secret')}
                        >
                            <Eye size={16} />
                            Secret
                        </button>
                        <button
                            className={`reveal-tab ${activeTab === 'history' ? 'active' : ''}`}
                            onClick={() => setActiveTab('history')}
                        >
                            <History size={16} />
                            History ({secret.history.length})
                        </button>
                    </div>
                )}

                {/* Main content area */}
                {activeTab === 'secret' ? (
                    <div className="reveal-content">
                        {!isRevealed ? (
                            /* Hidden state with lock animation */
                            <div className="reveal-locked-state">
                                <div className="reveal-lock-container">
                                    <div className="reveal-lock-ring">
                                        <Lock size={32} strokeWidth={1.5} />
                                    </div>
                                    <div className="reveal-lock-pulse" />
                                </div>
                                <p className="reveal-lock-text">Content is encrypted</p>
                                <button
                                    className="reveal-unlock-btn"
                                    onClick={handleReveal}
                                >
                                    <Eye size={20} />
                                    <span>Reveal Secret</span>
                                </button>
                            </div>
                        ) : (
                            /* Revealed state with countdown */
                            <div className="reveal-unlocked-state">
                                {/* Countdown ring */}
                                <div className="reveal-countdown-ring">
                                    <svg viewBox="0 0 100 100" className="countdown-svg">
                                        {/* Background circle */}
                                        <circle
                                            cx="50"
                                            cy="50"
                                            r="45"
                                            fill="none"
                                            stroke="rgba(255,255,255,0.1)"
                                            strokeWidth="4"
                                        />
                                        {/* Progress circle */}
                                        <circle
                                            cx="50"
                                            cy="50"
                                            r="45"
                                            fill="none"
                                            stroke="url(#countdown-gradient)"
                                            strokeWidth="4"
                                            strokeLinecap="round"
                                            strokeDasharray={circumference}
                                            strokeDashoffset={strokeDashoffset}
                                            transform="rotate(-90 50 50)"
                                            className="countdown-progress"
                                        />
                                        <defs>
                                            <linearGradient id="countdown-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                                <stop offset="0%" stopColor={colors.from} />
                                                <stop offset="100%" stopColor={colors.to} />
                                            </linearGradient>
                                        </defs>
                                    </svg>
                                    <div className="countdown-text">
                                        <span className="countdown-number">{countdown}</span>
                                        <span className="countdown-label">sec</span>
                                    </div>
                                </div>

                                {/* Secret value */}
                                <div className="reveal-value-box">
                                    <pre className="reveal-value-content">{secret.value}</pre>
                                </div>

                                {/* Hide button */}
                                <button
                                    className="reveal-hide-btn"
                                    onClick={() => setIsRevealed(false)}
                                >
                                    <EyeOff size={16} />
                                    <span>Hide Now</span>
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    /* History Tab */
                    <div className="reveal-history">
                        <div className="history-timeline">
                            {secret.history?.map((version, index) => (
                                <div key={index} className="history-version">
                                    <div className="version-marker">
                                        <Clock size={14} />
                                    </div>
                                    <div className="version-content">
                                        <div className="version-header">
                                            <span className="version-date">{formatRelativeTime(version.createdAt)}</span>
                                            {version.note && <span className="version-note">{version.note}</span>}
                                        </div>
                                        <code className="version-value">
                                            {version.value.slice(0, 4)}••••••••{version.value.slice(-4)}
                                        </code>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <p className="history-footnote">
                            <Shield size={12} />
                            Max 5 versions are stored
                        </p>
                    </div>
                )}

                {/* Footer with actions */}
                <div className="reveal-footer">
                    <div className="reveal-security-badge">
                        <Shield size={14} />
                        <span>Auto-hides in {AUTO_HIDE_SECONDS}s</span>
                    </div>
                    <button
                        className={`reveal-copy-btn ${copied ? 'copied' : ''}`}
                        onClick={handleCopy}
                    >
                        {copied ? (
                            <>
                                <Check size={18} />
                                <span>Copied!</span>
                            </>
                        ) : (
                            <>
                                <Copy size={18} />
                                <span>Copy to Clipboard</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SecretViewModal;
