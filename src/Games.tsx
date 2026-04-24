import React from 'react';
import { Trophy, ArrowLeft } from 'lucide-react';
import { useTheme } from './hooks/useTheme';
import { Millionaire } from './Millionaire';
import { DinoGame } from './DinoGame';
import { FlappyBird } from './FlappyBird';

export function Games() {
  const { themeConfig } = useTheme();
  const [selectedGame, setSelectedGame] = React.useState<string | null>(null);

  if (selectedGame === 'millionaire') {
    return <Millionaire />;
  }

  if (selectedGame === 'dino') {
    return (
      <div 
        className="flex flex-col h-[calc(100vh-8rem)] rounded-xl shadow-lg"
        style={{ 
          backgroundColor: themeConfig.colors.surface,
          border: `1px solid ${themeConfig.colors.border}`,
          boxShadow: themeConfig.colors.shadow
        }}
      >
        <div 
          className="p-4 border-b"
          style={{ borderColor: themeConfig.colors.border }}
        >
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSelectedGame(null)}
              className="p-2 rounded-lg hover:opacity-80 transition-all duration-300"
              style={{ 
                backgroundColor: themeConfig.colors.hover,
                color: themeConfig.colors.textSecondary
              }}
            >
              <ArrowLeft size={20} />
            </button>
            <h2 
              className="text-xl sm:text-2xl font-bold"
              style={{ color: themeConfig.colors.text }}
            >
              Dino Runner
            </h2>
          </div>
        </div>
        <div className="flex-1 overflow-hidden">
          <DinoGame />
        </div>
      </div>
    );
  }

  if (selectedGame === 'flappy-bird') {
    return (
      <div 
        className="flex flex-col h-[calc(100vh-8rem)] rounded-xl shadow-lg"
        style={{ 
          backgroundColor: themeConfig.colors.surface,
          border: `1px solid ${themeConfig.colors.border}`,
          boxShadow: themeConfig.colors.shadow
        }}
      >
        <div 
          className="p-4 border-b"
          style={{ borderColor: themeConfig.colors.border }}
        >
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSelectedGame(null)}
              className="p-2 rounded-lg hover:opacity-80 transition-all duration-300"
              style={{ 
                backgroundColor: themeConfig.colors.hover,
                color: themeConfig.colors.textSecondary
              }}
            >
              <ArrowLeft size={20} />
            </button>
            <h2 
              className="text-xl sm:text-2xl font-bold"
              style={{ color: themeConfig.colors.text }}
            >
              Flappy Bird
            </h2>
          </div>
        </div>
        <div className="flex-1 overflow-hidden">
          <FlappyBird />
        </div>
      </div>
    );
  }

  return (
    <div 
      className="flex flex-col h-[calc(100vh-8rem)] rounded-xl shadow-lg p-6"
      style={{ 
        backgroundColor: themeConfig.colors.surface,
        border: `1px solid ${themeConfig.colors.border}`,
        boxShadow: themeConfig.colors.shadow
      }}
    >
      <div className="flex flex-col items-center justify-center h-full space-y-8">
        <h1 
          className="text-3xl font-bold mb-8"
          style={{ color: themeConfig.colors.text }}
        >
          Choose a Game
        </h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl w-full">
          <button
            onClick={() => setSelectedGame('millionaire')}
            className="flex flex-col items-center p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 space-y-4 group"
            style={{ 
              backgroundColor: themeConfig.colors.background,
              border: `1px solid ${themeConfig.colors.border}`,
              ':hover': { boxShadow: themeConfig.colors.shadow }
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = themeConfig.colors.shadow;
              e.currentTarget.style.transform = 'scale(1.02)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <Trophy 
              size={48} 
              style={{ color: themeConfig.colors.primary }}
            />
            <h2 
              className="text-xl font-semibold"
              style={{ color: themeConfig.colors.text }}
            >
              Who Wants to Be a Millionaire?
            </h2>
            <p 
              className="text-center"
              style={{ color: themeConfig.colors.textSecondary }}
            >
              Test your knowledge and win virtual money
            </p>
          </button>

          <button
            onClick={() => setSelectedGame('dino')}
            className="flex flex-col items-center p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 space-y-4 group"
            style={{ 
              backgroundColor: themeConfig.colors.background,
              border: `1px solid ${themeConfig.colors.border}`
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = themeConfig.colors.shadow;
              e.currentTarget.style.transform = 'scale(1.02)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <div className="text-5xl">🦕</div>
            <h2 
              className="text-xl font-semibold"
              style={{ color: themeConfig.colors.text }}
            >
              Dino Runner
            </h2>
            <p 
              className="text-center"
              style={{ color: themeConfig.colors.textSecondary }}
            >
              Jump over obstacles and survive as long as possible
            </p>
          </button>

          <button
            onClick={() => setSelectedGame('flappy-bird')}
            className="flex flex-col items-center p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 space-y-4 group"
            style={{ 
              backgroundColor: themeConfig.colors.background,
              border: `1px solid ${themeConfig.colors.border}`
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = themeConfig.colors.shadow;
              e.currentTarget.style.transform = 'scale(1.02)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <div className="text-5xl">🐦</div>
            <h2 
              className="text-xl font-semibold"
              style={{ color: themeConfig.colors.text }}
            >
              Flappy Bird
            </h2>
            <p 
              className="text-center"
              style={{ color: themeConfig.colors.textSecondary }}
            >
              Navigate through pipes and achieve the highest score
            </p>
          </button>
        </div>
      </div>
    </div>
  );
}