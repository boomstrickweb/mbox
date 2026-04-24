import React, { useState, useRef } from 'react';
import { Upload, Copy, Loader2, FileType } from 'lucide-react';
import { createWorker } from 'tesseract.js';
import { useTheme } from './hooks/useTheme';

export function TextExtractor() {
  const { themeConfig } = useTheme();
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError('Image size must be less than 10MB');
      return;
    }

    const url = URL.createObjectURL(file);
    setSelectedImage(file);
    setPreviewUrl(url);
    setExtractedText('');
    setError(null);
    extractText(url);
  };

  const extractText = async (imageUrl: string) => {
    setIsProcessing(true);
    setError(null);

    try {
      const worker = await createWorker();
      await worker.loadLanguage('eng');
      await worker.initialize('eng');
      
      const { data: { text } } = await worker.recognize(imageUrl);
      setExtractedText(text);
      
      await worker.terminate();
    } catch (err) {
      console.error('Error extracting text:', err);
      setError(err instanceof Error ? err.message : 'Failed to extract text');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(extractedText);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Upload Section */}
      <div className="p-4">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImageSelect}
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full h-32 border-2 border-dashed rounded-lg flex flex-col items-center justify-center gap-2 transition-colors"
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
            className="w-6 h-6" 
            style={{ color: themeConfig.colors.textSecondary }}
          />
          <span 
            className="text-sm"
            style={{ color: themeConfig.colors.textSecondary }}
          >
            Click to upload an image
          </span>
          <span 
            className="text-xs"
            style={{ color: themeConfig.colors.textSecondary }}
          >
            PNG, JPG or WEBP (max. 10MB)
          </span>
        </button>
      </div>

      {error && (
        <div className="px-4">
          <div 
            className="p-3 rounded-lg text-sm"
            style={{ 
              backgroundColor: themeConfig.colors.error + '20',
              color: themeConfig.colors.error,
              border: `1px solid ${themeConfig.colors.error}40`
            }}
          >
            {error}
          </div>
        </div>
      )}

      {/* Preview and Result */}
      <div className="px-4 mt-4 flex-1 overflow-y-auto">
        <div className="space-y-4">
          {previewUrl && (
            <div className="relative">
              <img
                src={previewUrl}
                alt="Preview"
                className="w-full max-h-48 object-contain rounded-lg"
                style={{ 
                  backgroundColor: themeConfig.colors.background,
                  border: `1px solid ${themeConfig.colors.border}`
                }}
              />
            </div>
          )}

          {isProcessing ? (
            <div className="flex items-center justify-center p-8">
              <div className="flex items-center gap-3">
                <Loader2 
                  className="w-6 h-6 animate-spin" 
                  style={{ color: themeConfig.colors.primary }}
                />
                <span style={{ color: themeConfig.colors.textSecondary }}>Extracting text...</span>
              </div>
            </div>
          ) : extractedText && (
            <div className="relative">
              <div 
                className="p-4 rounded-lg"
                style={{ 
                  backgroundColor: themeConfig.colors.background,
                  border: `1px solid ${themeConfig.colors.border}`
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <FileType 
                      className="w-5 h-5" 
                      style={{ color: themeConfig.colors.textSecondary }}
                    />
                    <span 
                      className="text-sm font-medium"
                      style={{ color: themeConfig.colors.textSecondary }}
                    >
                      Extracted Text
                    </span>
                  </div>
                  <button
                    onClick={handleCopyText}
                    className="p-2 hover:opacity-80 transition-all duration-300"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    <Copy className="w-5 h-5" />
                  </button>
                </div>
                <pre 
                  className="whitespace-pre-wrap text-sm font-mono"
                  style={{ color: themeConfig.colors.text }}
                >
                  {extractedText}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}