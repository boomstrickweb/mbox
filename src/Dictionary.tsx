import React, { useState } from 'react';
import { BookOpen, Search, Volume2, ExternalLink, Loader2, AlertCircle } from 'lucide-react';
import { useTheme } from './hooks/useTheme';

interface Phonetic {
  text: string;
  audio?: string;
}

interface Definition {
  definition: string;
  example?: string;
  synonyms?: string[];
  antonyms?: string[];
}

interface Meaning {
  partOfSpeech: string;
  definitions: Definition[];
  synonyms?: string[];
  antonyms?: string[];
}

interface WordData {
  word: string;
  phonetic?: string;
  phonetics: Phonetic[];
  meanings: Meaning[];
  license?: {
    name: string;
    url: string;
  };
  sourceUrls?: string[];
}

export function Dictionary() {
  const { themeConfig } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [wordData, setWordData] = useState<WordData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  const fetchDefinition = async (word: string) => {
    if (!word.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.trim())}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(`No definition found for "${word}". Please check the spelling and try again.`);
        }
        throw new Error('Failed to fetch definition');
      }

      const data = await response.json();
      setWordData(data[0]);
      
      // Add to search history
      setSearchHistory(prev => {
        const newHistory = [word.toLowerCase(), ...prev.filter(item => item !== word.toLowerCase())];
        return newHistory.slice(0, 10); // Keep only last 10 searches
      });
    } catch (err) {
      console.error('Dictionary error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch definition');
      setWordData(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchDefinition(searchTerm);
  };

  const playAudio = (audioUrl: string) => {
    const audio = new Audio(audioUrl);
    audio.play().catch(err => console.error('Audio playback failed:', err));
  };

  const handleHistoryClick = (word: string) => {
    setSearchTerm(word);
    fetchDefinition(word);
  };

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
      <div className="flex items-center gap-4 mb-6">
        <BookOpen 
          className="w-6 h-6" 
          style={{ color: themeConfig.colors.primary }}
        />
        <h2 
          className="text-2xl font-bold"
          style={{ color: themeConfig.colors.text }}
        >
          Dictionary
        </h2>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="mb-6">
        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Enter a word to look up..."
            className="w-full px-4 py-3 pr-12 rounded-xl border focus:outline-none focus:ring-2 text-lg transition-all duration-300"
            style={{ 
              backgroundColor: themeConfig.colors.background,
              color: themeConfig.colors.text,
              borderColor: themeConfig.colors.border,
              '--tw-ring-color': themeConfig.colors.primary
            }}
          />
          <button
            type="submit"
            disabled={isLoading || !searchTerm.trim()}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:opacity-80 disabled:opacity-50 transition-all duration-300"
            style={{ color: themeConfig.colors.textSecondary }}
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Search size={20} />
            )}
          </button>
        </div>
      </form>

      {/* Search History */}
      {searchHistory.length > 0 && !wordData && !isLoading && (
        <div className="mb-6">
          <h3 
            className="text-sm font-medium mb-2"
            style={{ color: themeConfig.colors.textSecondary }}
          >
            Recent Searches
          </h3>
          <div className="flex flex-wrap gap-2">
            {searchHistory.map((word, index) => (
              <button
                key={index}
                onClick={() => handleHistoryClick(word)}
                className="px-3 py-1 text-sm rounded-full hover:opacity-80 transition-all duration-300"
                style={{ 
                  backgroundColor: themeConfig.colors.hover,
                  color: themeConfig.colors.textSecondary
                }}
              >
                {word}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div 
          className="mb-6 p-4 rounded-lg flex items-start gap-3"
          style={{ 
            backgroundColor: themeConfig.colors.error + '20',
            color: themeConfig.colors.error,
            border: `1px solid ${themeConfig.colors.error}40`
          }}
        >
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto">
        {wordData ? (
          <div className="space-y-6">
            {/* Word Header */}
            <div 
              className="rounded-xl p-6"
              style={{ 
                backgroundColor: themeConfig.colors.background,
                border: `1px solid ${themeConfig.colors.border}`
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <h1 
                  className="text-3xl font-bold capitalize"
                  style={{ color: themeConfig.colors.text }}
                >
                  {wordData.word}
                </h1>
                {wordData.sourceUrls && wordData.sourceUrls.length > 0 && (
                  <a
                    href={wordData.sourceUrls[0]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm hover:opacity-80 transition-all duration-300"
                    style={{ color: themeConfig.colors.primary }}
                  >
                    <ExternalLink size={16} />
                    <span>Source</span>
                  </a>
                )}
              </div>

              {/* Phonetics */}
              {wordData.phonetics.length > 0 && (
                <div className="space-y-2">
                  {wordData.phonetics.map((phonetic, index) => (
                    <div key={index} className="flex items-center gap-3">
                      {phonetic.text && (
                        <span 
                          className="text-lg font-mono"
                          style={{ color: themeConfig.colors.textSecondary }}
                        >
                          {phonetic.text}
                        </span>
                      )}
                      {phonetic.audio && (
                        <button
                          onClick={() => playAudio(phonetic.audio!)}
                          className="p-2 rounded-full hover:opacity-80 transition-all duration-300"
                          style={{ 
                            backgroundColor: themeConfig.colors.primary + '20',
                            color: themeConfig.colors.primary
                          }}
                          title="Play pronunciation"
                        >
                          <Volume2 size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Meanings */}
            <div className="space-y-4">
              {wordData.meanings.map((meaning, meaningIndex) => (
                <div 
                  key={meaningIndex} 
                  className="rounded-xl p-6"
                  style={{ 
                    backgroundColor: themeConfig.colors.background,
                    border: `1px solid ${themeConfig.colors.border}`
                  }}
                >
                  <h3 
                    className="text-xl font-semibold mb-4 capitalize"
                    style={{ color: themeConfig.colors.primary }}
                  >
                    {meaning.partOfSpeech}
                  </h3>

                  {/* Definitions */}
                  <div className="space-y-4">
                    {meaning.definitions.map((definition, defIndex) => (
                      <div 
                        key={defIndex} 
                        className="border-l-4 pl-4"
                        style={{ borderColor: themeConfig.colors.primary + '40' }}
                      >
                        <p 
                          className="mb-2 leading-relaxed"
                          style={{ color: themeConfig.colors.text }}
                        >
                          {definition.definition}
                        </p>
                        
                        {definition.example && (
                          <p 
                            className="italic text-sm mb-2"
                            style={{ color: themeConfig.colors.textSecondary }}
                          >
                            <span className="font-medium">Example:</span> "{definition.example}"
                          </p>
                        )}

                        {definition.synonyms && definition.synonyms.length > 0 && (
                          <div className="mb-2">
                            <span 
                              className="text-sm font-medium"
                              style={{ color: themeConfig.colors.textSecondary }}
                            >
                              Synonyms: 
                            </span>
                            <span 
                              className="text-sm ml-1"
                              style={{ color: themeConfig.colors.primary }}
                            >
                              {definition.synonyms.slice(0, 5).join(', ')}
                            </span>
                          </div>
                        )}

                        {definition.antonyms && definition.antonyms.length > 0 && (
                          <div>
                            <span 
                              className="text-sm font-medium"
                              style={{ color: themeConfig.colors.textSecondary }}
                            >
                              Antonyms: 
                            </span>
                            <span 
                              className="text-sm ml-1"
                              style={{ color: themeConfig.colors.error }}
                            >
                              {definition.antonyms.slice(0, 5).join(', ')}
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Part of Speech Synonyms/Antonyms */}
                  {(meaning.synonyms?.length || meaning.antonyms?.length) && (
                    <div 
                      className="mt-4 pt-4 border-t"
                      style={{ borderColor: themeConfig.colors.border }}
                    >
                      {meaning.synonyms && meaning.synonyms.length > 0 && (
                        <div className="mb-2">
                          <span 
                            className="text-sm font-medium"
                            style={{ color: themeConfig.colors.textSecondary }}
                          >
                            {meaning.partOfSpeech} synonyms: 
                          </span>
                          <span 
                            className="text-sm ml-2"
                            style={{ color: themeConfig.colors.primary }}
                          >
                            {meaning.synonyms.slice(0, 8).join(', ')}
                          </span>
                        </div>
                      )}
                      
                      {meaning.antonyms && meaning.antonyms.length > 0 && (
                        <div>
                          <span 
                            className="text-sm font-medium"
                            style={{ color: themeConfig.colors.textSecondary }}
                          >
                            {meaning.partOfSpeech} antonyms: 
                          </span>
                          <span 
                            className="text-sm ml-2"
                            style={{ color: themeConfig.colors.error }}
                          >
                            {meaning.antonyms.slice(0, 8).join(', ')}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* License */}
            {wordData.license && (
              <div className="text-center text-xs">
                <a
                  href={wordData.license.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:opacity-80 transition-all duration-300"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  {wordData.license.name}
                </a>
              </div>
            )}
          </div>
        ) : !isLoading && !error && (
          <div 
            className="flex flex-col items-center justify-center h-full"
            style={{ color: themeConfig.colors.textSecondary }}
          >
            <BookOpen size={48} className="mb-4 opacity-50" />
            <p className="text-lg text-center">Enter a word to look up its definition</p>
            <p className="text-sm text-center mt-2">
              Get detailed definitions, pronunciations, examples, and more
            </p>
          </div>
        )}
      </div>
    </div>
  );
}