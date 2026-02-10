
import React, { useState, useEffect } from 'react';
import { CheckCircle, Shield } from 'lucide-react';

interface ClipboardToastProps {
    isVisible: boolean;
    onComplete: () => void;
    duration?: number; // seconds
}

const ClipboardToast: React.FC<ClipboardToastProps> = ({
    isVisible,
    onComplete,
    duration = 30
}) => {
    const [countdown, setCountdown] = useState(duration);
    const [isClearing, setIsClearing] = useState(false);

    useEffect(() => {
        if (!isVisible) {
            setCountdown(duration);
            return;
        }

        const interval = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) {
                    clearInterval(interval);
                    setIsClearing(true);
                    // Clear clipboard
                    navigator.clipboard.writeText('').then(() => {
                        setTimeout(() => {
                            setIsClearing(false);
                            onComplete();
                        }, 1000);
                    });
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [isVisible, duration, onComplete]);

    if (!isVisible) return null;

    const progress = (countdown / duration) * 100;

    return (
        <div className={`clipboard-toast ${isClearing ? 'clearing' : ''}`}>
            <div className="clipboard-toast-icon">
                {isClearing ? (
                    <Shield size={18} className="shield-icon" />
                ) : (
                    <CheckCircle size={18} className="check-icon" />
                )}
            </div>
            <div className="clipboard-toast-content">
                <span className="clipboard-toast-title">
                    {isClearing ? 'Clipboard Cleared!' : 'Copied to Clipboard'}
                </span>
                {!isClearing && (
                    <span className="clipboard-toast-subtitle">
                        Auto-clears in {countdown}s
                    </span>
                )}
            </div>
            {!isClearing && (
                <div className="clipboard-toast-progress">
                    <div
                        className="clipboard-toast-bar"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            )}
        </div>
    );
};

export default ClipboardToast;
