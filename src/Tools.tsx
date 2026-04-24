import React, { useState } from 'react';
import { Code, Calculator, QrCode, Wrench, ArrowLeft, RefreshCw } from 'lucide-react';
import { useTheme } from './hooks/useTheme';
import { WebCompiler } from './WebCompiler';
import { FunctionalCalculator } from './FunctionalCalculator';
import { QRCodeGenerator } from './QRCodeGenerator';
import { Converter } from './Converter';

type ToolType = 'web-compiler' | 'calculator' | 'qr-code' | 'converter' | null;

export function Tools() {
  const { themeConfig } = useTheme();
  const [selectedTool, setSelectedTool] = useState<ToolType>(null);

  const tools = [
    { 
      id: 'web-compiler', 
      label: 'Web Compiler', 
      icon: Code, 
      description: 'Write and test HTML, CSS, and JavaScript code in real-time',
      color: 'from-blue-500 to-blue-600'
    },
    { 
      id: 'calculator', 
      label: 'Calculator', 
      icon: Calculator, 
      description: 'Functional calculations for BMI, calories, time, water, age, and loans',
      color: 'from-green-500 to-green-600'
    },
    { 
      id: 'qr-code', 
      label: 'QR Code Generator', 
      icon: QrCode, 
      description: 'Generate QR codes for text, contacts, WiFi, email, phone, and SMS',
      color: 'from-purple-500 to-purple-600'
    },
    { 
      id: 'converter', 
      label: 'Converter', 
      icon: RefreshCw, 
      description: 'Convert currencies, units, temperatures, and number bases',
      color: 'from-orange-500 to-orange-600'
    },
  ];

  const renderSelectedTool = () => {
    switch (selectedTool) {
      case 'web-compiler':
        return <WebCompiler />;
      case 'calculator':
        return <FunctionalCalculator />;
      case 'qr-code':
        return <QRCodeGenerator />;
      case 'converter':
        return <Converter />;
      default:
        return null;
    }
  };

  if (selectedTool) {
    return (
      <div 
        className="flex flex-col h-[calc(100vh-8rem)] rounded-xl shadow-lg"
        style={{ 
          backgroundColor: themeConfig.colors.surface,
          border: `1px solid ${themeConfig.colors.border}`,
          boxShadow: themeConfig.colors.shadow
        }}
      >
        {/* Back Button Header */}
        <div 
          className="p-4 border-b"
          style={{ borderColor: themeConfig.colors.border }}
        >
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSelectedTool(null)}
              className="p-2 rounded-lg hover:opacity-80 transition-all duration-300"
              style={{ 
                backgroundColor: themeConfig.colors.hover,
                color: themeConfig.colors.textSecondary
              }}
            >
              <ArrowLeft size={20} />
            </button>
            <div className="flex items-center gap-3">
              <Wrench 
                className="w-6 h-6" 
                style={{ color: themeConfig.colors.primary }}
              />
              <h2 
                className="text-xl sm:text-2xl font-bold"
                style={{ color: themeConfig.colors.text }}
              >
                Tools / {tools.find(t => t.id === selectedTool)?.label}
              </h2>
            </div>
          </div>
        </div>

        {/* Tool Content */}
        <div className="flex-1 overflow-hidden">
          {renderSelectedTool()}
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
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Wrench 
          className="w-6 h-6" 
          style={{ color: themeConfig.colors.primary }}
        />
        <h2 
          className="text-2xl font-bold"
          style={{ color: themeConfig.colors.text }}
        >
          Tools
        </h2>
      </div>

      {/* Tools Grid */}
      <div className="flex-1 flex items-center justify-center">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl w-full">
          {tools.map(({ id, label, icon: Icon, description, color }) => (
            <button
              key={id}
              onClick={() => setSelectedTool(id as ToolType)}
              className="group relative overflow-hidden rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 p-6 text-left"
              style={{ 
                backgroundColor: themeConfig.colors.background,
                border: `1px solid ${themeConfig.colors.border}`
              }}
            >
              {/* Background Gradient */}
              <div 
                className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} 
              />
              
              {/* Content */}
              <div className="relative z-10">
                <div 
                  className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${color} text-white mb-4`}
                >
                  <Icon size={24} />
                </div>
                
                <h3 
                  className="text-xl font-bold mb-2 group-hover:opacity-80 transition-all duration-300"
                  style={{ color: themeConfig.colors.text }}
                >
                  {label}
                </h3>
                
                <p 
                  className="text-sm leading-relaxed"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  {description}
                </p>
                
                {/* Arrow indicator */}
                <div 
                  className="mt-4 flex items-center group-hover:opacity-80 transition-all duration-300"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  <span className="text-sm font-medium">Open Tool</span>
                  <svg 
                    className="w-4 h-4 ml-2 transform group-hover:translate-x-1 transition-transform" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-8 text-center">
        <p 
          className="text-sm"
          style={{ color: themeConfig.colors.textSecondary }}
        >
          Select a tool to get started with development, calculations, QR codes, or conversions
        </p>
      </div>
    </div>
  );
}