
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function weatherNumber(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error("Invalid weather number");
  }
  return value;
}

function weatherText(value: unknown): string {
  if (typeof value !== "string") {
    throw new Error("Invalid weather text");
  }
  return value;
}

function normalizeWeather(data: unknown) {
  if (
    !isRecord(data) ||
    !isRecord(data.main) ||
    !isRecord(data.wind) ||
    !isRecord(data.coord) ||
    !Array.isArray(data.weather)
  ) {
    throw new Error("Invalid OpenWeather response");
  }

  const condition: unknown = data.weather[0];

  if (!isRecord(condition)) {
    throw new Error("Missing weather condition");
  }

  return {
    name: weatherText(data.name),
    country:
      isRecord(data.sys) && typeof data.sys.country === "string"
        ? data.sys.country
        : "",
    temp: weatherNumber(data.main.temp),
    feelsLike: weatherNumber(data.main.feels_like),
    min: weatherNumber(data.main.temp_min),
    max: weatherNumber(data.main.temp_max),
    humidity: weatherNumber(data.main.humidity),
    description: weatherText(condition.description),
    icon: weatherText(condition.icon),
    windSpeed: weatherNumber(data.wind.speed),
    main: weatherText(condition.main),
    lat: weatherNumber(data.coord.lat),
    lon: weatherNumber(data.coord.lon),
  };
}

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const latText = searchParams.get("lat")?.trim();
  const lonText = searchParams.get("lon")?.trim();

  if (!latText || !lonText) {
    return Response.json(
      { error: "Latitude and longitude are required." },
      { status: 400 },
    );
  }

  const lat = Number(latText);
  const lon = Number(lonText);

  if (
    !Number.isFinite(lat) || lat < -90 || lat > 90 ||
    !Number.isFinite(lon) || lon < -180 || lon > 180
  ) {
    return Response.json(
      { error: "Invalid latitude or longitude." },
      { status: 400 },
    );
  }

  const apiKey = process.env.OPENWEATHER_API_KEY;

if (!apiKey) {
  return Response.json(
    { error: "Weather service is unavailable." },
    { status: 503 },
  );
}

const url = new URL("https://api.openweathermap.org/data/2.5/weather");
url.search = new URLSearchParams({
  lat: String(lat),
  lon: String(lon),
  appid: apiKey,
  units: "metric",
}).toString();

try {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`OpenWeather request failed (${response.status})`);
  }

  const data: unknown = await response.json();
  return Response.json(normalizeWeather(data));
} catch {
  return Response.json({ error: "Could not load weather." }, { status: 502 });
}
}