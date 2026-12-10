function normalizeCity(value: unknown) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("Invalid city result.");
  }

  const { name, lat, lon, country } = value as Record<string, unknown>;

  if (
    typeof name !== "string" ||
    typeof lat !== "number" || !Number.isFinite(lat) || lat < -90 || lat > 90 ||
    typeof lon !== "number" || !Number.isFinite(lon) || lon < -180 || lon > 180
  ) {
    throw new Error("Invalid city result.");
  }

  return {
    name,
    lat,
    lon,
    country: typeof country === "string" ? country : "",
  };
}

export async function GET(request: Request): Promise<Response> {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";

  if (q.length < 3) {
    return Response.json(
      { error: "Enter at least 3 characters." },
      { status: 400 },
    );
  }

  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    return Response.json(
      { error: "City search is unavailable." },
      { status: 503 },
    );
  }

  const url = new URL("https://api.openweathermap.org/geo/1.0/direct");
  url.search = new URLSearchParams({ q, limit: "5", appid: apiKey }).toString();

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("OpenWeather city search failed.");
    }

    const results: unknown = await response.json();

    if (!Array.isArray(results)) {
      throw new Error("Expected an array of cities.");
    }

    return Response.json(results.map(normalizeCity));
  } catch {
    return Response.json(
      { error: "Could not load city suggestions." },
      { status: 502 },
    );
  }
}