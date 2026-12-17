import assert from "node:assert/strict";
import test from "node:test";
import { GET } from "../api/forecast.ts";
import process from "node:process";

function setTestApiKey(t) {
  const previousKey = process.env.OPENWEATHER_API_KEY;
  t.after(() => {
    if (previousKey === undefined) {
      delete process.env.OPENWEATHER_API_KEY;
    } else {
      process.env.OPENWEATHER_API_KEY = previousKey;
    }
  });
  process.env.OPENWEATHER_API_KEY = "test-key";
}

test("returns 400 when longitude is missing", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch", async () => {
    throw new Error("Unexpected OpenWeather request");
  });

  const request = new Request("http://localhost/api/forecast?lat=41");
  const response = await GET(request);

  assert.equal(response.status, 400);
  assert.equal(fetchMock.mock.callCount(), 0);
});

test("returns a normalized forecast", async (t) => {
  setTestApiKey(t);

  t.mock.method(globalThis, "fetch", async () =>
    Response.json({
      city: { timezone: 10800 },
      list: [
        {
          dt: 1797501600,
          main: { temp: 12 },
          weather: [{ icon: "02d", description: "few clouds" }],
        },
      ],
    }),
  );

  const request = new Request("http://localhost/api/forecast?lat=41&lon=29");
  const response = await GET(request);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    timezoneOffset: 10800,
    items: [
      {
        timestamp: 1797501600,
        temp: 12,
        icon: "02d",
        description: "few clouds",
      },
    ],
  });
});

test("returns 502 when OpenWeather sends an invalid forecast", async (t) => {
  setTestApiKey(t);

  t.mock.method(globalThis, "fetch", async () =>
    Response.json({
      city: { timezone: 10800 },
      list: [{ dt: 1797501600, main: { temp: 12 }, weather: [] }],
    }),
  );

  const request = new Request("http://localhost/api/forecast?lat=41&lon=29");
  const response = await GET(request);

  assert.equal(response.status, 502);
});
