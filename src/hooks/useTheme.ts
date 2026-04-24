import { useState, useEffect } from 'react';

export type Theme = 'default' | 'dark-pulse' | 'soft-white' | 'cyber-mist' | 'neon-night' | 'independence-day';

interface ThemeConfig {
  name: string;
  description: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    border: string;
    hover: string;
    success: string;
    warning: string;
    error: string;
    gradient: string;
    shadow: string;
  };
  effects: {
    blur: string;
    glow: string;
    animation: string;
  };
}

export const themes: Record<Theme, ThemeConfig> = {
  default: {
    name: 'Default',
    description: 'Clean and modern green theme',
    colors: {
      primary: '#16a34a',
      secondary: '#15803d',
      accent: '#22c55e',
      background: '#f9fafb',
      surface: '#ffffff',
      text: '#111827',
      textSecondary: '#6b7280',
      border: '#e5e7eb',
      hover: '#f3f4f6',
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444',
      gradient: 'linear-gradient(135deg, #16a34a 0%, #22c55e 100%)',
      shadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
    },
    effects: {
      blur: 'backdrop-filter: blur(10px)',
      glow: 'box-shadow: 0 0 20px rgba(34, 197, 94, 0.3)',
      animation: 'transition-all duration-300 ease-in-out',
    },
  },
  'dark-pulse': {
    name: 'Dark Pulse',
    description: 'Deep dark theme with pulsing purple accents',
    colors: {
      primary: '#8b5cf6',
      secondary: '#7c3aed',
      accent: '#a855f7',
      background: '#0f0f23',
      surface: '#1a1a2e',
      text: '#e2e8f0',
      textSecondary: '#94a3b8',
      border: '#334155',
      hover: '#252545',
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444',
      gradient: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 50%, #c084fc 100%)',
      shadow: '0 10px 25px rgba(139, 92, 246, 0.3)',
    },
    effects: {
      blur: 'backdrop-filter: blur(15px)',
      glow: 'box-shadow: 0 0 30px rgba(139, 92, 246, 0.4)',
      animation: 'transition-all duration-500 ease-in-out',
    },
  },
  'soft-white': {
    name: 'Soft White',
    description: 'Minimal white theme with soft blue accents',
    colors: {
      primary: '#3b82f6',
      secondary: '#2563eb',
      accent: '#60a5fa',
      background: '#ffffff',
      surface: '#f8fafc',
      text: '#1e293b',
      textSecondary: '#64748b',
      border: '#e2e8f0',
      hover: '#f1f5f9',
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444',
      gradient: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
      shadow: '0 4px 20px rgba(59, 130, 246, 0.15)',
    },
    effects: {
      blur: 'backdrop-filter: blur(8px)',
      glow: 'box-shadow: 0 0 15px rgba(59, 130, 246, 0.2)',
      animation: 'transition-all duration-200 ease-out',
    },
  },
  'cyber-mist': {
    name: 'Cyber Mist',
    description: 'Futuristic cyan theme with misty effects',
    colors: {
      primary: '#06b6d4',
      secondary: '#0891b2',
      accent: '#22d3ee',
      background: '#0c1420',
      surface: '#1e293b',
      text: '#f0f9ff',
      textSecondary: '#94a3b8',
      border: '#334155',
      hover: '#2d3748',
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444',
      gradient: 'linear-gradient(135deg, #06b6d4 0%, #22d3ee 50%, #67e8f9 100%)',
      shadow: '0 15px 35px rgba(6, 182, 212, 0.25)',
    },
    effects: {
      blur: 'backdrop-filter: blur(12px)',
      glow: 'box-shadow: 0 0 25px rgba(6, 182, 212, 0.4)',
      animation: 'transition-all duration-400 ease-in-out',
    },
  },
  'neon-night': {
    name: 'Neon Night',
    description: 'Electric neon theme with vibrant pink and green',
    colors: {
      primary: '#ec4899',
      secondary: '#db2777',
      accent: '#f472b6',
      background: '#0a0a0a',
      surface: '#1a1a1a',
      text: '#fbbf24',
      textSecondary: '#a3a3a3',
      border: '#404040',
      hover: '#262626',
      success: '#22c55e',
      warning: '#f59e0b',
      error: '#ef4444',
      gradient: 'linear-gradient(135deg, #ec4899 0%, #22c55e 50%, #fbbf24 100%)',
      shadow: '0 20px 40px rgba(236, 72, 153, 0.3)',
    },
    effects: {
      blur: 'backdrop-filter: blur(20px)',
      glow: 'box-shadow: 0 0 40px rgba(236, 72, 153, 0.5)',
      animation: 'transition-all duration-600 ease-in-out',
    },
  },
  'matrix': {
    name: 'Matrix',
    description: 'Digital rain and green cyberpunk theme inspired by the Matrix',
    colors: {
      primary: '#00ff41', // Matrix green
      secondary: '#008f11', // Dark green
      accent: '#39ff14', // Bright green
      background: '#000000', // Pure black
      surface: 'rgba(0, 20, 0, 0.95)', // Dark green tint
      text: '#00ff41', // Matrix green text
      textSecondary: '#00cc33', // Lighter green
      border: 'rgba(0, 255, 65, 0.3)', // Green border
      hover: 'rgba(0, 255, 65, 0.1)', // Green hover
      success: '#16a34a',
      warning: '#f59e0b',
      error: '#ff0000',
      gradient: 'linear-gradient(135deg, #000000 0%, #001100 25%, #00ff41 50%, #001100 75%, #000000 100%)',
      shadow: '0 0 30px rgba(0, 255, 65, 0.5), 0 0 60px rgba(0, 255, 65, 0.3)',
    },
    effects: {
      blur: 'backdrop-filter: blur(10px) saturate(1.2)',
      glow: 'box-shadow: 0 0 20px rgba(0, 255, 65, 0.6), 0 0 40px rgba(0, 255, 65, 0.4), 0 0 60px rgba(0, 255, 65, 0.2)',
      animation: 'transition-all duration-500 ease-in-out',
    },
  },
};

