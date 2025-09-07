import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [locations, setLocations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); // 'success' or 'error'
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [currentTimes, setCurrentTimes] = useState({});

  useEffect(() => {
    loadSavedLocations();
    addDefaultLocation();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Update times every second
  useEffect(() => {
    const updateTimes = () => {
      const times = {};
      locations.forEach(location => {
        if (location.timezone) {
          try {
            const now = new Date();
            const timeString = now.toLocaleString('en-US', {
              timeZone: location.timezone,
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              hour12: true
            });
            times[location.id] = timeString;
          } catch (error) {
            console.error(`Error getting time for ${location.name}:`, error);
            times[location.id] = 'Time unavailable';
          }
        }
      });
      setCurrentTimes(times);
    };

    updateTimes(); // Initial update
    const interval = setInterval(updateTimes, 1000); // Update every second

    return () => clearInterval(interval);
  }, [locations]);

  const loadSavedLocations = () => {
    try {
      const saved = localStorage.getItem('weatherLocations');
      if (saved) {
        const parsedLocations = JSON.parse(saved);
        setLocations(parsedLocations);
      }
    } catch (error) {
      console.error('Error loading saved locations:', error);
    }
  };

  const saveLocations = (newLocations) => {
    try {
      localStorage.setItem('weatherLocations', JSON.stringify(newLocations));
    } catch (error) {
      console.error('Error saving locations:', error);
    }
  };

  const addDefaultLocation = async () => {
    try {
      const response = await fetch('https://api.open-meteo.com/v1/forecast?latitude=19.0760&longitude=72.8777&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m&timezone=auto');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (!data.current || typeof data.current.temperature_2m === 'undefined') {
        displayFallbackWeather();
        return;
      }
      
      const locationData = {
        id: 'default-mumbai',
        name: 'Mumbai',
        country: 'India',
        latitude: 19.0760,
        longitude: 72.8777,
        weather: data.current,
        timezone: data.timezone
      };
      
      setLocations(prev => {
        const exists = prev.find(loc => loc.id === 'default-mumbai');
        if (!exists) {
          const newLocations = [locationData, ...prev];
          saveLocations(newLocations);
          return newLocations;
        }
        return prev;
      });
      
    } catch (error) {
      console.error('Error fetching default location weather:', error);
      displayFallbackWeather();
    }
  };

  const displayFallbackWeather = () => {
    const fallbackData = {
      id: 'fallback-demo',
      name: 'Demo Location',
      country: 'Demo Country',
      latitude: 0,
      longitude: 0,
      weather: {
        temperature_2m: 22,
        relative_humidity_2m: 65,
        apparent_temperature: 24,
        weather_code: 1,
        wind_speed_10m: 8.5,
        pressure_msl: 1013.2
      },
      timezone: 'UTC'
    };
    
    setLocations(prev => {
      const exists = prev.find(loc => loc.id === 'fallback-demo');
      if (!exists) {
        const newLocations = [fallbackData, ...prev];
        saveLocations(newLocations);
        return newLocations;
      }
      return prev;
    });
    
    showMessage('Demo weather data loaded successfully! 🌤️', 'success');
  };

  const fetchSuggestions = async (query) => {
    if (!query.trim() || query.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setIsLoadingSuggestions(true);
    
    try {
      const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch suggestions');
      }
      
      const data = await response.json();
      
      if (data.results && data.results.length > 0) {
        setSuggestions(data.results);
        setShowSuggestions(true);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setSuggestions([]);
      setShowSuggestions(false);
    } finally {
      setIsLoadingSuggestions(false);
    }
  };

  const addLocationFromSuggestion = async (location) => {
    if (locations.length >= 5) {
      showMessage('Maximum 5 locations allowed. Remove a location first.', 'error');
      return;
    }

    // Check if location already exists
    const exists = locations.find(loc => 
      Math.abs(loc.latitude - location.latitude) < 0.01 && 
      Math.abs(loc.longitude - location.longitude) < 0.01
    );
    
    if (exists) {
      showMessage('This location is already added!', 'error');
      setSearchTerm('');
      setShowSuggestions(false);
      return;
    }

    setIsLoading(true);
    setShowSuggestions(false);
    
    try {
      // Weather API call
      const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m&timezone=auto`);
      
      if (!weatherResponse.ok) {
        throw new Error('Failed to fetch weather data');
      }
      
      const weatherData = await weatherResponse.json();
      
      const newLocation = {
        id: `${location.latitude}-${location.longitude}`,
        name: location.name,
        country: location.country,
        latitude: location.latitude,
        longitude: location.longitude,
        weather: weatherData.current,
        timezone: weatherData.timezone
      };
      
      const newLocations = [newLocation, ...locations];
      setLocations(newLocations);
      saveLocations(newLocations);
      setSearchTerm('');
      showMessage(`Successfully added ${location.name}!`, 'success');
      
    } catch (error) {
      console.error('Error adding location:', error);
      showMessage('Error adding location. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const searchLocation = async () => {
    if (!searchTerm.trim()) {
      showMessage('Please enter a location to search', 'error');
      return;
    }
    
    if (locations.length >= 5) {
      showMessage('Maximum 5 locations allowed. Remove a location first.', 'error');
      return;
    }
    
    setIsLoading(true);
    setShowSuggestions(false);
    
    try {
      // Geocoding API call
      const geoResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchTerm)}&count=1&language=en&format=json`);
      
      if (!geoResponse.ok) {
        throw new Error('Failed to fetch location data');
      }
      
      const geoData = await geoResponse.json();
      
      if (!geoData.results || geoData.results.length === 0) {
        showMessage('Location not found. Please try a different search term.', 'error');
        return;
      }
      
      const location = geoData.results[0];
      await addLocationFromSuggestion(location);
      
    } catch (error) {
      console.error('Error searching location:', error);
      showMessage('Error searching location. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const removeLocation = (locationId) => {
    const newLocations = locations.filter(loc => loc.id !== locationId);
    setLocations(newLocations);
    saveLocations(newLocations);
    showMessage('Location removed successfully!', 'success');
  };

  const showMessage = (text, type) => {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => {
      setMessage('');
      setMessageType('');
    }, 5000);
  };

  const getWeatherIcon = (weatherCode) => {
    const iconMap = {
      0: '01d', // Clear sky
      1: '01d', // Mainly clear
      2: '02d', // Partly cloudy
      3: '03d', // Overcast
      45: '50d', // Fog
      48: '50d', // Depositing rime fog
      51: '09d', // Light drizzle
      53: '09d', // Moderate drizzle
      55: '09d', // Dense drizzle
      61: '10d', // Slight rain
      63: '10d', // Moderate rain
      65: '10d', // Heavy rain
      71: '13d', // Slight snow
      73: '13d', // Moderate snow
      75: '13d', // Heavy snow
      95: '11d', // Thunderstorm
      96: '11d', // Thunderstorm with hail
      99: '11d'  // Thunderstorm with heavy hail
    };
    
    return iconMap[weatherCode] || 'unknown';
  };

  const getWeatherDescription = (weatherCode) => {
    const descriptions = {
      0: 'Clear sky',
      1: 'Mainly clear',
      2: 'Partly cloudy',
      3: 'Overcast',
      45: 'Fog',
      48: 'Depositing rime fog',
      51: 'Light drizzle',
      53: 'Moderate drizzle',
      55: 'Dense drizzle',
      61: 'Slight rain',
      63: 'Moderate rain',
      65: 'Heavy rain',
      71: 'Slight snow',
      73: 'Moderate snow',
      75: 'Heavy snow',
      95: 'Thunderstorm',
      96: 'Thunderstorm with hail',
      99: 'Thunderstorm with heavy hail'
    };
    
    return descriptions[weatherCode] || 'Unknown';
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    // Debounce the API call
    clearTimeout(window.searchTimeout);
    window.searchTimeout = setTimeout(() => {
      fetchSuggestions(value);
    }, 300);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      searchLocation();
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const handleInputBlur = () => {
    // Delay hiding suggestions to allow clicking on them
    setTimeout(() => {
      setShowSuggestions(false);
    }, 200);
  };

  const handleInputFocus = () => {
    if (suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  return (
    <div className="App">
      <div className="container">
        <header className="header">
          <h1>🌤️ Weather Dashboard</h1>
          <p>Real-time weather data with location search</p>
        </header>

        <div className="search-container">
          <div className="search-input-wrapper">
            <input
              type="text"
              value={searchTerm}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              onBlur={handleInputBlur}
              onFocus={handleInputFocus}
              placeholder="Search for a city..."
              className="search-input"
              disabled={isLoading}
            />
            {showSuggestions && suggestions.length > 0 && (
              <div className="suggestions-dropdown">
                {suggestions.map((suggestion, index) => (
                  <div
                    key={`${suggestion.latitude}-${suggestion.longitude}`}
                    className="suggestion-item"
                    onClick={() => addLocationFromSuggestion(suggestion)}
                  >
                    <div className="suggestion-name">{suggestion.name}</div>
                    <div className="suggestion-details">
                      {suggestion.admin1 && `${suggestion.admin1}, `}
                      {suggestion.country}
                    </div>
                  </div>
                ))}
                {isLoadingSuggestions && (
                  <div className="suggestion-item loading">
                    <div className="suggestion-name">Loading suggestions...</div>
                  </div>
                )}
              </div>
            )}
          </div>
          <button 
            onClick={searchLocation}
            className="search-btn"
            disabled={isLoading || !searchTerm.trim()}
          >
            {isLoading ? 'Searching...' : 'Add Location'}
          </button>
        </div>

        {message && (
          <div className={`message ${messageType}`}>
            {message}
          </div>
        )}

        <div className="weather-grid">
          {locations.map((location) => (
            <div key={location.id} className="weather-card">
              <div className="card-header">
                <h3>{location.name}</h3>
                <span className="country">{location.country}</span>
                <div className="local-time">
                  {currentTimes[location.id] || 'Loading time...'}
                </div>
                {location.id !== 'default-mumbai' && location.id !== 'fallback-demo' && (
                  <button 
                    onClick={() => removeLocation(location.id)}
                    className="remove-btn"
                    title="Remove location"
                  >
                    ×
                  </button>
                )}
              </div>
              
              <div className="weather-info">
                <div className="main-weather">
                  <img 
                    src={`/icons/${getWeatherIcon(location.weather.weather_code)}.png`}
                    alt={getWeatherDescription(location.weather.weather_code)}
                    className="weather-icon"
                  />
                  <div className="temperature">
                    {Math.round(location.weather.temperature_2m)}°C
                  </div>
                </div>
                
                <div className="weather-description">
                  {getWeatherDescription(location.weather.weather_code)}
                </div>
                
                <div className="weather-details">
                  <div className="detail-item">
                    <span className="label">Feels like:</span>
                    <span className="value">{Math.round(location.weather.apparent_temperature)}°C</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Humidity:</span>
                    <span className="value">{location.weather.relative_humidity_2m}%</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Wind:</span>
                    <span className="value">{location.weather.wind_speed_10m} km/h</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Pressure:</span>
                    <span className="value">{Math.round(location.weather.pressure_msl)} hPa</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

       
      </div>
    </div>
  );
}

export default App;
