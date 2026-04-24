import React, { useState, useRef } from 'react';
import { Image, Video, Search as SearchIcon, ArrowLeft, Play, Download, X, Music, Mic, StopCircle, Upload, Film, Star, Calendar, Clock, ExternalLink, DollarSign, Globe, Users, Award } from 'lucide-react';
import { useReactMediaRecorder } from 'react-media-recorder';
import { useTheme } from './hooks/useTheme';

type SearchType = 'images' | 'videos' | 'music' | 'movies';

interface Photo {
  id: number;
  width: number;
  height: number;
  url: string;
  photographer: string;
  photographer_url: string;
  photographer_id: number;
  avg_color: string;
  src: {
    original: string;
    large2x: string;
    large: string;
    medium: string;
    small: string;
    portrait: string;
    landscape: string;
    tiny: string;
  };
  liked: boolean;
  alt: string;
}

interface Video {
  id: number;
  width: number;
  height: number;
  url: string;
  image: string;
  duration: number;
  user: {
    id: number;
    name: string;
    url: string;
  };
  video_files: {
    id: number;
    quality: string;
    file_type: string;
    width: number;
    height: number;
    link: string;
  }[];
}

interface Movie {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  adult: boolean;
  genre_ids: number[];
  original_language: string;
  video: boolean;
}

interface MovieDetails {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  runtime: number | null;
  budget: number;
  revenue: number;
  status: string;
  tagline: string;
  homepage: string;
  imdb_id: string | null;
  genres: Array<{
    id: number;
    name: string;
  }>;
  production_companies: Array<{
    id: number;
    name: string;
    logo_path: string | null;
    origin_country: string;
  }>;
  production_countries: Array<{
    iso_3166_1: string;
    name: string;
  }>;
  spoken_languages: Array<{
    english_name: string;
    iso_639_1: string;
    name: string;
  }>;
}

interface MusicRecognitionResult {
  status: string;
  result?: {
    title: string;
    artist: string;
    album: string;
    release_date: string;
    apple_music?: {
      url: string;
    };
    spotify?: {
      url: string;
    };
  };
}

const PEXELS_API_KEY = 'Ee5iL8mmVy12yC0wEsktulXgkgiagzGwohyILB2XeotP6t9bjAJ3TtKD';
const TMDB_API_KEY = '5b5770144c7112af1b3d0a1fcf0a9c46';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

