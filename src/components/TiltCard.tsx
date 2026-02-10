import React from 'react';

interface TiltCardProps {
    children: React.ReactNode;
    className?: string;
}

// Simplified: no 3D transforms that interfere with click targets
const TiltCard: React.FC<TiltCardProps> = ({ children, className = '' }) => {
    return (
        <div className={`tilt-card-container ${className}`}>
            {children}
        </div>
    );
};

export default TiltCard;
