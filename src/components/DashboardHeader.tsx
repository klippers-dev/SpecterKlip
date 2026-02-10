import React from 'react';
import { FolderOpen, Search, ShieldAlert } from 'lucide-react';

interface DashboardHeaderProps {
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    searchInValues: boolean;
    setSearchInValues: (checked: boolean) => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
    searchQuery,
    setSearchQuery,
    searchInValues,
    setSearchInValues
}) => {
    return (
        <div className="dashboard-header">
            <div className="title-group">
                <h2 id="dashboard-title" className="dashboard-title">
                    <FolderOpen size={24} className="title-icon" aria-hidden="true" />
                    Your Secrets
                </h2>
            </div>
            <div className="search-bar-container">
                <div className="search-bar">
                    <Search
                        className="search-icon"
                        size={18}
                        aria-hidden="true"
                    />
                    <input
                        type="search"
                        className="search-input"
                        placeholder="Search secrets..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        aria-label="Search secrets"
                    />
                </div>
                <div className="search-options">
                    <label className="toggle-switch" title="Warning: Values are decrypted in memory during search">
                        <input
                            type="checkbox"
                            checked={searchInValues}
                            onChange={(e) => setSearchInValues(e.target.checked)}
                        />
                        <span className="toggle-slider"></span>
                        <span className="toggle-label text-xs">
                            Search values
                            {searchInValues && <ShieldAlert size={12} className="text-amber-500 ml-1" />}
                        </span>
                    </label>
                </div>
            </div>
        </div>
    );
};
