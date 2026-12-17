import { useEffect, useRef, useState } from "react";
import useWeather from "../../hooks/useWeather.js";
import useForecast from "../../hooks/useforecast.js";
import useCitySearch from "../../hooks/useCitySearch.js";

import { RingLoader } from "react-spinners";

import "./styleMainPage.css";
import weatherLogo from "../../assets/cloudy.png";
import WeatherCard from "../WeatherCard/WeatherCard.jsx";
import FavoritesCities from "../FavoritesCities/FavoritesCities.jsx";

const forecastTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

function MainPage() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("theme") || "light";
  });
  const [recentCities, setRecentCities] = useState(() => {
    const storedCities = localStorage.getItem("recentCities");
    return storedCities ? JSON.parse(storedCities) : [];
  });
  const [favoriteCities, setFavoriteCities] = useState(() => {
    const storedFavorites = localStorage.getItem("favoriteCities");
    return storedFavorites ? JSON.parse(storedFavorites) : [];
  });

  const [city, setCity] = useState("");

  const weatherIstanbul = useWeather(41.0082, 28.9784);
  const weatherLondon = useWeather(51.5074, -0.1278);
  const weatherNY = useWeather(40.7128, -74.006);
  const weatherTokyo = useWeather(35.6762, 139.6503);
  const weatherParis = useWeather(48.8566, 2.3522);

  const defaultWeather = [
    { name: "Istanbul", data: weatherIstanbul },
    { name: "London", data: weatherLondon },
    { name: "New York", data: weatherNY },
    { name: "Tokyo", data: weatherTokyo },
    { name: "Paris", data: weatherParis },
  ];
  const [inputValue, setInputValue] = useState("");
  const [lat, setLat] = useState(null);
  const [lon, setLon] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);

  const wrapperRef = useRef(null);
  const itemRefs = useRef([]);

  const { suggestions, searchloading, searcherror, clearSuggestions } =
    useCitySearch(city);
  const { weather, loading, error } = useWeather(lat, lon);
  const {
    forecast,
    loading: forecastLoading,
    error: forecastError,
  } = useForecast(lat ?? 41.0082, lon ?? 28.9784);

  const currentWeather =
    lat === null ? weatherIstanbul : { weather, loading, error };

  useEffect(() => {
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (highlightIndex >= 0 && itemRefs.current[highlightIndex]) {
      itemRefs.current[highlightIndex].scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    }
  }, [highlightIndex]);

  useEffect(() => {
    localStorage.setItem("recentCities", JSON.stringify(recentCities));
  }, [recentCities]);

  useEffect(() => {
    localStorage.setItem("favoriteCities", JSON.stringify(favoriteCities));
  }, [favoriteCities]);

  const addFavorites = (favoriteCity) => {
    setFavoriteCities((prev) => {
      const filtered = prev.filter(
        (item) =>
          item.lat !== favoriteCity.lat || item.lon !== favoriteCity.lon,
      );
      return [...filtered, favoriteCity];
    });
  };

  const removeFavorite = (favoriteCity) => {
    setFavoriteCities((prev) => {
      const removed = prev.filter(
        (item) =>
          item.lat !== favoriteCity.lat || item.lon !== favoriteCity.lon,
      );
      return removed;
    });
  };

  const addRecentCity = (city) => {
    setRecentCities((prev) => {
      const filtered = prev.filter(
        (item) => item.lat !== city.lat || item.lon !== city.lon,
      );

      const updated = [city, ...filtered];

      return updated.slice(0, 5);
    });
  };

  const handleSearch = async (lat, lon) => {
    setLat(lat);
    setLon(lon);
    clearSuggestions();
    setIsOpen(false);
  };

  const handleSuggestionSelect = ({ name, lat, lon, country }) => {
    addRecentCity({ name, lat, lon, country });
    handleSearch(lat, lon);
    setHighlightIndex(-1);
  };

  function getBackgroundClass(weather) {
    if (!weather) return "background";

    const main = weather.main.toLowerCase();
    if (main.includes("cloud")) return "background cloudy";
    if (main.includes("rain") || main.includes("drizzle"))
      return "background rainy";
    if (main.includes("snow")) return "background snowy";
    if (main.includes("clear")) return "background clear";
    return "background";
  }

  return (
    <div
      className="weatherApp"
      data-theme={theme === "dark" ? "dark" : "light"}
    >
      <header className="appHeader">
        <div className="appHeaderContent">
          <h1 className="appTitle">
            <span className="appMark">
              <img src={weatherLogo} alt="" />
            </span>
            Weather App
          </h1>
          <div className="searchDiv" ref={wrapperRef}>
            <div className="searchField">
              <img src="/icons/glass.png" alt="" className="searchIcon" />
              <input
                className="searchInput"
                name="inputWeather"
                value={city}
                aria-label="Search for a city"
                autoComplete="off"
                placeholder="Search for a city"
                onInput={(e) => {
                  const value = e.target.value;
                  setInputValue(value);
                }}
                onChange={(e) => {
                  const value = e.target.value;

                  setCity(value);
                  setHighlightIndex(-1);
                  if (value.length >= 3) {
                    setIsOpen(true);
                  } else {
                    setIsOpen(false);
                  }
                }}
                onKeyDown={(e) => {
                  if (!isOpen) return;

                  if (e.key === "ArrowDown") {
                    setHighlightIndex((prev) =>
                      prev < suggestions.length - 1 ? prev + 1 : prev,
                    );
                  } else if (e.key === "ArrowUp") {
                    setHighlightIndex((prev) => (prev > 0 ? prev - 1 : prev));
                  } else if (e.key === "Enter") {
                    const selectedCity = suggestions[highlightIndex];

                    if (selectedCity) {
                      handleSuggestionSelect(selectedCity);
                    }
                  } else if (e.key === "Escape") {
                    setIsOpen(false);
                    setHighlightIndex(-1);
                  }
                }}
              />
            </div>
            {!isOpen && inputValue.length === 0 && recentCities.length > 0 && (
              <div className="dropDown recentDropdown">
                <div className="dropdownTitle">
                  <span>Recent searches</span>
                  <button type="button" onClick={() => setRecentCities([])}>
                    Clear
                  </button>
                </div>
                <div className="suggestions">
                  {recentCities.map((city, i) => (
                    <button
                      key={i}
                      className="searchButton"
                      onClick={() => handleSuggestionSelect(city)}
                    >
                      {city.name}, {city.country}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isOpen && (
              <div className="dropDown">
                <p className="dropdownTitle">Suggestions</p>
                {searchloading && (
                  <div className="searchStatus" role="status">
                    <RingLoader color="currentColor" size={18} />
                    Searching cities…
                  </div>
                )}
                {searcherror && (
                  <p className="searchStatus searchError" role="status">
                    {searcherror}
                  </p>
                )}
                {suggestions.length === 0 &&
                  city.length >= 3 &&
                  !searchloading &&
                  !searcherror && (
                    <p className="searchStatus" role="status">
                      No cities found.
                    </p>
                  )}
                {searcherror === "" && suggestions.length > 0 && (
                  <div className="suggestions">
                    {city.length >= 3 &&
                      suggestions.map((sug, i) => (
                        <button
                          key={i}
                          ref={(el) => (itemRefs.current[i] = el)}
                          onClick={() => handleSuggestionSelect(sug)}
                          className={`searchButton${highlightIndex === i ? " highlight" : ""}`}
                        >
                          {sug.name}, {sug.country}
                        </button>
                      ))}
                  </div>
                )}
              </div>
            )}
          </div>
          <label className="themeSwitch">
            <input
              type="checkbox"
              aria-label="Dark mode"
              checked={theme === "dark"}
              onChange={() =>
                setTheme((prev) => (prev === "light" ? "dark" : "light"))
              }
            />
            <span className="themeTrack">
              <span className="themeThumb">
                <img
                  src={
                    theme === "dark" ? "/icons/dark.png" : "/icons/light.png"
                  }
                  alt=""
                />
              </span>
            </span>
          </label>
        </div>
      </header>

      <main className="dashboard">
        <div className="dashboardOverview">
          <div
            className={`currentWeather ${getBackgroundClass(currentWeather.weather)}`}
          >
            <WeatherCard
              featured
              cityName={lat === null ? "Istanbul" : "Selected city"}
              weather={currentWeather.weather}
              loading={currentWeather.loading}
              error={currentWeather.error}
              isFavorite={
                currentWeather.weather !== null &&
                favoriteCities.some(
                  (city) =>
                    city.lat === currentWeather.weather.lat &&
                    city.lon === currentWeather.weather.lon,
                )
              }
              addFavorite={addFavorites}
              removeFavorite={removeFavorite}
            />
          </div>
          <FavoritesCities
            favoriteCities={favoriteCities}
            clearFavorites={() => {
              setFavoriteCities([]);
            }}
            onSelect={handleSearch}
            removeFavorite={removeFavorite}
          />
        </div>

        <section
          className="popularWeather"
          aria-labelledby="popular-cities-heading"
        >
          <section className="forecastPanel" aria-labelledby="forecast-heading">
            <div className="forecastHeader">
              <h2 id="forecast-heading">Upcoming forecast</h2>
              <p>Every 3 hours · Local time</p>
            </div>

            <div aria-live="polite">
              {forecastLoading && (
                <p className="forecastStatus">Loading forecast…</p>
              )}
              {forecastError && (
                <p className="forecastStatus forecastStatusError">
                  Could not load the forecast.
                </p>
              )}
              {forecast?.items.length === 0 && (
                <p className="forecastStatus">No forecast is available.</p>
              )}
            </div>

            {forecast?.items.length > 0 && (
              <ul
                className="forecastStrip"
                tabIndex={0}
                aria-label="Forecast entries"
              >
                {forecast.items.map((item) => {
                  const localTime = new Date(
                    (item.timestamp + forecast.timezoneOffset) * 1000,
                  );

                  return (
                    <li className="forecastItem" key={item.timestamp}>
                      <time
                        className="forecastTime"
                        dateTime={new Date(item.timestamp * 1000).toISOString()}
                      >
                        {forecastTimeFormatter.format(localTime)}
                      </time>
                      <img
                        src={`https://openweathermap.org/img/wn/${item.icon}@2x.png`}
                        alt={item.description}
                      />
                      <strong className="forecastTemperature">
                        {Math.round(item.temp)}°C
                      </strong>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
          <h2 id="popular-cities-heading">Popular cities</h2>
          <div className="cityGrid">
            {defaultWeather.map(({ name, data }) => (
              <WeatherCard
                key={name}
                cityName={name}
                weather={data.weather}
                loading={data.loading}
                error={data.error}
                isFavorite={
                  data.weather !== null &&
                  favoriteCities.some(
                    (city) =>
                      city.lat === data.weather.lat &&
                      city.lon === data.weather.lon,
                  )
                }
                addFavorite={addFavorites}
                removeFavorite={removeFavorite}
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default MainPage;
