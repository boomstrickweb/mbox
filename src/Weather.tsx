import React, { useState, useEffect } from 'react';
import { 
  Cloud, 
  Sun, 
  CloudRain, 
  CloudSnow, 
  Wind, 
  Eye, 
  Droplets, 
  Thermometer, 
  MapPin, 
  Search,
  Sunrise,
  Sunset,
  Navigation,
  Gauge,
  Calendar,
  Clock
} from 'lucide-react';
import { useTheme } from './hooks/useTheme';

interface WeatherData {
  location: {
    name: string;
    region: string;
    country: string;
    lat: number;
    lon: number;
    tz_id: string;
    localtime_epoch: number;
    localtime: string;
  };
  current: {
    last_updated_epoch: number;
    last_updated: string;
    temp_c: number;
    temp_f: number;
    is_day: number;
    condition: {
      text: string;
      icon: string;
      code: number;
    };
    wind_mph: number;
    wind_kph: number;
    wind_degree: number;
    wind_dir: string;
    pressure_mb: number;
    pressure_in: number;
    precip_mm: number;
    precip_in: number;
    humidity: number;
    cloud: number;
    feelslike_c: number;
    feelslike_f: number;
    vis_km: number;
    vis_miles: number;
    uv: number;
    gust_mph: number;
    gust_kph: number;
  };
}

interface ForecastData {
  forecast: {
    forecastday: Array<{
      date: string;
      date_epoch: number;
      day: {
        maxtemp_c: number;
        maxtemp_f: number;
        mintemp_c: number;
        mintemp_f: number;
        avgtemp_c: number;
        avgtemp_f: number;
        maxwind_mph: number;
        maxwind_kph: number;
        totalprecip_mm: number;
        totalprecip_in: number;
        totalsnow_cm: number;
        avgvis_km: number;
        avgvis_miles: number;
        avghumidity: number;
        daily_will_it_rain: number;
        daily_chance_of_rain: number;
        daily_will_it_snow: number;
        daily_chance_of_snow: number;
        condition: {
          text: string;
          icon: string;
          code: number;
        };
        uv: number;
      };
      astro: {
        sunrise: string;
        sunset: string;
        moonrise: string;
        moonset: string;
        moon_phase: string;
        moon_illumination: string;
        is_moon_up: number;
        is_sun_up: number;
      };
      hour: Array<{
        time_epoch: number;
        time: string;
        temp_c: number;
        temp_f: number;
        is_day: number;
        condition: {
          text: string;
          icon: string;
          code: number;
        };
        wind_mph: number;
        wind_kph: number;
        wind_degree: number;
        wind_dir: string;
        pressure_mb: number;
        pressure_in: number;
        precip_mm: number;
        precip_in: number;
        humidity: number;
        cloud: number;
        feelslike_c: number;
        feelslike_f: number;
        windchill_c: number;
        windchill_f: number;
        heatindex_c: number;
        heatindex_f: number;
        dewpoint_c: number;
        dewpoint_f: number;
        will_it_rain: number;
        chance_of_rain: number;
        will_it_snow: number;
        chance_of_snow: number;
        vis_km: number;
        vis_miles: number;
        gust_mph: number;
        gust_kph: number;
        uv: number;
      }>;
    }>;
  };
}

const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;
const BASE_URL = 'https://api.weatherapi.com/v1';

