import { useEffect, useState } from "react";

function useCitySearch(query) {
  const [suggestions, setSuggestions] = useState([]);
  const [searchloading, setLoading] = useState(false);
  const [searcherror, setError] = useState("");

  const clearSuggestions = () => {
    setSuggestions([]);
  };

  useEffect(() => {
    setSuggestions([]);
    setError("");

    if (query.length < 3) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const req = await fetch(
          `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${import.meta.env.VITE_WEATHER_API_KEY}`,
          { signal: controller.signal },
        );

        if (!req.ok) {
          throw new Error(`City search failed (${req.status})`);
        }

        const res = await req.json();

        if (!Array.isArray(res)) {
          throw new Error("Expected an array of city suggestions");
        }

        if (!controller.signal.aborted) {
          setSuggestions(res);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError("Could not load city suggestions.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return { suggestions, searchloading, searcherror, clearSuggestions };
}

export default useCitySearch;
