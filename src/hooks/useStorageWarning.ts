import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface StorageEstimate {
    usage: number;
    quota: number;
    percentUsed: number;
}

/**
 * Hook to monitor browser storage and warn users when running low
 * Uses navigator.storage.estimate() API
 */
export function useStorageWarning(threshold: number = 85) {
    const [storageInfo, setStorageInfo] = useState<StorageEstimate | null>(null);
    const [hasWarned, setHasWarned] = useState(false);

    useEffect(() => {
        const checkStorage = async () => {
            try {
                // Check if Storage API is available
                if (!navigator.storage || !navigator.storage.estimate) {
                    console.warn('Storage API not available');
                    return;
                }

                const estimate = await navigator.storage.estimate();
                const usage = estimate.usage || 0;
                const quota = estimate.quota || 0;

                if (quota === 0) return;

                const percentUsed = Math.round((usage / quota) * 100);

                setStorageInfo({
                    usage,
                    quota,
                    percentUsed
                });

                // Show warning if storage exceeds threshold and we haven't warned yet
                if (percentUsed >= threshold && !hasWarned) {
                    setHasWarned(true);

                    // Show critical storage warning toast
                    toast.error('⚠️ Storage Almost Full!', {
                        description: `Your browser storage is ${percentUsed}% full. Download a backup NOW to avoid losing your secrets!`,
                        duration: Infinity, // Don't auto-dismiss
                        action: {
                            label: 'Download Backup',
                            onClick: () => {
                                // Dispatch custom event to trigger export modal
                                window.dispatchEvent(new CustomEvent('openExportModal'));
                            }
                        },
                        className: 'storage-warning-toast'
                    });
                }
            } catch (error) {
                console.error('Failed to check storage:', error);
            }
        };

        // Check on mount
        checkStorage();

        // Check periodically (every 5 minutes)
        const interval = setInterval(checkStorage, 5 * 60 * 1000);

        return () => clearInterval(interval);
    }, [threshold, hasWarned]);

    return storageInfo;
}

/**
 * Format bytes to human readable format
 */
export function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