export function Weather() {
  const { themeConfig } = useTheme();
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [forecastData, setForecastData] = useState<ForecastData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unit, setUnit] = useState<'C' | 'F'>('C');

  useEffect(() => {
    // Get user's location and fetch weather data
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          fetchWeatherData(`${latitude},${longitude}`);
        },
        () => {
          // Fallback to a default location
          fetchWeatherData('London');
        }
      );
    } else {
      fetchWeatherData('London');
    }
  }, []);

  const fetchWeatherData = async (query: string) => {
    setIsLoading(true);
    setError(null);

    try {
      // Fetch current weather
      const currentResponse = await fetch(
        `${BASE_URL}/current.json?key=${API_KEY}&q=${encodeURIComponent(query)}&aqi=yes`
      );
      
      if (!currentResponse.ok) {
        throw new Error('Failed to fetch weather data');
      }
      
      const currentData = await currentResponse.json();
      setWeatherData(currentData);

      // Fetch forecast data
      const forecastResponse = await fetch(
        `${BASE_URL}/forecast.json?key=${API_KEY}&q=${encodeURIComponent(query)}&days=7&aqi=yes&alerts=yes`
      );
      
      if (forecastResponse.ok) {
        const forecast = await forecastResponse.json();
        setForecastData(forecast);
      }
    } catch (err) {
      console.error('Weather fetch error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch weather data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      fetchWeatherData(searchQuery.trim());
    }
  };

  const getWeatherIcon = (condition: string, isDay: number) => {
    const conditionLower = condition.toLowerCase();
    const iconColor = themeConfig.colors.primary;
    
    if (conditionLower.includes('sunny') || conditionLower.includes('clear')) {
      return isDay ? <Sun className="w-8 h-8" style={{ color: '#fbbf24' }} /> : <Sun className="w-8 h-8" style={{ color: iconColor }} />;
    } else if (conditionLower.includes('rain') || conditionLower.includes('drizzle')) {
      return <CloudRain className="w-8 h-8" style={{ color: iconColor }} />;
    } else if (conditionLower.includes('snow') || conditionLower.includes('blizzard')) {
      return <CloudSnow className="w-8 h-8" style={{ color: iconColor }} />;
    } else if (conditionLower.includes('cloud') || conditionLower.includes('overcast')) {
      return <Cloud className="w-8 h-8" style={{ color: iconColor }} />;
    } else {
      return <Sun className="w-8 h-8" style={{ color: '#fbbf24' }} />;
    }
  };

  const formatTime = (timeString: string) => {
    return new Date(`2000-01-01 ${timeString}`).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getDayName = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString([], { weekday: 'short' });
  };

  if (isLoading && !weatherData) {
    return (
      <div 
        className="flex flex-col h-[calc(100vh-8rem)] rounded-xl shadow-lg p-6"
        style={{ 
          background: themeConfig.colors.gradient,
          boxShadow: themeConfig.colors.shadow
        }}
      >
        <div className="flex items-center justify-center h-full">
          <div className="text-center text-white">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
            <p className="text-lg">Loading weather data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div 
        className="flex flex-col h-[calc(100vh-8rem)] rounded-xl shadow-lg p-6"
        style={{ 
          backgroundColor: themeConfig.colors.error,
          boxShadow: themeConfig.colors.shadow
        }}
      >
        <div className="flex items-center justify-center h-full">
          <div className="text-center text-white">
            <p className="text-lg mb-4">{error}</p>
            <button
              onClick={() => fetchWeatherData('London')}
              className="px-4 py-2 bg-white rounded-lg hover:bg-gray-100 transition-colors"
              style={{ color: themeConfig.colors.error }}
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!weatherData) return null;

  const currentTemp = unit === 'C' ? weatherData.current.temp_c : weatherData.current.temp_f;
  const feelsLike = unit === 'C' ? weatherData.current.feelslike_c : weatherData.current.feelslike_f;

  return (
    <div 
      className="flex flex-col h-[calc(100vh-8rem)] rounded-xl shadow-lg overflow-hidden"
      style={{ 
        background: themeConfig.colors.gradient,
        boxShadow: themeConfig.colors.shadow
      }}
    >
      {/* Header */}
      <div className="p-4 sm:p-6">
        <form onSubmit={handleSearch} className="mb-4">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for a city..."
              className="w-full px-4 py-3 pr-12 rounded-xl bg-white/20 backdrop-blur-sm text-white placeholder-white/70 border border-white/30 focus:outline-none focus:ring-2 transition-all duration-300"
              style={{ '--tw-ring-color': 'rgba(255, 255, 255, 0.5)' }}
            />
            <button
              type="submit"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white"
            >
              <Search size={20} />
            </button>
          </div>
        </form>

        {/* Temperature Unit Toggle */}
        <div className="flex justify-end mb-4">
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-1">
            <button
              onClick={() => setUnit('C')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                unit === 'C' 
                  ? 'bg-white text-gray-800' 
                  : 'text-white hover:bg-white/20'
              }`}
            >
              °C
            </button>
            <button
              onClick={() => setUnit('F')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                unit === 'F' 
                  ? 'bg-white text-gray-800' 
                  : 'text-white hover:bg-white/20'
              }`}
            >
              °F
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 sm:px-6 pb-6">
        {/* Current Weather */}
        <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-6 mb-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <MapPin size={16} />
                <span className="text-sm opacity-90">
                  {weatherData.location.name}, {weatherData.location.country}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={16} />
                <span className="text-sm opacity-90">
                  {new Date(weatherData.location.localtime).toLocaleString()}
                </span>
              </div>
            </div>
            {getWeatherIcon(weatherData.current.condition.text, weatherData.current.is_day)}
          </div>

          <div className="text-center mb-6">
            <div className="text-6xl font-light mb-2">
              {Math.round(currentTemp)}°{unit}
            </div>
            <div className="text-xl mb-1">{weatherData.current.condition.text}</div>
            <div className="text-sm opacity-90">
              Feels like {Math.round(feelsLike)}°{unit}
            </div>
          </div>

          {/* Weather Details Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <Wind className="w-5 h-5 mx-auto mb-1" />
              <div className="text-xs opacity-90">Wind</div>
              <div className="text-sm font-medium">{weatherData.current.wind_kph} km/h</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <Droplets className="w-5 h-5 mx-auto mb-1" />
              <div className="text-xs opacity-90">Humidity</div>
              <div className="text-sm font-medium">{weatherData.current.humidity}%</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <Eye className="w-5 h-5 mx-auto mb-1" />
              <div className="text-xs opacity-90">Visibility</div>
              <div className="text-sm font-medium">{weatherData.current.vis_km} km</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <Gauge className="w-5 h-5 mx-auto mb-1" />
              <div className="text-xs opacity-90">Pressure</div>
              <div className="text-sm font-medium">{weatherData.current.pressure_mb} mb</div>
            </div>
          </div>
        </div>

        {/* Today's Forecast */}
        {forecastData && forecastData.forecast.forecastday[0] && (
          <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-6 mb-6 text-white">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Clock size={20} />
              Today's Hourly Forecast
            </h3>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {forecastData.forecast.forecastday[0].hour
                .filter((_, index) => index % 3 === 0) // Show every 3rd hour
                .slice(0, 8)
                .map((hour, index) => (
                <div key={index} className="flex-shrink-0 bg-white/10 rounded-lg p-3 text-center min-w-[80px]">
                  <div className="text-xs opacity-90 mb-2">
                    {formatTime(hour.time.split(' ')[1])}
                  </div>
                  <div className="mb-2">
                    {getWeatherIcon(hour.condition.text, hour.is_day)}
                  </div>
                  <div className="text-sm font-medium">
                    {Math.round(unit === 'C' ? hour.temp_c : hour.temp_f)}°
                  </div>
                  <div className="text-xs opacity-75 mt-1">
                    {hour.chance_of_rain}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7-Day Forecast */}
        {forecastData && (
          <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-6 mb-6 text-white">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Calendar size={20} />
              7-Day Forecast
            </h3>
            <div className="space-y-3">
              {forecastData.forecast.forecastday.map((day, index) => (
                <div key={index} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-16 text-sm">
                      {index === 0 ? 'Today' : getDayName(day.date)}
                    </div>
                    <div className="flex items-center gap-2">
                      {getWeatherIcon(day.day.condition.text, 1)}
                      <span className="text-sm">{day.day.condition.text}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm opacity-75">
                      {Math.round(unit === 'C' ? day.day.mintemp_c : day.day.mintemp_f)}°
                    </span>
                    <span className="text-sm font-medium">
                      {Math.round(unit === 'C' ? day.day.maxtemp_c : day.day.maxtemp_f)}°
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sun & Moon */}
        {forecastData && forecastData.forecast.forecastday[0] && (
          <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-6 text-white">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Sunrise size={20} />
              Sun & Moon
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/10 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Sunrise className="w-5 h-5 text-yellow-400" />
                  <span className="text-sm">Sunrise</span>
                </div>
                <div className="text-lg font-medium">
                  {forecastData.forecast.forecastday[0].astro.sunrise}
                </div>
              </div>
              <div className="bg-white/10 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Sunset className="w-5 h-5 text-orange-400" />
                  <span className="text-sm">Sunset</span>
                </div>
                <div className="text-lg font-medium">
                  {forecastData.forecast.forecastday[0].astro.sunset}
                </div>
              </div>
            </div>
            <div className="mt-4 bg-white/10 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Moon Phase</span>
                <span className="text-sm font-medium">
                  {forecastData.forecast.forecastday[0].astro.moon_phase}
                </span>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm">Illumination</span>
                <span className="text-sm font-medium">
                  {forecastData.forecast.forecastday[0].astro.moon_illumination}%
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}