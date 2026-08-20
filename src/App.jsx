import { useState } from "react";
import "./App.css";

const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

function App() {
  const [city, setCity] = useState("");
  const [weatherData, setWeatherData] = useState(null);
  const [forecastData, setForecastData] = useState([]);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  const hour = new Date().getHours();

  let greeting;

  if (hour < 12) {
    greeting = "GOOD MORNING ☀️";
  } else if (hour < 17) {
    greeting = "GOOD AFTERNOON 🌤️";
  } else {
    greeting = "GOOD EVENING 🌙";
  }

  // ================= WEATHER ICON =================

  const getWeatherIcon = (weatherMain, isNight = false) => {
    switch (weatherMain) {
      case "Clear":
        return isNight ? "🌙" : "☀️";

      case "Clouds":
        return "☁️";

      case "Rain":
        return "🌧️";

      case "Drizzle":
        return "🌦️";

      case "Thunderstorm":
        return "⛈️";

      case "Snow":
        return "❄️";

      case "Mist":
      case "Fog":
      case "Haze":
      case "Smoke":
        return "🌫️";

      case "Dust":
      case "Sand":
        return "🌪️";

      case "Tornado":
        return "🌪️";

      default:
        return "🌤️";
    }
  };

  // ================= GET WEATHER =================

  const getWeather = async () => {
    if (!city.trim()) {
      alert("Please enter a city name.");
      return;
    }

    try {
      setLoading(true);

      // CURRENT WEATHER API
      const weatherResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
          city.trim()
        )}&appid=${API_KEY}&units=metric`
      );

      const weather = await weatherResponse.json();

      if (!weatherResponse.ok) {
        alert(
          weather.message
            ? `Weather API: ${weather.message}`
            : "Unable to fetch weather."
        );

        setWeatherData(null);
        setForecastData([]);
        setLoading(false);
        return;
      }

      setWeatherData(weather);

      // FORECAST API
      const forecastResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(
          city.trim()
        )}&appid=${API_KEY}&units=metric`
      );

      const forecast = await forecastResponse.json();

      if (forecastResponse.ok) {
        const dailyForecast = createDailyForecast(forecast);
        setForecastData(dailyForecast);
      } else {
        setForecastData([]);
      }

      console.log("Current Weather:", weather);
      console.log("Forecast:", forecast);
    } catch (error) {
      console.error(error);
      alert("Something went wrong while fetching weather.");
    } finally {
      setLoading(false);
    }
  };

  // ================= CREATE DAILY FORECAST =================

  const createDailyForecast = (forecast) => {
    if (!forecast?.list) {
      return [];
    }

    const groupedDays = {};

    forecast.list.forEach((item) => {
      const date = new Date(item.dt * 1000);

      const dateKey = date.toLocaleDateString("en-CA");

      if (!groupedDays[dateKey]) {
        groupedDays[dateKey] = [];
      }

      groupedDays[dateKey].push(item);
    });

    const days = Object.values(groupedDays);

    return days.slice(0, 5).map((day, index) => {
      const temperatures = day.map((item) => item.main.temp);

      const highestTemperature = Math.max(...temperatures);
      const lowestTemperature = Math.min(...temperatures);

      const middayForecast =
        day.find((item) => {
          const forecastHour = new Date(item.dt * 1000).getHours();

          return forecastHour >= 11 && forecastHour <= 14;
        }) || day[Math.floor(day.length / 2)];

      const forecastDate = new Date(middayForecast.dt * 1000);

      const dayName = forecastDate.toLocaleDateString("en-US", {
        weekday: "short",
      });

      const isNight =
        forecastDate.getHours() >= 18 ||
        forecastDate.getHours() < 6;

      return {
        day: index === 0 ? "Today" : dayName,

        icon: getWeatherIcon(
          middayForecast.weather[0].main,
          isNight
        ),

        temp: `${Math.round(highestTemperature)}°`,

        low: `${Math.round(lowestTemperature)}°`,

        condition: middayForecast.weather[0].description,
      };
    });
  };

  // ================= SEARCH =================

  const handleSearch = (e) => {
    e.preventDefault();

    if (city.trim()) {
      getWeather();
    }
  };

  // ================= DEFAULT WEATHER =================
  // Only used before the first city search.

  const weather = {
    temperature: 31,
    condition: "Partly Cloudy",
    humidity: 72,
    wind: 14,
    feelsLike: 33,
    visibility: 8.5,
  };

  // ================= SMART ALERT LOGIC =================

  const rainDetected = weatherData?.weather?.some((item) =>
    ["Rain", "Drizzle", "Thunderstorm"].includes(item.main)
  );

  const highTemperature =
    weatherData && weatherData.main.temp >= 33;

  const strongWind =
    weatherData && weatherData.wind.speed * 3.6 >= 25;

  const highHumidity =
    weatherData && weatherData.main.humidity >= 80;

  // ================= OPEN ALERT DETAILS =================

  const openAlertDetails = (alertType) => {
    setSelectedAlert(alertType);
    setShowDetails(true);
  };

  // ================= CLOSE DETAILS =================

  const closeDetails = () => {
    setShowDetails(false);
    setSelectedAlert(null);
  };

  // ================= WIND KM/H =================

  const getWindSpeed = () => {
    if (!weatherData) {
      return weather.wind;
    }

    return Math.round(weatherData.wind.speed * 3.6);
  };

  // ================= CURRENT ICON =================

  const currentWeatherIcon = weatherData
    ? getWeatherIcon(
        weatherData.weather[0].main,
        hour >= 18 || hour < 6
      )
    : "🌤️";

  return (
    <div className="app">

      {/* ================= NAVBAR ================= */}

      <header className="navbar">

        <div className="brand">

          <div className="brand-icon">
            🌦️
          </div>

          <div>
            <h2>Weather Intelligence</h2>
            <span>Smart weather insights</span>
          </div>

        </div>

        <nav>
          <a href="#dashboard">Dashboard</a>
          <a href="#forecast">Forecast</a>
          <a href="#analytics">Analytics</a>
          <a href="#alerts">Alerts</a>
        </nav>

        <div className="profile">
  {currentWeatherIcon}
</div>

      </header>


      {/* ================= HERO ================= */}

      <main id="dashboard">

        <section className="hero-section">

          <div className="hero-left">

            <p className="welcome">
              {greeting}
            </p>

            <h1>
              Weather that
              <br />
              <span>thinks ahead.</span>
            </h1>

            <p className="hero-text">
              Get intelligent weather insights, forecasts and alerts
              designed to help you plan your day better.
            </p>

            <form
              className="search"
              onSubmit={handleSearch}
            >

              <span>🔍</span>

              <input
                type="text"
                placeholder="Search your city..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />

              <button
                type="submit"
                disabled={loading}
              >
                {loading ? "Loading..." : "Search"}
              </button>

            </form>

          </div>


          {/* ================= CURRENT WEATHER ================= */}

          <div className="main-weather-card">

            <div className="weather-top">

              <div>

                <p>
                  Current Weather
                </p>

                <h2>
                  {weatherData
                    ? weatherData.name
                    : "Theni"}
                  , India
                </h2>

              </div>

              <span className="weather-time">

                {new Date().toLocaleTimeString([], {
                  hour: "numeric",
                  minute: "2-digit",
                })}

              </span>

            </div>


            <div className="main-weather">

              <div className="weather-icon">
                {currentWeatherIcon}
              </div>

              <div className="temperature">

                <strong>
                  {weatherData
                    ? Math.round(weatherData.main.temp)
                    : weather.temperature}
                  °
                </strong>

                <span>
                  C
                </span>

              </div>

            </div>


            <h3>

              {weatherData
                ? weatherData.weather[0].description
                : weather.condition}

            </h3>


            <p className="feels">

              Feels like{" "}

              {weatherData
                ? Math.round(weatherData.main.feels_like)
                : weather.feelsLike}

              ° •{" "}

              {weatherData
                ? `${(weatherData.visibility / 1000).toFixed(
                    1
                  )} km visibility`
                : "Clear visibility"}

            </p>


            <div className="weather-details">

              <div>

                <span>
                  💧
                </span>

                <strong>
                  {weatherData
                    ? weatherData.main.humidity
                    : weather.humidity}
                  %
                </strong>

                <small>
                  Humidity
                </small>

              </div>


              <div>

                <span>
                  💨
                </span>

                <strong>
                  {getWindSpeed()} km/h
                </strong>

                <small>
                  Wind
                </small>

              </div>


              <div>

                <span>
                  👁️
                </span>

                <strong>
                  {weatherData
                    ? (weatherData.visibility / 1000).toFixed(
                        1
                      )
                    : weather.visibility}{" "}
                  km
                </strong>

                <small>
                  Visibility
                </small>

              </div>

            </div>

          </div>

        </section>


        {/* ================= FORECAST ================= */}

        <section
          className="forecast-section"
          id="forecast"
        >

          <div className="section-heading">

            <div>

              <p>
                FORECAST
              </p>

              <h2>
                Next 5 days
              </h2>

            </div>


            <button
              className="details-btn"
              onClick={() => {
                setSelectedAlert(null);
                setShowDetails(true);
              }}
            >
              View details →
            </button>

          </div>


          <div className="forecast-grid">

            {forecastData.length > 0 ? (

              forecastData.map((item, index) => (

                <div
                  className={`forecast-card ${
                    index === 0 ? "active" : ""
                  }`}
                  key={`${item.day}-${index}`}
                >

                  <span className="forecast-day">
                    {item.day}
                  </span>

                  <div className="forecast-icon">
                    {item.icon}
                  </div>

                  <strong>
                    {item.temp}
                  </strong>

                  <span className="low">
                    {item.low}
                  </span>

                </div>

              ))

            ) : (

              <>

                <div className="forecast-card active">
                  <span className="forecast-day">
                    Today
                  </span>

                  <div className="forecast-icon">
                    🌤️
                  </div>

                  <strong>
                    31°
                  </strong>

                  <span className="low">
                    26°
                  </span>
                </div>


                <div className="forecast-card">
                  <span className="forecast-day">
                    Tomorrow
                  </span>

                  <div className="forecast-icon">
                    ☀️
                  </div>

                  <strong>
                    33°
                  </strong>

                  <span className="low">
                    27°
                  </span>
                </div>


                <div className="forecast-card">
                  <span className="forecast-day">
                    Day 3
                  </span>

                  <div className="forecast-icon">
                    🌦️
                  </div>

                  <strong>
                    30°
                  </strong>

                  <span className="low">
                    25°
                  </span>
                </div>


                <div className="forecast-card">
                  <span className="forecast-day">
                    Day 4
                  </span>

                  <div className="forecast-icon">
                    🌧️
                  </div>

                  <strong>
                    28°
                  </strong>

                  <span className="low">
                    24°
                  </span>
                </div>


                <div className="forecast-card">
                  <span className="forecast-day">
                    Day 5
                  </span>

                  <div className="forecast-icon">
                    ⛅
                  </div>

                  <strong>
                    30°
                  </strong>

                  <span className="low">
                    25°
                  </span>
                </div>

              </>

            )}

          </div>

        </section>


        {/* ================= ANALYTICS ================= */}

        <section
          className="analytics-section"
          id="analytics"
        >

          <div className="section-heading">

            <div>

              <p>
                WEATHER ANALYTICS
              </p>

              <h2>
                Today's conditions
              </h2>

            </div>

          </div>


          <div className="analytics-grid">

            {/* TEMPERATURE */}

            <div className="analytics-card temperature-card">

              <div className="card-title">

                <span>
                  🌡️
                </span>

                <p>
                  Temperature
                </p>

              </div>

              <h3>
                {weatherData
                  ? Math.round(weatherData.main.temp)
                  : weather.temperature}
                °C
              </h3>

              <span className="positive">
                Current temperature
              </span>

              <div className="graph">

                <div className="graph-line"></div>

                <div className="graph-point p1"></div>
                <div className="graph-point p2"></div>
                <div className="graph-point p3"></div>
                <div className="graph-point p4"></div>
                <div className="graph-point p5"></div>

              </div>

            </div>


            {/* HUMIDITY */}

            <div className="analytics-card">

              <div className="card-title">

                <span>
                  💧
                </span>

                <p>
                  Humidity
                </p>

              </div>

              <h3>
                {weatherData
                  ? weatherData.main.humidity
                  : weather.humidity}
                %
              </h3>

              <span className="normal">
                Current humidity
              </span>

              <div className="progress">

                <div
                  className="progress-fill humidity"
                  style={{
                    width: `${
                      weatherData
                        ? weatherData.main.humidity
                        : weather.humidity
                    }%`,
                  }}
                ></div>

              </div>

            </div>


            {/* WIND */}

            <div className="analytics-card">

              <div className="card-title">

                <span>
                  💨
                </span>

                <p>
                  Wind Speed
                </p>

              </div>

              <h3>
                {getWindSpeed()} km/h
              </h3>

              <span className="normal">
                Current wind
              </span>

              <div className="progress">

                <div
                  className="progress-fill wind"
                  style={{
                    width: `${Math.min(
                      (getWindSpeed() / 50) * 100,
                      100
                    )}%`,
                  }}
                ></div>

              </div>

            </div>

          </div>

        </section>


        {/* ================= AI INSIGHT ================= */}

        <section className="insight-section">

          <div className="ai-icon">
            ✦
          </div>

          <div>

            <p>
              AI WEATHER INSIGHT
            </p>

            <h2>

              {weatherData
                ? highTemperature
                  ? "It's a hot day. Take care outdoors."
                  : rainDetected
                  ? "Rainy conditions detected."
                  : strongWind
                  ? "Strong winds detected. Stay alert outdoors."
                  : highHumidity
                  ? "Humidity is high today."
                  : "Looks like a comfortable day."
                : "Looks like a comfortable evening."}

            </h2>

            <span>

              {weatherData
                ? highTemperature
                  ? `The temperature is around ${Math.round(
                      weatherData.main.temp
                    )}°C. Stay hydrated and avoid staying in direct heat for too long.`
                  : rainDetected
                  ? "Rain is currently reported in this location. Consider carrying an umbrella before heading outside."
                  : strongWind
                  ? `Wind speed is around ${getWindSpeed()} km/h. Be careful while travelling or cycling outdoors.`
                  : highHumidity
                  ? `Humidity is ${weatherData.main.humidity}%. Stay comfortable and drink enough water.`
                  : `Current conditions are ${weatherData.weather[0].description} with ${weatherData.main.humidity}% humidity.`
                : "Search for a city to get personalized weather intelligence."}

            </span>

          </div>

          <div className="insight-arrow">
            →
          </div>

        </section>


        {/* ================= SMART ALERTS ================= */}

        <section
          className="alerts-section"
          id="alerts"
        >

          <div className="section-heading">

            <div>

              <p>
                SMART ALERTS
              </p>

              <h2>
                Weather notifications
              </h2>

            </div>

          </div>


          <div className="alerts-grid">


            {/* ================= RAIN ALERT ================= */}

            <div
              className="alert-card"
              onClick={() => openAlertDetails("rain")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  openAlertDetails("rain");
                }
              }}
            >

              <div className="alert-icon rain">
                🌧️
              </div>

              <div>

                <h3>

                  {weatherData
                    ? rainDetected
                      ? "Rain Alert"
                      : "Rain Status"
                    : "Rain Possibility"}

                </h3>

                <p>

                  {weatherData
                    ? rainDetected
                      ? "Rain is currently detected."
                      : "No rain is currently detected."
                    : "Search for a city to get rain information."}

                </p>

              </div>

            </div>


            {/* ================= TEMPERATURE ALERT ================= */}

            <div
              className="alert-card"
              onClick={() => openAlertDetails("temperature")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  openAlertDetails("temperature");
                }
              }}
            >

              <div className="alert-icon heat">
                🌡️
              </div>

              <div>

                <h3>

                  {weatherData
                    ? highTemperature
                      ? "High Temperature"
                      : "Temperature Update"
                    : "Temperature Alert"}

                </h3>

                <p>

                  {weatherData
                    ? `Current temperature is ${Math.round(
                        weatherData.main.temp
                      )}°C.`
                    : "Search for a city to get temperature alerts."}

                </p>

              </div>

            </div>


            {/* ================= WIND ALERT ================= */}

            <div
              className="alert-card"
              onClick={() => openAlertDetails("wind")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  openAlertDetails("wind");
                }
              }}
            >

              <div className="alert-icon rain">
                💨
              </div>

              <div>

                <h3>

                  {weatherData
                    ? strongWind
                      ? "Strong Wind Alert"
                      : "Wind Status"
                    : "Wind Alert"}

                </h3>

                <p>

                  {weatherData
                    ? `Current wind speed is ${getWindSpeed()} km/h.`
                    : "Search for a city to get wind alerts."}

                </p>

              </div>

            </div>


            {/* ================= HUMIDITY ALERT ================= */}

            <div
              className="alert-card"
              onClick={() => openAlertDetails("humidity")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  openAlertDetails("humidity");
                }
              }}
            >

              <div className="alert-icon heat">
                💧
              </div>

              <div>

                <h3>

                  {weatherData
                    ? highHumidity
                      ? "High Humidity"
                      : "Humidity Status"
                    : "Humidity Alert"}

                </h3>

                <p>

                  {weatherData
                    ? `Current humidity is ${weatherData.main.humidity}%.`
                    : "Search for a city to get humidity alerts."}

                </p>

              </div>

            </div>

          </div>

        </section>

      </main>


      {/* ================= DETAILS MODAL ================= */}

      {showDetails && (

        <div
          className="details-overlay"
          onClick={(e) => {
            if (e.target.className === "details-overlay") {
              closeDetails();
            }
          }}
        >

          <div className="details-modal">

            <button
              className="close-details"
              onClick={closeDetails}
            >
              ✕
            </button>


            {/* ================= ALERT DETAILS ================= */}

            {selectedAlert ? (

              <>

                <p className="details-label">
                  SMART ALERT
                </p>


                {/* ================= RAIN DETAILS ================= */}

                {selectedAlert === "rain" && (

                  <>
                    <h2>
                      🌧️ Rain Alert
                    </h2>

                    <div className="modal-condition">

                      <span className="modal-weather-icon">
                        🌧️
                      </span>

                      <div>

                        <strong>

                          {weatherData
                            ? rainDetected
                              ? "Rain Detected"
                              : "No Rain"
                            : "No Weather Data"}

                        </strong>

                        <p>

                          {weatherData
                            ? rainDetected
                              ? "Rain is currently reported for this location."
                              : "No rain is currently reported for this location."
                            : "Search for a city to get live rain information."}

                        </p>

                      </div>

                    </div>


                    <div className="details-grid">

                      <div className="detail-item">
                        <span>📍</span>
                        <small>Location</small>

                        <strong>
                          {weatherData
                            ? weatherData.name
                            : "Theni"}
                        </strong>
                      </div>


                      <div className="detail-item">
                        <span>🌡️</span>
                        <small>Temperature</small>

                        <strong>
                          {weatherData
                            ? Math.round(
                                weatherData.main.temp
                              )
                            : weather.temperature}
                          °C
                        </strong>
                      </div>


                      <div className="detail-item">
                        <span>💧</span>
                        <small>Humidity</small>

                        <strong>
                          {weatherData
                            ? weatherData.main.humidity
                            : weather.humidity}
                          %
                        </strong>
                      </div>


                      <div className="detail-item">
                        <span>☁️</span>
                        <small>Condition</small>

                        <strong>
                          {weatherData
                            ? weatherData.weather[0].main
                            : weather.condition}
                        </strong>
                      </div>

                    </div>
                  </>
                )}


                {/* ================= TEMPERATURE DETAILS ================= */}

                {selectedAlert === "temperature" && (

                  <>
                    <h2>
                      🌡️ Temperature Alert
                    </h2>

                    <div className="modal-condition">

                      <span className="modal-weather-icon">
                        🌡️
                      </span>

                      <div>

                        <strong>
                          {weatherData
                            ? Math.round(
                                weatherData.main.temp
                              )
                            : weather.temperature}
                          °C
                        </strong>

                        <p>

                          {weatherData
                            ? highTemperature
                              ? "High temperature detected."
                              : "Temperature is within a moderate range."
                            : "Default weather information"}

                        </p>

                      </div>

                    </div>


                    <div className="details-grid">

                      <div className="detail-item">
                        <span>🌡️</span>
                        <small>Temperature</small>

                        <strong>
                          {weatherData
                            ? Math.round(
                                weatherData.main.temp
                              )
                            : weather.temperature}
                          °C
                        </strong>
                      </div>


                      <div className="detail-item">
                        <span>🌡️</span>
                        <small>Feels Like</small>

                        <strong>
                          {weatherData
                            ? Math.round(
                                weatherData.main.feels_like
                              )
                            : weather.feelsLike}
                          °C
                        </strong>
                      </div>


                      <div className="detail-item">
                        <span>📍</span>
                        <small>Location</small>

                        <strong>
                          {weatherData
                            ? weatherData.name
                            : "Theni"}
                        </strong>
                      </div>


                      <div className="detail-item">
                        <span>💧</span>
                        <small>Humidity</small>

                        <strong>
                          {weatherData
                            ? weatherData.main.humidity
                            : weather.humidity}
                          %
                        </strong>
                      </div>

                    </div>
                  </>
                )}


                {/* ================= WIND DETAILS ================= */}

                {selectedAlert === "wind" && (

                  <>
                    <h2>
                      💨 Wind Alert
                    </h2>

                    <div className="modal-condition">

                      <span className="modal-weather-icon">
                        💨
                      </span>

                      <div>

                        <strong>
                          {getWindSpeed()} km/h
                        </strong>

                        <p>

                          {weatherData
                            ? strongWind
                              ? "Strong wind detected."
                              : "Wind speed is currently moderate."
                            : "Default wind information"}

                        </p>

                      </div>

                    </div>


                    <div className="details-grid">

                      <div className="detail-item">
                        <span>💨</span>
                        <small>Wind Speed</small>

                        <strong>
                          {getWindSpeed()} km/h
                        </strong>
                      </div>


                      <div className="detail-item">
                        <span>🌡️</span>
                        <small>Temperature</small>

                        <strong>
                          {weatherData
                            ? Math.round(
                                weatherData.main.temp
                              )
                            : weather.temperature}
                          °C
                        </strong>
                      </div>


                      <div className="detail-item">
                        <span>📍</span>
                        <small>Location</small>

                        <strong>
                          {weatherData
                            ? weatherData.name
                            : "Theni"}
                        </strong>
                      </div>


                      <div className="detail-item">
                        <span>👁️</span>
                        <small>Visibility</small>

                        <strong>
                          {weatherData
                            ? (
                                weatherData.visibility /
                                1000
                              ).toFixed(1)
                            : weather.visibility}
                          km
                        </strong>
                      </div>

                    </div>
                  </>
                )}


                {/* ================= HUMIDITY DETAILS ================= */}

                {selectedAlert === "humidity" && (

                  <>
                    <h2>
                      💧 Humidity Alert
                    </h2>

                    <div className="modal-condition">

                      <span className="modal-weather-icon">
                        💧
                      </span>

                      <div>

                        <strong>
                          {weatherData
                            ? weatherData.main.humidity
                            : weather.humidity}
                          %
                        </strong>

                        <p>

                          {weatherData
                            ? highHumidity
                              ? "High humidity detected."
                              : "Humidity is currently at a moderate level."
                            : "Default humidity information"}

                        </p>

                      </div>

                    </div>


                    <div className="details-grid">

                      <div className="detail-item">
                        <span>💧</span>
                        <small>Humidity</small>

                        <strong>
                          {weatherData
                            ? weatherData.main.humidity
                            : weather.humidity}
                          %
                        </strong>
                      </div>


                      <div className="detail-item">
                        <span>🌡️</span>
                        <small>Temperature</small>

                        <strong>
                          {weatherData
                            ? Math.round(
                                weatherData.main.temp
                              )
                            : weather.temperature}
                          °C
                        </strong>
                      </div>


                      <div className="detail-item">
                        <span>💨</span>
                        <small>Wind</small>

                        <strong>
                          {getWindSpeed()} km/h
                        </strong>
                      </div>


                      <div className="detail-item">
                        <span>📍</span>
                        <small>Location</small>

                        <strong>
                          {weatherData
                            ? weatherData.name
                            : "Theni"}
                        </strong>
                      </div>

                    </div>
                  </>
                )}

              </>

            ) : (

              /* ================= NORMAL WEATHER DETAILS ================= */

              <>

                <p className="details-label">
                  WEATHER DETAILS
                </p>

                <h2>
                  {weatherData
                    ? weatherData.name
                    : "Theni"}{" "}
                  Weather
                </h2>


                <div className="modal-condition">

                  <span className="modal-weather-icon">
                    {currentWeatherIcon}
                  </span>

                  <div>

                    <strong>
                      {weatherData
                        ? Math.round(
                            weatherData.main.temp
                          )
                        : weather.temperature}
                      °C
                    </strong>

                    <p>
                      {weatherData
                        ? weatherData.weather[0]
                            .description
                        : weather.condition}
                    </p>

                  </div>

                </div>


                <div className="details-grid">

                  <div className="detail-item">
                    <span>🌡️</span>
                    <small>Feels Like</small>

                    <strong>
                      {weatherData
                        ? Math.round(
                            weatherData.main.feels_like
                          )
                        : weather.feelsLike}
                      °C
                    </strong>
                  </div>


                  <div className="detail-item">
                    <span>💧</span>
                    <small>Humidity</small>

                    <strong>
                      {weatherData
                        ? weatherData.main.humidity
                        : weather.humidity}
                      %
                    </strong>
                  </div>


                  <div className="detail-item">
                    <span>💨</span>
                    <small>Wind Speed</small>

                    <strong>
                      {getWindSpeed()} km/h
                    </strong>
                  </div>


                  <div className="detail-item">
                    <span>👁️</span>
                    <small>Visibility</small>

                    <strong>
                      {weatherData
                        ? (
                            weatherData.visibility /
                            1000
                          ).toFixed(1)
                        : weather.visibility}
                      km
                    </strong>
                  </div>


                  <div className="detail-item">
                    <span>📍</span>
                    <small>Location</small>

                    <strong>
                      {weatherData
                        ? weatherData.name
                        : "Theni"}
                    </strong>
                  </div>


                  <div className="detail-item">
                    <span>☁️</span>
                    <small>Condition</small>

                    <strong>
                      {weatherData
                        ? weatherData.weather[0]
                            .main
                        : weather.condition}
                    </strong>
                  </div>

                </div>

              </>

            )}


            {/* ================= CLOSE BUTTON ================= */}

            <button
              className="modal-close-button"
              onClick={closeDetails}
            >
              Close Details
            </button>

          </div>

        </div>

      )}


      {/* ================= FOOTER ================= */}

      <footer>

        <div>

          <h3>
            🌦️ Weather Intelligence
          </h3>

          <p>
            Smarter decisions with smarter weather data.
          </p>

        </div>

        <span>
          © 2026 Weather Intelligence
        </span>

      </footer>

    </div>
  );
}

export default App;