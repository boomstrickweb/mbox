import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { Play, Download, Copy, Trash2, Code2, RefreshCw } from 'lucide-react';
import { useTheme } from './hooks/useTheme';

interface CompilerState {
  html: string;
  css: string;
  js: string;
  activeTab: string;
  theme: 'vs-dark' | 'light';
  output: string;
  isCompiling: boolean;
  error: string | null;
}

const defaultCode = {
  html: `<!DOCTYPE html>
<html>
<head>
  <title>Web Preview</title>
</head>
<body>
  <h1>Hello World!</h1>
  <p>This is a simple HTML example.</p>
  <button id="btn">Click me!</button>
</body>
</html>`,
  css: `body {
  font-family: Arial, sans-serif;
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  background-color: #f0f0f0;
}

h1 {
  color: #333;
  text-align: center;
}

button {
  background-color: #4CAF50;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s;
}

button:hover {
  background-color: #45a049;
}`,
  js: `document.getElementById('btn').addEventListener('click', function() {
  alert('Button clicked!');
});

// You can also use console.log for debugging
console.log('JavaScript is running!');`,
};

const languageOptions = [
  { id: 'html', name: 'HTML', icon: '🌐' },
  { id: 'css', name: 'CSS', icon: '🎨' },
  { id: 'js', name: 'JavaScript', icon: '📜' },
];

