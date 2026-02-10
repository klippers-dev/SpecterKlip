import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  KeyRound,
  Key,
  Shield,
  FileCode,
  Plus,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Moon,
  Sun,
  Server,
  Sparkles,
  SearchX,
  Zap,
  ShieldCheck,
  Database,
  Download,
  Settings,
  Fingerprint,
  AlertCircle,
  Upload,
  Star
} from 'lucide-react';
import './App.css';
import type { Secret, Environment } from './types';
import {
  hasExistingVault,
  createVault,
  unlockVault,
  lockVault,
  addSecret,
  deleteSecret,
  updateSecret,
  toggleFavorite,
  exportAsEnv,
  exportAsJson,
  createBackup,
  restoreBackup,
  mergeSecrets,
  previewBackup,
  getSecrets,
} from './lib/vault';
import SecretCard from './components/SecretCard';
import AddSecretModal from './components/AddSecretModal';
import ConfirmDialog from './components/ConfirmDialog';
import ExportDialog from './components/ExportDialog';
import ImportDialog from './components/ImportDialog';
import SecretViewModal from './components/SecretViewModal';
import HeroBackground from './components/HeroBackground';
import SettingsModal from './components/SettingsModal';
import AvatarPlayground from './components/AvatarPlayground';
import { Facehash } from 'facehash';
import { DashboardHeader } from './components/DashboardHeader';
import WelcomeModal from './components/WelcomeModal';
import { useInactivity } from './hooks/useInactivity';
import { CLIPBOARD_CLEAR_TIME } from './lib/utils';
import ClipboardToast from './components/ClipboardToast';
import ClipboardHistory, { type ClipboardEntry } from './components/ClipboardHistory';
import { useStorageWarning } from './hooks/useStorageWarning';
import { ENV_CONFIG } from './constants';
import { Toaster, toast } from 'sonner';
import Logo from './components/Logo';

