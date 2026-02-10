
import React, { useMemo } from 'react';
import { ShieldCheck, AlertTriangle, AlertCircle, RefreshCw, Clock } from 'lucide-react';
import type { Secret } from '../types';
import { validateSecret } from '../lib/validation';

interface VaultHealthProps {
    secrets: Secret[];
}

export const VaultHealth: React.FC<VaultHealthProps> = ({ secrets }) => {
    const stats = useMemo(() => {
        let weakCount = 0;
        let reusedCount = 0;
        let oldCount = 0;
        const valueMap = new Map<string, number>();
        const warnings: { id: string; name: string; issue: string; severity: 'high' | 'medium' }[] = [];

        secrets.forEach(secret => {
            // Check Weak
            if (secret.type === 'password') {
                const validation = validateSecret('password', secret.value);
                if (validation.passwordStrength === 'weak' || validation.passwordStrength === 'fair') {
                    weakCount++;
                    warnings.push({ id: secret.id, name: secret.name, issue: 'Weak Password', severity: 'high' });
                }
            }

            // Check Reused
            if (['password', 'api_key'].includes(secret.type)) {
                const count = valueMap.get(secret.value) || 0;
                valueMap.set(secret.value, count + 1);
            }

            // Check Old (> 1 year)
            const oneYearAgo = Date.now() - (365 * 24 * 60 * 60 * 1000);
            if (secret.updatedAt < oneYearAgo) {
                oldCount++;
                warnings.push({ id: secret.id, name: secret.name, issue: 'Old Password (Over 1 yr)', severity: 'medium' });
            }
        });

        // Process reused
        valueMap.forEach((count, value) => {
            if (count > 1) {
                // Find secrets with this value
                const reusedSecrets = secrets.filter(s => s.value === value);
                reusedSecrets.forEach(s => {
                    reusedCount++; // This counts total instances of reuse (e.g. 3 secrets sharing 1 pass = 3 reused)
                    // Avoid duplicate warnings if possible, but distinct IDs matter
                    // We'll just flag them
                    warnings.push({ id: s.id, name: s.name, issue: 'Reused Password', severity: 'high' });
                });
            }
        });

        // Dedup warnings if any (reused logic might double count if we iterated differently, but here it's fine)

        return { weakCount, reusedCount, oldCount, warnings };
    }, [secrets]);

    const healthScore = Math.max(0, 100 - (stats.weakCount * 10) - (stats.reusedCount * 15) - (stats.oldCount * 5));
    const gradient = `conic-gradient(${healthScore > 80 ? '#10b981' : healthScore > 50 ? '#eab308' : '#ef4444'} ${healthScore}%, transparent 0)`;

    return (
        <div className="vault-health">
            <div className="health-score-card">
                <div className="health-score-ring" style={{ background: gradient }}>
                    <div className="health-score-inner">
                        <span className="score-value">{healthScore}</span>
                        <span className="score-label">Health Score</span>
                    </div>
                </div>
                <div className="health-summary">
                    <p>Your vault is <strong>{healthScore > 80 ? 'Healthy' : healthScore > 50 ? 'Needs Attention' : 'At Risk'}</strong></p>
                    <p className="health-sub">Based on local analysis of {secrets.length} items.</p>
                </div>
            </div>

            <div className="health-stats-grid">
                <div className="stat-card">
                    <AlertCircle size={20} className="text-red-500" />
                    <span className="stat-value">{stats.weakCount}</span>
                    <span className="stat-label">Weak Passwords</span>
                </div>
                <div className="stat-card">
                    <RefreshCw size={20} className="text-yellow-500" />
                    <span className="stat-value">{stats.reusedCount}</span>
                    <span className="stat-label">Reused</span>
                </div>
                <div className="stat-card">
                    <Clock size={20} className="text-blue-500" />
                    <span className="stat-value">{stats.oldCount}</span>
                    <span className="stat-label">Old (Over 1 yr)</span>
                </div>
            </div>

            <div className="health-issues-list">
                <h3>Security Issues</h3>
                {stats.warnings.length === 0 ? (
                    <div className="empty-state">
                        <ShieldCheck size={48} className="text-green-500" />
                        <p>No issues found! Great job.</p>
                    </div>
                ) : (
                    <div className="issues-container">
                        {stats.warnings.map((w, i) => (
                            <div key={`${w.id}-${i}`} className="issue-item">
                                <div className="issue-icon">
                                    {w.severity === 'high' ? <AlertTriangle size={16} className="text-red-500" /> : <AlertCircle size={16} className="text-yellow-500" />}
                                </div>
                                <div className="issue-content">
                                    <strong>{w.name}</strong>
                                    <span>{w.issue}</span>
                                </div>
                                <button className="btn btn-sm btn-ghost">Fix</button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <style>{`
        .vault-health {
            padding: 1rem;
            display: flex;
            flex-direction: column;
            gap: 2rem;
        }
        .health-score-card {
            display: flex;
            align-items: center;
            gap: 2rem;
            padding: 1.5rem;
            background: var(--bg-secondary);
            border-radius: 1rem;
            border: 1px solid var(--border-color);
        }
        .health-score-ring {
            width: 100px;
            height: 100px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
        }
        .health-score-ring::before {
            content: '';
            position: absolute;
            inset: 0;
            border-radius: 50%;
            background: var(--bg-secondary);
            z-index: -1;
        }
        .health-score-inner {
            width: 80px;
            height: 80px;
            background: var(--bg-primary);
            border-radius: 50%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
        }
        .score-value {
            font-size: 1.5rem;
            font-weight: 800;
        }
        .score-label {
            font-size: 0.6rem;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: var(--text-secondary);
        }
        .health-stats-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 1rem;
        }
        .stat-card {
            background: var(--bg-secondary);
            padding: 1rem;
            border-radius: 1rem;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 0.5rem;
            border: 1px solid var(--border-color);
        }
        .stat-value {
            font-size: 1.25rem;
            font-weight: 700;
        }
        .stat-label {
             font-size: 0.75rem;
             color: var(--text-secondary);
        }
        .health-issues-list h3 {
            margin-bottom: 1rem;
            font-size: 1rem;
        }
        .issues-container {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
            max-height: 200px;
            overflow-y: auto;
        }
        .issue-item {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            padding: 0.75rem;
            background: var(--bg-tertiary); /* darker for contrast */
            border-radius: 0.5rem;
        }
        .issue-content {
            flex: 1;
            display: flex;
            flex-direction: column;
        }
        .issue-content strong {
            font-size: 0.9rem;
        }
        .issue-content span {
            font-size: 0.8rem;
            color: var(--text-secondary);
        }
      `}</style>
        </div>
    );
};
