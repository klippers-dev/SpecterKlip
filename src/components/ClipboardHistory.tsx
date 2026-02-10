
// Component for clipboard history
import React, { useState, useRef, useEffect } from 'react';
import { Clipboard, Check } from 'lucide-react';
import { formatRelativeTime } from '../lib/utils';

export interface ClipboardEntry {
    id: string;
    secretId: string;
    secretName: string;
    value: string; // Stored in memory only
    copiedAt: number;
}

interface ClipboardHistoryProps {
    history: ClipboardEntry[];
    onCopy: (value: string) => void;
    onClear: () => void;
}

const ClipboardHistory: React.FC<ClipboardHistoryProps> = ({ history, onCopy, onClear }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [justCopiedId, setJustCopiedId] = useState<string | null>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    const handleCopyItem = (entry: ClipboardEntry) => {
        onCopy(entry.value);
        setJustCopiedId(entry.id);
        setTimeout(() => setJustCopiedId(null), 2000);
    };

    if (history.length === 0) return null;

    return (
        <div className="clipboard-history-container" ref={dropdownRef}>
            <button
                className={`btn btn-ghost btn-icon clipboard-trigger ${isOpen ? 'active' : ''}`}
                onClick={() => setIsOpen(!isOpen)}
                title="Clipboard History (Clears on lock)"
                aria-label="Clipboard History"
                aria-expanded={isOpen}
            >
                <Clipboard size={20} />
                <span className="history-count">{history.length}</span>
            </button>

            {isOpen && (
                <div className="clipboard-dropdown animate-fadeIn">
                    <div className="dropdown-header">
                        <h4>Recent Copies</h4>
                        <button
                            className="btn-text-sm clear-btn"
                            onClick={() => {
                                onClear();
                                setIsOpen(false);
                            }}
                        >
                            Clear All
                        </button>
                    </div>
                    <ul className="history-list">
                        {history.map((entry) => (
                            <li key={entry.id} className="history-item">
                                <div className="history-info">
                                    <span className="history-name">{entry.secretName}</span>
                                    <span className="history-time">{formatRelativeTime(entry.copiedAt)}</span>
                                </div>
                                <button
                                    className={`btn btn-ghost btn-icon btn-sm ${justCopiedId === entry.id ? 'copied' : ''}`}
                                    onClick={() => handleCopyItem(entry)}
                                    title="Copy again"
                                >
                                    {justCopiedId === entry.id ? <Check size={14} /> : <Clipboard size={14} />}
                                </button>
                            </li>
                        ))}
                    </ul>
                    <div className="dropdown-footer">
                        <small>Clears automatically when locked</small>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ClipboardHistory;
