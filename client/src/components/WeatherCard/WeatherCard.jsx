import React from "react";
import { RingLoader } from "react-spinners";
import "./styleWeatherCard.css";

function WeatherCard({
  weather,
  loading,
  error,
  cityName,
  featured = false,
  isFavorite,
  addFavorite,
  removeFavorite,
}) {
  const Heading = featured ? "h2" : "h3";
  const favoriteAction = isFavorite
    ? "Remove from favorites"
    : "Add to favorites";
  const showWeather = weather && !loading && !error;
  const { name = cityName, country } = showWeather ? weather : {};

  const handleFavorite = () => {
    const city = {
      lat: weather.lat,
      lon: weather.lon,
      name,
      country,
    };

    isFavorite ? removeFavorite(city) : addFavorite(city);
  };

  return (
    <article
      className={`weatherCard${featured ? " weatherCardFeatured" : ""}`}
      aria-busy={loading}
    >
      <header className="weatherCardHeader">
        <div>
          {featured && <p className="weatherCardLabel">Current weather</p>}
          <Heading className="weatherCityName">{name}</Heading>
          {country && <p className="weatherCountry">{country}</p>}
        </div>
        {showWeather && (
          <button
            className="favoriteToggle"
            type="button"
            aria-label={`Favorite ${name}`}
            aria-pressed={isFavorite}
            title={favoriteAction}
            onClick={handleFavorite}
          >
            <img
              src={isFavorite ? "/icons/star-full.png" : "/icons/star-empty.png"}
              alt=""
            />
          </button>
        )}
      </header>
      {error ? (
        <p className="weatherCardStatus weatherCardError" role="status">
          {error}
        </p>
      ) : showWeather ? (
        <>
          <div className="weatherReading">
            <div>
              <p className="weatherTemperature">
                {Math.round(weather.temp)}
                <span>°C</span>
              </p>
              <p className="weatherCondition">{weather.description}</p>
            </div>
            <img
              className="weatherReadingIcon"
              src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
              alt=""
              width="100"
              height="100"
            />
          </div>
          <dl className="weatherMetrics">
            <div>
              <dt>Feels like</dt>
              <dd>{Math.round(weather.feelsLike)}°</dd>
            </div>
            <div>
              <dt>Low / High</dt>
              <dd>{Math.round(weather.min)}° / {Math.round(weather.max)}°</dd>
            </div>
            <div>
              <dt>Humidity</dt>
              <dd>{weather.humidity}%</dd>
            </div>
            <div>
              <dt>Wind</dt>
              <dd>{weather.windSpeed} m/s</dd>
            </div>
          </dl>
        </>
      ) : (
        <div className="weatherCardStatus" role="status">
          <RingLoader color="currentColor" size={20} />
          Loading weather…
        </div>
      )}
    </article>
  );
}

export default React.memo(WeatherCard);
