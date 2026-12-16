// ---------- Helpers ----------
function $(id) {
  return document.getElementById(id);
}

// Weather code -> [description, day icon, optional night icon]
const WEATHER_CODES = {
  0:  ['Clear', '☀️', '🌙'],
  1:  ['Mostly clear', '🌤️', '🌙'],
  2:  ['Partly cloudy', '⛅'],
  3:  ['Clouds', '☁️'],
  45: ['Mist', '🌫️'],
  48: ['Mist', '🌫️'],
  51: ['Drizzle', '🌦️'],
  53: ['Drizzle', '🌦️'],
  55: ['Drizzle', '🌦️'],
  56: ['Drizzle', '🌦️'],
  57: ['Drizzle', '🌦️'],
  61: ['Rain', '🌧️'],
  63: ['Rain', '🌧️'],
  65: ['Heavy rain', '🌧️'],
  66: ['Rain', '🌧️'],
  67: ['Rain', '🌧️'],
  71: ['Snow', '🌨️'],
  73: ['Snow', '🌨️'],
  75: ['Heavy snow', '❄️'],
  77: ['Snow', '❄️'],
  80: ['Showers', '🌦️'],
  81: ['Showers', '🌧️'],
  82: ['Heavy showers', '🌧️'],
  85: ['Snow showers', '🌨️'],
  86: ['Snow showers', '🌨️'],
  95: ['Thunderstorm', '⛈️'],
  96: ['Thunderstorm', '⛈️'],
  99: ['Thunderstorm', '⛈️']
};

function describeWeather(code, isDay = 1) {
  const info = WEATHER_CODES[code] || ['–', '🌡️'];
  const nightIcon = info[2];
  return {
    text: info[0],
    icon: !isDay && nightIcon ? nightIcon : info[1]
  };
}

// ---------- State ----------
let place = JSON.parse(localStorage.getItem('place')) || { name: 'Athens', lat: 37.98, lon: 23.73 };
let useFahrenheit = localStorage.getItem('fahr') === '1';
let weather = null;
let searchTimer = null;

if (localStorage.getItem('dark') === '1') {
  document.body.classList.add('dark');
}

// ---------- Dark mode and units ----------
function updateButtons() {
  const isDark = document.body.classList.contains('dark');
  $('mode').textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
  $('unit').textContent = useFahrenheit ? '°F' : '°C';
}

$('mode').onclick = function () {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  localStorage.setItem('dark', isDark ? '1' : '0');
  updateButtons();
};

$('unit').onclick = function () {
  useFahrenheit = !useFahrenheit;
  localStorage.setItem('fahr', useFahrenheit ? '1' : '0');
  updateButtons();
  loadWeather();
};

updateButtons();

// ---------- Load weather ----------
async function loadWeather() {
  $('msg').textContent = 'Loading…';

  const url =
    'https://api.open-meteo.com/v1/forecast' +
    '?latitude=' + place.lat +
    '&longitude=' + place.lon +
    '&current=temperature_2m,apparent_temperature,relative_humidity_2m,pressure_msl,wind_speed_10m,weather_code,is_day' +
    '&hourly=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m,is_day' +
    '&daily=weather_code,temperature_2m_max,sunrise,sunset,uv_index_max' +
    '&timezone=auto&forecast_days=6' +
    '&temperature_unit=' + (useFahrenheit ? 'fahrenheit' : 'celsius');

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Request failed');
    weather = await response.json();
    showWeather();
    $('msg').textContent = '';
  } catch (error) {
    $('msg').textContent = 'Could not load weather. Check your internet connection and try again.';
  }
}

