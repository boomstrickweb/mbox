import React, { useState, useRef } from 'react';
import { Upload, Download, Loader2, Image as ImageIcon } from 'lucide-react';
import { useTheme } from './hooks/useTheme';

export function BackgroundRemover() {
  const { themeConfig } = useTheme();
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 30 * 1024 * 1024) {
      setError('Image size must be less than 30MB');
      return;
    }

    const url = URL.createObjectURL(file);
    setSelectedImage(file);
    setPreviewUrl(url);
    setProcessedImage(null);
    setError(null);
  };

  const removeBackground = async () => {
    if (!selectedImage) return;

    setIsProcessing(true);
    setError(null);

    const form = new FormData();
    form.append('image_file', selectedImage);

    try {
      const response = await fetch('https://clipdrop-api.co/remove-background/v1', {
        method: 'POST',
        headers: {
          'x-api-key': '89a07986da4b1283ae53e94f196305f4eed2410f0296ce9ea84c9e56ac6e1ae67c794df8638ac029e1f7f19dcc46143b',
        },
        body: form,
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const buffer = await response.arrayBuffer();
      const base64Image = btoa(
        new Uint8Array(buffer).reduce((data, byte) => data + String.fromCharCode(byte), '')
      );
      setProcessedImage(`data:image/png;base64,${base64Image}`);
    } catch (err) {
      console.error('Something went wrong. Please try again!', err);
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again!');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!processedImage) return;

    const link = document.createElement('a');
    link.href = processedImage;
    link.download = `processed-${selectedImage?.name || 'image'}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col h-full p-4">
      {/* Upload Section */}
      <div className="mb-4 sm:mb-6">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImageSelect}
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full h-32 sm:h-40 border-2 border-dashed rounded-lg flex flex-col items-center justify-center gap-2 transition-colors"
          style={{ 
            borderColor: themeConfig.colors.border,
            color: themeConfig.colors.textSecondary,
            ':hover': { borderColor: themeConfig.colors.primary }
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = themeConfig.colors.primary;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = themeConfig.colors.border;
          }}
        >
          <Upload 
            size={24} 
            style={{ color: themeConfig.colors.textSecondary }}
          />
          <span 
            className="text-sm sm:text-base"
            style={{ color: themeConfig.colors.textSecondary }}
          >
            Click to upload an image
          </span>
          <span 
            className="text-xs sm:text-sm"
            style={{ color: themeConfig.colors.textSecondary }}
          >
            PNG, JPG or WEBP (max. 30MB)
          </span>
        </button>
      </div>

      {error && (
        <div 
          className="mb-4 sm:mb-6 p-3 sm:p-4 rounded-lg text-sm sm:text-base"
          style={{ 
            backgroundColor: themeConfig.colors.error + '20',
            color: themeConfig.colors.error,
            border: `1px solid ${themeConfig.colors.error}40`
          }}
        >
          {error}
        </div>
      )}

      {/* Preview and Result */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-4 sm:mb-6">
        {previewUrl && (
          <div className="relative">
            <img
              src={previewUrl}
              alt="Preview"
              className="w-full h-48 sm:h-64 object-contain rounded-lg"
              style={{ 
                backgroundColor: themeConfig.colors.background,
                border: `1px solid ${themeConfig.colors.border}`
              }}
            />
            <span 
              className="absolute top-2 left-2 px-2 py-1 text-xs sm:text-sm rounded"
              style={{ 
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                color: 'white'
              }}
            >
              Original
            </span>
          </div>
        )}

        {processedImage && (
          <div className="relative">
            <img
              src={processedImage}
              alt="Processed"
              className="w-full h-48 sm:h-64 object-contain rounded-lg"
              style={{ 
                backgroundColor: themeConfig.colors.background,
                border: `1px solid ${themeConfig.colors.border}`
              }}
            />
            <span 
              className="absolute top-2 left-2 px-2 py-1 text-xs sm:text-sm rounded"
              style={{ 
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                color: 'white'
              }}
            >
              Processed
            </span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
        <button
          onClick={removeBackground}
          disabled={!selectedImage || isProcessing}
          className="flex-1 px-4 py-2.5 text-white rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm sm:text-base transition-all duration-300"
          style={{ 
            background: themeConfig.colors.gradient,
            boxShadow: themeConfig.effects.glow
          }}
        >
          {isProcessing ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              <span>Processing...</span>
            </>
          ) : (
            <>
              <ImageIcon size={18} />
              <span>Remove Background</span>
            </>
          )}
        </button>

        {processedImage && (
          <button
            onClick={handleDownload}
            className="w-full sm:w-auto px-4 py-2.5 rounded-lg hover:opacity-80 flex items-center justify-center gap-2 text-sm sm:text-base transition-all duration-300"
            style={{ 
              backgroundColor: themeConfig.colors.hover,
              color: themeConfig.colors.textSecondary
            }}
          >
            <Download size={18} />
            <span>Download</span>
          </button>
        )}
      </div>
    </div>
  );
}