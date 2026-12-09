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

  return Response.json(await response.json());
} catch {
  return Response.json({ error: "Could not load weather." }, { status: 502 });
}
}