import React, { useState, useRef } from 'react';
import { Send, Loader2, AlertCircle, Paperclip, Image, X, File } from 'lucide-react';
import { useTheme } from './hooks/useTheme';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  files?: UploadedFile[];
}

interface UploadedFile {
  name: string;
  type: string;
  size: number;
  url: string;
  file: File;
}

interface FlowiseResponse {
  text: string;
  question: string;
  chatId: string;
  chatMessageId: string;
}

export function AIChat() {
  const { themeConfig } = useTheme();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    
    files.forEach(file => {
      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setApiError(`File ${file.name} is too large. Maximum size is 10MB.`);
        return;
      }

      // Check file type
      const allowedTypes = [
        'image/jpeg', 'image/png', 'image/gif', 'image/webp',
        'text/plain', 'application/pdf', 'text/csv',
        'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ];

      if (!allowedTypes.includes(file.type)) {
        setApiError(`File type ${file.type} is not supported.`);
        return;
      }

      const url = URL.createObjectURL(file);
      const uploadedFile: UploadedFile = {
        name: file.name,
        type: file.type,
        size: file.size,
        url,
        file
      };

      setUploadedFiles(prev => [...prev, uploadedFile]);
    });

    // Clear the input
    if (event.target) {
      event.target.value = '';
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => {
      const newFiles = [...prev];
      // Revoke the object URL to free memory
      URL.revokeObjectURL(newFiles[index].url);
      newFiles.splice(index, 1);
      return newFiles;
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() && uploadedFiles.length === 0) return;

    const userMessage: Message = {
      role: 'user',
      content: inputMessage || 'Uploaded files',
      files: uploadedFiles.length > 0 ? [...uploadedFiles] : undefined,
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);
    setApiError(null);

    try {
      // Prepare uploads array for files
      const uploads = await Promise.all(
        uploadedFiles.map(async (uploadedFile) => {
          return new Promise<any>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
              resolve({
                data: reader.result as string, // base64 string
                type: "file",
                name: uploadedFile.name,
                mime: uploadedFile.type
              });
            };
            reader.onerror = reject;
            reader.readAsDataURL(uploadedFile.file);
          });
        })
      );

      // Prepare request body
      const requestBody: any = {
        question: inputMessage || 'Please analyze the uploaded files'
      };

      // Add uploads if there are files
      if (uploads.length > 0) {
        requestBody.uploads = uploads;
      }

      const response = await fetch('https://cloud.flowiseai.com/api/v1/prediction/ef218325-4fa0-4bef-9f1d-11f7278341f3', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer bhaQrWDY1PsNTvXGCot2c6elPaPcuqNJ7OFlyXXe4N4'
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: FlowiseResponse = await response.json();
      const assistantMessage: Message = {
        role: 'assistant',
        content: result.text || 'I apologize, but I couldn\'t generate a response.',
      };

      setMessages(prev => [...prev, assistantMessage]);
      
      // Save to chat history
      const historyEntry = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        request: inputMessage || 'Uploaded files',
        response: result.text || 'I apologize, but I couldn\'t generate a response.',
        type: 'chat'
      };
      
      const existingHistory = JSON.parse(localStorage.getItem('chatHistory') || '[]');
      const updatedHistory = [historyEntry, ...existingHistory].slice(0, 100); // Keep last 100 entries
      localStorage.setItem('chatHistory', JSON.stringify(updatedHistory));
      
      // Clear uploaded files after successful send
      uploadedFiles.forEach(file => URL.revokeObjectURL(file.url));
      setUploadedFiles([]);
    } catch (error) {
      console.error('AI Chat error:', error);
      
      let errorMessage = 'I apologize, but I encountered an error while processing your request.';
      
      if (error instanceof Error) {
        if (error.message.includes('API key') || error.message.includes('not configured')) {
          setApiError('FlowiseAI streaming is currently unavailable due to configuration issues.');
          errorMessage = 'AI Chat is currently unavailable due to configuration issues. Please check your API key settings.';
        } else if (error.message.includes('Rate limit')) {
          errorMessage = 'Too many requests. Please wait a moment before trying again.';
        } else if (error.message.includes('temporarily unavailable')) {
          errorMessage = 'The AI service is temporarily unavailable. Please try again in a few minutes.';
        } else if (error.message.includes('service error')) {
          errorMessage = 'The AI service encountered an error. Please try again in a few minutes.';
        } else if (error.name === 'TypeError' && error.message.includes('fetch')) {
          errorMessage = 'Unable to connect to AI service. Please check your internet connection.';
        }
      }
      
      const assistantErrorMessage: Message = {
        role: 'assistant',
        content: errorMessage,
      };
      setMessages(prev => [...prev, assistantErrorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const renderFilePreview = (file: UploadedFile) => {
    if (file.type.startsWith('image/')) {
      return (
        <img
          src={file.url}
          alt={file.name}
          className="w-full h-20 object-cover rounded"
        />
      );
    } else {
      return (
        <div 
          className="w-full h-20 flex items-center justify-center rounded"
          style={{ backgroundColor: themeConfig.colors.hover }}
        >
          <File size={24} style={{ color: themeConfig.colors.textSecondary }} />
        </div>
      );
    }
  };

  return (
    <div 
      className="flex flex-col h-[calc(100vh-8rem)] rounded-xl shadow-lg"
      style={{ 
        backgroundColor: themeConfig.colors.surface,
        border: `1px solid ${themeConfig.colors.border}`,
        boxShadow: themeConfig.colors.shadow
      }}
    >
      {/* API Error Banner */}
      {apiError && (
        <div 
          className="p-3 sm:p-4 border-b flex items-center gap-3"
          style={{ 
            backgroundColor: '#fef2f2',
            borderColor: '#fecaca',
            color: '#dc2626'
          }}
        >
          <AlertCircle size={20} />
          <div className="flex-1">
            <p className="text-sm font-medium">AI Chat Configuration Issue</p>
            <p className="text-xs mt-1 opacity-90">{apiError}</p>
          </div>
          <button
            onClick={() => setApiError(null)}
            className="p-1 hover:bg-red-100 rounded"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-6 space-y-3 sm:space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] sm:max-w-[75%] md:max-w-[65%] rounded-2xl p-3 sm:p-4 transition-all duration-300 ${
                message.role === 'user'
                  ? 'text-white'
                  : 'shadow-md'
              }`}
              style={{
                backgroundColor: message.role === 'user' 
                  ? themeConfig.colors.primary
                  : themeConfig.colors.background,
                color: message.role === 'user' 
                  ? 'white'
                  : themeConfig.colors.text,
                border: message.role === 'assistant' 
                  ? `1px solid ${themeConfig.colors.border}`
                  : 'none'
              }}
            >
              {/* Files Preview */}
              {message.files && message.files.length > 0 && (
                <div className="mb-3">
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    {message.files.map((file, fileIndex) => (
                      <div key={fileIndex} className="relative">
                        {renderFilePreview(file)}
                        <div 
                          className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-75 text-white text-xs p-1 rounded-b truncate"
                        >
                          {file.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="whitespace-pre-wrap text-sm sm:text-base break-words">
                {message.content}
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div 
              className="rounded-2xl p-4 shadow-md"
              style={{ 
                backgroundColor: themeConfig.colors.background,
                border: `1px solid ${themeConfig.colors.border}`
              }}
            >
              <div className="flex items-center gap-3">
                <Loader2 
                  className="w-5 h-5 animate-spin" 
                  style={{ color: themeConfig.colors.primary }}
                />
                <span style={{ color: themeConfig.colors.textSecondary }}>AI is thinking...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* File Upload Area */}
      {uploadedFiles.length > 0 && (
        <div 
          className="p-3 sm:p-4 border-t border-b"
          style={{ 
            backgroundColor: themeConfig.colors.background,
            borderColor: themeConfig.colors.border
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <Paperclip size={16} style={{ color: themeConfig.colors.textSecondary }} />
            <span 
              className="text-sm font-medium"
              style={{ color: themeConfig.colors.textSecondary }}
            >
              Attached Files ({uploadedFiles.length})
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {uploadedFiles.map((file, index) => (
              <div 
                key={index} 
                className="relative group rounded-lg overflow-hidden border"
                style={{ borderColor: themeConfig.colors.border }}
              >
                {renderFilePreview(file)}
                <button
                  onClick={() => removeFile(index)}
                  className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={12} />
                </button>
                <div 
                  className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-75 text-white text-xs p-1"
                >
                  <div className="truncate">{file.name}</div>
                  <div className="text-xs opacity-75">{formatFileSize(file.size)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Input Container */}
      <div 
        className="p-3 sm:p-4 md:p-6 border-t"
        style={{ 
          backgroundColor: themeConfig.colors.surface,
          borderColor: themeConfig.colors.border
        }}
      >
        <div className="flex items-end gap-2 sm:gap-3">
          {/* File Upload Button */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            multiple
            accept="image/*,.pdf,.txt,.doc,.docx,.csv"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2 sm:p-3 rounded-xl hover:opacity-80 transition-all duration-300 flex-shrink-0"
            style={{ 
              backgroundColor: themeConfig.colors.hover,
              color: themeConfig.colors.textSecondary
            }}
            title="Upload files"
          >
            <Paperclip size={20} />
          </button>

          {/* Message Input */}
          <div className="flex-1">
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="Type your message... (Shift+Enter for new line)"
              className="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base rounded-xl border focus:outline-none focus:ring-2 resize-none transition-all duration-300"
              rows={1}
              style={{ 
                minHeight: '44px', 
                maxHeight: '120px',
                backgroundColor: themeConfig.colors.background,
                color: themeConfig.colors.text,
                borderColor: themeConfig.colors.border,
                '--tw-ring-color': themeConfig.colors.primary
              }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = Math.min(target.scrollHeight, 120) + 'px';
              }}
            />
          </div>
          
          {/* Send Button */}
          <button
            onClick={handleSendMessage}
            disabled={isLoading || (!inputMessage.trim() && uploadedFiles.length === 0)}
            className="p-2 sm:p-3 text-white rounded-xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex-shrink-0"
            style={{ 
              background: themeConfig.colors.gradient,
              boxShadow: themeConfig.effects.glow
            }}
            aria-label="Send message"
          >
            {isLoading ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <Send size={20} />
            )}
          </button>
        </div>
        
        {/* Help Text */}
        <div 
          className="mt-2 text-xs text-center"
          style={{ color: themeConfig.colors.textSecondary }}
        >
          💬 Chat with AI powered by Liora - Upload images, documents, or ask questions!
          <br />
          📎 Supported files: Images (JPG, PNG, GIF, WebP), PDF, TXT, DOC, DOCX, CSV (max 10MB each)
        </div>
      </div>
    </div>
  );
}