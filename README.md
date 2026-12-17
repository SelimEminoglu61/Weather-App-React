# Weather App V2

A responsive weather dashboard for checking current conditions and upcoming forecasts. The React frontend uses TypeScript Vercel Functions to fetch and validate data from OpenWeather.

[Live demo](https://weather-app-react-1-self.vercel.app/) · [Development log](WORK_LOG.md)

## Features

- Search for cities with debounced suggestions and keyboard navigation.
- View current temperature, feels-like temperature, daily low and high, humidity, and wind speed.
- Browse up to eight forecasts at three-hour intervals in the selected city's local time.
- Save favorite cities and reopen recent searches. Favorites, recent searches, and the light or dark theme are stored in the browser.
- View current weather for five popular cities, with secondary requests deferred until their cards are visible.

## Performance

The live Vercel deployment scored **100/100** in Performance, Accessibility, Best Practices, and SEO in the release Lighthouse check on 17 December 2026.

The initial HTML renders the first view of the weather card before React runs. Responsive WebP backgrounds reduce image transfer, and the first weather request starts from the HTML. In a controlled mobile Chrome comparison of production builds, median Largest Contentful Paint (LCP) decreased from **0.93 s to 0.58 s**. The [development log](WORK_LOG.md) records the test settings and results.

## Stack

- React 18, Vite, and CSS for the frontend
- TypeScript and Vercel Functions for the API
- OpenWeather for current conditions, forecasts, and city geocoding
- Node.js test runner for API tests

## Local development

Use Node.js 24 and npm. From the repository root, run:

```sh
cd client
npm ci
```

Create `client/.env` with your [OpenWeather API key](https://home.openweathermap.org/api_keys).

```dotenv
OPENWEATHER_API_KEY=your_openweather_api_key
```

Run the frontend and local API routes together with [Vercel CLI](https://vercel.com/docs/cli/dev).

```sh
npx vercel dev --local --listen 3000
```

Open [localhost:3000](http://localhost:3000/). The API key is read by the server functions.

## Checks

Run these commands from `client/`.

```sh
npm test
npx tsc --noEmit
npm run build
```

The test suite covers forecast request validation, successful response normalization, and invalid provider data. Vite writes the production build to `client/dist/`.

## API

| Endpoint | Query parameters | Purpose |
| --- | --- | --- |
| `GET /api/weather` | `lat`, `lon` | Current conditions for a location |
| `GET /api/forecast` | `lat`, `lon` | Upcoming forecast entries and the city's UTC offset |
| `GET /api/cities` | `q` (at least three characters) | City suggestions with coordinates and country codes |

## Deployment

Set the Vercel project's **Root Directory** to `client` and add `OPENWEATHER_API_KEY` to the deployment environment. The Vite build and the functions in `client/api/` deploy together.

## Author and license

[Selim Eminoğlu](https://github.com/SelimEminoglu61) · [GNU GPL v3](client/LICENSE)
