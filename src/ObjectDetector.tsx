import React, { useState, useRef } from 'react';
import { Upload, Eye, Loader2, Download, X, AlertCircle } from 'lucide-react';
import { useTheme } from './hooks/useTheme';

interface DetectedObject {
  label: string;
  confidence: number;
  bounding_box: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  };
}

interface DetectionResult {
  objects: DetectedObject[];
}

export function ObjectDetector() {
  const { themeConfig } = useTheme();
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [detectionResult, setDetectionResult] = useState<DetectedObject[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageSize, setImageSize] = useState<{ width: number; height: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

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
    setDetectionResult([]);
    setError(null);

    // Get image dimensions
    const img = new Image();
    img.onload = () => {
      setImageSize({ width: img.width, height: img.height });
    };
    img.src = url;
  };

  const detectObjects = async () => {
    if (!selectedImage) return;

    setIsProcessing(true);
    setError(null);

    const formData = new FormData();
    formData.append('image', selectedImage);

    try {
      const response = await fetch('https://api.api-ninjas.com/v1/objectdetection', {
        method: 'POST',
        headers: {
          'X-Api-Key': 'vjMcLESFUKWZGk2GFTlGow==Yr1Qiyo0Ufckm6zr',
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data: DetectedObject[] = await response.json();
      setDetectionResult(data);
      
      if (data.length === 0) {
        setError('No objects detected in the image. Try uploading a different image with clear objects.');
      }
    } catch (err) {
      console.error('Object detection error:', err);
      setError(err instanceof Error ? err.message : 'Failed to detect objects');
    } finally {
      setIsProcessing(false);
    }
  };

  const drawBoundingBoxes = () => {
    if (!canvasRef.current || !previewUrl || !imageSize || detectionResult.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      // Set canvas size to match image
      canvas.width = img.width;
      canvas.height = img.height;

      // Draw the image
      ctx.drawImage(img, 0, 0);

      // Draw bounding boxes
      detectionResult.forEach((obj, index) => {
        const { x1, y1, x2, y2 } = obj.bounding_box;
        
        // Generate a color for each object
        const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ffa500', '#800080'];
        const color = colors[index % colors.length];
        
        // Draw bounding box
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
        
        // Draw label background
        const label = `${obj.label} (${Math.round(obj.confidence * 100)}%)`;
        ctx.font = '16px Arial';
        const textMetrics = ctx.measureText(label);
        const textWidth = textMetrics.width;
        const textHeight = 20;
        
        ctx.fillStyle = color;
        ctx.fillRect(x1, y1 - textHeight - 5, textWidth + 10, textHeight + 5);
        
        // Draw label text
        ctx.fillStyle = 'white';
        ctx.fillText(label, x1 + 5, y1 - 8);
      });
    };
    img.src = previewUrl;
  };

  React.useEffect(() => {
    if (detectionResult.length > 0) {
      drawBoundingBoxes();
    }
  }, [detectionResult, previewUrl, imageSize]);

  const handleDownload = () => {
    if (!canvasRef.current) return;

    const link = document.createElement('a');
    link.href = canvasRef.current.toDataURL();
    link.download = `object-detection-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return themeConfig.colors.success;
    if (confidence >= 0.6) return themeConfig.colors.warning;
    return themeConfig.colors.error;
  };

  return (
    <div className="flex flex-col h-full p-3 sm:p-4 md:p-6">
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
          className="w-full h-24 sm:h-32 md:h-40 border-2 border-dashed rounded-lg flex flex-col items-center justify-center gap-2 transition-colors"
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
            size={20} 
            className="sm:w-6 sm:h-6" 
            style={{ color: themeConfig.colors.textSecondary }}
          />
          <span 
            className="text-xs sm:text-sm md:text-base text-center px-2"
            style={{ color: themeConfig.colors.textSecondary }}
          >
            Click to upload an image
          </span>
          <span 
            className="text-xs text-center px-2"
            style={{ color: themeConfig.colors.textSecondary }}
          >
            PNG, JPG or WEBP (max. 10MB)
          </span>
        </button>
      </div>

      {error && (
        <div 
          className="mb-4 sm:mb-6 p-3 sm:p-4 rounded-lg flex items-start gap-3 text-sm sm:text-base"
          style={{ 
            backgroundColor: themeConfig.colors.error + '20',
            color: themeConfig.colors.error,
            border: `1px solid ${themeConfig.colors.error}40`
          }}
        >
          <AlertCircle size={18} className="sm:w-5 sm:h-5 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Image Preview and Results */}
      <div className="flex-1 overflow-y-auto">
        {previewUrl && (
          <div className="space-y-4 sm:space-y-6">
            {/* Original Image */}
            <div className="relative">
              <h3 
                className="text-base sm:text-lg font-semibold mb-3 flex items-center gap-2"
                style={{ color: themeConfig.colors.text }}
              >
                <Eye size={18} className="sm:w-5 sm:h-5" />
                Original Image
              </h3>
              <img
                src={previewUrl}
                alt="Original"
                className="w-full max-h-48 sm:max-h-64 md:max-h-80 object-contain rounded-lg border"
                style={{ 
                  backgroundColor: themeConfig.colors.background,
                  borderColor: themeConfig.colors.border
                }}
              />
            </div>

            {/* Detection Button */}
            <div className="flex justify-center">
              <button
                onClick={detectObjects}
                disabled={!selectedImage || isProcessing}
                className="w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-3 text-white rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm sm:text-base font-medium transition-all duration-300"
                style={{ 
                  background: themeConfig.colors.gradient,
                  boxShadow: themeConfig.effects.glow
                }}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="animate-spin" size={18} className="sm:w-5 sm:h-5" />
                    <span>Detecting Objects...</span>
                  </>
                ) : (
                  <>
                    <Eye size={18} className="sm:w-5 sm:h-5" />
                    <span>Detect Objects</span>
                  </>
                )}
              </button>
            </div>

            {/* Detection Results */}
            {detectionResult.length > 0 && (
              <>
                {/* Annotated Image */}
                <div className="relative">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                    <h3 
                      className="text-base sm:text-lg font-semibold flex items-center gap-2"
                      style={{ color: themeConfig.colors.text }}
                    >
                      <Eye size={18} className="sm:w-5 sm:h-5" />
                      Detected Objects
                    </h3>
                    <button
                      onClick={handleDownload}
                      className="w-full sm:w-auto px-3 sm:px-4 py-2 rounded-lg hover:opacity-80 flex items-center justify-center gap-2 text-sm font-medium transition-all duration-300"
                      style={{ 
                        backgroundColor: themeConfig.colors.hover,
                        color: themeConfig.colors.textSecondary
                      }}
                    >
                      <Download size={16} />
                      <span>Download</span>
                    </button>
                  </div>
                  <canvas
                    ref={canvasRef}
                    className="w-full max-h-48 sm:max-h-64 md:max-h-80 object-contain rounded-lg border"
                    style={{ 
                      backgroundColor: themeConfig.colors.background,
                      borderColor: themeConfig.colors.border
                    }}
                  />
                </div>

                {/* Objects List */}
                <div 
                  className="rounded-lg p-4 sm:p-6"
                  style={{ 
                    backgroundColor: themeConfig.colors.background,
                    border: `1px solid ${themeConfig.colors.border}`
                  }}
                >
                  <h4 
                    className="text-base sm:text-lg font-semibold mb-4"
                    style={{ color: themeConfig.colors.text }}
                  >
                    Detected Objects ({detectionResult.length})
                  </h4>
                  <div className="space-y-3">
                    {detectionResult.map((obj, index) => {
                      const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ffa500', '#800080'];
                      const color = colors[index % colors.length];
                      
                      return (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 rounded-lg"
                          style={{ 
                            backgroundColor: themeConfig.colors.hover,
                            border: `1px solid ${themeConfig.colors.border}`
                          }}
                        >
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div
                              className="w-3 h-3 sm:w-4 sm:h-4 rounded-full border-2 flex-shrink-0"
                              style={{ backgroundColor: color, borderColor: color }}
                            />
                            <span 
                              className="font-medium capitalize text-sm sm:text-base truncate"
                              style={{ color: themeConfig.colors.text }}
                            >
                              {obj.label}
                            </span>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <div 
                              className="font-semibold text-sm sm:text-base"
                              style={{ color: getConfidenceColor(obj.confidence) }}
                            >
                              {Math.round(obj.confidence * 100)}%
                            </div>
                            <div 
                              className="text-xs"
                              style={{ color: themeConfig.colors.textSecondary }}
                            >
                              confidence
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Detection Statistics */}
                <div 
                  className="rounded-lg p-4 sm:p-6"
                  style={{ 
                    backgroundColor: themeConfig.colors.background,
                    border: `1px solid ${themeConfig.colors.border}`
                  }}
                >
                  <h4 
                    className="text-base sm:text-lg font-semibold mb-4"
                    style={{ color: themeConfig.colors.text }}
                  >
                    Detection Statistics
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div 
                      className="text-center p-3 rounded-lg"
                      style={{ 
                        backgroundColor: themeConfig.colors.hover,
                        border: `1px solid ${themeConfig.colors.border}`
                      }}
                    >
                      <div 
                        className="text-xl sm:text-2xl font-bold"
                        style={{ color: themeConfig.colors.primary }}
                      >
                        {detectionResult.length}
                      </div>
                      <div 
                        className="text-xs sm:text-sm"
                        style={{ color: themeConfig.colors.textSecondary }}
                      >
                        Objects Found
                      </div>
                    </div>
                    <div 
                      className="text-center p-3 rounded-lg"
                      style={{ 
                        backgroundColor: themeConfig.colors.hover,
                        border: `1px solid ${themeConfig.colors.border}`
                      }}
                    >
                      <div 
                        className="text-xl sm:text-2xl font-bold"
                        style={{ color: themeConfig.colors.accent }}
                      >
                        {Math.round(detectionResult.reduce((acc, obj) => acc + obj.confidence, 0) / detectionResult.length * 100)}%
                      </div>
                      <div 
                        className="text-xs sm:text-sm"
                        style={{ color: themeConfig.colors.textSecondary }}
                      >
                        Avg. Confidence
                      </div>
                    </div>
                    <div 
                      className="text-center p-3 rounded-lg"
                      style={{ 
                        backgroundColor: themeConfig.colors.hover,
                        border: `1px solid ${themeConfig.colors.border}`
                      }}
                    >
                      <div 
                        className="text-xl sm:text-2xl font-bold"
                        style={{ color: themeConfig.colors.secondary }}
                      >
                        {new Set(detectionResult.map(obj => obj.label)).size}
                      </div>
                      <div 
                        className="text-xs sm:text-sm"
                        style={{ color: themeConfig.colors.textSecondary }}
                      >
                        Unique Types
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {!previewUrl && !error && (
          <div 
            className="flex flex-col items-center justify-center h-full p-4 text-center"
            style={{ color: themeConfig.colors.textSecondary }}
          >
            <Eye size={40} className="sm:w-12 sm:h-12 mb-4 opacity-50" />
            <p className="text-base sm:text-lg mb-2">Upload an image to detect objects</p>
            <p className="text-sm text-center">
              AI will identify and locate objects in your image
            </p>
          </div>
        )}
      </div>
    </div>
  );
}