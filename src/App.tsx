import React, { useState, useEffect } from 'react';
import { Home, MessageSquare, Menu as MenuIcon, MonitorSmartphone, Image, Info, Search, Gamepad, Shield, Newspaper, CloudSun, Wrench, BookOpen, FileText, Palette, Send, Loader2, Settings } from 'lucide-react';
import { useTheme } from './hooks/useTheme';
import { ThemeSelector } from './components/ThemeSelector';
import { AIChat } from './AIChat';
import { ImageCreator } from './ImageCreator';
import { Games } from './Games';
import { ExploreAI } from './ExploreAI';
import { Search as SearchComponent } from './Search';
import { Extensions } from './Extensions';
import { News } from './News';
import { Weather } from './Weather';
import { Tools } from './Tools';
import { Dictionary } from './Dictionary';
import { Constitution } from './Constitution';
import { Settings as SettingsComponent } from './Settings';

interface AISearchResult {
  text: string;
  question: string;
  chatId: string;
  chatMessageId: string;
}

function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showThemeSelector, setShowThemeSelector] = useState(false);
  const { currentTheme, themeConfig } = useTheme();
  const [activeTab, setActiveTab] = useState('home');
  const [showAbout, setShowAbout] = useState(false);

  // AI Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isResearchMode, setIsResearchMode] = useState(false);

  const isAIBlocked = JSON.parse(localStorage.getItem('aiBlocked') || 'false');

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'search', label: 'Search', icon: Search },
    ...(isAIBlocked ? [] : [{ id: 'ai-chat', label: 'AI Chat', icon: MessageSquare }]),
    { id: 'menu', label: 'Menu', icon: MenuIcon },
  ];

  const miniApps = [
    { id: 'news', label: 'News', icon: Newspaper },
    { id: 'weather', label: 'Weather', icon: CloudSun },
    { id: 'dictionary', label: 'Dictionary', icon: BookOpen },
    { id: 'games', label: 'Games', icon: Gamepad },
    ...(isAIBlocked ? [] : [
      { id: 'image-creator', label: 'Image Creator', icon: Image },
      { id: 'explore-ai', label: 'Explore AI', icon: MonitorSmartphone },
    ]),
    { id: 'extensions', label: 'Extensions', icon: Shield },
    { id: 'tools', label: 'Tools', icon: Wrench },
  ];

  const handleAISearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchError(null);
    setSearchResult(null);

    try {
      const apiUrl = isResearchMode 
        ? 'https://cloud.flowiseai.com/api/v1/prediction/c740c8f2-edb6-4be9-8dfb-6a514493a754'
        : 'https://cloud.flowiseai.com/api/v1/prediction/62a993e2-3ec5-4b0d-9091-b2c9d5d72c20';
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer tT0As8DjjvJzgHlli4LQoC0SM4XEWfb3R2Oh3UawyBo'
        },
        body: JSON.stringify({
          question: searchQuery
        }),
      });

      if (!response.ok) {
        if (response.status === 403) {
          throw new Error('API key is invalid or unauthorized. Please check your FlowiseAI API key configuration.');
        } else if (response.status === 401) {
          throw new Error('Authentication failed. Please verify your API key.');
        } else if (response.status === 429) {
          throw new Error('Rate limit exceeded. Please try again later.');
        } else if (response.status >= 500) {
          throw new Error('FlowiseAI service is temporarily unavailable. Please try again later.');
        } else {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
      }

      const result: AISearchResult = await response.json();
      setSearchResult(result.text || 'No response received from AI.');
      
      // Save to search history
      const historyEntry = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        request: searchQuery,
        response: result.text || 'No response received from AI.',
        type: isResearchMode ? 'research' : 'search'
      };
      
      const existingHistory = JSON.parse(localStorage.getItem('searchHistory') || '[]');
      const updatedHistory = [historyEntry, ...existingHistory].slice(0, 100); // Keep last 100 entries
      localStorage.setItem('searchHistory', JSON.stringify(updatedHistory));
    } catch (error) {
      console.error('AI Search error:', error);
      
      let errorMessage = 'AI Search is currently unavailable. Please try again later.';
      
      if (error instanceof Error) {
        if (error.message.includes('API key')) {
          setSearchError(error.message);
          errorMessage = 'AI Search is currently unavailable due to configuration issues.';
        } else if (error.message.includes('Rate limit')) {
          errorMessage = 'Too many requests. Please wait a moment before trying again.';
        } else if (error.message.includes('temporarily unavailable')) {
          errorMessage = 'The AI service is temporarily unavailable. Please try again in a few minutes.';
        }
      }
      
      setSearchError(errorMessage);
    } finally {
      setIsSearching(false);
    }
  };

  const renderHomeContent = () => (
    <div className="min-h-screen transition-all duration-500" style={{ 
      background: `linear-gradient(135deg, ${themeConfig.colors.primary}20, ${themeConfig.colors.accent}20, ${themeConfig.colors.background})`,
      color: themeConfig.colors.text
    }}>
      <div className="min-h-screen flex flex-col">
        {/* AI Search Header */}
        <div className="flex-1 flex items-center justify-center">
          <div className="max-w-4xl w-full px-4 text-center">
            <div className="text-center mb-8">
              <h1 className="text-4xl sm:text-6xl font-bold mb-4" style={{ color: themeConfig.colors.text }}>
                AI-Powered Search
              </h1>
              <p className="text-xl" style={{ color: themeConfig.colors.textSecondary }}>
                Ask anything and get intelligent answers powered by advanced AI
              </p>
            </div>

            {/* AI Search Form */}
            <form onSubmit={handleAISearch} className="max-w-2xl mx-auto mb-8">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ask me anything..."
                  className="w-full px-6 py-4 pr-16 text-lg rounded-2xl border-2 focus:outline-none focus:ring-4 transition-all duration-300 shadow-lg"
                  style={{ 
                    backgroundColor: themeConfig.colors.surface,
                    color: themeConfig.colors.text,
                    borderColor: themeConfig.colors.border,
                    '--tw-ring-color': themeConfig.colors.primary + '40'
                  }}
                />
                <button
                  type="submit"
                  disabled={isSearching || !searchQuery.trim()}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-3 text-white rounded-xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                  style={{ 
                    background: themeConfig.colors.gradient,
                    boxShadow: themeConfig.effects.glow
                  }}
                >
                  {isSearching ? (
                    <Loader2 size={24} className="animate-spin" />
                  ) : (
                    <Send size={24} />
                  )}
                </button>
              </div>
            </form>

            {/* Search Error */}
            {searchError && (
              <div 
                className="max-w-2xl mx-auto mb-6 p-4 rounded-lg border"
                style={{ 
                  backgroundColor: themeConfig.colors.error + '20',
                  color: themeConfig.colors.error,
                  borderColor: themeConfig.colors.error + '40'
                }}
              >
                {searchError}
              </div>
            )}

            {/* Research Mode Toggle */}
            <div className="max-w-2xl mx-auto mb-4">
              <div className="flex items-center justify-center gap-3">
                <span 
                  className="text-sm font-medium"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Search Mode:
                </span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={isResearchMode}
                    onChange={(e) => setIsResearchMode(e.target.checked)}
                  />
                  <div 
                    className="w-11 h-6 rounded-full peer peer-focus:outline-none peer-focus:ring-4 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"
                    style={{ 
                      backgroundColor: isResearchMode ? themeConfig.colors.primary : themeConfig.colors.hover,
                      '--tw-ring-color': themeConfig.colors.primary + '40'
                    }}
                  />
                </label>
                <span 
                  className="text-sm font-medium"
                  style={{ color: isResearchMode ? themeConfig.colors.primary : themeConfig.colors.textSecondary }}
                >
                  {isResearchMode ? 'Research Mode' : 'Standard Mode'}
                </span>
              </div>
              <div className="text-center mt-2">
                <p 
                  className="text-xs"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  {isResearchMode 
                    ? '🔬 Advanced AI research with comprehensive analysis'
                    : '💬 Standard AI search responses'
                  }
                </p>
              </div>
            </div>

            {/* Search Result */}
            {searchResult && (
              <div 
                className="max-w-2xl mx-auto mb-6 p-6 rounded-2xl border shadow-lg"
                style={{ 
                  backgroundColor: themeConfig.colors.surface,
                  borderColor: themeConfig.colors.border,
                  boxShadow: themeConfig.colors.shadow
                }}
              >
                <div className="flex items-start gap-3 mb-3">
                  <div 
                    className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: themeConfig.colors.primary }}
                  >
                    <MessageSquare size={16} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold" style={{ color: themeConfig.colors.text }}>
                        AI Response
                      </h3>
                    </div>
                    <div className="relative">
                      <p className="leading-relaxed whitespace-pre-wrap" style={{ color: themeConfig.colors.textSecondary }}>
                        {searchResult}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Search Examples */}
            <div className="max-w-2xl mx-auto">
              <p className="text-sm mb-4" style={{ color: themeConfig.colors.textSecondary }}>
                Try asking:
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                {[
                  'What is the future of AI?',
                  'Summarize the latest tech news in 3 bullet points.',
                  'Who is founder of Boomstrick, Inc?',
                  'Explain quantum computing in simple terms.',
                  'Find 3 interesting facts about Mars.'
                ].map((example, index) => (
                  <button
                    key={index}
                    onClick={() => setSearchQuery(example)}
                    disabled={isSearching}
                    className="px-4 py-2 text-sm rounded-full hover:opacity-80 transition-all duration-300 disabled:opacity-50"
                    style={{ 
                      backgroundColor: themeConfig.colors.hover,
                      color: themeConfig.colors.textSecondary
                    }}
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* AI Features Showcase */}
        <div className="px-4 pb-8">
          <div className="max-w-4xl w-full mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div 
                className="p-6 rounded-xl border text-center"
                style={{ 
                  backgroundColor: themeConfig.colors.surface,
                  borderColor: themeConfig.colors.border
                }}
              >
                <MessageSquare 
                  size={32} 
                  className="mx-auto mb-3"
                  style={{ color: themeConfig.colors.primary }}
                />
                <h3 className="font-semibold mb-2" style={{ color: themeConfig.colors.text }}>
                  Intelligent Responses
                </h3>
                <p className="text-sm" style={{ color: themeConfig.colors.textSecondary }}>
                  Get comprehensive and accurate answers to your questions
                </p>
              </div>
              
              <div 
                className="p-6 rounded-xl border text-center"
                style={{ 
                  backgroundColor: themeConfig.colors.surface,
                  borderColor: themeConfig.colors.border
                }}
              >
                <Search 
                  size={32} 
                  className="mx-auto mb-3"
                  style={{ color: themeConfig.colors.accent }}
                />
                <h3 className="font-semibold mb-2" style={{ color: themeConfig.colors.text }}>
                  Natural Language
                </h3>
                <p className="text-sm" style={{ color: themeConfig.colors.textSecondary }}>
                  Ask questions in plain English and get human-like responses
                </p>
              </div>
              
              <div 
                className="p-6 rounded-xl border text-center"
                style={{ 
                  backgroundColor: themeConfig.colors.surface,
                  borderColor: themeConfig.colors.border
                }}
              >
                <MonitorSmartphone 
                  size={32} 
                  className="mx-auto mb-3"
                  style={{ color: themeConfig.colors.secondary }}
                />
                <h3 className="font-semibold mb-2" style={{ color: themeConfig.colors.text }}>
                  Fast Processing
                </h3>
                <p className="text-sm" style={{ color: themeConfig.colors.textSecondary }}>
                  Quick AI processing with reliable and consistent responses
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div 
      className="min-h-screen transition-all duration-500"
      style={{ 
        backgroundColor: themeConfig.colors.background,
        color: themeConfig.colors.text 
      }}
    >
      {/* Desktop Navigation - Top */}
      <nav 
        className="hidden md:flex fixed top-0 left-0 right-0 h-16 text-white shadow-lg z-50"
        style={{ 
          background: themeConfig.colors.gradient,
          boxShadow: themeConfig.colors.shadow 
        }}
      >
        <div className="container mx-auto px-4 flex items-center justify-between">
          <div className="text-2xl font-bold">∞</div>
          <div className="flex space-x-6">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    if (item.id === 'menu') setIsMenuOpen(!isMenuOpen);
                  }}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-300 ${
                    activeTab === item.id 
                      ? 'bg-white/20 backdrop-blur-sm' 
                      : 'hover:bg-white/10'
                  }`}
                  style={{ 
                    ...(activeTab === item.id && { boxShadow: themeConfig.effects.glow })
                  }}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile Navigation - Bottom */}
      <nav 
        className="md:hidden fixed bottom-0 left-0 right-0 h-16 text-white shadow-lg z-50"
        style={{ 
          background: themeConfig.colors.gradient,
          boxShadow: themeConfig.colors.shadow 
        }}
      >
        <div className="grid grid-cols-4 h-full">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id === 'menu') setIsMenuOpen(!isMenuOpen);
                }}
                className={`flex flex-col items-center justify-center space-y-1 transition-all duration-300 ${
                  activeTab === item.id 
                    ? 'bg-white/20 backdrop-blur-sm' 
                    : 'hover:bg-white/10'
                }`}
              >
                <Icon size={20} />
                <span className="text-xs">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Menu Dropdown */}
      {isMenuOpen && (
        <div 
          className="fixed right-0 mt-16 w-64 rounded-lg shadow-xl z-40 backdrop-blur-sm"
          style={{ 
            backgroundColor: themeConfig.colors.surface + 'E6',
            border: `1px solid ${themeConfig.colors.border}`,
            boxShadow: themeConfig.colors.shadow 
          }}
        >
          <div className="p-4">
            <h3 
              className="font-semibold mb-2"
              style={{ color: themeConfig.colors.text }}
            >
              Mini-apps
            </h3>
            {miniApps.map((app) => {
              const Icon = app.icon;
              return (
                <button
                  key={app.id}
                  onClick={() => {
                    setActiveTab(app.id);
                    setIsMenuOpen(false);
                  }}
                  className="flex items-center space-x-2 w-full p-2 rounded-lg transition-all duration-300"
                  style={{ 
                    color: themeConfig.colors.textSecondary,
                    ':hover': { backgroundColor: themeConfig.colors.hover }
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = themeConfig.colors.hover;
                    e.currentTarget.style.color = themeConfig.colors.text;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = themeConfig.colors.textSecondary;
                  }}
                >
                  <Icon size={18} />
                  <span>{app.label}</span>
                </button>
              );
            })}
            
            <hr 
              className="my-3"
              style={{ borderColor: themeConfig.colors.border }}
            />
            
            <h3 
              className="font-semibold mb-2"
              style={{ color: themeConfig.colors.text }}
            >
              Interface
            </h3>
            
            <button
              onClick={() => setShowThemeSelector(true)}
              className="flex items-center space-x-2 w-full p-2 rounded-lg transition-all duration-300 mb-2"
              style={{ color: themeConfig.colors.textSecondary }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = themeConfig.colors.hover;
                e.currentTarget.style.color = themeConfig.colors.text;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = themeConfig.colors.textSecondary;
              }}
            >
              <Palette size={18} />
              <span>Select Theme</span>
            </button>
            
            <button
              onClick={() => {
                setActiveTab('settings');
                setIsMenuOpen(false);
              }}
              className="flex items-center space-x-2 w-full p-2 rounded-lg transition-all duration-300"
              style={{ color: themeConfig.colors.textSecondary }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = themeConfig.colors.hover;
                e.currentTarget.style.color = themeConfig.colors.text;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = themeConfig.colors.textSecondary;
              }}
            >
              <Settings size={18} />
              <span>Settings</span>
            </button>
            
            <hr 
              className="my-3"
              style={{ borderColor: themeConfig.colors.border }}
            />
            
            <button
              onClick={() => setShowAbout(true)}
              className="flex items-center space-x-2 w-full p-2 rounded-lg transition-all duration-300"
              style={{ color: themeConfig.colors.textSecondary }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = themeConfig.colors.hover;
                e.currentTarget.style.color = themeConfig.colors.text;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = themeConfig.colors.textSecondary;
              }}
            >
              <Info size={18} />
              <span>About</span>
            </button>
            
            <button
              onClick={() => {
                setActiveTab('constitution');
                setIsMenuOpen(false);
              }}
              className="flex items-center space-x-2 w-full p-2 rounded-lg transition-all duration-300"
              style={{ color: themeConfig.colors.textSecondary }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = themeConfig.colors.hover;
                e.currentTarget.style.color = themeConfig.colors.text;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = themeConfig.colors.textSecondary;
              }}
            >
              <FileText size={18} />
              <span>Constitution</span>
            </button>
          </div>
        </div>
      )}

      {/* Theme Selector Modal */}
      {showThemeSelector && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div 
            className="rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto backdrop-blur-sm"
            style={{ 
              backgroundColor: themeConfig.colors.surface + 'F0',
              border: `1px solid ${themeConfig.colors.border}`,
              boxShadow: themeConfig.colors.shadow 
            }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 
                className="text-2xl font-bold"
                style={{ color: themeConfig.colors.text }}
              >
                Choose Your Theme
              </h2>
              <button
                onClick={() => setShowThemeSelector(false)}
                className="p-2 rounded-lg transition-all duration-300"
                style={{ 
                  backgroundColor: themeConfig.colors.hover,
                  color: themeConfig.colors.textSecondary 
                }}
              >
                ×
              </button>
            </div>
            
            <ThemeSelector />
            
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowThemeSelector(false)}
                className="px-6 py-3 rounded-lg font-medium transition-all duration-300"
                style={{ 
                  background: themeConfig.colors.gradient,
                  color: 'white',
                  boxShadow: themeConfig.effects.glow 
                }}
              >
                Apply Theme
              </button>
            </div>
          </div>
        </div>
      )}

      {/* About Modal */}
      {showAbout && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div 
            className="rounded-xl p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto backdrop-blur-sm"
            style={{ 
              backgroundColor: themeConfig.colors.surface + 'F0',
              border: `1px solid ${themeConfig.colors.border}`,
              boxShadow: themeConfig.colors.shadow 
            }}
          >
            <h2 
              className="text-2xl font-bold mb-4"
              style={{ color: themeConfig.colors.text }}
            >
              About MBox
            </h2>
            <div className="prose dark:prose-invert max-w-none">
              <p 
                className="mb-4"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                MBox is a comprehensive, AI-powered digital platform that consolidates essential web utilities, 
                entertainment, and productivity tools into one unified interface. Built with modern web technologies 
                and designed for seamless user experience across all devices.
              </p>
              
              <h3 
                className="text-lg font-semibold mb-3"
                style={{ color: themeConfig.colors.text }}
              >
                🔍 AI-Powered Search & Discovery
              </h3>
              <ul 
                className="list-disc pl-5 mb-4 space-y-1"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                <li><strong>AI Search</strong> - Intelligent search powered by Liora with natural language processing</li>
                <li><strong>Advanced Search</strong> - Images, videos, movies, and music recognition powered by Pexels and TMDB</li>
                <li><strong>Movie Database</strong> - Comprehensive movie information with detailed cast, crew, and ratings</li>
                <li><strong>Music Recognition</strong> - Audio identification with streaming service links via AuD.io</li>
                <li><strong>Visual Search</strong> - High-quality images and videos from Pexels with download capabilities</li>
              </ul>

              <h3 
                className="text-lg font-semibold mb-3"
                style={{ color: themeConfig.colors.text }}
              >
                🤖 AI-Powered Features
              </h3>
              <ul 
                className="list-disc pl-5 mb-4 space-y-1"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                <li><strong>AI Chat</strong> - Intelligent conversations powered by Liora with text-based interactions</li>
                <li><strong>AI Search</strong> - Smart search with intelligent responses and contextual understanding</li>
                <li><strong>Image Generation</strong> - Create 4 unique images per prompt using Imagen Turbo technology</li>
                <li><strong>Background Removal</strong> - AI-powered image background removal using ClipDrop API</li>
                <li><strong>Text Extraction</strong> - OCR technology for extracting text from images using Tesseract.js</li>
                <li><strong>Object Detection</strong> - Identify and locate objects in images with bounding boxes</li>
              </ul>

              <h3 
                className="text-lg font-semibold mb-3"
                style={{ color: themeConfig.colors.text }}
              >
                📰 Information & Updates
              </h3>
              <ul 
                className="list-disc pl-5 mb-4 space-y-1"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                <li><strong>Live News</strong> - Multi-category news feeds including Global, Entertainment, Politics, Technology, Finance, Lifestyle, Sports, and Fashion</li>
                <li><strong>Weather Forecasts</strong> - Detailed weather data with 7-day forecasts, hourly predictions, and astronomical information</li>
                <li><strong>Dictionary</strong> - Comprehensive word definitions with pronunciations, synonyms, and examples</li>
                <li><strong>RSS Integration</strong> - Real-time news updates from trusted sources worldwide</li>
              </ul>

              <h3 
                className="text-lg font-semibold mb-3"
                style={{ color: themeConfig.colors.text }}
              >
                🛠️ Productivity Tools
              </h3>
              <ul 
                className="list-disc pl-5 mb-4 space-y-1"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                <li><strong>Web Compiler</strong> - Live HTML, CSS, and JavaScript editor with real-time preview using Monaco Editor</li>
                <li><strong>QR Code Generator</strong> - Create QR codes for text, contacts, WiFi, email, phone, and SMS with customization</li>
                <li><strong>Functional Calculators</strong> - BMI, calorie, time, water intake, age, and loan calculators</li>
                <li><strong>Universal Converter</strong> - Currency, units, temperature, and number base conversion with real-time rates</li>
              </ul>

              <h3 
                className="text-lg font-semibold mb-3"
                style={{ color: themeConfig.colors.text }}
              >
                🎮 Entertainment
              </h3>
              <ul 
                className="list-disc pl-5 mb-4 space-y-1"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                <li><strong>Millionaire Quiz</strong> - Knowledge-based trivia game with progressive difficulty and 15 questions</li>
                <li><strong>Dino Runner</strong> - Unlimited obstacle course with continuous scoring and power-ups</li>
                <li><strong>Flappy Bird</strong> - Classic arcade game with enhanced graphics, sound effects, and particle systems</li>
                
              </ul>

              <h3 
                className="text-lg font-semibold mb-3"
                style={{ color: themeConfig.colors.text }}
              >
                🔧 Technical Features
              </h3>
              <ul 
                className="list-disc pl-5 mb-4 space-y-1"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                <li><strong>Privacy-First Design</strong> - No user registration or data collection, all processing client-side</li>
                <li><strong>Responsive Interface</strong> - Optimized for mobile, tablet, and desktop with touch controls</li>
                <li><strong>Advanced Theme System</strong> - 6 beautiful themes including special Independence Day theme with custom colors, effects, and animations</li>
                <li><strong>AI Blocker Extension</strong> - Optional AI feature blocking for user control and privacy</li>
                <li><strong>Progressive Web App</strong> - Fast loading with offline capabilities and modern web standards</li>
                <li><strong>Constitution Framework</strong> - Transparent governance and operational guidelines</li>
              </ul>

              <h3 
                className="text-lg font-semibold mb-3"
                style={{ color: themeConfig.colors.text }}
              >
                🌟 Key Highlights
              </h3>
              <div 
                className="rounded-lg p-4 mb-4"
                style={{ 
                  background: `linear-gradient(135deg, ${themeConfig.colors.primary}20, ${themeConfig.colors.accent}20)`,
                  border: `1px solid ${themeConfig.colors.border}`
                }}
              >
                <ul 
                  className="list-disc pl-5 space-y-1"
                  style={{ color: themeConfig.colors.text }}
                >
                  <li>✨ <strong>AI Search</strong> - Intelligent search with natural language processing and contextual responses</li>
                  <li>🎬 <strong>Comprehensive Movie Search</strong> - Detailed film information, ratings, and production details</li>
                  <li>🎵 <strong>Audio Recognition</strong> - Identify songs with streaming service integration</li>
                  <li>📱 <strong>Mobile-First Design</strong> - Touch-optimized interface with gesture controls</li>
                  <li>🔒 <strong>Zero Data Collection</strong> - Complete user privacy protection with local storage only</li>
                  <li>⚡ <strong>Real-Time Updates</strong> - Live news, weather, and search results with auto-refresh</li>
                  <li>🎯 <strong>Multi-API Integration</strong> - Seamless connection to 15+ external services</li>
                  <li>🤖 <strong>Advanced AI Integration</strong> - FlowiseAI-powered search and chat capabilities</li>
                  <li>🎨 <strong>Dynamic Themes</strong> - 6 stunning themes including patriotic Independence Day theme</li>
                </ul>
              </div>

              <div 
                className="text-center mt-6 pt-4"
                style={{ borderTop: `1px solid ${themeConfig.colors.border}` }}
              >
                <p 
                  className="mb-2"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  <strong>v4.8.3 BETA</strong> | AI-powered web platform with intelligent search capabilities
                </p>
                <p 
                  className="text-sm"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  © 2025 Boomstrick, Inc. | Democratizing access to AI and web utilities
                </p>
                <p 
                  className="text-xs mt-2"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Built with React, TypeScript, Tailwind CSS, and modern web technologies
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowAbout(false)}
              className="w-full mt-6 px-4 py-3 rounded-lg font-medium transition-all duration-300"
              style={{ 
                background: themeConfig.colors.gradient,
                color: 'white',
                boxShadow: themeConfig.effects.glow 
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="container mx-auto px-4 pt-20 pb-24 md:pb-4">
        {activeTab === 'home' && renderHomeContent()}
        {activeTab === 'search' && <SearchComponent />}
        {!isAIBlocked && activeTab === 'ai-chat' && <AIChat />}
        {!isAIBlocked && activeTab === 'image-creator' && <ImageCreator />}
        {activeTab === 'news' && <News />}
        {activeTab === 'weather' && <Weather />}
        {activeTab === 'dictionary' && <Dictionary />}
        {activeTab === 'tools' && <Tools />}
        {activeTab === 'games' && <Games />}
        {!isAIBlocked && activeTab === 'explore-ai' && <ExploreAI />}
        {activeTab === 'extensions' && <Extensions />}
        {activeTab === 'constitution' && <Constitution />}
        {activeTab === 'settings' && <SettingsComponent />}
      </main>

      {/* Custom styles for theme support */}
      <style jsx global>{`
        :root {
          --theme-primary: ${themeConfig.colors.primary};
          --theme-secondary: ${themeConfig.colors.secondary};
          --theme-accent: ${themeConfig.colors.accent};
          --theme-background: ${themeConfig.colors.background};
          --theme-surface: ${themeConfig.colors.surface};
          --theme-text: ${themeConfig.colors.text};
          --theme-text-secondary: ${themeConfig.colors.textSecondary};
          --theme-border: ${themeConfig.colors.border};
          --theme-hover: ${themeConfig.colors.hover};
          --theme-gradient: ${themeConfig.colors.gradient};
          --theme-shadow: ${themeConfig.colors.shadow};
          --theme-glow: ${themeConfig.effects.glow};
        }

        /* Theme-aware scrollbars */
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        
        ::-webkit-scrollbar-track {
          background: var(--theme-background);
        }
        
        ::-webkit-scrollbar-thumb {
          background: var(--theme-primary);
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: var(--theme-secondary);
        }

        /* Theme animations */
        * {
          transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease !important;
        }
      `}</style>
    </div>
  );
}

export default App;