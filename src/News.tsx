import React, { useState, useEffect } from 'react';
import { Newspaper, Clock, ExternalLink, RefreshCw, Globe, Users, Cpu, DollarSign, Heart, Trophy, Star, Shirt } from 'lucide-react';
import { useTheme } from './hooks/useTheme';

type NewsCategory = 'global' | 'entertainment' | 'politics' | 'technology' | 'finance' | 'lifestyle' | 'sports' | 'fashion';

interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
  description: string;
  thumbnail?: string;
  content?: string;
  author?: string;
}

interface RSSResponse {
  status: string;
  feed: {
    title: string;
    description: string;
    link: string;
    image: string;
  };
  items: NewsItem[];
}

const newsCategories = [
  { id: 'global', label: 'Global', icon: Globe },
  { id: 'entertainment', label: 'Entertainment', icon: Star },
  { id: 'politics', label: 'Politics', icon: Users },
  { id: 'technology', label: 'Technology', icon: Cpu },
  { id: 'finance', label: 'Finance', icon: DollarSign },
  { id: 'lifestyle', label: 'Lifestyle', icon: Heart },
  { id: 'sports', label: 'Sports', icon: Trophy },
  { id: 'fashion', label: 'Fashion', icon: Shirt },
];

const rssFeeds = {
  global: [
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ffeeds.bbci.co.uk%2Fnews%2Frss.xml',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.nytimes.com%2Fservices%2Fxml%2Frss%2Fnyt%2FHomePage.xml',
     'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ffeeds.nbcnews.com%2Fnbcnews%2Fpublic%2Fnews',
     'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.cnbc.com%2Fid%2F100727362%2Fdevice%2Frss%2Frss.html',
     'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fabcnews.go.com%2Fabcnews%2Finternationalheadlines'
  ],
  entertainment: [
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.tmz.com%2Frss.xml',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.etonline.com%2Fnews%2Frss',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.usmagazine.com%2Ffeed%2F',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fsoapdirt.com%2Ffeed%2F',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fthehusbandblog.com%2Ffeed%2F'
  ],
  politics: [
     'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fhotair.com%2Ffeed%2F',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.realclearpolitics.com%2Findex.xml',
     'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.nationalreview.com%2Ffeed%2F',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fforeignpolicy.com%2Ffeed%2F',
     'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fmoxie.foxnews.com%2Fgoogle-publisher%2Fpolitics.xml' 
  ],
  technology: [
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ftechcrunch.com%2Ffeed%2F',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fgizmodo.com%2Frss',
    'https://api.rss2json.com/v1/api.json?rss_url=http%3A%2F%2Ffeeds.arstechnica.com%2Farstechnica%2Findex',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.wired.com%2Ffeed%2Frss',
     ' https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.spyopinion.com%2Ffeed%2F'
  ],
  finance: [
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.cnbc.com%2Fid%2F100003114%2Fdevice%2Frss%2Frss.html',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ffeeds.finance.yahoo.com%2Frss%2F2.0%2Fheadline%3Fs%3Dyhoo',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.ft.com%2Frss%2Fhome&api_key=oueinme6avulq4k0ogp80kmp3eqdevo72bbpbl2l',
     'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fbankpediaa.com%2Ffeed%2F&api_key=oueinme6avulq4k0ogp80kmp3eqdevo72bbpbl2l',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ffortune.com%2Ffeed%2Ffortune-feeds%2F%3Fid%3D3230629&api_key=oueinme6avulq4k0ogp80kmp3eqdevo72bbpbl2l'
  ],
  lifestyle: [
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.apartmenttherapy.com%2Fmain.rss',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ffeeds.feedburner.com%2Fblogspot%2FbboSV&api_key=oueinme6avulq4k0ogp80kmp3eqdevo72bbpbl2l',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ffeeds.feedburner.com%2FTheblondeabroad%2FScWo&api_key=oueinme6avulq4k0ogp80kmp3eqdevo72bbpbl2l',
     'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fonbetterliving.com%2Ffeed%2F&api_key=oueinme6avulq4k0ogp80kmp3eqdevo72bbpbl2l',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fgoop.com%2Ffeed%2F&api_key=oueinme6avulq4k0ogp80kmp3eqdevo72bbpbl2l'
  ],
  sports: [
     'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.essentiallysports.com%2Ffeed%2F&api_key=oueinme6avulq4k0ogp80kmp3eqdevo72bbpbl2l',
     'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fsuperwestsports.com%2Ffeed%2F&api_key=oueinme6avulq4k0ogp80kmp3eqdevo72bbpbl2l',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.sportsnet.ca%2Ffeed%2F&api_key=oueinme6avulq4k0ogp80kmp3eqdevo72bbpbl2l',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fsportscrunch.in%2Ffeed%2F&api_key=oueinme6avulq4k0ogp80kmp3eqdevo72bbpbl2l',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.90min.com%2Fposts.rss',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.soccernews.com%2Ffeed%2F',
     'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.caughtoffside.com%2Ffeed%2F',
     'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fdasfootball.com%2Ffeed%2F'
  ],
  fashion: [
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fjuliaberolzheimer.com%2Ffeed%2F',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.the-atlantic-pacific.com%2Ffeed%2F',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ffashionbombdaily.com%2Ffeed%2F',
    'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fsincerelyjules.com%2Ffeed%2F'
  ]
};

