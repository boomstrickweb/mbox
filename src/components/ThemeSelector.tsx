import React from 'react';
import { Palette, Check, Star } from 'lucide-react';
import { useTheme, Theme, themes } from '../hooks/useTheme';

export function ThemeSelector() {
  const { currentTheme, setTheme } = useTheme();

  const getThemePreview = (theme: Theme) => {
    const config = themes[theme];
    
    // Special preview for Matrix theme
    if (theme === 'matrix') {
      return (
        <div className="w-full h-16 rounded-lg overflow-hidden border-2 border-gray-200 dark:border-gray-600 relative">
          <div 
            className="h-full relative overflow-hidden bg-black"
            style={{ 
              background: 'linear-gradient(135deg, #000000 0%, #001100 50%, #000000 100%)'
            }}
          >
            {/* Digital rain effect */}
            <div className="absolute inset-0 opacity-80">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="absolute bg-green-400"
                  style={{
                    width: '2px',
                    height: '20px',
                    left: `${15 + (i * 15)}%`,
                    top: `${-10 + (i % 3) * 20}%`,
                    background: 'linear-gradient(to bottom, transparent, #00ff41, transparent)',
                    animation: `matrix-rain ${2 + Math.random()}s linear infinite`,
                    animationDelay: `${i * 0.3}s`
                  }}
                />
              ))}
            </div>
            {/* Matrix characters */}
            <div className="absolute inset-0 opacity-60 font-mono text-green-400 text-xs">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="absolute"
                  style={{
                    left: `${20 + (i * 25)}%`,
                    top: `${30 + (i * 20)}%`,
                    color: '#00ff41',
                    textShadow: '0 0 5px #00ff41'
                  }}
                >
                  {['0', '1', 'ア', 'カ'][i] || '1'}
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }
    
    return (
      <div className="w-full h-16 rounded-lg overflow-hidden border-2 border-gray-200 dark:border-gray-600">
        <div 
          className="h-full flex"
          style={{ background: config.colors.gradient }}
        >
          <div 
            className="flex-1 flex items-center justify-center"
            style={{ backgroundColor: config.colors.surface + '80' }}
          >
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: config.colors.primary }}
            />
          </div>
          <div 
            className="flex-1 flex items-center justify-center"
            style={{ backgroundColor: config.colors.background + '80' }}
          >
            <div 
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: config.colors.accent }}
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Palette size={18} />
        <span className="font-medium text-gray-700 dark:text-gray-300">Select Theme</span>
      </div>
      
      <div className="grid grid-cols-1 gap-3">
        {Object.entries(themes).map(([themeKey, themeConfig]) => (
          <button
            key={themeKey}
            onClick={() => setTheme(themeKey as Theme)}
            className={`relative p-4 rounded-xl border-2 transition-all duration-300 text-left ${
              currentTheme === themeKey
                ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
            } ${themeKey === 'independence-day' ? 'patriotic-glow' : ''}`}
          >
            <div className="flex items-center gap-4">
              <div className="w-16 flex-shrink-0">
                {getThemePreview(themeKey as Theme)}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    {themeConfig.name}
                    {themeKey === 'matrix' && (
                      <span className="text-lg">🔋</span>
                    )}
                  </h4>
                  {currentTheme === themeKey && (
                    <Check size={18} className="text-green-500 flex-shrink-0" />
                  )}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {themeConfig.description}
                </p>
              </div>
            </div>
            
            {/* Theme color indicators */}
            <div className="flex gap-2 mt-3">
              <div 
                className="w-4 h-4 rounded-full border border-gray-300"
                style={{ backgroundColor: themeConfig.colors.primary }}
                title="Primary"
              />
              <div 
                className="w-4 h-4 rounded-full border border-gray-300"
                style={{ backgroundColor: themeConfig.colors.accent }}
                title="Accent"
              />
              <div 
                className="w-4 h-4 rounded-full border border-gray-300"
                style={{ backgroundColor: themeConfig.colors.background }}
                title="Background"
              />
              {themeKey === 'matrix' && (
                <>
                  <div className="w-4 h-4 rounded-full border border-gray-300 bg-green-500" title="Matrix Green" />
                  <div className="w-4 h-4 rounded-full border border-gray-300 bg-black" title="Black" />
                  <div className="w-4 h-4 rounded-full border border-gray-300 bg-green-300" title="Light Green" />
                </>
              )}
            </div>
            
            {/* Special Matrix badge */}
            {themeKey === 'matrix' && (
              <div className="absolute top-2 right-2 bg-green-600 text-black text-xs px-2 py-1 rounded-full font-bold">
                🔋 MATRIX
              </div>
            )}
          </button>
        ))}
      </div>
      
      <div className="text-xs text-gray-500 dark:text-gray-400 mt-4 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <p className="font-medium mb-1">Theme Features:</p>
        <ul className="space-y-1">
          <li>• Applies to all components and pages</li>
          <li>• Automatic dark mode for certain themes</li>
          <li>• Custom animations and effects</li>
          <li>• Persistent across sessions</li>
          <li>🔋 <strong>Matrix:</strong> Features digital rain, glowing effects, and cyberpunk styling!</li>
          <li>Note: When you applied the theme, manually refresh the page. You'll see magic.</li>
        </ul>
      </div>
    </div>
  );
}