import { useState } from "react";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchWeather = async () => {
    if (!city.trim()) {
      setError("Please enter a city!");
      setWeather(null);
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Step 1: Geocoding
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}`
      );
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        setWeather(null);
        setError("Invalid city name!");
        return;
      }

      const { latitude, longitude, name, country } = geoData.results[0];

      // Step 2: Weather
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
      );
      const weatherData = await weatherRes.json();

      setWeather({
        city: name,
        country,
        temperature: weatherData.current_weather.temperature,
        windspeed: weatherData.current_weather.windspeed,
        weathercode: weatherData.current_weather.weathercode,
      });
    } catch (err) {
      console.error(err);
      setWeather(null);
      setError("Error fetching weather data");
    } finally {
      setLoading(false);
    }
  };

  const getWeatherDescription = (code) => {
    const codes = {
      0: "Clear sky",
      1: "Mainly clear",
      2: "Partly cloudy",
      3: "Overcast",
      45: "Fog",
      48: "Depositing rime fog",
      51: "Drizzle: Light",
      53: "Drizzle: Moderate",
      55: "Drizzle: Dense",
      61: "Rain: Slight",
      63: "Rain: Moderate",
      65: "Rain: Heavy",
      71: "Snow: Slight",
      73: "Snow: Moderate",
      75: "Snow: Heavy",
      80: "Rain showers: Slight",
      81: "Rain showers: Moderate",
      82: "Rain showers: Violent",
      95: "Thunderstorm",
      99: "Hailstorm",
    };
    return codes[code] || "Unknown";
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4">
      <h1 className="text-4xl font-bold mb-6 text-white">Weather App</h1>

      <div className="flex flex-col sm:flex-row gap-2 mb-4 w-full max-w-md">
        <input
          type="text"
          placeholder="Enter city"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && fetchWeather()}
          className="p-3 rounded border border-gray-700 bg-gray-800 text-white flex-1 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-lg"
        />
        <button
          onClick={fetchWeather}
          disabled={loading}
          className="bg-blue-600 text-white font-bold px-6 py-3 rounded shadow hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed rounded-lg"
        >
          {loading ? "Loading..." : "Get Weather"}
        </button>
      </div>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {weather && (
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg text-center w-full max-w-md border border-gray-700">
          <h2 className="text-2xl font-semibold mb-2 text-white">
            {weather.city}, {weather.country}
          </h2>
          <p className="text-lg mb-1 text-gray-300">
            Temperature: {weather.temperature}°C
          </p>
          <p className="text-lg mb-1 text-gray-300">
            Wind Speed: {weather.windspeed} km/h
          </p>
          <p className="text-lg text-gray-300">
            Condition: {getWeatherDescription(weather.weathercode)}
          </p>
        </div>
      )}
    </div>
  );
}

export default App;
