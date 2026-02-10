import React, { useState } from 'react';
import { Facehash } from 'facehash';
import { X, RefreshCw, Check } from 'lucide-react';
import Logo from './Logo';
import './AvatarPlayground.css';

export interface AvatarConfig {
    name: string;
    variant: 'gradient' | 'solid';
    intensity: 'none' | 'subtle' | 'medium' | 'dramatic';
    size: number;
    colors?: string[];
    visualMode?: 'avatar' | 'logo';
}

interface AvatarPlaygroundProps {
    onClose: () => void;
    onApply: (config: AvatarConfig) => void;
    currentConfig?: AvatarConfig;
}

const AvatarPlayground: React.FC<AvatarPlaygroundProps> = ({ onClose, onApply, currentConfig }) => {
    const [name, setName] = useState(currentConfig?.name || 'Specter Vault');
    const [variant, setVariant] = useState<'gradient' | 'solid'>(currentConfig?.variant || 'gradient');
    const [intensity, setIntensity] = useState<'none' | 'subtle' | 'medium' | 'dramatic'>(currentConfig?.intensity || 'dramatic');
    const [size, setSize] = useState(currentConfig?.size || 120);
    const [useCustomColors, setUseCustomColors] = useState(!!currentConfig?.colors);
    const [colorSet, setColorSet] = useState(0);

    // If custom colors passed, try to match or default to 0
    // Simplified for now

    // Predefined color sets for testing
    const colorSets = [
        ['#ec4899', '#3b82f6'], // Pink/Blue
        ['#8b5cf6', '#d946ef'], // Violet/Fuchsia
        ['#10b981', '#3b82f6'], // Emerald/Blue
        ['#f59e0b', '#ef4444'], // Amber/Red
        ['#06b6d4', '#8b5cf6'], // Cyan/Violet
    ];

    const handleRandomize = () => {
        const randomNames = ['Specter', 'Ghost', 'Vault', 'Secret', 'Admin', 'User', 'Karan', 'DeepMind', 'Gemini'];
        setName(randomNames[Math.floor(Math.random() * randomNames.length)] + ' ' + Math.floor(Math.random() * 1000));
    };

    const handleApply = () => {
        onApply({
            name,
            variant,
            intensity,
            size,
            colors: useCustomColors ? colorSets[colorSet] : undefined
        });
        onClose();
    };

    return (
        <div className="avatar-playground-overlay">
            <div className="avatar-playground-modal">
                <div className="playground-header">
                    <h3>Avatar Lab</h3>
                    <div className="flex gap-2">
                        <button className="btn btn-primary btn-sm" onClick={handleApply}>
                            <Check size={16} /> Apply
                        </button>
                        <button className="btn-icon" onClick={onClose}>
                            <X size={20} />
                        </button>
                    </div>
                </div>

                <div className="playground-grid">
                    {/* Controls */}
                    <div className="playground-controls">
                        {/* ... existing controls ... */}
                        <div className="control-group">
                            <label>Seed String</label>
                            <div className="input-group">
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="input"
                                />
                                <button className="btn-icon" onClick={handleRandomize} title="Randomize">
                                    <RefreshCw size={16} />
                                </button>
                            </div>
                        </div>

                        <div className="control-group">
                            <label>Variant</label>
                            <div className="toggle-group">
                                <button
                                    className={`btn-toggle ${variant === 'gradient' ? 'active' : ''}`}
                                    onClick={() => setVariant('gradient')}
                                >
                                    Gradient
                                </button>
                                <button
                                    className={`btn-toggle ${variant === 'solid' ? 'active' : ''}`}
                                    onClick={() => setVariant('solid')}
                                >
                                    Solid
                                </button>
                            </div>
                        </div>

                        <div className="control-group">
                            <label>3D Intensity</label>
                            <select
                                value={intensity}
                                onChange={(e) => setIntensity(e.target.value as any)}
                                className="input"
                            >
                                <option value="none">None (Flat)</option>
                                <option value="subtle">Subtle</option>
                                <option value="medium">Medium</option>
                                <option value="dramatic">Dramatic</option>
                            </select>
                        </div>

                        <div className="control-group">
                            <label>Colors</label>
                            <div className="color-options">
                                <button
                                    className={`color-chip ${!useCustomColors ? 'active' : ''}`}
                                    onClick={() => setUseCustomColors(false)}
                                    style={{ background: 'linear-gradient(135deg, #eee, #999)' }}
                                    title="Auto"
                                />
                                {colorSets.map((colors, idx) => (
                                    <button
                                        key={idx}
                                        className={`color-chip ${useCustomColors && colorSet === idx ? 'active' : ''}`}
                                        onClick={() => { setUseCustomColors(true); setColorSet(idx); }}
                                        style={{ background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})` }}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="control-group">
                            <label>Size: {size}px</label>
                            <input
                                type="range"
                                min="40"
                                max="300"
                                value={size}
                                onChange={(e) => setSize(parseInt(e.target.value))}
                                className="range-input"
                            />
                        </div>
                    </div>

                    {/* Preview */}
                    <div className="playground-preview">
                        <div className="preview-container">
                            {/* Visual Mode Toggle moved inside preview area or above controls */}
                        </div>
                        <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                            <button
                                className={`btn-toggle ${currentConfig?.visualMode !== 'logo' ? 'active' : ''}`}
                                onClick={() => onApply({ ...currentConfig!, visualMode: 'avatar', name, variant, intensity, size, colors: useCustomColors ? colorSets[colorSet] : undefined })}
                            >
                                Avatar
                            </button>
                            <button
                                className={`btn-toggle ${currentConfig?.visualMode === 'logo' ? 'active' : ''}`}
                                onClick={() => onApply({ ...currentConfig!, visualMode: 'logo', name, variant, intensity, size, colors: useCustomColors ? colorSets[colorSet] : undefined })}
                            >
                                App Logo
                            </button>
                        </div>

                        <div className="preview-container">
                            {currentConfig?.visualMode === 'logo' ? (
                                <div style={{
                                    width: size,
                                    height: size,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    filter: 'drop-shadow(0 0 20px rgba(203, 166, 247, 0.3))'
                                }}>
                                    <img src="/logo.svg" alt="Specter Logo" style={{ width: '100%', height: '100%' }} />
                                </div>
                            ) : (
                                <Facehash
                                    name={name}
                                    size={size}
                                    variant={variant}
                                    intensity3d={intensity}
                                    colors={useCustomColors ? colorSets[colorSet] : undefined}
                                    interactive
                                />
                            )}
                        </div>
                        <div className="preview-code">
                            <code>
                                {`<Facehash
  name="${name}"
  size={${size}}
  variant="${variant}"
  intensity3d="${intensity}"
  ${useCustomColors ? `colors={['${colorSets[colorSet][0]}', '${colorSets[colorSet][1]}']}` : ''}
/>`}
                            </code>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AvatarPlayground;