export function WebCompiler() {
  const { themeConfig } = useTheme();
  const [state, setState] = useState<CompilerState>({
    html: defaultCode.html,
    css: defaultCode.css,
    js: defaultCode.js,
    activeTab: 'html',
    theme: 'vs-dark',
    output: '',
    isCompiling: false,
    error: null,
  });

  const handleLanguageChange = (lang: string) => {
    setState(prev => ({
      ...prev,
      activeTab: lang,
      error: null,
    }));
  };

  const handleEditorChange = (value: string | undefined) => {
    setState(prev => ({
      ...prev,
      [state.activeTab]: value || '',
    }));
  };

  const getCurrentCode = () => {
    switch (state.activeTab) {
      case 'html':
        return state.html;
      case 'css':
        return state.css;
      case 'js':
        return state.js;
      default:
        return '';
    }
  };

  const compileCode = () => {
    setState(prev => ({ ...prev, isCompiling: true, error: null }));

    try {
      // Extract the content between <body> tags from HTML
      const bodyContent = state.html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] || state.html;

      // Create a complete HTML document with proper script handling
      const combinedCode = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>${state.css}</style>
        </head>
        <body>
          ${bodyContent}
          <script>
            // Create a safe scope for user code
            (function() {
              try {
                // Capture console.log
                const originalConsole = window.console;
                window.console = {
                  ...originalConsole,
                  log: function(...args) {
                    originalConsole.log(...args);
                    // You could add custom handling here if needed
                  }
                };

                // Execute user code
                ${state.js}
              } catch (error) {
                console.error('JavaScript Error:', error);
              }
            })();
          </script>
        </body>
        </html>
      `;

      setState(prev => ({
        ...prev,
        output: combinedCode,
        isCompiling: false,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        isCompiling: false,
        error: error instanceof Error ? error.message : 'An error occurred during compilation',
      }));
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(getCurrentCode());
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([getCurrentCode()], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `code.${state.activeTab}`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const clearCode = () => {
    setState(prev => ({
      ...prev,
      [state.activeTab]: '',
      error: null,
    }));
  };

  const resetCode = () => {
    setState(prev => ({
      ...prev,
      [state.activeTab]: defaultCode[prev.activeTab as keyof typeof defaultCode] || '',
      error: null,
    }));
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
      {/* Header */}
      <div 
        className="p-4 border-b"
        style={{ borderColor: themeConfig.colors.border }}
      >
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex gap-2">
            {languageOptions.map((lang) => (
              <button
                key={lang.id}
                onClick={() => handleLanguageChange(lang.id)}
                className={`px-3 py-2 rounded-lg flex items-center gap-2 transition-all duration-300 ${
                  state.activeTab === lang.id
                    ? 'text-white'
                    : 'hover:opacity-80'
                }`}
                style={{
                  background: state.activeTab === lang.id 
                    ? themeConfig.colors.gradient
                    : themeConfig.colors.hover,
                  color: state.activeTab === lang.id 
                    ? 'white'
                    : themeConfig.colors.textSecondary,
                  boxShadow: state.activeTab === lang.id 
                    ? themeConfig.effects.glow
                    : 'none'
                }}
              >
                <span>{lang.icon}</span>
                <span>{lang.name}</span>
              </button>
            ))}
          </div>

          <div className="flex gap-2 ml-auto">
            <button
              onClick={handleCopyCode}
              className="p-2 rounded-lg hover:opacity-80 transition-all duration-300"
              style={{ 
                backgroundColor: themeConfig.colors.hover,
                color: themeConfig.colors.textSecondary
              }}
              title="Copy Code"
            >
              <Copy size={20} />
            </button>
            <button
              onClick={handleDownload}
              className="p-2 rounded-lg hover:opacity-80 transition-all duration-300"
              style={{ 
                backgroundColor: themeConfig.colors.hover,
                color: themeConfig.colors.textSecondary
              }}
              title="Download Code"
            >
              <Download size={20} />
            </button>
            <button
              onClick={clearCode}
              className="p-2 rounded-lg hover:opacity-80 transition-all duration-300"
              style={{ 
                backgroundColor: themeConfig.colors.hover,
                color: themeConfig.colors.textSecondary
              }}
              title="Clear Code"
            >
              <Trash2 size={20} />
            </button>
            <button
              onClick={resetCode}
              className="p-2 rounded-lg hover:opacity-80 transition-all duration-300"
              style={{ 
                backgroundColor: themeConfig.colors.hover,
                color: themeConfig.colors.textSecondary
              }}
              title="Reset Code"
            >
              <RefreshCw size={20} />
            </button>
            <button
              onClick={compileCode}
              disabled={state.isCompiling}
              className="px-4 py-2 rounded-lg text-white hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all duration-300"
              style={{ 
                background: themeConfig.colors.gradient,
                boxShadow: themeConfig.effects.glow
              }}
            >
              <Play size={20} />
              <span>Run</span>
            </button>
          </div>
        </div>
      </div>

      {/* Editor and Output */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 p-4">
        {/* Code Editor */}
        <div 
          className="h-full rounded-lg overflow-hidden border"
          style={{ borderColor: themeConfig.colors.border }}
        >
          <Editor
            height="100%"
            language={state.activeTab}
            theme={state.theme}
            value={getCurrentCode()}
            onChange={handleEditorChange}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              lineNumbers: 'on',
              roundedSelection: false,
              scrollBeyondLastLine: false,
              automaticLayout: true,
            }}
          />
        </div>

        {/* Output Panel */}
        <div 
          className="h-full flex flex-col rounded-lg border"
          style={{ 
            backgroundColor: themeConfig.colors.background,
            borderColor: themeConfig.colors.border
          }}
        >
          <div 
            className="p-2 border-b flex items-center"
            style={{ borderColor: themeConfig.colors.border }}
          >
            <Code2 
              size={20} 
              className="mr-2" 
              style={{ color: themeConfig.colors.textSecondary }}
            />
            <span style={{ color: themeConfig.colors.text }}>Preview</span>
          </div>
          <div className="flex-1 overflow-auto">
            {state.error ? (
              <div 
                className="p-4"
                style={{ color: themeConfig.colors.error }}
              >
                {state.error}
              </div>
            ) : (
              <iframe
                srcDoc={state.output}
                title="Preview"
                className="w-full h-full border-0"
                sandbox="allow-scripts allow-modals"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}