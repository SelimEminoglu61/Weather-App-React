import { useState, useEffect } from "react";

function useWeather(lat, lon, { enabled = true, priority = "auto" } = {}) {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!enabled || lat === null || lon === null) return;
    const controller = new AbortController();

    const fetchWeather = async () => {
      if (controller.signal.aborted) return;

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
          priority,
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
    // Let Strict Mode clean up its first effect before consuming the preload.
    queueMicrotask(fetchWeather);
    return () => controller.abort();
  }, [lat, lon, enabled, priority]);
  return { weather, loading: !enabled || loading, error };
}

export default useWeather;