// ---------- Show weather on the page ----------
function showWeather() {
  const current = weather.current;
  const daily = weather.daily;
  const hourly = weather.hourly;
  const timezone = weather.timezone;
  const unit = useFahrenheit ? '°F' : '°C';
  const now = new Date();

  // City, time, date
  $('city').textContent = place.name;
  $('clock').textContent = now.toLocaleTimeString('en-GB', {
    timeZone: timezone, hour: '2-digit', minute: '2-digit'
  });
  $('date').textContent = now.toLocaleDateString('en-GB', {
    timeZone: timezone, weekday: 'long', day: 'numeric', month: 'short'
  });

  // Current conditions
  const now_info = describeWeather(current.weather_code, current.is_day);
  $('temp').textContent = Math.round(current.temperature_2m) + unit;
  $('feel').textContent = Math.round(current.apparent_temperature) + unit;
  $('icon').textContent = now_info.icon;
  $('wt').textContent = now_info.text;
  $('hum').textContent = Math.round(current.relative_humidity_2m) + '%';
  $('wind').textContent = Math.round(current.wind_speed_10m) + 'km/h';
  $('pres').textContent = Math.round(current.pressure_msl) + 'hPa';
  $('uv').textContent = Math.round(daily.uv_index_max[0]);
  $('rise').textContent = daily.sunrise[0].slice(11);
  $('set').textContent = daily.sunset[0].slice(11);

  // Next 5 days
  let daysHtml = '';
  for (let i = 1; i <= 5; i++) {
    const info = describeWeather(daily.weather_code[i]);
    const dayName = new Date(daily.time[i] + 'T12:00:00').toLocaleDateString('en-GB', {
      weekday: 'long', day: 'numeric', month: 'short'
    });
    daysHtml +=
      '<div class="day">' +
        '<span class="day-icon">' + info.icon + '</span>' +
        '<span class="day-temp">' + Math.round(daily.temperature_2m_max[i]) + unit + '</span>' +
        '<span class="day-name">' + dayName + '</span>' +
      '</div>';
  }
  $('days').innerHTML = daysHtml;

  // Next 12 hours, starting from the current hour
  let start = hourly.time.findIndex(function (t) {
    return t >= current.time.slice(0, 13) + ':00';
  });
  if (start < 0) start = 0;

  let hoursHtml = '';
  for (let i = start; i < start + 12 && i < hourly.time.length; i++) {
    const info = describeWeather(hourly.weather_code[i], hourly.is_day[i]);
    const arrowAngle = hourly.wind_direction_10m[i] + 180;
    hoursHtml +=
      '<div class="hour">' +
        '<span class="hour-time">' + hourly.time[i].slice(11) + '</span>' +
        '<span class="hour-icon">' + info.icon + '</span>' +
        '<span class="hour-temp">' + Math.round(hourly.temperature_2m[i]) + unit + '</span>' +
        '<span class="hour-arrow" style="transform: rotate(' + arrowAngle + 'deg)">⬆</span>' +
        '<small>' + Math.round(hourly.wind_speed_10m[i]) + 'km/h</small>' +
      '</div>';
  }
  $('hours').innerHTML = hoursHtml;

  document.title = place.name + ' · ' + Math.round(current.temperature_2m) + unit;
}

// Keep the clock ticking
setInterval(function () {
  if (weather) showWeather();
}, 30000);

// ---------- City search ----------
const searchInput = $('q');
const suggestions = $('sug');

searchInput.addEventListener('input', function () {
  clearTimeout(searchTimer);
  const text = searchInput.value.trim();

  if (text.length < 2) {
    suggestions.style.display = 'none';
    return;
  }

  searchTimer = setTimeout(function () {
    searchCities(text);
  }, 300);
});

async function searchCities(text) {
  try {
    const url =
      'https://geocoding-api.open-meteo.com/v1/search?name=' +
      encodeURIComponent(text) + '&count=6&language=en';
    const data = await (await fetch(url)).json();

    suggestions.innerHTML = '';

    if (!data.results) {
      suggestions.innerHTML = '<div>No cities found</div>';
    } else {
      data.results.forEach(function (city) {
        const item = document.createElement('div');
        item.textContent = [city.name, city.admin1, city.country].filter(Boolean).join(', ');
        item.onclick = function () {
          chooseCity({ name: city.name, lat: city.latitude, lon: city.longitude });
        };
        suggestions.appendChild(item);
      });
    }
    suggestions.style.display = 'block';
  } catch (error) {
    // ignore search errors
  }
}

// Enter key picks the first suggestion
searchInput.addEventListener('keydown', function (e) {
  if (e.key === 'Enter' && suggestions.firstChild && suggestions.firstChild.onclick) {
    suggestions.firstChild.onclick();
  }
});

// Click outside closes the suggestions
document.addEventListener('click', function (e) {
  if (!e.target.closest('.search')) {
    suggestions.style.display = 'none';
  }
});

function chooseCity(newPlace) {
  place = newPlace;
  localStorage.setItem('place', JSON.stringify(place));
  searchInput.value = '';
  suggestions.style.display = 'none';
  loadWeather();
}

// ---------- Current location ----------
$('loc').onclick = function () {
  if (!navigator.geolocation) {
    $('msg').textContent = 'Geolocation not supported.';
    return;
  }

  $('msg').textContent = 'Finding your location…';

  navigator.geolocation.getCurrentPosition(
    function (position) {
      chooseCity({
        name: 'Your location',
        lat: position.coords.latitude,
        lon: position.coords.longitude
      });
    },
    function () {
      $('msg').textContent = 'Location permission denied.';
    }
  );
};

// ---------- Start ----------
loadWeather();
