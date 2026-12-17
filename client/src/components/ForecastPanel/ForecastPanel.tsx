const forecastTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});



type ForecastPanelProps = {
  forecast: {
    timezoneOffset: number;
    items: {
      timestamp: number;
      temp: number;
      icon: string;
      description: string;
    }[];
  } | null;
  forecastLoading: boolean;
  forecastError: string | null;
};

export default function ForecastPanel({
  forecast,
  forecastLoading,
  forecastError,
}: ForecastPanelProps) {
  return (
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

            {forecast && forecast?.items.length > 0 && (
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
          </section>);
}