function App() {
  // Theme state
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('specter-theme');
    return (saved as 'dark' | 'light') || 'dark';
  });

  // Auth state
  const [isLocked, setIsLocked] = useState(true);
  const [isNewVault, setIsNewVault] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Secrets state
  const [secrets, setSecrets] = useState<Secret[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchInValues, setSearchInValues] = useState(false);
  const [selectedEnv, setSelectedEnv] = useState<Environment | 'all'>('all');
  const [showPinned, setShowPinned] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [secretToDelete, setSecretToDelete] = useState<string | null>(null);
  const [selectedSecret, setSelectedSecret] = useState<Secret | null>(null);
  const [editingSecret, setEditingSecret] = useState<Secret | null>(null);

  // First-time user backup reminder modal
  const [showBackupModal, setShowBackupModal] = useState(() => {
    const hasSeenBackup = localStorage.getItem('specter-seen-backup');
    return !hasSeenBackup; // Show for first-time users
  });

  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAvatarLab, setShowAvatarLab] = useState(false);

  // Auto-lock state
  const [autoLockTimer, setAutoLockTimer] = useState(() => {
    return Number(localStorage.getItem('specter-autolock') || '5');
  });

  useEffect(() => {
    localStorage.setItem('specter-autolock', String(autoLockTimer));
  }, [autoLockTimer]);

  // Avatar state (persisted)
  const [avatarConfig, setAvatarConfig] = useState<import('./components/AvatarPlayground').AvatarConfig>(() => {
    const saved = localStorage.getItem('specter-avatar');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved avatar config', e);
      }
    }
    return {
      name: 'Specter Vault',
      variant: 'gradient',
      intensity: 'dramatic',
      size: 150,
      visualMode: 'logo' // Default to App Logo
    };
  });

  const handleAvatarApply = (config: import('./components/AvatarPlayground').AvatarConfig) => {
    setAvatarConfig(config);
    localStorage.setItem('specter-avatar', JSON.stringify(config));
  };

  // Security state
  const [isBlurred, setIsBlurred] = useState(false);
  const [showSessionWarning, setShowSessionWarning] = useState(false);
  const [showClipboardToast, setShowClipboardToast] = useState(false);
  const [clipboardHistory, setClipboardHistory] = useState<ClipboardEntry[]>([]);


  // Auto-lock after X minutes of inactivity with 30s warning
  const { timeRemaining } = useInactivity({
    timeoutMs: autoLockTimer * 60 * 1000,
    warningMs: 30000,
    onIdle: () => {
      if (!isLocked) {
        handleLock();
        setShowSessionWarning(false);
      }
    },
    onWarning: () => {
      if (!isLocked) setShowSessionWarning(true);
    }
  });

  // Storage warning - alerts when browser storage is running low
  useStorageWarning(85); // Warn when 85% full

  // Listen for export modal trigger from storage warning toast
  useEffect(() => {
    const handleOpenExport = () => setShowExportModal(true);
    window.addEventListener('openExportModal', handleOpenExport);
    return () => window.removeEventListener('openExportModal', handleOpenExport);
  }, []);

  // Window blur security (Anti-Snooping)
  useEffect(() => {
    const handleBlur = () => {
      if (!isLocked) setIsBlurred(true);
    };
    const handleFocus = () => {
      setIsBlurred(false);
    };

    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    return () => {
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, [isLocked]);

  // Apply theme
  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light');
    localStorage.setItem('specter-theme', theme);
  }, [theme]);

  // Check if vault exists on mount
  useEffect(() => {
    const checkVault = async () => {
      try {
        const exists = await hasExistingVault();
        setIsNewVault(!exists);
      } catch (err) {
        console.error('Error checking vault:', err);
      }
    };
    checkVault();
  }, []);

  // Handle vault unlock or creation
  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isNewVault) {
        if (password.length < 8) {
          setError('Password must be at least 8 characters');
          setIsLoading(false);
          return;
        }

        // Strong password check: Uppercase, Lowercase, Number, Special Char
        const strongRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!strongRegex.test(password)) {
          setError('Weak Password: Must include Uppercase, Lowercase, Number, and Special Character (@$!%*?&).');
          setIsLoading(false);
          return;
        }

        if (password !== confirmPassword) {
          setError('Passwords do not match');
          setIsLoading(false);
          return;
        }
        await createVault(password);
        setSecrets([]);
      } else {
        const vaultSecrets = await unlockVault(password);
        setSecrets(vaultSecrets);
      }

      setIsLocked(false);
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to unlock vault');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle vault lock
  const handleLock = () => {
    lockVault();
    setSecrets([]);
    setIsLocked(true);
    setSearchQuery('');
    setSelectedEnv('all');
  };

  // Handle adding new secret
  const handleAddSecret = async (secretData: Omit<Secret, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      await addSecret(secretData);
      setSecrets(getSecrets()); // Sync from vault cache
      setShowAddModal(false);
    } catch (err) {
      console.error('Failed to add secret:', err);
    }
  };

  // Handle delete secret
  // Handle delete secret interaction
  const handleDelete = (id: string) => {
    setSecretToDelete(id);
  };

  // Execute delete after confirmation
  const confirmDelete = async () => {
    if (!secretToDelete) return;

    try {
      await deleteSecret(secretToDelete);
      setSecrets(getSecrets()); // Sync from vault cache
      setSecretToDelete(null);
    } catch (err) {
      console.error('Failed to delete secret:', err);
    }
  };

  // Handle favorite toggle
  const handleFavorite = async (id: string) => {
    try {
      await toggleFavorite(id);
      setSecrets(getSecrets()); // Sync from vault cache
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    }
  };



  // Handle export
  const handleExport = async (format: 'specter' | 'json' | 'env', exportPassword?: string) => {
    setIsLoading(true);
    try {
      let content: string | ArrayBuffer;
      let filename: string;
      let mimeType: string;

      if (format === 'specter') {
        if (!exportPassword) throw new Error('Password required for encrypted export');
        // Create full backup
        const backup = await createBackup(exportPassword, secrets);
        content = JSON.stringify(backup); // It's a JSON string of the encrypted data structure
        filename = `specter-backup-${new Date().toISOString().split('T')[0]}.specter`;
        mimeType = 'application/json';
      } else {
        content = format === 'env'
          ? exportAsEnv(selectedEnv === 'all' ? undefined : selectedEnv)
          : exportAsJson(selectedEnv === 'all' ? undefined : selectedEnv);
        filename = `secrets.${format}`;
        mimeType = 'text/plain';
      }

      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      setShowExportModal(false);
    } catch (err) {
      console.error('Failed to export:', err);
      toast.error('Export Failed', {
        description: err instanceof Error ? err.message : 'Unknown error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle import
  const handleImport = async (file: File, backupPassword: string, mode: 'add' | 'replace') => {
    setIsLoading(true);
    try {
      const text = await file.text();

      let resultSecrets: Secret[];
      if (mode === 'add') {
        // Merge imported secrets with existing ones
        resultSecrets = await mergeSecrets(text, backupPassword);
      } else {
        // Replace entire vault
        resultSecrets = await restoreBackup(text, backupPassword);
      }

      // Update state
      setSecrets(resultSecrets);
      setIsNewVault(false);
      setIsLocked(false);
      setShowImportModal(false);

      const actionWord = mode === 'add' ? 'merged' : 'restored';
      toast.success(`Successfully ${actionWord}!`, {
        description: `${resultSecrets.length} secrets ${actionWord}`,
        icon: '✨'
      });
    } catch (err) {
      console.error('Import failed:', err);
      toast.error('Import Failed', {
        description: err instanceof Error ? err.message : 'Unknown error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Filter and sort secrets
  const filteredSecrets = secrets
    .filter((secret) => {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        searchQuery === '' ||
        secret.name.toLowerCase().includes(query) ||
        (searchInValues && secret.value.toLowerCase().includes(query)) ||
        secret.tags?.some((tag) =>
          tag.toLowerCase().includes(query)
        );
      const matchesEnv =
        selectedEnv === 'all' || secret.environment === selectedEnv;
      const matchesPinned = !showPinned || secret.isFavorite;
      return matchesSearch && matchesEnv && matchesPinned;
    })
    .sort((a, b) => {
      // Sort favorites first
      if (a.isFavorite && !b.isFavorite) return -1;
      if (!a.isFavorite && b.isFavorite) return 1;
      // Then sort by date (newest first)
      return b.updatedAt - a.updatedAt;
    });

  // Handle copy with clipboard toast and history
  const clipboardTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCopy = async (value: string, secretId?: string, secretName?: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setShowClipboardToast(true);

      // Add to history if details provided
      if (secretId && secretName) {
        setCopiedId(secretId);
        setTimeout(() => setCopiedId(null), 2000);

        setClipboardHistory(prev => {
          // Remove if exists (to move to top)
          const filtered = prev.filter(item => item.secretId !== secretId);
          // Add new entry
          return [{
            id: crypto.randomUUID(),
            secretId,
            secretName,
            value,
            copiedAt: Date.now()
          }, ...filtered].slice(0, 5); // Keep last 5
        });
      }

      // Auto-clear clipboard
      if (clipboardTimeoutRef.current) clearTimeout(clipboardTimeoutRef.current);

      clipboardTimeoutRef.current = setTimeout(() => {
        navigator.clipboard.writeText(' '); // Clear it (using empty string might fail on some browsers, space is safer)
        toast('Clipboard Cleared', {
          description: 'Sensitive data removed for security',
          icon: '🧹'
        });
        setShowClipboardToast(false);
      }, CLIPBOARD_CLEAR_TIME);

    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };


  // Helpers moved to utils.ts

  // Get type counts
  const getTypeCounts = () => {
    const counts = { passwords: 0, apiKeys: 0, environments: new Set<string>() };
    secrets.forEach(s => {
      if (s.type === 'password') counts.passwords++;
      if (s.type === 'api_key') counts.apiKeys++;
      if (s.environment) counts.environments.add(s.environment);
    });
    return counts;
  };

  const typeCounts = getTypeCounts();

  return (
    <div className={`app ${isBlurred ? 'privacy-blur' : ''}`} role="application" aria-label="Specter Secrets Vault">
      <HeroBackground theme={theme} variant={!isLocked ? 'minimal' : 'default'} />

      {/* Avatar Lab Button (Lock Screen Only) */}
      {isLocked && (
        <button
          onClick={() => setShowAvatarLab(true)}
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            zIndex: 50,
            opacity: 0.5,
            fontSize: '0.8rem',
            padding: '8px 12px',
            background: 'var(--card)',
            border: '1px solid var(--border)',
            borderRadius: '20px',
            cursor: 'pointer',
            color: 'var(--muted-foreground)'
          }}
          className="hover:opacity-100 transition-opacity"
        >
          🧪 Avatar Lab
        </button>
      )}

      {/* Avatar Lab Modal */}
      {showAvatarLab && (
        <AvatarPlayground
          onClose={() => setShowAvatarLab(false)}
          onApply={handleAvatarApply}
          currentConfig={avatarConfig}
        />
      )}

      {/* Privacy Overlay */}
      {isBlurred && (
        <div className="privacy-overlay">
          <Shield size={48} className="privacy-icon" />
          <h3>Specter Locked</h3>
          <p>Focus window to view secrets</p>
        </div>
      )}
      {/* Header */}
      <header className="header">
        <div className="container header-content">
          <a href="/" className="logo-link" aria-label="Specter Home" style={{ textDecoration: 'none' }}>
            <Logo size="medium" animated />
          </a>
          <div className="header-actions">
            {/* Theme Toggle */}
            <button
              className="btn btn-ghost btn-icon theme-toggle"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? (
                <Sun size={20} strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Moon size={20} strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>

            {!isLocked && (
              <>
                <ClipboardHistory
                  history={clipboardHistory}
                  onCopy={(val) => {
                    navigator.clipboard.writeText(val);
                    toast(<ClipboardToast message="Copied from history!" />);
                  }}
                  onClear={() => {
                    setClipboardHistory([]);
                    navigator.clipboard.writeText(' ');
                    if (clipboardTimeoutRef.current) clearTimeout(clipboardTimeoutRef.current);
                    toast('Clipboard & History Cleared', { icon: '🧹' });
                  }}
                />
                <button
                  className="btn btn-ghost btn-icon backup-warning-btn"
                  onClick={() => setShowBackupModal(true)}
                  aria-label="Backup Status"
                  title="Backup Status"
                >
                  <ShieldCheck size={20} aria-hidden="true" className="text-amber-500" />
                </button>
                <button
                  className="btn btn-ghost btn-icon"
                  onClick={() => setShowExportModal(true)}
                  aria-label="Export Data"
                  title="Export Data"
                >
                  <Download size={20} aria-hidden="true" />
                </button>
                <button
                  className="btn btn-ghost btn-icon"
                  onClick={() => setShowImportModal(true)}
                  aria-label="Import Backup"
                  title="Import Backup"
                >
                  <Upload size={20} aria-hidden="true" />
                </button>
                <button
                  className="btn btn-ghost btn-icon"
                  onClick={() => setShowSettingsModal(true)}
                  aria-label="Settings"
                  title="Settings"
                >
                  <Settings size={20} aria-hidden="true" />
                </button>
                <button
                  className="btn btn-primary btn-icon lock-btn"
                  onClick={handleLock}
                  aria-label="Lock vault"
                  title="Lock Vault"
                >
                  <Lock size={16} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main">
        <div className="container">
          {isLocked ? (
            /* Unlock Screen */
            <section className="hero" aria-labelledby="hero-title">
              {/* Animated background orbs */}
              <div className="hero-orbs" aria-hidden="true">
                <div className="orb orb-1"></div>
                <div className="orb orb-2"></div>
                <div className="orb orb-3"></div>
              </div>

              <div className="hero-content">
                <div style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'center' }}>
                  {avatarConfig.visualMode === 'logo' ? (
                    <div style={{ padding: '2rem' }}>
                      <Logo size={180} animated showText={false} />
                    </div>
                  ) : (
                    <Facehash
                      name={avatarConfig.name}
                      size={avatarConfig.size}
                      variant={avatarConfig.variant}
                      intensity3d={avatarConfig.intensity}
                      colors={avatarConfig.colors}
                      interactive
                    />
                  )}
                </div>
                {/* Title removed for cleaner look */}

                <p className="hero-subtitle">
                  {isNewVault ? (
                    <>
                      <Search className="search-icon" size={20} strokeWidth={1.5} aria-hidden="true" />
                      Create your encrypted vault
                    </>
                  ) : (
                    <>
                      <Fingerprint className="inline-icon" size={18} aria-hidden="true" />
                      Zero-knowledge secrets management
                    </>
                  )}
                </p>

                <form className="password-form" onSubmit={handleUnlock}>
                  {error && (
                    <div className="error-message" role="alert">
                      <AlertCircle size={16} aria-hidden="true" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="password-field">
                    <div className="input-icon-left">
                      <KeyRound size={18} aria-hidden="true" />
                    </div>
                    <input
                      id="master-password"
                      type={showPassword ? 'text' : 'password'}
                      className="password-input"
                      placeholder={isNewVault ? "Create master password" : "Enter master password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete={isNewVault ? "new-password" : "current-password"}
                      spellCheck={false}
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff size={18} aria-hidden="true" />
                      ) : (
                        <Eye size={18} aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {isNewVault && (
                    <div className="password-field">
                      <div className="input-icon-left">
                        <ShieldCheck size={18} aria-hidden="true" />
                      </div>
                      <input
                        id="confirm-password"
                        type={showPassword ? 'text' : 'password'}
                        className="password-input"
                        placeholder="Confirm master password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        autoComplete="new-password"
                        spellCheck={false}
                        disabled={isLoading}
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn btn-primary btn-lg btn-glow"
                    disabled={password.length < 4 || isLoading}
                  >
                    {isLoading ? (
                      <span className="loading-spinner"></span>
                    ) : (
                      <>
                        <Unlock size={20} aria-hidden="true" />
                        {isNewVault ? 'Create Vault' : 'Unlock Vault'}
                      </>
                    )}
                  </button>
                </form>

                {/* Security badges */}
                <div className="security-badges">
                  <div className="security-badge">
                    <ShieldCheck size={14} aria-hidden="true" />
                    <span>AES-256 Encrypted</span>
                  </div>
                  <div className="security-badge">
                    <Zap size={14} aria-hidden="true" />
                    <span>100k PBKDF2</span>
                  </div>
                  <div className="security-badge">
                    <Database size={14} aria-hidden="true" />
                    <span>Local Storage</span>
                  </div>
                </div>
              </div>
            </section>
          ) : (
            /* Dashboard */
            <section className="dashboard" aria-labelledby="dashboard-title">
              {/* Stats */}
              <div className="stats">
                <div className="stat-card stat-card-primary">
                  <div className="stat-icon-wrapper">
                    <Key size={20} aria-hidden="true" />
                  </div>
                  <div className="stat-content">
                    <div className="stat-value">{secrets.length}</div>
                    <div className="stat-label">Total Secrets</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon-wrapper stat-icon-blue">
                    <Server size={20} aria-hidden="true" />
                  </div>
                  <div className="stat-content">
                    <div className="stat-value">{typeCounts.environments.size}</div>
                    <div className="stat-label">Environments</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon-wrapper stat-icon-teal">
                    <FileCode size={20} aria-hidden="true" />
                  </div>
                  <div className="stat-content">
                    <div className="stat-value">{typeCounts.apiKeys}</div>
                    <div className="stat-label">API Keys</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon-wrapper stat-icon-pink">
                    <Lock size={20} aria-hidden="true" />
                  </div>
                  <div className="stat-content">
                    <div className="stat-value">{typeCounts.passwords}</div>
                    <div className="stat-label">Passwords</div>
                  </div>
                </div>
              </div>

              {/* Header & Search */}
              <DashboardHeader
                clipboardHistory={clipboardHistory}
                onCopy={handleCopy}
                onClearHistory={() => setClipboardHistory([])}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                searchInValues={searchInValues}
                setSearchInValues={setSearchInValues}
              />

              {/* Environment Filters */}
              <div className="filters" role="group" aria-label="Filter by environment">
                <button
                  className={`filter-chip ${selectedEnv === 'all' ? 'active' : ''}`}
                  onClick={() => setSelectedEnv('all')}
                  aria-pressed={selectedEnv === 'all'}
                >
                  <Sparkles size={14} aria-hidden="true" />
                  All
                </button>
                {(['dev', 'staging', 'prod'] as Environment[]).map((env) => {
                  const EnvIcon = ENV_CONFIG[env].icon;
                  return (
                    <button
                      key={env}
                      className={`filter-chip ${selectedEnv === env ? 'active' : ''}`}
                      onClick={() => setSelectedEnv(env)}
                      aria-pressed={selectedEnv === env}
                    >
                      <EnvIcon size={14} aria-hidden="true" />
                      {ENV_CONFIG[env].label}
                    </button>
                  );
                })}
                <button
                  className={`filter-chip pinned-chip ${showPinned ? 'active' : ''}`}
                  onClick={() => setShowPinned(!showPinned)}
                  aria-pressed={showPinned}
                >
                  <Star size={14} aria-hidden="true" />
                  Pinned
                  {secrets.filter(s => s.isFavorite).length > 0 && (
                    <span className="chip-count">{secrets.filter(s => s.isFavorite).length}</span>
                  )}
                </button>
                <button
                  className="btn btn-primary add-btn"
                  onClick={() => setShowAddModal(true)}
                  aria-label="Add new secret"
                >
                  <Plus size={18} aria-hidden="true" />
                  Add Secret
                </button>
              </div>

              {/* Secrets List */}
              {filteredSecrets.length > 0 ? (
                <div
                  className="secrets-grid"
                  role="list"
                  aria-label="Secrets list"
                >
                  {filteredSecrets.map((secret, index) => (
                    <SecretCard
                      key={secret.id}
                      secret={secret}
                      isCopied={copiedId === secret.id}
                      onCopy={(id, val) => handleCopy(val, id, secret.name)}
                      onDelete={handleDelete}
                      onView={() => setSelectedSecret(secret)}
                      onEdit={() => setEditingSecret(secret)}
                      onFavorite={handleFavorite}
                      index={index}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state" role="status">
                  <div className="empty-icon-container">
                    <SearchX size={48} aria-hidden="true" />
                  </div>
                  <h3 className="empty-title">
                    {searchQuery ? 'No matches found' : 'No secrets yet'}
                  </h3>
                  <p className="empty-subtitle">
                    {searchQuery
                      ? 'Try adjusting your search terms'
                      : 'Add your first secret to get started'}
                  </p>
                  {!searchQuery && (
                    <button
                      className="btn btn-primary"
                      onClick={() => setShowAddModal(true)}
                    >
                      <Plus size={18} aria-hidden="true" />
                      Add Your First Secret
                    </button>
                  )}
                </div>
              )}
            </section>
          )}
        </div>
      </main >

      {/* Add Secret Modal */}
      {/* Add Secret Modal */}
      {
        showAddModal && (
          <AddSecretModal
            onClose={() => setShowAddModal(false)}
            onAdd={handleAddSecret}
          />
        )
      }

      {/* Settings Modal */}
      {
        showSettingsModal && (
          <SettingsModal
            isOpen={showSettingsModal}
            onClose={() => setShowSettingsModal(false)} // Fix: Ensure state update
            theme={theme}
            setTheme={setTheme}
            onLogout={handleLock}
            autoLockTimer={autoLockTimer}
            setAutoLockTimer={setAutoLockTimer}
            secrets={secrets}
          />
        )
      }

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={!!secretToDelete}
        title="Delete Secret"
        message="Are you sure you want to delete this secret? This action cannot be undone."
        confirmLabel="Delete Forever"
        isDestructive={true}
        onConfirm={confirmDelete}
        onCancel={() => setSecretToDelete(null)}
      />

      <ExportDialog
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        onExport={handleExport}
        isExporting={isLoading}
      />

      <ImportDialog
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImport={handleImport}
        onPreview={async (file, password) => {
          const content = await file.text();
          return previewBackup(content, password);
        }}
        isImporting={isLoading}
      />

      {/* First-Time User Welcome Modal */}
      <WelcomeModal
        isOpen={showBackupModal && !isLocked && secrets.length > 0}
        onClose={() => {
          localStorage.setItem('specter-seen-backup', 'true');
          setShowBackupModal(false);
        }}
        onDownload={() => {
          localStorage.setItem('specter-seen-backup', 'true');
          setShowBackupModal(false);
          setShowExportModal(true);
        }}
      />

      {/* Secret View Modal */}
      {
        selectedSecret && (
          <SecretViewModal
            secret={selectedSecret}
            onClose={() => setSelectedSecret(null)}
            onCopy={handleCopy}
          />
        )
      }

      {/* Edit Secret Modal */}
      {
        editingSecret && (
          <AddSecretModal
            onClose={() => setEditingSecret(null)}
            onAdd={async (secret) => {
              await updateSecret(editingSecret.id, secret);
              setSecrets(getSecrets());
              setEditingSecret(null);
              toast.success('Secret updated');
            }}
            editingSecret={editingSecret}
          />
        )
      }

      {/* Footer */}
      <footer className="footer">
        <div className="container footer-content">
          <div className="footer-left">
            <Lock size={14} aria-hidden="true" />
            <span>Encrypted locally with AES-256-GCM</span>
          </div>
          <div className="footer-branding">
            <span className="brand-text">A product by <strong className="brand-name">Klippers</strong></span>
            <span className="separator" aria-hidden="true">•</span>
            <a href="mailto:contactklippers@gmail.com" className="footer-link contact-link">
              contactklippers@gmail.com
            </a>
          </div>
        </div>
      </footer>

      {/* Clipboard Toast */}
      <ClipboardToast
        isVisible={showClipboardToast}
        onComplete={() => setShowClipboardToast(false)}
        duration={30}
      />

      {/* Session Warning Toast */}
      {
        showSessionWarning && timeRemaining && (
          <div className="session-warning-toast">
            <div className="session-warning-icon">⏱️</div>
            <div className="session-warning-content">
              <span className="session-warning-title">Session expires in {timeRemaining}s</span>
              <span className="session-warning-subtitle">Move mouse to stay active</span>
            </div>
          </div>
        )
      }

      {/* Sonner Toast Container - for premium notifications */}
      <Toaster
        theme={theme}
        position="top-center"
        richColors
        closeButton
        toastOptions={{
          style: {
            background: theme === 'dark' ? 'rgba(30, 30, 40, 0.95)' : 'rgba(255, 255, 255, 0.95)',
            border: theme === 'dark' ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.1)',
            backdropFilter: 'blur(12px)',
          }
        }}
      />
    </div>
  );
}

export default App;