export function Search() {
  const { themeConfig } = useTheme();
  const [searchType, setSearchType] = useState<SearchType>('images');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [selectedMovie, setSelectedMovie] = useState<MovieDetails | null>(null);
  const [musicResult, setMusicResult] = useState<MusicRecognitionResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { status, startRecording, stopRecording } = useReactMediaRecorder({
    audio: true,
    onStop: (_, blob) => {
      if (blob) {
        handleMusicRecognition(blob);
      }
    }
  });

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setIsLoading(true);
    setError(null);
    setSelectedPhoto(null);
    setSelectedVideo(null);
    setSelectedMovie(null);

    try {
      if (searchType === 'images') {
        const response = await fetch(
          `https://api.pexels.com/v1/search?query=${encodeURIComponent(searchTerm)}&per_page=20`,
          {
            headers: {
              Authorization: PEXELS_API_KEY
            }
          }
        );
        const data = await response.json();
        setPhotos(data.photos || []);
        setVideos([]);
        setMovies([]);
      } else if (searchType === 'videos') {
        const response = await fetch(
          `https://api.pexels.com/videos/search?query=${encodeURIComponent(searchTerm)}&per_page=20`,
          {
            headers: {
              Authorization: PEXELS_API_KEY
            }
          }
        );
        const data = await response.json();
        setVideos(data.videos || []);
        setPhotos([]);
        setMovies([]);
      } else if (searchType === 'movies') {
        const response = await fetch(
          `${TMDB_BASE_URL}/search/movie?query=${encodeURIComponent(searchTerm)}&api_key=${TMDB_API_KEY}&language=en-US&page=1&include_adult=false`
        );
        
        if (!response.ok) {
          throw new Error('Failed to search movies');
        }
        
        const data = await response.json();
        setMovies(data.results || []);
        setPhotos([]);
        setVideos([]);
      }
    } catch (err) {
      console.error('Search error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred during search');
      setPhotos([]);
      setVideos([]);
      setMovies([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMovieDetails = async (movieId: number) => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `${TMDB_BASE_URL}/movie/${movieId}?api_key=${TMDB_API_KEY}&language=en-US`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch movie details');
      }
      
      const movieDetails = await response.json();
      setSelectedMovie(movieDetails);
    } catch (err) {
      console.error('Movie details error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch movie details');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMusicRecognition = async (audioBlob: Blob) => {
    setIsLoading(true);
    setError(null);
    setMusicResult(null);

    const formData = new FormData();
    formData.append('api_token', '2b245cd2556b05713ba8ce32224b7e6a');
    formData.append('file', audioBlob);
    formData.append('return', 'apple_music,spotify');

    try {
      const response = await fetch('https://api.audd.io/', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to recognize music');
      }

      const result = await response.json();
      setMusicResult(result);
    } catch (err) {
      console.error('Music recognition error:', err);
      setError(err instanceof Error ? err.message : 'Failed to recognize music');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleMusicRecognition(file);
    }
  };

  const handleDownload = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Download error:', error);
    }
  };

  const formatRuntime = (minutes: number | null) => {
    if (!minutes) return 'N/A';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const formatCurrency = (amount: number) => {
    if (amount === 0) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 8) return themeConfig.colors.success;
    if (rating >= 6) return themeConfig.colors.warning;
    if (rating >= 4) return themeConfig.colors.error;
    return themeConfig.colors.textSecondary;
  };

  const getRatingStars = (rating: number) => {
    const stars = Math.round(rating / 2);
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={16}
        className={i < stars ? 'fill-current' : ''}
        style={{ color: i < stars ? themeConfig.colors.warning : themeConfig.colors.textSecondary }}
      />
    ));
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
        <div className="flex items-center gap-2 sm:gap-4">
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
            className="text-xl sm:text-2xl font-bold"
            style={{ color: themeConfig.colors.text }}
          >
            Search
          </h2>
        </div>
      </div>

      {/* Search Type Selection */}
      <div className="flex flex-wrap gap-2 sm:gap-4 mb-4 sm:mb-6">
        <button
          onClick={() => {
            setSearchType('images');
            setSelectedPhoto(null);
            setSelectedVideo(null);
            setSelectedMovie(null);
            setMusicResult(null);
          }}
          className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-all duration-300 ${
            searchType === 'images'
              ? 'text-white'
              : 'hover:opacity-80'
          }`}
          style={{
            background: searchType === 'images' 
              ? themeConfig.colors.gradient
              : themeConfig.colors.hover,
            color: searchType === 'images' 
              ? 'white'
              : themeConfig.colors.textSecondary,
            boxShadow: searchType === 'images' 
              ? themeConfig.effects.glow
              : 'none'
          }}
        >
          <Image size={18} className="hidden sm:block" />
          <span className="text-sm sm:text-base">Images</span>
        </button>
        <button
          onClick={() => {
            setSearchType('videos');
            setSelectedPhoto(null);
            setSelectedVideo(null);
            setSelectedMovie(null);
            setMusicResult(null);
          }}
          className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-all duration-300 ${
            searchType === 'videos'
              ? 'text-white'
              : 'hover:opacity-80'
          }`}
          style={{
            background: searchType === 'videos' 
              ? themeConfig.colors.gradient
              : themeConfig.colors.hover,
            color: searchType === 'videos' 
              ? 'white'
              : themeConfig.colors.textSecondary,
            boxShadow: searchType === 'videos' 
              ? themeConfig.effects.glow
              : 'none'
          }}
        >
          <Video size={18} className="hidden sm:block" />
          <span className="text-sm sm:text-base">Videos</span>
        </button>
        <button
          onClick={() => {
            setSearchType('movies');
            setSelectedPhoto(null);
            setSelectedVideo(null);
            setSelectedMovie(null);
            setMusicResult(null);
          }}
          className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-all duration-300 ${
            searchType === 'movies'
              ? 'text-white'
              : 'hover:opacity-80'
          }`}
          style={{
            background: searchType === 'movies' 
              ? themeConfig.colors.gradient
              : themeConfig.colors.hover,
            color: searchType === 'movies' 
              ? 'white'
              : themeConfig.colors.textSecondary,
            boxShadow: searchType === 'movies' 
              ? themeConfig.effects.glow
              : 'none'
          }}
        >
          <Film size={18} className="hidden sm:block" />
          <span className="text-sm sm:text-base">Movies</span>
        </button>
        <button
          onClick={() => {
            setSearchType('music');
            setSelectedPhoto(null);
            setSelectedVideo(null);
            setSelectedMovie(null);
            setMusicResult(null);
          }}
          className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-all duration-300 ${
            searchType === 'music'
              ? 'text-white'
              : 'hover:opacity-80'
          }`}
          style={{
            background: searchType === 'music' 
              ? themeConfig.colors.gradient
              : themeConfig.colors.hover,
            color: searchType === 'music' 
              ? 'white'
              : themeConfig.colors.textSecondary,
            boxShadow: searchType === 'music' 
              ? themeConfig.effects.glow
              : 'none'
          }}
        >
          <Music size={18} className="hidden sm:block" />
          <span className="text-sm sm:text-base">Music</span>
        </button>
      </div>

      {/* Search Bar or Music Recognition Controls */}
      {searchType !== 'music' ? (
        <form onSubmit={handleSearch} className="mb-4 sm:mb-6">
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={`Search ${searchType}...`}
              className="w-full px-4 py-2 pr-10 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
              style={{ 
                backgroundColor: themeConfig.colors.background,
                color: themeConfig.colors.text,
                borderColor: themeConfig.colors.border,
                '--tw-ring-color': themeConfig.colors.primary
              }}
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 hover:opacity-80 transition-all duration-300"
              style={{ color: themeConfig.colors.textSecondary }}
            >
              <SearchIcon size={20} />
            </button>
          </div>
        </form>
      ) : (
        <div className="mb-4 sm:mb-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
            <button
              onClick={status === 'recording' ? stopRecording : startRecording}
              className={`w-full sm:flex-1 px-4 py-2 rounded-lg flex items-center justify-center gap-2 text-white transition-all duration-300 ${
                status === 'recording'
                  ? 'hover:opacity-90'
                  : 'hover:opacity-90'
              }`}
              style={{ 
                backgroundColor: status === 'recording' ? themeConfig.colors.error : themeConfig.colors.primary,
                boxShadow: themeConfig.effects.glow
              }}
            >
              {status === 'recording' ? (
                <>
                  <StopCircle size={20} />
                  <span className="text-sm sm:text-base">Stop Recording</span>
                </>
              ) : (
                <>
                  <Mic size={20} />
                  <span className="text-sm sm:text-base">Start Recording</span>
                </>
              )}
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="audio/*"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full sm:w-auto px-4 py-2 rounded-lg hover:opacity-80 flex items-center justify-center gap-2 transition-all duration-300"
              style={{ 
                backgroundColor: themeConfig.colors.hover,
                color: themeConfig.colors.textSecondary
              }}
            >
              <Upload size={20} />
              <span className="text-sm sm:text-base">Upload Audio</span>
            </button>
          </div>
          {status === 'recording' && (
            <div className="flex justify-center">
              <div 
                className="w-4 h-4 rounded-full animate-pulse"
                style={{ backgroundColor: themeConfig.colors.error }}
              />
            </div>
          )}
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center my-4">
          <div 
            className="animate-spin rounded-full h-8 w-8 border-b-2"
            style={{ borderColor: themeConfig.colors.primary }}
          />
        </div>
      )}

      {/* Error State */}
      {error && (
        <div 
          className="text-center my-4 px-4 py-3 rounded-lg"
          style={{ 
            backgroundColor: themeConfig.colors.error + '20',
            color: themeConfig.colors.error,
            border: `1px solid ${themeConfig.colors.error}40`
          }}
        >
          {error}
        </div>
      )}

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto">
        {searchType === 'images' && (
          <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {photos.map((photo) => (
              <div key={photo.id} className="relative group overflow-hidden rounded-lg">
                <img
                  src={photo.src.medium}
                  alt={photo.alt}
                  className="w-full h-48 object-cover transform transition-transform cursor-pointer"
                  onClick={() => setSelectedPhoto(photo)}
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-opacity flex items-end justify-between p-4">
                  <p className="text-white opacity-0 group-hover:opacity-100 transition-opacity text-sm line-clamp-1">
                    {photo.photographer}
                  </p>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownload(photo.src.original, `photo-${photo.id}.jpg`);
                    }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-2 rounded-full text-white hover:opacity-80"
                    style={{ backgroundColor: themeConfig.colors.primary }}
                  >
                    <Download size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {searchType === 'videos' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {videos.map((video) => (
              <div key={video.id} className="relative group rounded-lg overflow-hidden">
                <video
                  poster={video.image}
                  className="w-full aspect-video object-cover cursor-pointer"
                  onClick={() => setSelectedVideo(video)}
                >
                  {video.video_files.map((file) => (
                    <source key={file.id} src={file.link} type={file.file_type} />
                  ))}
                </video>
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-opacity flex items-center justify-center">
                  <button
                    onClick={() => setSelectedVideo(video)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Play size={48} className="text-white" />
                  </button>
                </div>
                <button
                  onClick={() => {
                    const videoFile = video.video_files[0];
                    handleDownload(videoFile.link, `video-${video.id}.mp4`);
                  }}
                  className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity p-2 rounded-full text-white hover:opacity-80"
                  style={{ backgroundColor: themeConfig.colors.primary }}
                >
                  <Download size={20} />
                </button>
              </div>
            ))}
          </div>
        )}

        {searchType === 'movies' && (
          <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {movies.map((movie) => (
              <div
                key={movie.id}
                className="group cursor-pointer rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                style={{ 
                  backgroundColor: themeConfig.colors.background,
                  border: `1px solid ${themeConfig.colors.border}`
                }}
                onClick={() => fetchMovieDetails(movie.id)}
              >
                <div className="relative aspect-[2/3] overflow-hidden">
                  {movie.poster_path ? (
                    <img
                      src={`${TMDB_IMAGE_BASE_URL}/w500${movie.poster_path}`}
                      alt={movie.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div 
                      className="w-full h-full flex items-center justify-center"
                      style={{ backgroundColor: themeConfig.colors.hover }}
                    >
                      <Film 
                        size={48} 
                        style={{ color: themeConfig.colors.textSecondary }}
                      />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-opacity flex items-center justify-center">
                    <Play size={32} className="text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  {movie.vote_average > 0 && (
                    <div className="absolute top-2 right-2 bg-black bg-opacity-75 rounded-full px-2 py-1 flex items-center gap-1">
                      <Star 
                        size={12} 
                        className="fill-current"
                        style={{ color: themeConfig.colors.warning }}
                      />
                      <span className="text-white text-xs font-medium">
                        {movie.vote_average.toFixed(1)}
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <h3 
                    className="font-semibold text-sm line-clamp-2 mb-1"
                    style={{ color: themeConfig.colors.text }}
                  >
                    {movie.title}
                  </h3>
                  {movie.release_date && (
                    <div 
                      className="flex items-center gap-1 text-xs"
                      style={{ color: themeConfig.colors.textSecondary }}
                    >
                      <Calendar size={12} />
                      <span>{new Date(movie.release_date).getFullYear()}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {searchType === 'music' && musicResult && (
          <div 
            className="rounded-lg p-4 sm:p-6"
            style={{ 
              backgroundColor: themeConfig.colors.background,
              border: `1px solid ${themeConfig.colors.border}`
            }}
          >
            {musicResult.result ? (
              <>
                <h3 
                  className="text-lg sm:text-xl font-bold mb-4"
                  style={{ color: themeConfig.colors.text }}
                >
                  Music Recognition Result
                </h3>
                <div className="space-y-2">
                  <p 
                    className="text-sm sm:text-base"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    <span className="font-semibold">Title:</span> {musicResult.result.title}
                  </p>
                  <p 
                    className="text-sm sm:text-base"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    <span className="font-semibold">Artist:</span> {musicResult.result.artist}
                  </p>
                  <p 
                    className="text-sm sm:text-base"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    <span className="font-semibold">Album:</span> {musicResult.result.album}
                  </p>
                  <p 
                    className="text-sm sm:text-base"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    <span className="font-semibold">Release Date:</span> {musicResult.result.release_date}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 mt-4">
                    {musicResult.result.apple_music?.url && (
                      <a
                        href={musicResult.result.apple_music.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-900 flex items-center justify-center gap-2 transition-all duration-300"
                      >
                        Open in Apple Music
                      </a>
                    )}
                    {musicResult.result.spotify?.url && (
                      <a
                        href={musicResult.result.spotify.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto px-4 py-2 text-white rounded-lg hover:opacity-90 flex items-center justify-center gap-2 transition-all duration-300"
                        style={{ backgroundColor: themeConfig.colors.primary }}
                      >
                        Open in Spotify
                      </a>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <p style={{ color: themeConfig.colors.textSecondary }}>
                No music was recognized. Please try again.
              </p>
            )}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !photos.length && !videos.length && !movies.length && !musicResult && (
          <div 
            className="flex flex-col items-center justify-center h-full p-4 text-center"
            style={{ color: themeConfig.colors.textSecondary }}
          >
            {searchType === 'music' ? (
              <>
                <Music size={48} className="mb-4 opacity-50" />
                <p className="text-sm sm:text-lg">Record or upload audio to recognize music</p>
              </>
            ) : searchType === 'movies' ? (
              <>
                <Film size={48} className="mb-4 opacity-50" />
                <p className="text-sm sm:text-lg">Search for movies to get started</p>
              </>
            ) : (
              <>
                <SearchIcon size={48} className="mb-4 opacity-50" />
                <p className="text-sm sm:text-lg">Search for {searchType} to get started</p>
              </>
            )}
          </div>
        )}
      </div>

      {/* Image Preview Modal */}
      {selectedPhoto && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div 
            className="relative max-w-4xl w-full rounded-lg overflow-hidden"
            style={{ 
              backgroundColor: themeConfig.colors.surface,
              border: `1px solid ${themeConfig.colors.border}`
            }}
          >
            <div className="absolute top-4 right-4 z-10 flex gap-2">
              <button
                onClick={() => handleDownload(selectedPhoto.src.original, `photo-${selectedPhoto.id}.jpg`)}
                className="p-2 rounded-full text-white hover:opacity-80 transition-all duration-300"
                style={{ backgroundColor: themeConfig.colors.primary }}
              >
                <Download size={20} />
              </button>
              <button
                onClick={() => setSelectedPhoto(null)}
                className="p-2 rounded-full text-white hover:opacity-80 transition-all duration-300"
                style={{ backgroundColor: themeConfig.colors.hover }}
              >
                <X size={20} />
              </button>
            </div>
            <img
              src={selectedPhoto.src.large}
              alt={selectedPhoto.alt}
              className="w-full h-auto"
            />
            <div className="p-4">
              <p 
                className="text-sm sm:text-base"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                Photo by {selectedPhoto.photographer}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Video Preview Modal */}
      {selectedVideo && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div 
            className="relative max-w-4xl w-full rounded-lg overflow-hidden"
            style={{ 
              backgroundColor: themeConfig.colors.surface,
              border: `1px solid ${themeConfig.colors.border}`
            }}
          >
            <div className="absolute top-4 right-4 z-10 flex gap-2">
              <button
                onClick={() => {
                  const videoFile = selectedVideo.video_files[0];
                  handleDownload(videoFile.link, `video-${selectedVideo.id}.mp4`);
                }}
                className="p-2 rounded-full text-white hover:opacity-80 transition-all duration-300"
                style={{ backgroundColor: themeConfig.colors.primary }}
              >
                <Download size={20} />
              </button>
              <button
                onClick={() => setSelectedVideo(null)}
                className="p-2 rounded-full text-white hover:opacity-80 transition-all duration-300"
                style={{ backgroundColor: themeConfig.colors.hover }}
              >
                <X size={20} />
              </button>
            </div>
            <video
              controls
              autoPlay
              className="w-full aspect-video"
            >
              {selectedVideo.video_files.map((file) => (
                <source key={file.id} src={file.link} type={file.file_type} />
              ))}
            </video>
            <div className="p-4">
              <p 
                className="text-sm sm:text-base"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                Video by {selectedVideo.user.name}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Movie Details Modal - Enhanced with theme */}
      {selectedMovie && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center p-2 sm:p-4 z-50 overflow-y-auto">
          <div 
            className="relative max-w-6xl w-full rounded-xl overflow-hidden my-4 max-h-[95vh] overflow-y-auto"
            style={{ 
              backgroundColor: themeConfig.colors.surface,
              border: `1px solid ${themeConfig.colors.border}`,
              boxShadow: themeConfig.colors.shadow
            }}
          >
            {/* Close Button */}
            <button
              onClick={() => setSelectedMovie(null)}
              className="absolute top-4 right-4 z-20 p-2 bg-black bg-opacity-50 rounded-full text-white hover:bg-opacity-75 transition-all"
            >
              <X size={24} />
            </button>

            {/* Hero Section with Backdrop */}
            <div className="relative">
              {selectedMovie.backdrop_path ? (
                <div className="relative h-48 sm:h-64 lg:h-80 overflow-hidden">
                  <img
                    src={`${TMDB_IMAGE_BASE_URL}/w1280${selectedMovie.backdrop_path}`}
                    alt={selectedMovie.title}
                    className="w-full h-full object-cover"
                  />
                  <div 
                    className="absolute inset-0"
                    style={{ 
                      background: `linear-gradient(to top, ${themeConfig.colors.surface} 0%, transparent 70%)`
                    }}
                  />
                </div>
              ) : (
                <div 
                  className="h-48 sm:h-64 lg:h-80"
                  style={{ 
                    background: `linear-gradient(135deg, ${themeConfig.colors.primary}40, ${themeConfig.colors.accent}40)`
                  }}
                />
              )}

              {/* Movie Title Overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 lg:p-8">
                <h1 
                  className="text-2xl sm:text-3xl lg:text-5xl font-bold mb-2 leading-tight"
                  style={{ color: themeConfig.colors.text }}
                >
                  {selectedMovie.title}
                </h1>
                {selectedMovie.tagline && (
                  <p 
                    className="text-lg sm:text-xl italic font-light"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    {selectedMovie.tagline}
                  </p>
                )}
              </div>
            </div>

            {/* Content Section */}
            <div className="p-4 sm:p-6 lg:p-8">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                {/* Left Column - Poster and Quick Info */}
                <div className="lg:col-span-1">
                  {/* Poster */}
                  <div className="mb-6">
                    {selectedMovie.poster_path ? (
                      <img
                        src={`${TMDB_IMAGE_BASE_URL}/w500${selectedMovie.poster_path}`}
                        alt={selectedMovie.title}
                        className="w-full max-w-sm mx-auto lg:mx-0 rounded-lg shadow-2xl"
                      />
                    ) : (
                      <div 
                        className="w-full max-w-sm mx-auto lg:mx-0 aspect-[2/3] rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: themeConfig.colors.hover }}
                      >
                        <Film 
                          size={64} 
                          style={{ color: themeConfig.colors.textSecondary }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Quick Stats */}
                  <div 
                    className="rounded-lg p-4 space-y-4"
                    style={{ 
                      backgroundColor: themeConfig.colors.background,
                      border: `1px solid ${themeConfig.colors.border}`
                    }}
                  >
                    <h3 
                      className="text-lg font-semibold mb-3"
                      style={{ color: themeConfig.colors.text }}
                    >
                      Movie Details
                    </h3>
                    
                    {/* Rating */}
                    {selectedMovie.vote_average > 0 && (
                      <div className="flex items-center justify-between">
                        <span style={{ color: themeConfig.colors.textSecondary }}>Rating</span>
                        <div className="flex items-center gap-2">
                          <div className="flex">{getRatingStars(selectedMovie.vote_average)}</div>
                          <span 
                            className="font-bold"
                            style={{ color: getRatingColor(selectedMovie.vote_average) }}
                          >
                            {selectedMovie.vote_average.toFixed(1)}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Release Date */}
                    {selectedMovie.release_date && (
                      <div className="flex items-center justify-between">
                        <span style={{ color: themeConfig.colors.textSecondary }}>Release Date</span>
                        <span style={{ color: themeConfig.colors.text }}>
                          {new Date(selectedMovie.release_date).toLocaleDateString()}
                        </span>
                      </div>
                    )}

                    {/* Runtime */}
                    {selectedMovie.runtime && (
                      <div className="flex items-center justify-between">
                        <span style={{ color: themeConfig.colors.textSecondary }}>Runtime</span>
                        <span style={{ color: themeConfig.colors.text }}>{formatRuntime(selectedMovie.runtime)}</span>
                      </div>
                    )}

                    {/* Status */}
                    <div className="flex items-center justify-between">
                      <span style={{ color: themeConfig.colors.textSecondary }}>Status</span>
                      <span style={{ color: themeConfig.colors.text }}>{selectedMovie.status}</span>
                    </div>

                    {/* Budget */}
                    {selectedMovie.budget > 0 && (
                      <div className="flex items-center justify-between">
                        <span style={{ color: themeConfig.colors.textSecondary }}>Budget</span>
                        <span style={{ color: themeConfig.colors.text }}>{formatCurrency(selectedMovie.budget)}</span>
                      </div>
                    )}

                    {/* Revenue */}
                    {selectedMovie.revenue > 0 && (
                      <div className="flex items-center justify-between">
                        <span style={{ color: themeConfig.colors.textSecondary }}>Revenue</span>
                        <span style={{ color: themeConfig.colors.text }}>{formatCurrency(selectedMovie.revenue)}</span>
                      </div>
                    )}
                  </div>

                  {/* External Links */}
                  <div className="mt-6 space-y-3">
                    {selectedMovie.homepage && (
                      <a
                        href={selectedMovie.homepage}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full px-4 py-3 text-white rounded-lg hover:opacity-90 flex items-center justify-center gap-2 transition-all duration-300"
                        style={{ backgroundColor: themeConfig.colors.accent }}
                      >
                        <Globe size={18} />
                        Official Website
                      </a>
                    )}
                    {selectedMovie.imdb_id && (
                      <a
                        href={`https://www.imdb.com/title/${selectedMovie.imdb_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full px-4 py-3 text-white rounded-lg hover:opacity-90 flex items-center justify-center gap-2 transition-all duration-300"
                        style={{ backgroundColor: themeConfig.colors.warning }}
                      >
                        <Award size={18} />
                        View on IMDb
                      </a>
                    )}
                  </div>
                </div>

                {/* Right Column - Main Content */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Genres */}
                  {selectedMovie.genres && selectedMovie.genres.length > 0 && (
                    <div>
                      <h3 
                        className="text-xl font-semibold mb-3"
                        style={{ color: themeConfig.colors.text }}
                      >
                        Genres
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedMovie.genres.map((genre) => (
                          <span
                            key={genre.id}
                            className="px-3 py-1 text-white rounded-full text-sm font-medium"
                            style={{ backgroundColor: themeConfig.colors.primary }}
                          >
                            {genre.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Overview */}
                  {selectedMovie.overview && (
                    <div>
                      <h3 
                        className="text-xl font-semibold mb-3"
                        style={{ color: themeConfig.colors.text }}
                      >
                        Overview
                      </h3>
                      <p 
                        className="leading-relaxed text-base lg:text-lg"
                        style={{ color: themeConfig.colors.textSecondary }}
                      >
                        {selectedMovie.overview}
                      </p>
                    </div>
                  )}

                  {/* Production Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {/* Languages */}
                    {selectedMovie.spoken_languages && selectedMovie.spoken_languages.length > 0 && (
                      <div>
                        <h4 
                          className="text-lg font-semibold mb-2"
                          style={{ color: themeConfig.colors.text }}
                        >
                          Languages
                        </h4>
                        <div className="space-y-1">
                          {selectedMovie.spoken_languages.map((lang, index) => (
                            <span 
                              key={index} 
                              className="block"
                              style={{ color: themeConfig.colors.textSecondary }}
                            >
                              {lang.english_name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Countries */}
                    {selectedMovie.production_countries && selectedMovie.production_countries.length > 0 && (
                      <div>
                        <h4 
                          className="text-lg font-semibold mb-2"
                          style={{ color: themeConfig.colors.text }}
                        >
                          Production Countries
                        </h4>
                        <div className="space-y-1">
                          {selectedMovie.production_countries.map((country, index) => (
                            <span 
                              key={index} 
                              className="block"
                              style={{ color: themeConfig.colors.textSecondary }}
                            >
                              {country.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Production Companies */}
                  {selectedMovie.production_companies && selectedMovie.production_companies.length > 0 && (
                    <div>
                      <h3 
                        className="text-xl font-semibold mb-4"
                        style={{ color: themeConfig.colors.text }}
                      >
                        Production Companies
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {selectedMovie.production_companies.map((company) => (
                          <div 
                            key={company.id} 
                            className="rounded-lg p-4 flex items-center gap-3"
                            style={{ 
                              backgroundColor: themeConfig.colors.background,
                              border: `1px solid ${themeConfig.colors.border}`
                            }}
                          >
                            {company.logo_path ? (
                              <img
                                src={`${TMDB_IMAGE_BASE_URL}/w92${company.logo_path}`}
                                alt={company.name}
                                className="h-8 w-auto object-contain"
                              />
                            ) : (
                              <Users 
                                size={24} 
                                style={{ color: themeConfig.colors.textSecondary }}
                              />
                            )}
                            <div>
                              <p 
                                className="font-medium"
                                style={{ color: themeConfig.colors.text }}
                              >
                                {company.name}
                              </p>
                              <p 
                                className="text-sm"
                                style={{ color: themeConfig.colors.textSecondary }}
                              >
                                {company.origin_country}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}