export function News() {
  const { themeConfig } = useTheme();
  const [activeCategory, setActiveCategory] = useState<NewsCategory>('global');
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<NewsItem | null>(null);

  const fetchNews = async (category: NewsCategory) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const feeds = rssFeeds[category];
      const allItems: NewsItem[] = [];

      for (const feedUrl of feeds) {
        try {
          const response = await fetch(feedUrl);
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          
          const data: RSSResponse = await response.json();
          
          if (data.status === 'ok' && data.items) {
            allItems.push(...data.items);
          }
        } catch (feedError) {
          console.error(`Error fetching feed ${feedUrl}:`, feedError);
        }
      }

      // Sort by publication date (newest first)
      allItems.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());
      
      // Remove duplicates based on title
      const uniqueItems = allItems.filter((item, index, self) => 
        index === self.findIndex(t => t.title === item.title)
      );

      setNewsItems(uniqueItems.slice(0, 50)); // Limit to 50 items
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Error fetching news:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch news');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNews(activeCategory);
    
    // Set up auto-refresh every 5 minutes
    const interval = setInterval(() => {
      fetchNews(activeCategory);
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [activeCategory]);

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return dateString;
    }
  };

  const stripHtml = (html: string) => {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };

  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.substr(0, maxLength) + '...';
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
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Newspaper 
            className="w-6 h-6" 
            style={{ color: themeConfig.colors.primary }}
          />
          <h2 
            className="text-2xl font-bold"
            style={{ color: themeConfig.colors.text }}
          >
            News
          </h2>
        </div>
        <div className="flex items-center gap-4">
          {lastUpdated && (
            <div 
              className="flex items-center gap-2 text-sm"
              style={{ color: themeConfig.colors.textSecondary }}
            >
              <Clock size={16} />
              <span>Updated: {formatDate(lastUpdated.toISOString())}</span>
            </div>
          )}
          <button
            onClick={() => fetchNews(activeCategory)}
            disabled={isLoading}
            className="p-2 rounded-lg text-white hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
            style={{ 
              background: themeConfig.colors.gradient,
              boxShadow: themeConfig.effects.glow
            }}
            title="Refresh News"
          >
            <RefreshCw size={20} className={isLoading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {newsCategories.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveCategory(id as NewsCategory)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 ${
              activeCategory === id
                ? 'text-white'
                : 'hover:opacity-80'
            }`}
            style={{
              background: activeCategory === id 
                ? themeConfig.colors.gradient
                : themeConfig.colors.hover,
              color: activeCategory === id 
                ? 'white'
                : themeConfig.colors.textSecondary,
              boxShadow: activeCategory === id 
                ? themeConfig.effects.glow
                : 'none'
            }}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Error State */}
      {error && (
        <div 
          className="mb-4 p-4 rounded-lg"
          style={{ 
            backgroundColor: themeConfig.colors.error + '20',
            color: themeConfig.colors.error,
            border: `1px solid ${themeConfig.colors.error}40`
          }}
        >
          {error}
        </div>
      )}

      {/* Loading State */}
      {isLoading && newsItems.length === 0 && (
        <div className="flex justify-center items-center flex-1">
          <div className="flex items-center gap-3">
            <RefreshCw 
              className="w-6 h-6 animate-spin" 
              style={{ color: themeConfig.colors.primary }}
            />
            <span style={{ color: themeConfig.colors.textSecondary }}>Loading news...</span>
          </div>
        </div>
      )}

      {/* News List */}
      <div className="flex-1 overflow-y-auto">
        <div className="space-y-4">
          {newsItems.map((item, index) => (
            <div
              key={index}
              className="rounded-lg p-4 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer"
              style={{ 
                backgroundColor: themeConfig.colors.background,
                border: `1px solid ${themeConfig.colors.border}`,
                ':hover': { boxShadow: themeConfig.colors.shadow }
              }}
              onClick={() => setSelectedArticle(item)}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = themeConfig.colors.shadow;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div className="flex gap-4">
                {item.thumbnail && (
                  <img
                    src={item.thumbnail}
                    alt=""
                    className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                )}
                <div className="flex-1 min-w-0">
                  <h3 
                    className="text-lg font-semibold mb-2 line-clamp-2"
                    style={{ color: themeConfig.colors.text }}
                  >
                    {item.title}
                  </h3>
                  <p 
                    className="text-sm mb-2 line-clamp-2"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    {truncateText(stripHtml(item.description || ''), 150)}
                  </p>
                  <div className="flex items-center justify-between">
                    <div 
                      className="flex items-center gap-2 text-xs"
                      style={{ color: themeConfig.colors.textSecondary }}
                    >
                      <Clock size={14} />
                      <span>{formatDate(item.pubDate)}</span>
                      {item.author && (
                        <>
                          <span>•</span>
                          <span>{item.author}</span>
                        </>
                      )}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(item.link, '_blank');
                      }}
                      className="flex items-center gap-1 text-sm hover:opacity-80 transition-all duration-300"
                      style={{ color: themeConfig.colors.primary }}
                    >
                      <ExternalLink size={14} />
                      <span>Read more</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {!isLoading && newsItems.length === 0 && !error && (
          <div 
            className="flex flex-col items-center justify-center h-full"
            style={{ color: themeConfig.colors.textSecondary }}
          >
            <Newspaper size={48} className="mb-4 opacity-50" />
            <p className="text-lg">No news available</p>
            <p className="text-sm">Try refreshing or selecting a different category</p>
          </div>
        )}
      </div>

      {/* Article Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div 
            className="rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
            style={{ 
              backgroundColor: themeConfig.colors.surface,
              border: `1px solid ${themeConfig.colors.border}`,
              boxShadow: themeConfig.colors.shadow
            }}
          >
            <div 
              className="p-6 border-b"
              style={{ borderColor: themeConfig.colors.border }}
            >
              <div className="flex items-start justify-between gap-4">
                <h2 
                  className="text-xl font-bold"
                  style={{ color: themeConfig.colors.text }}
                >
                  {selectedArticle.title}
                </h2>
                <button
                  onClick={() => setSelectedArticle(null)}
                  className="p-2 rounded-lg hover:opacity-80 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.hover,
                    color: themeConfig.colors.textSecondary
                  }}
                >
                  ×
                </button>
              </div>
              <div 
                className="flex items-center gap-2 mt-2 text-sm"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                <Clock size={14} />
                <span>{formatDate(selectedArticle.pubDate)}</span>
                {selectedArticle.author && (
                  <>
                    <span>•</span>
                    <span>{selectedArticle.author}</span>
                  </>
                )}
              </div>
            </div>
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {selectedArticle.thumbnail && (
                <img
                  src={selectedArticle.thumbnail}
                  alt=""
                  className="w-full max-h-64 object-cover rounded-lg mb-4"
                />
              )}
              <div className="prose dark:prose-invert max-w-none">
                <p 
                  className="leading-relaxed"
                  style={{ color: themeConfig.colors.text }}
                >
                  {stripHtml(selectedArticle.description || '')}
                </p>
                {selectedArticle.content && (
                  <div 
                    className="mt-4"
                    style={{ color: themeConfig.colors.text }}
                    dangerouslySetInnerHTML={{ __html: selectedArticle.content }}
                  />
                )}
              </div>
            </div>
            <div 
              className="p-6 border-t"
              style={{ borderColor: themeConfig.colors.border }}
            >
              <button
                onClick={() => window.open(selectedArticle.link, '_blank')}
                className="w-full px-4 py-2 text-white rounded-lg hover:opacity-90 flex items-center justify-center gap-2 transition-all duration-300"
                style={{ 
                  background: themeConfig.colors.gradient,
                  boxShadow: themeConfig.effects.glow
                }}
              >
                <ExternalLink size={20} />
                <span>Read Full Article</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}