
import React, { useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface HeroBackgroundProps {
    theme: 'dark' | 'light';
    variant?: 'default' | 'minimal';
}

const HeroBackground: React.FC<HeroBackgroundProps> = ({ theme, variant = 'default' }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        let mouse = { x: -1000, y: -1000 };
        let dots: Dot[] = [];

        // Configuration based on variant
        const isMinimal = variant === 'minimal';
        const spacing = isMinimal ? 40 : 30;
        const baseRadius = isMinimal ? 0.8 : 1.5; // Smaller dots
        const hoverRadius = isMinimal ? 60 : 150; // Smaller interaction radius
        const pushStrength = isMinimal ? 1.5 : 8; // gentle flow vs strong flow

        // Theme colors
        const getColors = () => {
            if (theme === 'dark') {
                return {
                    dot: isMinimal ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.2)',
                    active: isMinimal ? 'rgba(167, 139, 250, 0.4)' : 'rgba(167, 139, 250, 0.8)',
                };
            } else {
                return {
                    dot: isMinimal ? 'rgba(99, 102, 241, 0.08)' : 'rgba(99, 102, 241, 0.15)',
                    active: isMinimal ? 'rgba(79, 70, 229, 0.3)' : 'rgba(79, 70, 229, 0.6)',
                };
            }
        };

        class Dot {
            x: number;
            y: number;
            originX: number;
            originY: number;
            vx: number;
            vy: number;
            size: number;
            targetSize: number;

            constructor(x: number, y: number) {
                this.x = x;
                this.y = y;
                this.originX = x;
                this.originY = y;
                this.vx = 0;
                this.vy = 0;
                this.size = baseRadius;
                this.targetSize = baseRadius;
            }

            update() {
                // Distance from mouse
                const dx = mouse.x - this.x;
                const dy = mouse.y - this.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                // Interaction
                if (distance < hoverRadius) {
                    const angle = Math.atan2(dy, dx);
                    const force = (hoverRadius - distance) / hoverRadius;
                    const push = force * pushStrength;

                    this.vx -= Math.cos(angle) * push;
                    this.vy -= Math.sin(angle) * push;
                    this.targetSize = isMinimal ? baseRadius * 1.5 : baseRadius * 2.5;
                } else {
                    this.targetSize = baseRadius;
                }

                // Return to origin (spring)
                const springParams = { stiffness: 0.05, damping: 0.9 };
                const ax = (this.originX - this.x) * springParams.stiffness;
                const ay = (this.originY - this.y) * springParams.stiffness;

                this.vx += ax;
                this.vy += ay;
                this.vx *= springParams.damping;
                this.vy *= springParams.damping;

                this.x += this.vx;
                this.y += this.vy;

                // Size transition
                this.size += (this.targetSize - this.size) * 0.1;
            }

            draw(context: CanvasRenderingContext2D, colors: { dot: string; active: string }) {
                const dist = Math.sqrt((this.x - this.originX) ** 2 + (this.y - this.originY) ** 2);
                // In minimal mode, only highlight on very close proximity
                const isActive = dist > 2 || this.size > baseRadius * 1.2;

                context.beginPath();
                context.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                context.fillStyle = isActive ? colors.active : colors.dot;
                context.fill();
            }
        }

        const init = () => {
            dots = [];
            const width = canvas.width;
            const height = canvas.height;

            const cols = Math.ceil(width / spacing);
            const rows = Math.ceil(height / spacing);

            for (let i = 0; i < cols; i++) {
                for (let j = 0; j < rows; j++) {
                    dots.push(new Dot(i * spacing + spacing / 2, j * spacing + spacing / 2));
                }
            }
        };

        const handleResize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            init();
        };

        const handleMouseMove = (e: MouseEvent) => {
            // Mouse handling logic same as before, using clientX/Y
            const rect = canvas.getBoundingClientRect();
            // Since canvas is fixed at 0,0, rect.left/top should be 0.
            // But good to keep rect calc just in case.
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        };

        const handleMouseLeave = () => {
            mouse.x = -1000;
            mouse.y = -1000;
        };

        const animate = () => {
            const colors = getColors();
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            dots.forEach(dot => {
                dot.update();
                dot.draw(ctx, colors);
            });

            animationFrameId = requestAnimationFrame(animate);
        };

        window.addEventListener('resize', handleResize);
        window.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseleave', handleMouseLeave);

        handleResize(); // Initial setup
        animate();

        return () => {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseleave', handleMouseLeave);
            cancelAnimationFrame(animationFrameId);
        };
    }, [theme, variant]);

    // Use createPortal to render outside the App container context
    // This ensures z-index works correctly relative to the viewport/body
    return createPortal(
        <canvas
            ref={canvasRef}
            className="hero-background-canvas"
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: 0, // Behind root (z-index 1), above body
                pointerEvents: 'none' // Allow clicks to pass through to app
            }}
        />,
        document.body
    );
};

export default HeroBackground;
