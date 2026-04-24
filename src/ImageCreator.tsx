import React, { useState } from 'react';
import { Download, Image as ImageIcon, Loader2, Settings, Trash2 } from 'lucide-react';
import { useTheme } from './hooks/useTheme';

const ASPECT_RATIOS = [
  { value: '1:1', label: 'Square (1:1)' },
  { value: '3:2', label: 'Landscape (3:2)' },
  { value: '4:3', label: 'Standard (4:3)' },
  { value: '3:4', label: 'Portrait (3:4)' },
  { value: '16:9', label: 'Widescreen (16:9)' },
  { value: '9:16', label: 'Vertical (9:16)' },
];

export function ImageCreator() {
  const { themeConfig } = useTheme();
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);
    setGenerationProgress(0);

    try {
      const images: string[] = [];
      
      // Generate 4 images sequentially
      for (let i = 0; i < 4; i++) {
        try {
          const formData = new FormData();
          formData.append('prompt', prompt);
          formData.append('style', 'imagine-turbo');
          formData.append('aspect_ratio', aspectRatio);

          const response = await fetch('https://api.vyro.ai/v2/image/generations', {
            method: 'POST',
            headers: {
              'Authorization': 'Bearer vk-wrL2BJnwzHInBTGNPk02tyKnSQW2xnZbgLaKDxdJusRD3j',
            },
            body: formData,
          });

          if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`);
          }

          // The API returns the image directly as a blob
          const imageBlob = await response.blob();
          const imageUrl = URL.createObjectURL(imageBlob);
          images.push(imageUrl);
          
          // Update progress
          setGenerationProgress(((i + 1) / 4) * 100);
          
          // Update images array progressively so user can see them as they're generated
          setGeneratedImages([...images]);
          
          // Small delay between requests to avoid overwhelming the API
          if (i < 3) {
            await new Promise(resolve => setTimeout(resolve, 500));
          }
        } catch (imageError) {
          console.error(`Error generating image ${i + 1}:`, imageError);
          // Continue with other images even if one fails
        }
      }

      if (images.length === 0) {
        throw new Error('Failed to generate any images');
      }
    } catch (error) {
      console.error('Image generation error:', error);
      setError(error instanceof Error ? error.message : 'Failed to generate images');
    } finally {
      setIsLoading(false);
      setGenerationProgress(0);
    }
  };

  const handleDownload = (imageUrl: string, index: number) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `imagen-turbo-${index + 1}-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadAll = () => {
    generatedImages.forEach((imageUrl, index) => {
      setTimeout(() => {
        handleDownload(imageUrl, index);
      }, index * 200); // Stagger downloads slightly
    });
  };

  const clearImages = () => {
    // Clean up blob URLs to prevent memory leaks
    generatedImages.forEach(url => {
      if (url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
      }
    });
    setGeneratedImages([]);
    setError(null);
  };

  return (
    <div 
      className="flex flex-col h-[calc(100vh-8rem)] rounded-xl shadow-lg p-4 sm:p-6"
      style={{ 
        backgroundColor: themeConfig.colors.surface,
        border: `1px solid ${themeConfig.colors.border}`,
        boxShadow: themeConfig.colors.shadow
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <h2 
          className="text-xl sm:text-2xl font-bold"
          style={{ color: themeConfig.colors.text }}
        >
          AI Image Generator
        </h2>
        <div className="flex items-center gap-2">
          {generatedImages.length > 0 && (
            <button
              onClick={clearImages}
              className="p-2 rounded-lg text-white hover:opacity-90 transition-all duration-300"
              style={{ backgroundColor: themeConfig.colors.error }}
              title="Clear All Images"
            >
              <Trash2 size={20} />
            </button>
          )}
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 rounded-lg hover:opacity-90 transition-all duration-300"
            style={{ 
              backgroundColor: themeConfig.colors.hover,
              color: themeConfig.colors.textSecondary
            }}
            title="Settings"
          >
            <Settings size={20} />
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div 
          className="mb-4 sm:mb-6 p-4 rounded-lg border"
          style={{ 
            backgroundColor: themeConfig.colors.background,
            borderColor: themeConfig.colors.border
          }}
        >
          <h3 
            className="text-lg font-semibold mb-3"
            style={{ color: themeConfig.colors.text }}
          >
            Generation Settings
          </h3>
          <div className="space-y-4">
            <div>
              <label 
                className="block text-sm font-medium mb-2"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                Aspect Ratio
              </label>
              <select
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                style={{ 
                  backgroundColor: themeConfig.colors.surface,
                  color: themeConfig.colors.text,
                  borderColor: themeConfig.colors.border,
                  '--tw-ring-color': themeConfig.colors.primary
                }}
              >
                {ASPECT_RATIOS.map((ratio) => (
                  <option key={ratio.value} value={ratio.value}>
                    {ratio.label}
                  </option>
                ))}
              </select>
            </div>
            <div 
              className="text-sm"
              style={{ color: themeConfig.colors.textSecondary }}
            >
              <p><strong>Powered by:</strong> Imagen Turbo - High-quality AI image generation</p>
              <p><strong>Style:</strong> Imagine Turbo (optimized for speed and quality)</p>
              <p><strong>Generation:</strong> Creates 4 unique variations per prompt</p>
            </div>
          </div>
        </div>
      )}

      {/* Input Section */}
      <div className="mb-4 sm:mb-6">
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the image you want to generate..."
            className="flex-1 px-4 py-2 sm:py-3 rounded-lg border focus:outline-none focus:ring-2 text-sm sm:text-base transition-all duration-300"
            style={{ 
              backgroundColor: themeConfig.colors.background,
              color: themeConfig.colors.text,
              borderColor: themeConfig.colors.border,
              '--tw-ring-color': themeConfig.colors.primary
            }}
            onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleGenerate()}
          />
          <button
            onClick={handleGenerate}
            disabled={isLoading || !prompt.trim()}
            className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-3 text-white rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2 text-sm sm:text-base"
            style={{ 
              background: themeConfig.colors.gradient,
              boxShadow: themeConfig.effects.glow
            }}
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                <span>Generating {generatedImages.length + 1}/4...</span>
              </>
            ) : (
              <>
                <ImageIcon size={20} />
                <span>Generate 4 Images</span>
              </>
            )}
          </button>
        </div>
        
        {/* Progress Bar */}
        {isLoading && (
          <div className="mt-3">
            <div 
              className="flex justify-between text-sm mb-1"
              style={{ color: themeConfig.colors.textSecondary }}
            >
              <span>Generating images...</span>
              <span>{Math.round(generationProgress)}%</span>
            </div>
            <div 
              className="w-full rounded-full h-2"
              style={{ backgroundColor: themeConfig.colors.hover }}
            >
              <div 
                className="h-2 rounded-full transition-all duration-300"
                style={{ 
                  width: `${generationProgress}%`,
                  background: themeConfig.colors.gradient
                }}
              />
            </div>
          </div>
        )}
        
        {/* Quick Prompts */}
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            'A futuristic cityscape at night with neon lights',
            'A serene mountain landscape with a crystal clear lake',
            'A magical forest with glowing mushrooms and fireflies',
            'A steampunk airship flying through cloudy skies',
            'A cozy coffee shop on a rainy day'
          ].map((quickPrompt, index) => (
            <button
              key={index}
              onClick={() => setPrompt(quickPrompt)}
              disabled={isLoading}
              className="px-3 py-1 text-xs sm:text-sm rounded-full hover:opacity-80 transition-all duration-300 disabled:opacity-50"
              style={{ 
                backgroundColor: themeConfig.colors.hover,
                color: themeConfig.colors.textSecondary
              }}
            >
              {quickPrompt.length > 30 ? quickPrompt.substring(0, 30) + '...' : quickPrompt}
            </button>
          ))}
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div 
          className="mb-4 sm:mb-6 p-3 sm:p-4 text-center rounded-lg text-sm sm:text-base"
          style={{ 
            backgroundColor: themeConfig.colors.error + '20',
            color: themeConfig.colors.error,
            border: `1px solid ${themeConfig.colors.error}40`
          }}
        >
          {error}
        </div>
      )}

      {/* Results Section */}
      <div className="flex-1 overflow-y-auto">
        {generatedImages.length > 0 ? (
          <div className="space-y-4 sm:space-y-6">
            {/* Download All Button */}
            <div className="flex justify-center">
              <button
                onClick={handleDownloadAll}
                className="px-6 py-3 text-white rounded-lg hover:opacity-90 flex items-center gap-2 font-medium transition-all duration-300"
                style={{ 
                  backgroundColor: themeConfig.colors.accent,
                  boxShadow: themeConfig.effects.glow
                }}
              >
                <Download size={20} />
                <span>Download All ({generatedImages.length})</span>
              </button>
            </div>

            {/* Images Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {generatedImages.map((imageUrl, index) => (
                <div 
                  key={index} 
                  className="relative group rounded-lg overflow-hidden shadow-lg"
                  style={{ 
                    backgroundColor: themeConfig.colors.background,
                    border: `1px solid ${themeConfig.colors.border}`
                  }}
                >
                  <img
                    src={imageUrl}
                    alt={`Generated ${index + 1}`}
                    className="w-full h-auto rounded-lg"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-opacity flex items-center justify-center">
                    <button
                      onClick={() => handleDownload(imageUrl, index)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity px-4 py-2 text-white rounded-lg hover:opacity-90 flex items-center gap-2"
                      style={{ 
                        background: themeConfig.colors.gradient,
                        boxShadow: themeConfig.effects.glow
                      }}
                    >
                      <Download size={20} />
                      <span>Download</span>
                    </button>
                  </div>
                  
                  {/* Image Info */}
                  <div 
                    className="p-3 sm:p-4"
                    style={{ backgroundColor: themeConfig.colors.background }}
                  >
                    <div 
                      className="flex items-center justify-between text-sm"
                      style={{ color: themeConfig.colors.textSecondary }}
                    >
                      <span>Variation {index + 1}</span>
                      <span>Aspect Ratio: {aspectRatio}</span>
                    </div>
                    <p 
                      className="mt-2 text-sm line-clamp-2"
                      style={{ color: themeConfig.colors.text }}
                    >
                      {prompt}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Generation Summary */}
            <div 
              className="rounded-lg p-4 sm:p-6"
              style={{ 
                backgroundColor: themeConfig.colors.background,
                border: `1px solid ${themeConfig.colors.border}`
              }}
            >
              <h3 
                className="text-lg font-semibold mb-3"
                style={{ color: themeConfig.colors.text }}
              >
                Generation Summary
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="text-center">
                  <div 
                    className="text-2xl font-bold"
                    style={{ color: themeConfig.colors.primary }}
                  >
                    {generatedImages.length}
                  </div>
                  <div 
                    className="text-sm"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Images Generated
                  </div>
                </div>
                <div className="text-center">
                  <div 
                    className="text-2xl font-bold"
                    style={{ color: themeConfig.colors.accent }}
                  >
                    {aspectRatio}
                  </div>
                  <div 
                    className="text-sm"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Aspect Ratio
                  </div>
                </div>
                <div className="text-center">
                  <div 
                    className="text-2xl font-bold"
                    style={{ color: themeConfig.colors.secondary }}
                  >
                    Turbo
                  </div>
                  <div 
                    className="text-sm"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Style Mode
                  </div>
                </div>
                <div className="text-center">
                  <div 
                    className="text-2xl font-bold"
                    style={{ color: themeConfig.colors.warning }}
                  >
                    AI
                  </div>
                  <div 
                    className="text-sm"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Imagen Engine
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : !isLoading && !error && (
          <div 
            className="flex flex-col items-center justify-center h-full p-4 text-center"
            style={{ color: themeConfig.colors.textSecondary }}
          >
            <ImageIcon size={48} className="mb-4 opacity-50" />
            <p className="text-lg sm:text-xl mb-2">Create 4 Amazing Images with AI</p>
            <p className="text-sm sm:text-base mb-4">
              Powered by Imagen Turbo for high-quality, fast image generation
            </p>
            <div className="text-xs sm:text-sm space-y-1">
              <p>✨ Generates 4 unique variations per prompt</p>
              <p>🚀 Fast generation with Turbo technology</p>
              <p>🎨 High-quality artistic results</p>
              <p>📱 Multiple aspect ratios available</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}