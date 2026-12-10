import { useState, useEffect } from "react";

function useWeather(lat, lon) {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (lat === null || lon === null) return;
    const controller = new AbortController();

    const fetchWeather = async () => {
      try {
        setLoading(true);
        setError(null);
        setWeather(null);

        const params = new URLSearchParams({
          lat: String(lat),
          lon: String(lon),
        });

        const req = await fetch(`/api/weather?${params}`, {
          signal: controller.signal,
        });

        if (!req.ok) {
          throw new Error("Could not load weather.");
        }

        const data = await req.json();

        if (controller.signal.aborted) return;

        setWeather(data);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };
    fetchWeather();
    return () => controller.abort();
  }, [lat, lon]);
  return { weather, loading, error };
}

export default useWeather;
