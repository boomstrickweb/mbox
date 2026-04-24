import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  Palette, 
  Shield, 
  Trash2, 
  RefreshCw, 
  Heart, 
  Info, 
  Check, 
  AlertTriangle,
  Database,
  HardDrive,
  History,
  Search,
  MessageSquare,
  Calendar,
  X,
  Download,
  Upload,
  FileText
} from 'lucide-react';
import { useTheme } from './hooks/useTheme';

interface HistoryEntry {
  id: string;
  timestamp: number;
  request: string;
  response: string;
  type: 'search' | 'research' | 'chat';
}

export function Settings() {
  const { themeConfig, currentTheme } = useTheme();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showCacheConfirm, setShowCacheConfirm] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [activeHistoryTab, setActiveHistoryTab] = useState<'search' | 'chat'>('search');
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  const [cacheSuccess, setCacheSuccess] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [importSuccess, setImportSuccess] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const isAIBlocked = JSON.parse(localStorage.getItem('aiBlocked') || 'false');

  // Get history data from localStorage
  const getSearchHistory = (): HistoryEntry[] => {
    try {
      const history = localStorage.getItem('searchHistory');
      return history ? JSON.parse(history) : [];
    } catch {
      return [];
    }
  };

  const getChatHistory = (): HistoryEntry[] => {
    try {
      const history = localStorage.getItem('chatHistory');
      return history ? JSON.parse(history) : [];
    } catch {
      return [];
    }
  };

  const clearSearchHistory = () => {
    localStorage.removeItem('searchHistory');
  };

  const clearChatHistory = () => {
    localStorage.removeItem('chatHistory');
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  // Export localStorage data
  const exportData = () => {
    try {
      const exportData: Record<string, any> = {};
      
      // Get all localStorage keys
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          const value = localStorage.getItem(key);
          if (value) {
            try {
              // Try to parse as JSON, if it fails, store as string
              exportData[key] = JSON.parse(value);
            } catch {
              exportData[key] = value;
            }
          }
        }
      }
      
      // Add metadata
      const exportObject = {
        exportDate: new Date().toISOString(),
        version: '4.8.0',
        platform: 'MBox',
        data: exportData
      };
      
      // Create and download file
      const dataStr = JSON.stringify(exportObject, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `mbox-data-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      URL.revokeObjectURL(url);
      
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } catch (error) {
      console.error('Export error:', error);
    }
  };
  
  // Import localStorage data
  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    setImportError(null);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const importObject = JSON.parse(content);
        
        // Validate import structure
        if (!importObject.data || typeof importObject.data !== 'object') {
          throw new Error('Invalid file format. Please select a valid MBox export file.');
        }
        
        // Clear existing localStorage (optional - you might want to merge instead)
        const confirmImport = window.confirm(
          'This will replace all your current MBox data. Are you sure you want to continue?'
        );
        
        if (!confirmImport) return;
        
        // Clear current data
        localStorage.clear();
        
        // Import new data
        Object.entries(importObject.data).forEach(([key, value]) => {
          try {
            const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
            localStorage.setItem(key, stringValue);
          } catch (error) {
            console.error(`Error importing key ${key}:`, error);
          }
        });
        
        setImportSuccess(true);
        setTimeout(() => {
          setImportSuccess(false);
          window.location.reload(); // Reload to apply imported settings
        }, 2000);
        
      } catch (error) {
        console.error('Import error:', error);
        setImportError(
          error instanceof Error 
            ? error.message 
            : 'Failed to import data. Please check the file format.'
        );
      }
    };
    
    reader.readAsText(file);
    
    // Clear the input
    event.target.value = '';
  };

  const handleDeleteLocalStorage = () => {
    try {
      // Get all localStorage keys related to MBox
      const mboxKeys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (
          key.includes('mbox') || 
          key.includes('MBox') || 
          key.includes('selectedTheme') ||
          key.includes('aiBlocked') ||
          key.includes('darkMode') ||
          key.includes('highScore') ||
          key.includes('dinoHighScore') ||
          key.includes('flappyBirdHighScore') ||
          key.includes('snakeHighScore')
        )) {
          mboxKeys.push(key);
        }
      }
      
      // Remove all MBox-related localStorage data
      mboxKeys.forEach(key => localStorage.removeItem(key));
      
      setDeleteSuccess(true);
      setShowDeleteConfirm(false);
      
      setTimeout(() => {
        setDeleteSuccess(false);
        window.location.reload();
      }, 2000);
    } catch (error) {
      console.error('Error deleting localStorage:', error);
    }
  };

  const handleClearCache = () => {
    try {
      // Clear browser cache for MBox
      if ('caches' in window) {
        caches.keys().then(names => {
          names.forEach(name => {
            if (name.includes('mbox') || name.includes('MBox')) {
              caches.delete(name);
            }
          });
        });
      }
      
      // Clear session storage
      sessionStorage.clear();
      
      // Clear any temporary data
      if ('indexedDB' in window) {
        // Clear IndexedDB if used
        const deleteReq = indexedDB.deleteDatabase('MBoxDB');
        deleteReq.onsuccess = () => console.log('IndexedDB cleared');
      }
      
      setCacheSuccess(true);
      setShowCacheConfirm(false);
      
      setTimeout(() => {
        setCacheSuccess(false);
      }, 3000);
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  };

  const getStorageSize = () => {
    let total = 0;
    for (let key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        total += localStorage[key].length + key.length;
      }
    }
    return (total / 1024).toFixed(2); // Convert to KB
  };

  return (
    <div 
      className="flex flex-col h-[calc(100vh-8rem)] rounded-xl shadow-lg p-6"
      style={{ 
        backgroundColor: themeConfig.colors.surface,
        border: `1px solid ${themeConfig.colors.border}`,
        boxShadow: themeConfig.colors.shadow
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <SettingsIcon 
          className="w-6 h-6" 
          style={{ color: themeConfig.colors.primary }}
        />
        <h2 
          className="text-2xl font-bold"
          style={{ color: themeConfig.colors.text }}
        >
          Settings
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto space-y-6">
        {/* Application Information */}
        <div 
          className="rounded-lg p-6 border"
          style={{ 
            backgroundColor: themeConfig.colors.background,
            borderColor: themeConfig.colors.border
          }}
        >
          <h3 
            className="text-lg font-semibold mb-4 flex items-center gap-2"
            style={{ color: themeConfig.colors.text }}
          >
            <Info size={20} />
            Application Information
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span 
                  className="text-sm font-medium"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Version
                </span>
                <span 
                  className="text-sm font-bold"
                  style={{ color: themeConfig.colors.primary }}
                >
                  v4.8.3 BETA
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span 
                  className="text-sm font-medium"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Current Theme
                </span>
                <span 
                  className="text-sm font-bold capitalize"
                  style={{ color: themeConfig.colors.accent }}
                >
                  {currentTheme.replace('-', ' ')}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span 
                  className="text-sm font-medium"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  AI Features
                </span>
                <span 
                  className={`text-sm font-bold flex items-center gap-1`}
                  style={{ color: isAIBlocked ? themeConfig.colors.error : themeConfig.colors.success }}
                >
                  {isAIBlocked ? (
                    <>
                      <Shield size={14} />
                      Blocked
                    </>
                  ) : (
                    <>
                      <Check size={14} />
                      Enabled
                    </>
                  )}
                </span>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span 
                  className="text-sm font-medium"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Storage Used
                </span>
                <span 
                  className="text-sm font-bold"
                  style={{ color: themeConfig.colors.warning }}
                >
                  {getStorageSize()} KB
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span 
                  className="text-sm font-medium"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Platform
                </span>
                <span 
                  className="text-sm font-bold"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Web App
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span 
                  className="text-sm font-medium"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Last Updated
                </span>
                <span 
                  className="text-sm font-bold"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  {new Date().toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div 
          className="rounded-lg p-6 border"
          style={{ 
            backgroundColor: themeConfig.colors.background,
            borderColor: themeConfig.colors.border
          }}
        >
          <h3 
            className="text-lg font-semibold mb-4 flex items-center gap-2"
            style={{ color: themeConfig.colors.text }}
          >
            <Palette size={20} />
            Preferences
          </h3>
          
          <div className="space-y-4">
            <div 
              className="p-4 rounded-lg border"
              style={{ 
                backgroundColor: themeConfig.colors.hover,
                borderColor: themeConfig.colors.border
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <span 
                  className="font-medium"
                  style={{ color: themeConfig.colors.text }}
                >
                  Theme Customization
                </span>
                <span 
                  className="text-sm px-2 py-1 rounded"
                  style={{ 
                    backgroundColor: themeConfig.colors.primary + '20',
                    color: themeConfig.colors.primary
                  }}
                >
                  6 Themes Available
                </span>
              </div>
              <p 
                className="text-sm mb-3"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                Choose from 6 beautiful themes including the special Independence Day theme with animated effects.
              </p>
              <div className="text-xs space-y-1" style={{ color: themeConfig.colors.textSecondary }}>
                <div>• Default - Clean green theme</div>
                <div>• Dark Pulse - Deep purple with animations</div>
                <div>• Soft White - Minimal blue accents</div>
                <div>• Cyber Mist - Futuristic cyan effects</div>
                <div>• Neon Night - Electric pink and green</div>
                <div>• Independence Day 🇺🇸 - Patriotic with fireworks</div>
              </div>
            </div>

            <div 
              className="p-4 rounded-lg border"
              style={{ 
                backgroundColor: themeConfig.colors.hover,
                borderColor: themeConfig.colors.border
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <span 
                  className="font-medium"
                  style={{ color: themeConfig.colors.text }}
                >
                  AI Features Control
                </span>
                <span 
                  className={`text-sm px-2 py-1 rounded`}
                  style={{ 
                    backgroundColor: isAIBlocked ? themeConfig.colors.error + '20' : themeConfig.colors.success + '20',
                    color: isAIBlocked ? themeConfig.colors.error : themeConfig.colors.success
                  }}
                >
                  {isAIBlocked ? 'Blocked' : 'Active'}
                </span>
              </div>
              <p 
                className="text-sm"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                Control access to AI-powered features including chat, image generation, and text extraction.
              </p>
            </div>
            
            {/* Search & Chat History Button */}
            <div 
              className="p-4 rounded-lg border"
              style={{ 
                backgroundColor: themeConfig.colors.hover,
                borderColor: themeConfig.colors.border
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <History size={18} style={{ color: themeConfig.colors.primary }} />
                  <span 
                    className="font-medium"
                    style={{ color: themeConfig.colors.text }}
                  >
                    Search & Chat History
                  </span>
                </div>
                <button
                  onClick={() => setShowHistory(true)}
                  className="px-3 py-1 text-white rounded-lg hover:opacity-90 transition-all duration-300 text-sm"
                  style={{ backgroundColor: themeConfig.colors.primary }}
                >
                  View
                </button>
              </div>
              <p 
                className="text-sm"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                View your search queries, research requests, and chat conversations with AI responses.
              </p>
            </div>
          </div>
        </div>

        {/* Data Management */}
        <div 
          className="rounded-lg p-6 border"
          style={{ 
            backgroundColor: themeConfig.colors.background,
            borderColor: themeConfig.colors.border
          }}
        >
          <h3 
            className="text-lg font-semibold mb-4 flex items-center gap-2"
            style={{ color: themeConfig.colors.text }}
          >
            <Database size={20} />
            Data Management
          </h3>
          
          <div className="space-y-4">
            {/* Delete LocalStorage Data */}
            <div 
              className="p-4 rounded-lg border"
              style={{ 
                backgroundColor: themeConfig.colors.error + '10',
                borderColor: themeConfig.colors.error + '30'
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Trash2 size={18} style={{ color: themeConfig.colors.error }} />
                  <span 
                    className="font-medium"
                    style={{ color: themeConfig.colors.text }}
                  >
                    Delete LocalStorage Data
                  </span>
                </div>
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="px-3 py-1 text-white rounded-lg hover:opacity-90 transition-all duration-300 text-sm"
                  style={{ backgroundColor: themeConfig.colors.error }}
                >
                  Delete
                </button>
              </div>
              <p 
                className="text-sm"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                Permanently removes all MBox settings, preferences, game scores, and saved data from your browser's local storage.
              </p>
            </div>

            {/* Clear Cache */}
            <div 
              className="p-4 rounded-lg border"
              style={{ 
                backgroundColor: themeConfig.colors.warning + '10',
                borderColor: themeConfig.colors.warning + '30'
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <HardDrive size={18} style={{ color: themeConfig.colors.warning }} />
                  <span 
                    className="font-medium"
                    style={{ color: themeConfig.colors.text }}
                  >
                    Clear Cache
                  </span>
                </div>
                <button
                  onClick={() => setShowCacheConfirm(true)}
                  className="px-3 py-1 text-white rounded-lg hover:opacity-90 transition-all duration-300 text-sm"
                  style={{ backgroundColor: themeConfig.colors.warning }}
                >
                  Clear
                </button>
              </div>
              <p 
                className="text-sm"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                Clears browser cache, session storage, and temporary data related to MBox for improved performance.
              </p>
            </div>

            {/* Data Import/Export */}
            <div 
              className="p-4 rounded-lg border"
              style={{ 
                backgroundColor: themeConfig.colors.primary + '10',
                borderColor: themeConfig.colors.primary + '30'
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <FileText size={18} style={{ color: themeConfig.colors.primary }} />
                  <span 
                    className="font-medium"
                    style={{ color: themeConfig.colors.text }}
                  >
                    Export Data
                  </span>
                </div>
                <button
                  onClick={exportData}
                  className="px-3 py-1 text-white rounded-lg hover:opacity-90 transition-all duration-300 text-sm"
                  style={{ backgroundColor: themeConfig.colors.primary }}
                >
                  Export
                </button>
              </div>
              <p 
                className="text-sm"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                Download all your MBox data (settings, history, scores) as a JSON file to transfer to another device.
              </p>
            </div>

            <div 
              className="p-4 rounded-lg border"
              style={{ 
                backgroundColor: themeConfig.colors.accent + '10',
                borderColor: themeConfig.colors.accent + '30'
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Upload size={18} style={{ color: themeConfig.colors.accent }} />
                  <span 
                    className="font-medium"
                    style={{ color: themeConfig.colors.text }}
                  >
                    Import Data
                  </span>
                </div>
                <label className="px-3 py-1 text-white rounded-lg hover:opacity-90 transition-all duration-300 text-sm cursor-pointer"
                  style={{ backgroundColor: themeConfig.colors.accent }}
                >
                  Import
                  <input
                    type="file"
                    accept=".json"
                    onChange={importData}
                    className="hidden"
                  />
                </label>
              </div>
              <p 
                className="text-sm"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                Upload a previously exported MBox data file to restore your settings, history, and scores.
              </p>
            </div>

            {/* Donate */}
            <div 
              className="p-4 rounded-lg border"
              style={{ 
                backgroundColor: themeConfig.colors.success + '10',
                borderColor: themeConfig.colors.success + '30'
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Heart size={18} style={{ color: themeConfig.colors.success }} />
                  <span 
                    className="font-medium"
                    style={{ color: themeConfig.colors.text }}
                  >
                    Donate
                  </span>
                </div>
                <button
                  className="px-3 py-1 text-white rounded-lg hover:opacity-90 transition-all duration-300 text-sm"
                  style={{ backgroundColor: themeConfig.colors.success }}
                >
                  Support
                </button>
              </div>
              <p 
                className="text-sm"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                Support the development of MBox and help us continue providing free, innovative web tools and AI features.
              </p>
            </div>
          </div>
        </div>

        {/* Success Messages */}
        {deleteSuccess && (
          <div 
            className="p-4 rounded-lg border flex items-center gap-3"
            style={{ 
              backgroundColor: themeConfig.colors.success + '20',
              borderColor: themeConfig.colors.success,
              color: themeConfig.colors.success
            }}
          >
            <Check size={20} />
            <span>LocalStorage data deleted successfully! Reloading...</span>
          </div>
        )}

        {cacheSuccess && (
          <div 
            className="p-4 rounded-lg border flex items-center gap-3"
            style={{ 
              backgroundColor: themeConfig.colors.success + '20',
              borderColor: themeConfig.colors.success,
              color: themeConfig.colors.success
            }}
          >
            <Check size={20} />
            <span>Cache cleared successfully!</span>
          </div>
        )}

        {exportSuccess && (
          <div 
            className="p-4 rounded-lg border flex items-center gap-3"
            style={{ 
              backgroundColor: themeConfig.colors.success + '20',
              borderColor: themeConfig.colors.success,
              color: themeConfig.colors.success
            }}
          >
            <Check size={20} />
            <span>Data exported successfully!</span>
          </div>
        )}

        {importSuccess && (
          <div 
            className="p-4 rounded-lg border flex items-center gap-3"
            style={{ 
              backgroundColor: themeConfig.colors.success + '20',
              borderColor: themeConfig.colors.success,
              color: themeConfig.colors.success
            }}
          >
            <Check size={20} />
            <span>Data imported successfully! Reloading...</span>
          </div>
        )}

        {importError && (
          <div 
            className="p-4 rounded-lg border flex items-center gap-3"
            style={{ 
              backgroundColor: themeConfig.colors.error + '20',
              borderColor: themeConfig.colors.error,
              color: themeConfig.colors.error
            }}
          >
            <AlertTriangle size={20} />
            <span>{importError}</span>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div 
            className="rounded-xl p-6 max-w-md w-full"
            style={{ 
              backgroundColor: themeConfig.colors.surface,
              border: `1px solid ${themeConfig.colors.border}`,
              boxShadow: themeConfig.colors.shadow
            }}
          >
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle 
                size={24} 
                style={{ color: themeConfig.colors.error }}
              />
              <h3 
                className="text-lg font-bold"
                style={{ color: themeConfig.colors.text }}
              >
                Delete LocalStorage Data
              </h3>
            </div>
            
            <p 
              className="mb-6"
              style={{ color: themeConfig.colors.textSecondary }}
            >
              This will permanently delete all your MBox settings, preferences, game scores, and saved data. This action cannot be undone.
            </p>
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 rounded-lg hover:opacity-80 transition-all duration-300"
                style={{ 
                  backgroundColor: themeConfig.colors.hover,
                  color: themeConfig.colors.text
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteLocalStorage}
                className="flex-1 px-4 py-2 text-white rounded-lg hover:opacity-90 transition-all duration-300"
                style={{ backgroundColor: themeConfig.colors.error }}
              >
                Delete All Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear Cache Confirmation Modal */}
      {showCacheConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div 
            className="rounded-xl p-6 max-w-md w-full"
            style={{ 
              backgroundColor: themeConfig.colors.surface,
              border: `1px solid ${themeConfig.colors.border}`,
              boxShadow: themeConfig.colors.shadow
            }}
          >
            <div className="flex items-center gap-3 mb-4">
              <HardDrive 
                size={24} 
                style={{ color: themeConfig.colors.warning }}
              />
              <h3 
                className="text-lg font-bold"
                style={{ color: themeConfig.colors.text }}
              >
                Clear Cache
              </h3>
            </div>
            
            <p 
              className="mb-6"
              style={{ color: themeConfig.colors.textSecondary }}
            >
              This will clear browser cache, session storage, and temporary data related to MBox. This may improve performance but will require re-downloading some resources.
            </p>
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowCacheConfirm(false)}
                className="flex-1 px-4 py-2 rounded-lg hover:opacity-80 transition-all duration-300"
                style={{ 
                  backgroundColor: themeConfig.colors.hover,
                  color: themeConfig.colors.text
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleClearCache}
                className="flex-1 px-4 py-2 text-white rounded-lg hover:opacity-90 transition-all duration-300"
                style={{ backgroundColor: themeConfig.colors.warning }}
              >
                Clear Cache
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search & Chat History Modal */}
      {showHistory && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div 
            className="rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
            style={{ 
              backgroundColor: themeConfig.colors.surface,
              border: `1px solid ${themeConfig.colors.border}`,
              boxShadow: themeConfig.colors.shadow
            }}
          >
            {/* Header */}
            <div 
              className="p-6 border-b"
              style={{ borderColor: themeConfig.colors.border }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <History 
                    size={24} 
                    style={{ color: themeConfig.colors.primary }}
                  />
                  <h2 
                    className="text-2xl font-bold"
                    style={{ color: themeConfig.colors.text }}
                  >
                    Search & Chat History
                  </h2>
                </div>
                <button
                  onClick={() => setShowHistory(false)}
                  className="p-2 rounded-lg hover:opacity-80 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.hover,
                    color: themeConfig.colors.textSecondary
                  }}
                >
                  <X size={24} />
                </button>
              </div>
              
              {/* Tab Navigation */}
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => setActiveHistoryTab('search')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 ${
                    activeHistoryTab === 'search'
                      ? 'text-white'
                      : 'hover:opacity-80'
                  }`}
                  style={{
                    background: activeHistoryTab === 'search' 
                      ? themeConfig.colors.gradient
                      : themeConfig.colors.hover,
                    color: activeHistoryTab === 'search' 
                      ? 'white'
                      : themeConfig.colors.textSecondary,
                    boxShadow: activeHistoryTab === 'search' 
                      ? themeConfig.effects.glow
                      : 'none'
                  }}
                >
                  <Search size={18} />
                  <span>Search History</span>
                </button>
                <button
                  onClick={() => setActiveHistoryTab('chat')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 ${
                    activeHistoryTab === 'chat'
                      ? 'text-white'
                      : 'hover:opacity-80'
                  }`}
                  style={{
                    background: activeHistoryTab === 'chat' 
                      ? themeConfig.colors.gradient
                      : themeConfig.colors.hover,
                    color: activeHistoryTab === 'chat' 
                      ? 'white'
                      : themeConfig.colors.textSecondary,
                    boxShadow: activeHistoryTab === 'chat' 
                      ? themeConfig.effects.glow
                      : 'none'
                  }}
                >
                  <MessageSquare size={18} />
                  <span>Chat History</span>
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-[70vh]">
              {activeHistoryTab === 'search' ? (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 
                      className="text-lg font-semibold"
                      style={{ color: themeConfig.colors.text }}
                    >
                      Search History ({getSearchHistory().length} entries)
                    </h3>
                    <button
                      onClick={clearSearchHistory}
                      className="px-3 py-1 text-white rounded-lg hover:opacity-90 transition-all duration-300 text-sm"
                      style={{ backgroundColor: themeConfig.colors.error }}
                    >
                      Clear All
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    {getSearchHistory().length === 0 ? (
                      <div 
                        className="text-center py-8"
                        style={{ color: themeConfig.colors.textSecondary }}
                      >
                        <Search size={48} className="mx-auto mb-4 opacity-50" />
                        <p>No search history found</p>
                      </div>
                    ) : (
                      getSearchHistory().map((entry) => (
                        <div 
                          key={entry.id}
                          className="rounded-lg p-4 border"
                          style={{ 
                            backgroundColor: themeConfig.colors.background,
                            borderColor: themeConfig.colors.border
                          }}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <span 
                                className={`px-2 py-1 text-xs rounded-full font-medium ${
                                  entry.type === 'research' ? 'text-white' : ''
                                }`}
                                style={{ 
                                  backgroundColor: entry.type === 'research' 
                                    ? themeConfig.colors.accent 
                                    : themeConfig.colors.hover,
                                  color: entry.type === 'research' 
                                    ? 'white' 
                                    : themeConfig.colors.textSecondary
                                }}
                              >
                                {entry.type === 'research' ? '🔬 Research' : '💬 Search'}
                              </span>
                            </div>
                            <div 
                              className="flex items-center gap-1 text-xs"
                              style={{ color: themeConfig.colors.textSecondary }}
                            >
                              <Calendar size={12} />
                              <span>{formatDate(entry.timestamp)}</span>
                            </div>
                          </div>
                          
                          <div className="space-y-3">
                            <div>
                              <p 
                                className="text-sm font-medium mb-1"
                                style={{ color: themeConfig.colors.textSecondary }}
                              >
                                Query:
                              </p>
                              <p 
                                className="text-sm"
                                style={{ color: themeConfig.colors.text }}
                              >
                                {entry.request}
                              </p>
                            </div>
                            
                            <div>
                              <p 
                                className="text-sm font-medium mb-1"
                                style={{ color: themeConfig.colors.textSecondary }}
                              >
                                AI Response:
                              </p>
                              <p 
                                className="text-sm leading-relaxed"
                                style={{ color: themeConfig.colors.text }}
                              >
                                {entry.response}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 
                      className="text-lg font-semibold"
                      style={{ color: themeConfig.colors.text }}
                    >
                      Chat History ({getChatHistory().length} entries)
                    </h3>
                    <button
                      onClick={clearChatHistory}
                      className="px-3 py-1 text-white rounded-lg hover:opacity-90 transition-all duration-300 text-sm"
                      style={{ backgroundColor: themeConfig.colors.error }}
                    >
                      Clear All
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    {getChatHistory().length === 0 ? (
                      <div 
                        className="text-center py-8"
                        style={{ color: themeConfig.colors.textSecondary }}
                      >
                        <MessageSquare size={48} className="mx-auto mb-4 opacity-50" />
                        <p>No chat history found</p>
                      </div>
                    ) : (
                      getChatHistory().map((entry) => (
                        <div 
                          key={entry.id}
                          className="rounded-lg p-4 border"
                          style={{ 
                            backgroundColor: themeConfig.colors.background,
                            borderColor: themeConfig.colors.border
                          }}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <span 
                                className="px-2 py-1 text-xs rounded-full font-medium text-white"
                                style={{ backgroundColor: themeConfig.colors.primary }}
                              >
                                💬 Chat
                              </span>
                            </div>
                            <div 
                              className="flex items-center gap-1 text-xs"
                              style={{ color: themeConfig.colors.textSecondary }}
                            >
                              <Calendar size={12} />
                              <span>{formatDate(entry.timestamp)}</span>
                            </div>
                          </div>
                          
                          <div className="space-y-3">
                            <div>
                              <p 
                                className="text-sm font-medium mb-1"
                                style={{ color: themeConfig.colors.textSecondary }}
                              >
                                User Message:
                              </p>
                              <p 
                                className="text-sm"
                                style={{ color: themeConfig.colors.text }}
                              >
                                {entry.request}
                              </p>
                            </div>
                            
                            <div>
                              <p 
                                className="text-sm font-medium mb-1"
                                style={{ color: themeConfig.colors.textSecondary }}
                              >
                                AI Response:
                              </p>
                              <p 
                                className="text-sm leading-relaxed"
                                style={{ color: themeConfig.colors.text }}
                              >
                                {entry.response}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}