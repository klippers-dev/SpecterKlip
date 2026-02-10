
import { useEffect, useRef, useCallback, useState } from 'react';

interface UseInactivityOptions {
    timeoutMs: number;
    warningMs?: number; // Time before timeout to show warning
    onIdle: () => void;
    onWarning?: () => void;
}

export const useInactivity = ({
    timeoutMs,
    warningMs = 30000, // 30 seconds before timeout
    onIdle,
    onWarning
}: UseInactivityOptions) => {
    const timerRef = useRef<number | null>(null);
    const warningTimerRef = useRef<number | null>(null);
    const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
    const countdownRef = useRef<number | null>(null);

    const clearAllTimers = useCallback(() => {
        if (timerRef.current) {
            window.clearTimeout(timerRef.current);
            timerRef.current = null;
        }
        if (warningTimerRef.current) {
            window.clearTimeout(warningTimerRef.current);
            warningTimerRef.current = null;
        }
        if (countdownRef.current) {
            window.clearInterval(countdownRef.current);
            countdownRef.current = null;
        }
        setTimeRemaining(null);
    }, []);

    const resetTimer = useCallback(() => {
        clearAllTimers();

        // Set warning timer
        if (onWarning && warningMs > 0 && timeoutMs > warningMs) {
            warningTimerRef.current = window.setTimeout(() => {
                onWarning();
                // Start countdown
                setTimeRemaining(Math.floor(warningMs / 1000));
                countdownRef.current = window.setInterval(() => {
                    setTimeRemaining(prev => {
                        if (prev === null || prev <= 1) {
                            if (countdownRef.current) {
                                window.clearInterval(countdownRef.current);
                            }
                            return null;
                        }
                        return prev - 1;
                    });
                }, 1000);
            }, timeoutMs - warningMs);
        }

        // Set idle timer
        timerRef.current = window.setTimeout(onIdle, timeoutMs);
    }, [onIdle, onWarning, timeoutMs, warningMs, clearAllTimers]);

    useEffect(() => {
        const events = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart'];

        const handleEvent = () => resetTimer();

        // Initial start
        resetTimer();

        // Add listeners
        events.forEach(event => {
            window.addEventListener(event, handleEvent);
        });

        return () => {
            // Cleanup
            clearAllTimers();
            events.forEach(event => {
                window.removeEventListener(event, handleEvent);
            });
        };
    }, [resetTimer, clearAllTimers]);

    return { timeRemaining, resetTimer };
};
