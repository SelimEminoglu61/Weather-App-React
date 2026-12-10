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

    const trimmedQuery = query.trim();

    if (trimmedQuery.length < 3) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q: trimmedQuery });

        const req = await fetch(`/api/cities?${params}`, {
          signal: controller.signal,
        });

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
