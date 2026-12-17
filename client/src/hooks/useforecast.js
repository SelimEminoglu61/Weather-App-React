import { useState, useEffect } from "react";

function useForecast(lat, lon) {
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (lat === null || lon === null) return;
    const controller = new AbortController();

    const fetchForecast = async () => {
      if (controller.signal.aborted) return;

      try {
        setLoading(true);
        setError(null);
        setForecast(null);

        const params = new URLSearchParams({
          lat: String(lat),
          lon: String(lon),
        });

        const req = await fetch(`/api/forecast?${params}`, {
          signal: controller.signal,
          priority: "low",
        });

        if (!req.ok) {
          throw new Error("Could not load weather.");
        }

        const data = await req.json();

        if (controller.signal.aborted) return;

        setForecast(data);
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
    // Let Strict Mode clean up its first effect before sending the request.
    queueMicrotask(fetchForecast);
    return () => controller.abort();
  }, [lat, lon]);
  return { forecast, loading, error };
}

export default useForecast;
