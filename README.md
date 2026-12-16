# Weather Dashboard

A simple website where you choose a city and see its weather.

## Features

- Search any city in the world, with suggestions as you type
- Current weather: temperature, feels like, humidity, wind, pressure, UV
- Sunrise and sunset times
- Hourly forecast (next 12 hours)
- 5-day forecast
- Local time and date of the selected city
- Light / Dark mode
- Celsius / Fahrenheit switch
- "Current Location" button
- Remembers your last city, theme and unit

## Files

| File         | What it does                          |
| ------------ | ------------------------------------- |
| `index.html` | Page structure                        |
| `style.css`  | Design and layout (light and dark)    |
| `script.js`  | Loads weather data and updates the page |

## How to run

1. Put `index.html`, `style.css` and `script.js` in the same folder.
2. Open `index.html` in your browser.
3. Make sure you are connected to the internet.

No installation or API key is needed.

## API

The project uses [Open-Meteo](https://open-meteo.com/), a free weather API:

- Forecast: `https://api.open-meteo.com/v1/forecast`
- City search: `https://geocoding-api.open-meteo.com/v1/search`

Open-Meteo is free for non-commercial use.

## Hosting online

Upload the three files to any static host, for example GitHub Pages, Netlify or Vercel.

## Notes

- The weather icons are emoji.
- The design is based on a Figma weather dashboard layout.