export function useTheme() {
  const [currentTheme, setCurrentTheme] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem('selectedTheme') as Theme;
    return savedTheme || 'default';
  });

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedDarkMode = localStorage.getItem('darkMode');
    return savedDarkMode ? JSON.parse(savedDarkMode) : false;
  });

  useEffect(() => {
    // Apply theme CSS variables
    const theme = themes[currentTheme];
    const root = document.documentElement;

    // Set CSS custom properties
    Object.entries(theme.colors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key}`, value);
    });

    // Set effect properties
    Object.entries(theme.effects).forEach(([key, value]) => {
      root.style.setProperty(`--effect-${key}`, value);
    });

    // Handle dark mode class
    if (isDarkMode || ['dark-pulse', 'cyber-mist', 'neon-night', 'matrix'].includes(currentTheme)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // Add special Matrix effects
    if (currentTheme === 'matrix') {
      document.documentElement.classList.add('matrix-theme');
      
      // Add digital rain animation
      const matrixContainer = document.getElementById('matrix-container');
      if (!matrixContainer) {
        const container = document.createElement('div');
        container.id = 'matrix-container';
        container.style.cssText = `
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: -1;
          overflow: hidden;
        `;
        
        // Create digital rain
        for (let i = 0; i < 50; i++) {
          const star = document.createElement('div');
          star.style.cssText = `
            position: absolute;
            width: 1px;
            height: 20px;
            background: linear-gradient(to bottom, transparent, #00ff41, transparent);
            animation: matrix-rain ${3 + Math.random() * 5}s linear infinite;
            left: ${Math.random() * 100}%;
            top: -20px;
            box-shadow: 0 0 10px #00ff41;
            animation-delay: ${Math.random() * 5}s;
          `;
          container.appendChild(star);
        }
        
        document.body.appendChild(container);
      }
      
      // Add matrix code effect
      const codeContainer = document.getElementById('matrix-code-container');
      if (!codeContainer) {
        const container = document.createElement('div');
        container.id = 'matrix-code-container';
        container.style.cssText = `
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: -1;
          overflow: hidden;
        `;
        
        // Create matrix code characters
        setInterval(() => {
          if (currentTheme === 'matrix') {
            const code = document.createElement('div');
            const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
            code.textContent = chars[Math.floor(Math.random() * chars.length)];
            code.style.cssText = `
              position: absolute;
              color: #00ff41;
              font-family: 'Courier New', monospace;
              font-size: 14px;
              font-weight: bold;
              left: ${Math.random() * 100}%;
              top: ${Math.random() * 100}%;
              animation: matrix-fade 3s ease-out forwards;
              text-shadow: 0 0 10px #00ff41;
              opacity: 0.8;
            `;
            container.appendChild(code);
            
            setTimeout(() => {
              if (code.parentNode) {
                code.parentNode.removeChild(code);
              }
            }, 3000);
          }
        }, 200);
        
        document.body.appendChild(container);
      }
    } else {
      document.documentElement.classList.remove('matrix-theme');
      // Clean up Matrix effects
      const matrixContainer = document.getElementById('matrix-container');
      const codeContainer = document.getElementById('matrix-code-container');
      if (matrixContainer) matrixContainer.remove();
      if (codeContainer) codeContainer.remove();
    }

    // Save to localStorage
    localStorage.setItem('selectedTheme', currentTheme);
    localStorage.setItem('darkMode', JSON.stringify(isDarkMode));
  }, [currentTheme, isDarkMode]);

  const setTheme = (theme: Theme) => {
    setCurrentTheme(theme);
  };

  const toggleDarkMode = () => {
    setIsDarkMode(prev => !prev);
  };

  return {
    currentTheme,
    isDarkMode,
    setTheme,
    toggleDarkMode,
    themeConfig: themes[currentTheme],
    themes,
  };
}