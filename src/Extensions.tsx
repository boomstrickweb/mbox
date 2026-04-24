import React, { useState, useEffect } from 'react';
import { Shield, Info } from 'lucide-react';
import { useTheme } from './hooks/useTheme';

export function Extensions() {
  const { themeConfig } = useTheme();
  const [isAIBlocked, setIsAIBlocked] = useState(() => {
    const saved = localStorage.getItem('aiBlocked');
    return saved ? JSON.parse(saved) : false;
  });

  useEffect(() => {
    localStorage.setItem('aiBlocked', JSON.stringify(isAIBlocked));
  }, [isAIBlocked]);

  return (
    <div 
      className="flex flex-col h-[calc(100vh-8rem)] rounded-xl shadow-lg p-6"
      style={{ 
        backgroundColor: themeConfig.colors.surface,
        border: `1px solid ${themeConfig.colors.border}`,
        boxShadow: themeConfig.colors.shadow
      }}
    >
      <h2 
        className="text-2xl font-bold mb-6"
        style={{ color: themeConfig.colors.text }}
      >
        Extensions
      </h2>
      
      <div className="space-y-6">
        <div 
          className="rounded-lg p-4"
          style={{ 
            backgroundColor: themeConfig.colors.background,
            border: `1px solid ${themeConfig.colors.border}`
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield 
                className="w-6 h-6" 
                style={{ color: themeConfig.colors.primary }}
              />
              <div>
                <h3 
                  className="text-lg font-semibold"
                  style={{ color: themeConfig.colors.text }}
                >
                  AI Blocker
                </h3>
                <p 
                  className="text-sm"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Block access to AI-powered features
                </p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={isAIBlocked}
                onChange={(e) => setIsAIBlocked(e.target.checked)}
              />
              <div 
                className="w-11 h-6 rounded-full peer peer-focus:outline-none peer-focus:ring-4 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"
                style={{ 
                  backgroundColor: isAIBlocked ? themeConfig.colors.primary : themeConfig.colors.hover,
                  '--tw-ring-color': themeConfig.colors.primary + '40'
                }}
              />
            </label>
          </div>
          
          <div 
            className="mt-4 flex items-start gap-2 p-3 rounded-lg"
            style={{ 
              backgroundColor: themeConfig.colors.hover,
              border: `1px solid ${themeConfig.colors.border}`
            }}
          >
            <Info 
              className="w-5 h-5 flex-shrink-0 mt-0.5" 
              style={{ color: themeConfig.colors.textSecondary }}
            />
            <p 
              className="text-sm"
              style={{ color: themeConfig.colors.textSecondary }}
            >
              When enabled, this extension will hide AI-powered features including AI Chat, Image Creator, and Explore AI. Your preference will be saved and remembered across sessions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}