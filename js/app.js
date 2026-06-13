const containerCustom = document.querySelector('.container-custom');
const form = document.getElementById('weatherForm');
const city = document.querySelector('.container-custom form input');
const errorContainer = document.querySelector('.container-custom .error');
const keyAPI = 'c023f9b020e94078906e319fddbe799d';

const getLatLon = async (city) => {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${keyAPI}`
    );
    const data = await res.json();

    if (data.length === 0) return null;

    return { lat: data[0].lat, lon: data[0].lon };
  } catch (error) {
    console.error('Gagal memuat koordinat:', error);
    return null;
  }
};

const getWeather = async (city) => {
  try {
    const dataLatLon = await getLatLon(city);
    if (!dataLatLon) return null;

    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${dataLatLon.lat}&lon=${dataLatLon.lon}&units=metric&appid=${keyAPI}`
    );
    const data = await res.json();

    return {
      name: data.name,
      weather: data.weather[0].main,
      humidity: data.main.humidity,
      wind: data.wind.speed,
      temp: Math.round(data.main.temp),
    };
  } catch (error) {
    console.error('Gagal memuat cuaca:', error);
    return null;
  }
};

form.addEventListener('submit', async (e) => {
  try {
    e.preventDefault();
    const cityValue = city.value.trim();

    if (cityValue === '') return;

    if (cityValue.length < 3) {
      errorContainer.classList.remove('d-none');
      errorContainer.querySelector('.alert').innerText = 'Please enter at least 3 characters!';

      const oldMain = document.querySelector('.container-custom main');
      if (oldMain) oldMain.remove();
      return;
    }

    const dataCity = await getWeather(cityValue);

    if (!dataCity) {
      errorContainer.classList.remove('d-none');

      const oldMain = document.querySelector('.container-custom main');
      if (oldMain) oldMain.remove();
      return;
    }

    errorContainer.classList.add('d-none');

    const oldMain = document.querySelector('.container-custom main');
    if (oldMain) {
      oldMain.remove();
    }

    const main = document.createElement('main');
    const namaKota = cityValue[0].toUpperCase() + cityValue.slice(1);
    let weather = dataCity.weather;
    let imgValue = '';

    switch (weather) {
      case 'Clear':
        imgValue = 'img/clear.png';
        break;
      case 'Clouds':
        imgValue = 'img/clouds.png';
        break;
      case 'Rain':
      case 'Drizzle':
        imgValue = 'img/rain.png';
        break;
      case 'Thunderstorm':
        imgValue = 'img/thunderstorm.png';
        break;
      case 'Snow':
        imgValue = 'img/snow.png';
        break;
      default:
        imgValue = 'img/mist.png';
    }

    main.setAttribute('class', 'content mb-3');
    main.innerHTML = `
      <section class="mb-4">
          <img src="${imgValue}" alt="Weather Status" />
          <h1>${namaKota}</h1>
          <p class="weather-desc">${dataCity.weather}</p>
          <p class="temp">${dataCity.temp}<sup>o</sup>C</p>
        </section>

        <section class="content-hw">
          <div class="humidity">
            <img src="img/humidity.png" alt="Humidity" />
            <div>
              <p>Humidity</p>
              <p>${dataCity.humidity}%</p>
            </div>
          </div>
          <div class="wind">
            <img src="img/wind.png" alt="Wind Speed" />
            <div>
              <p>Wind Speed</p>
              <p>${dataCity.wind} km/h</p>
            </div>
          </div>
        </section>`;

    form.insertAdjacentElement('afterend', main);

    city.value = '';
  } catch (error) {
    console.log(error);
  }
});

getWeather('Jakarta');
