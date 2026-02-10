
import React from 'react';

interface LogoProps {
    size?: number | 'small' | 'medium' | 'large';
    animated?: boolean;
    className?: string;
    showText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
    size = 'medium',
    animated = false,
    className = '',
    showText = true
}) => {
    const getPixelSize = (s: number | string) => {
        if (typeof s === 'number') return s;
        switch (s) {
            case 'small': return 32;
            case 'large': return 64;
            case 'medium':
            default: return 40;
        }
    };

    const pixelSize = getPixelSize(size);

    return (
        <div className={`flex items-center gap-3 ${className}`} style={{ fontFamily: 'var(--font-sans)' }}>
            <div
                style={{
                    width: pixelSize,
                    height: pixelSize,
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}
            >
                {/* Glow Effect */}
                <div
                    style={{
                        position: 'absolute',
                        inset: '-20%',
                        background: 'radial-gradient(circle, rgba(203, 166, 247, 0.4) 0%, transparent 70%)',
                        filter: 'blur(8px)',
                        opacity: animated ? 0.8 : 0.5,
                        animation: animated ? 'pulse-glow 3s ease-in-out infinite' : 'none',
                    }}
                />

                <svg
                    viewBox="0 0 100 100"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    style={{ width: '100%', height: '100%', position: 'relative', zIndex: 10 }}
                >
                    {/* Main Ghost Body - Glassmorphism style */}
                    <path
                        d="M50 15 C30 15 15 30 15 55 L15 85 C15 90 20 90 25 85 L35 75 L50 85 L65 75 L75 85 C80 90 85 90 85 85 L85 55 C85 30 70 15 50 15 Z"
                        fill="url(#ghost-gradient)"
                        stroke="url(#border-gradient)"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />

                    {/* Eyes - Theme Aware (White in Dark, Dark in Light) */}
                    <circle cx="35" cy="45" r="5" className="logo-eye" fill="currentColor" style={{ color: 'var(--foreground)' }} opacity="0.9" />
                    <circle cx="65" cy="45" r="5" className="logo-eye" fill="currentColor" style={{ color: 'var(--foreground)' }} opacity="0.9" />

                    {/* Internal Circuit/Tech Lines (Subtle) */}
                    <path d="M50 25 V 35" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" strokeLinecap="round" style={{ color: 'var(--foreground)' }} />
                    <path d="M35 75 V 65" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" strokeLinecap="round" style={{ color: 'var(--foreground)' }} />
                    <path d="M65 75 V 65" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" strokeLinecap="round" style={{ color: 'var(--foreground)' }} />

                    {/* Keyhole / Shield Core */}
                    <path
                        d="M50 55 L50 65 M45 60 H55"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        opacity="0.8"
                        style={{ color: 'var(--foreground)' }}
                    />

                    {/* Defs for Gradients - Softer/Soothing */}
                    <defs>
                        <linearGradient id="ghost-gradient" x1="15" y1="15" x2="85" y2="90" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#cba6f7" stopOpacity="0.8" />
                            <stop offset="50%" stopColor="#89b4fa" stopOpacity="0.6" />
                            <stop offset="100%" stopColor="#f38ba8" stopOpacity="0.8" />
                        </linearGradient>
                        <linearGradient id="border-gradient" x1="50" y1="0" x2="50" y2="100" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="var(--foreground)" stopOpacity="0.5" />
                            <stop offset="100%" stopColor="var(--foreground)" stopOpacity="0.1" />
                        </linearGradient>
                    </defs>
                </svg>
            </div>

            {showText && (
                <div className="flex flex-col">
                    <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400"
                        style={{
                            background: 'linear-gradient(135deg, #cba6f7 0%, #f38ba8 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            fontSize: typeof size === 'number' ? size * 0.5 : getPixelSize(size) * 0.6
                        }}
                    >
                        Specter
                    </span>
                    <span
                        className="text-xs font-medium text-muted-foreground uppercase tracking-widest"
                        style={{
                            fontSize: '0.6rem',
                            opacity: 0.7,
                            marginTop: '-4px',
                            marginLeft: '2px'
                        }}
                    >
                        by Klippers
                    </span>
                </div>
            )}
            <style>{`
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.1); }
        }
      `}</style>
        </div>
    );
};

export default Logo;
