import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useTheme } from './hooks/useTheme';
import { BackgroundRemover } from './BackgroundRemover';
import { TextExtractor } from './TextExtractor';
import { ObjectDetector } from './ObjectDetector';

type Tool = 'background-remover' | 'text-extractor' | 'object-detector';

export function ExploreAI() {
  const { themeConfig } = useTheme();
  const [selectedTool, setSelectedTool] = useState<Tool>('background-remover');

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
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => window.history.back()}
            className="p-2 rounded-lg hover:opacity-80 transition-all duration-300"
            style={{ 
              backgroundColor: themeConfig.colors.hover,
              color: themeConfig.colors.textSecondary
            }}
          >
            <ArrowLeft size={20} />
          </button>
          <h2 
            className="text-2xl font-bold"
            style={{ color: themeConfig.colors.text }}
          >
            Explore AI
          </h2>
        </div>
      </div>

      {/* Tool Selection */}
      <div className="flex flex-wrap gap-4 mb-6">
        <button
          onClick={() => setSelectedTool('background-remover')}
          className={`px-4 py-2 rounded-lg transition-all duration-300 ${
            selectedTool === 'background-remover'
              ? 'text-white'
              : 'hover:opacity-80'
          }`}
          style={{
            background: selectedTool === 'background-remover' 
              ? themeConfig.colors.gradient
              : themeConfig.colors.hover,
            color: selectedTool === 'background-remover' 
              ? 'white'
              : themeConfig.colors.textSecondary,
            boxShadow: selectedTool === 'background-remover' 
              ? themeConfig.effects.glow
              : 'none'
          }}
        >
          Background Remover
        </button>
        <button
          onClick={() => setSelectedTool('text-extractor')}
          className={`px-4 py-2 rounded-lg transition-all duration-300 ${
            selectedTool === 'text-extractor'
              ? 'text-white'
              : 'hover:opacity-80'
          }`}
          style={{
            background: selectedTool === 'text-extractor' 
              ? themeConfig.colors.gradient
              : themeConfig.colors.hover,
            color: selectedTool === 'text-extractor' 
              ? 'white'
              : themeConfig.colors.textSecondary,
            boxShadow: selectedTool === 'text-extractor' 
              ? themeConfig.effects.glow
              : 'none'
          }}
        >
          Text Extractor
        </button>
        <button
          onClick={() => setSelectedTool('object-detector')}
          className={`px-4 py-2 rounded-lg transition-all duration-300 ${
            selectedTool === 'object-detector'
              ? 'text-white'
              : 'hover:opacity-80'
          }`}
          style={{
            background: selectedTool === 'object-detector' 
              ? themeConfig.colors.gradient
              : themeConfig.colors.hover,
            color: selectedTool === 'object-detector' 
              ? 'white'
              : themeConfig.colors.textSecondary,
            boxShadow: selectedTool === 'object-detector' 
              ? themeConfig.effects.glow
              : 'none'
          }}
        >
          Object Detector
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1">
        {selectedTool === 'background-remover' ? (
          <BackgroundRemover />
        ) : selectedTool === 'text-extractor' ? (
          <TextExtractor />
        ) : (
          <ObjectDetector />
        )}
      </div>
    </div>
  );
}