
// Search weather by city name
async function searchWeather() {

    let city = document.getElementById("cityInput").value.trim();

    if (city === "") {
        showMessage("Please enter a city name!");
        return;
    }

    showMessage("Searching weather...");

    try {

        // Find city location
        let url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        let response = await fetch(url);
        let data = await response.json();

        if (!response.ok) {
            throw new Error("City search failed");
        }

        if (!data.results || data.results.length === 0) {
            showMessage("City not found!");
            return;
        }

        let place = data.results[0];

        getWeather(
            place.latitude,
            place.longitude,
            place.name
        );

    } catch (error) {

        showMessage("Something went wrong. Check your internet.");

    }
}


// Get weather information
async function getWeather(latitude, longitude, city) {

    showMessage("Loading weather...");

    try {

        let url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

        let response = await fetch(url);
        let data = await response.json();

        if (!response.ok) {
            throw new Error("Weather not available");
        }

        // Show city name
        document.getElementById("city").innerText = city;

        // Show temperature
        document.getElementById("temperature").innerText =
            data.current.temperature_2m + "°C";

        // Show humidity
        document.getElementById("humidity").innerText =
            data.current.relative_humidity_2m + "%";

        // Show wind speed
        document.getElementById("wind").innerText =
            data.current.wind_speed_10m + " km/h";

        // Show weather condition
        let weather = getCondition(data.current.weather_code);

        document.getElementById("condition").innerText =
            weather.text;

        document.getElementById("icon").innerText =
            weather.icon;

        // Show forecast
        showForecast(data.daily);

        showMessage("");

    } catch (error) {

        showMessage("Unable to load weather. Try again!");

    }

}


// Weather condition and icons
function getCondition(code) {

    if (code === 0)
        return { text: "Clear Sky", icon: "☀️" };

    if (code <= 3)
        return { text: "Cloudy", icon: "⛅" };

    if (code === 45 || code === 48)
        return { text: "Foggy", icon: "🌫️" };

    if (code >= 51 && code <= 67)
        return { text: "Rain", icon: "🌧️" };

    if (code >= 71 && code <= 77)
        return { text: "Snow", icon: "❄️" };

    if (code >= 80 && code <= 82)
        return { text: "Rain Showers", icon: "🌦️" };

    if (code >= 85 && code <= 86)
        return { text: "Snow Showers", icon: "🌨️" };

    if (code >= 95)
        return { text: "Thunderstorm", icon: "⛈️" };

    return { text: "Cloudy", icon: "☁️" };

}


// Display five-day forecast
function showForecast(daily) {

    let forecast = document.getElementById("forecast");

    forecast.innerHTML = "";

    for (let i = 0; i < daily.time.length; i++) {

        // Get day name
        let date = new Date(daily.time[i] + "T12:00:00");

        let day = date.toLocaleDateString("en", {
            weekday: "short"
        });

        // Get weather details
        let weather = getCondition(daily.weather_code[i]);

        // Create forecast card
        let card = document.createElement("div");

        card.innerHTML = `
            <strong>${day}</strong>

            <p class="forecast-icon">${weather.icon}</p>

            <p>${daily.temperature_2m_max[i]}°</p>

            <p>${daily.temperature_2m_min[i]}°</p>

            <small>${weather.text}</small>
        `;

        forecast.appendChild(card);

    }

}


// Detect current location
function getLocation() {

    if (!navigator.geolocation) {

        showMessage("Location is not supported!");
        return;

    }

    showMessage("Finding your location...");

    navigator.geolocation.getCurrentPosition(

        function(position) {

            let latitude = position.coords.latitude;
            let longitude = position.coords.longitude;

            getWeather(latitude, longitude, "Your Location");

        },

        function() {

            showMessage("Location denied! Please search by city.");

        }

    );

}


// Show messages
function showMessage(message) {

    document.getElementById("message").innerText = message;

}


// Search when Enter is pressed
document.getElementById("cityInput").addEventListener(
    "keydown",
    function(event) {

        if (event.key === "Enter") {
            searchWeather();
        }

    }
);
