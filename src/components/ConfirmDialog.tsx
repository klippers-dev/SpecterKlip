import React from 'react';
import { AlertTriangle, X, Trash2 } from 'lucide-react';

interface ConfirmDialogProps {
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    isDestructive?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
    isOpen,
    title,
    message,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    isDestructive = false,
    onConfirm,
    onCancel,
}) => {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay confirm-overlay" onClick={onCancel}>
            <div
                className={`confirm-card ${isDestructive ? 'destructive' : ''}`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Danger Orb Background */}
                {isDestructive && <div className="confirm-orb" aria-hidden="true" />}

                {/* Close Button */}
                <button
                    className="confirm-close"
                    onClick={onCancel}
                    aria-label="Close dialog"
                >
                    <X size={18} />
                </button>

                {/* Animated Icon */}
                <div className={`confirm-icon ${isDestructive ? 'danger' : 'warning'}`}>
                    <div className="confirm-icon-ring" />
                    <div className="confirm-icon-pulse" />
                    {isDestructive ? (
                        <Trash2 size={32} strokeWidth={1.5} />
                    ) : (
                        <AlertTriangle size={32} strokeWidth={1.5} />
                    )}
                </div>

                {/* Content */}
                <h2 className="confirm-title">{title}</h2>
                <p className="confirm-message">{message}</p>

                {/* Actions */}
                <div className="confirm-actions">
                    <button className="confirm-btn cancel" onClick={onCancel}>
                        {cancelLabel}
                    </button>
                    <button
                        className={`confirm-btn ${isDestructive ? 'danger' : 'primary'}`}
                        onClick={onConfirm}
                    >
                        {isDestructive && <Trash2 size={16} />}
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmDialog;
