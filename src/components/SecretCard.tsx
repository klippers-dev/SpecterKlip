
import React from 'react';
import type { Secret } from '../types';
import { SECRET_ICONS, SECRET_COLORS, ENV_CONFIG } from '../constants';
import { maskValue, formatRelativeTime, getDaysUntilExpiry } from '../lib/utils';
import TiltCard from './TiltCard';
import { Check, Copy, Trash2, Eye, Star, Pencil } from 'lucide-react';

interface SecretCardProps {
    secret: Secret;
    isCopied: boolean;
    onCopy: (id: string, value: string) => void;
    onDelete: (id: string) => void;
    onView: () => void;
    onEdit: () => void;
    onFavorite: (id: string) => void;
    index: number;
}

const SecretCard: React.FC<SecretCardProps> = ({
    secret,
    isCopied,
    onCopy,
    onDelete,
    onView,
    onEdit,
    onFavorite,
    index
}) => {
    const IconComponent = SECRET_ICONS[secret.type];
    const colors = SECRET_COLORS[secret.type];
    const daysUntilExpiry = secret.expiresAt ? getDaysUntilExpiry(secret.expiresAt) : null;
    let expiryColor = 'perfect'; // > 30 days
    if (daysUntilExpiry !== null) {
        if (daysUntilExpiry < 0) expiryColor = 'expired';
        else if (daysUntilExpiry < 7) expiryColor = 'critical';
        else if (daysUntilExpiry < 30) expiryColor = 'warning';
    }

    return (
        <TiltCard className="secret-card-wrapper">
            <article
                className="secret-card animate-fadeIn"
                style={{ animationDelay: `${index * 0.05}s` }}
                role="listitem"
                tabIndex={0}
            >
                <div
                    className="secret-icon"
                    style={{
                        background: `linear-gradient(135deg, ${colors.from} 0%, ${colors.to} 100%)`,
                    }}
                    aria-hidden="true"
                >
                    {IconComponent && <IconComponent size={22} strokeWidth={1.5} />}
                </div>
                <div className="secret-content">
                    <div className="secret-name">{secret.name}</div>
                    <div className="secret-meta">
                        <code className="secret-value-masked">
                            {maskValue(secret.value)}
                        </code>
                        <span className="meta-divider" aria-hidden="true">•</span>
                        <span className="secret-time">{formatRelativeTime(secret.updatedAt)}</span>
                    </div>
                    {secret.tags && secret.tags.length > 0 && (
                        <div className="secret-tags">
                            {secret.tags.map((tag, i) => (
                                <span key={i} className="secret-tag">#{tag}</span>
                            ))}
                        </div>
                    )}
                </div>
                <div className="card-badges">
                    {daysUntilExpiry !== null && (
                        <span
                            className={`expiry-badge ${expiryColor}`}
                            title={daysUntilExpiry < 0 ? 'Expired' : `Expires in ${daysUntilExpiry} days`}
                        >
                            {daysUntilExpiry < 0 ? 'Expired' : `${daysUntilExpiry}d`}
                        </span>
                    )}
                    {secret.environment && (
                        <span
                            className={`env-badge ${secret.environment === 'prod'
                                ? 'env-prod'
                                : secret.environment === 'staging'
                                    ? 'env-staging'
                                    : 'env-dev'
                                }`}
                            title={ENV_CONFIG[secret.environment].label}
                        >
                            {(() => {
                                const EnvIcon = ENV_CONFIG[secret.environment].icon;
                                return <EnvIcon size={12} strokeWidth={2} aria-hidden="true" />;
                            })()}
                            <span>{secret.environment}</span>
                        </span>
                    )}
                </div>
                <div className="secret-actions">
                    <button
                        className={`btn btn-ghost btn-icon favorite-btn ${secret.isFavorite ? 'is-favorite' : ''}`}
                        onClick={(e) => {
                            e.stopPropagation();
                            onFavorite(secret.id);
                        }}
                        aria-label={secret.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                        title={secret.isFavorite ? 'Unpin' : 'Pin to top'}
                    >
                        <Star size={16} strokeWidth={1.5} fill={secret.isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
                    </button>
                    <button
                        className={`btn btn-ghost btn-icon ${isCopied ? 'copied' : ''}`}
                        onClick={(e) => {
                            e.stopPropagation();
                            onCopy(secret.id, secret.value);
                        }}
                        aria-label={isCopied ? 'Copied!' : 'Copy secret'}
                        title={isCopied ? 'Copied!' : 'Copy to clipboard'}
                    >
                        {isCopied ? (
                            <Check size={16} strokeWidth={1.5} aria-hidden="true" />
                        ) : (
                            <Copy size={16} strokeWidth={1.5} aria-hidden="true" />
                        )}
                    </button>
                    <button
                        className="btn btn-ghost btn-icon"
                        onClick={(e) => {
                            e.stopPropagation();
                            onView();
                        }}
                        aria-label="View secret"
                        title="View full content"
                    >
                        <Eye size={16} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                    <button
                        className="btn btn-ghost btn-icon edit-btn"
                        onClick={(e) => {
                            e.stopPropagation();
                            onEdit();
                        }}
                        aria-label="Edit secret"
                        title="Edit"
                    >
                        <Pencil size={16} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                    <button
                        className="btn btn-ghost btn-icon delete-btn"
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete(secret.id);
                        }}
                        aria-label="Delete secret"
                        title="Delete"
                    >
                        <Trash2 size={16} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                </div>
            </article>
        </TiltCard>
    );
};

export default SecretCard;
