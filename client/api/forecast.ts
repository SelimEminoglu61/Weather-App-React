function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeForecast(data: unknown) {
  if (!isRecord(data) || !isRecord(data.city)) {
    throw new Error("Invalid OpenWeather response");
  }

  if (!Array.isArray(data.list)) {
    throw new Error("Wrong type for list.");
  }

  const timezoneOffset = data.city.timezone;

  if (typeof timezoneOffset !== "number" || !Number.isFinite(timezoneOffset)) {
    throw new Error("Invalid forecast timezone.");
  }

  const items = data.list.map((item: unknown) => {
    if (!isRecord(item) || !isRecord(item.main)) {
      throw new Error("Invalid forecast item.");
    }

    const timestamp = item.dt;
    const temp = item.main.temp;

    if (
      typeof timestamp !== "number" ||
      !Number.isFinite(timestamp) ||
      typeof temp !== "number" ||
      !Number.isFinite(temp)
    ) {
      throw new Error("Invalid forecast timestamp or temperature.");
    }

    if (!Array.isArray(item.weather)) {
      throw new Error("Invalid forecast weather array.");
    }

    const condition: unknown = item.weather[0];

    if (!isRecord(condition)) {
      throw new Error("Missing forecast weather condition.");
    }

    const { icon, description } = condition;

    if (typeof icon !== "string" || typeof description !== "string") {
      throw new Error("Invalid forecast icon or description.");
    }

    return { timestamp, temp, icon, description };
  });
  return { timezoneOffset, items };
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
    !Number.isFinite(lat) ||
    lat < -90 ||
    lat > 90 ||
    !Number.isFinite(lon) ||
    lon < -180 ||
    lon > 180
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

  const url = new URL("https://api.openweathermap.org/data/2.5/forecast");
  url.search = new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
    appid: apiKey,
    units: "metric",
    cnt: "8",
  }).toString();

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`OpenWeather request failed (${response.status})`);
    }

    const data: unknown = await response.json();

    return Response.json(normalizeForecast(data));
  } catch {
    return Response.json({ error: "Could not load weather." }, { status: 502 });
  }
}
