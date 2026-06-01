const userTab = document.querySelector("[data-userWeather]");
const searchTab = document.querySelector("[data-searchWeather]");
const userContainer = document.querySelector(".weather-container");

const grantAccessContainer = document.querySelector(".grant-location-container");
const searchForm = document.querySelector("[data-searchForm]");
const loadingScreen = document.querySelector(".loading-container");
const userInfoContainer = document.querySelector(".user-info-container");

// initially variables
let oldTab = userTab;
const API_KEY = "fb4e413f42e549a5d4b6b09c4a3f0782";
oldTab.classList.add("current-tab");
getfromSessionStorage();




function switchTab(newTab){
    if (newTab != oldTab) {
        oldTab.classList.remove("current-tab");
        oldTab = newTab;
        oldTab.classList.add("current-tab");

       if (!searchForm.classList.contains("active")) {
        // kya search form val container is invisible , if yes then make it visible
            userInfoContainer.classList.remove("active");
            grantAccessContainer.classList.remove("active");
            searchForm.classList.add("active");
        } 
        // default me search vale tab pe the , ab searchWeather tab visible krna hai
        else {
        searchForm.classList.remove("active"); 
        userInfoContainer.classList.remove("active");
        // ab me yourweather tab me aaya hu to weather bhi disply krna hoga, 
        // so lets check local storage first for coordinates , if we haved save them there
        getfromSessionStorage();
        }
    }
}
userTab.addEventListener("click", () => {
    // pass clicked ta as input parameter
    switchTab(userTab);
});

searchTab.addEventListener("click", () => {
    // pass clicked ta as input parameter
    switchTab(searchTab);
});

// check if coordinates are alredy present in session storage
function getfromSessionStorage(){
    const localCoordinates = sessionStorage.getItem("user-coordinates");

    if(!localCoordinates) {
        // agr local coordinates nhi mile to grantAccessContainer ke tab ko open krna hai
         grantAccessContainer.classList.add("active");
    }
    // aur agr cooordinates mie lat and logi ke to unko use krke api call se weather ki info leke aana hai 
    else {
        const coordinates = JSON.parse(localCoordinates);
        fetchUserWeatherInfo(coordinates);
    }
}

async function fetchUserWeatherInfo(coordinates){
    const {lat, lon} = coordinates;
     
    // make a grantcontainer invisible
    grantAccessContainer.classList.remove("active");
    // maker loader visible
    loadingScreen.classList.add("active");
    // active vali class dala hai 

    // API call
    try {
        const response = await fetch (
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
            // `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
        );
        const data = await response.json();

        loadingScreen.classList.remove("active");
        userInfoContainer.classList.add("active");
        // api call ke bad jo data aayega us data se value(temperature, location, contry code) nikalke UI ke andr put krta hai 
        renderWeatherInfo(data);
    }
    catch(err) {
        loadingScreen.classList.remove("active");
         console.log("Error:", err);
    }
}

function renderWeatherInfo(weatherInfo) {
    // firstly we have fetch he element 

    const cityName = document.querySelector("[data-cityName]");
    const countryIcon = document.querySelector("[data-countryIcon]");
    const weatherDesc = document.querySelector("[data-weatherDesc]");
    const weatherIcon = document.querySelector("[data-weatherIcon]");
    const temp = document.querySelector("[data-temp]");
    const windspeed = document.querySelector("[data-windspeed]");
    const humidity = document.querySelector("[data-humidity]");
    const cloudiness = document.querySelector("[data-cloudiness]");
    // fetch values from weatherInfo object and put it UI elements
    // ab sari values fill krni hai
cityName.innerText = weatherInfo.name;
countryIcon.src =
`https://flagcdn.com/144x108/${weatherInfo?.sys?.country.toLowerCase()}.png`;
weatherDesc.innerText = weatherInfo?.weather?.[0]?.description;
weatherIcon.src =
`https://openweathermap.org/img/w/${weatherInfo?.weather?.[0]?.icon}.png`;
temp.innerText = `${weatherInfo?.main?.temp} °C`;
windspeed.innerText = `${weatherInfo?.wind?.speed} m/s`;
humidity.innerText = `${weatherInfo?.main?.humidity}%`;
cloudiness.innerText = `${weatherInfo?.clouds?.all}%`;


}

function getLocation() {
    if(navigator.geolocation) {
       navigator.geolocation.getCurrentPosition(showPosition); 
    }
    else {
        console.log("No geoLocation Support");
    }
}

function showPosition(position) {
    const userCoordinates = {
        lat: position.coords.latitude,
        lon: position.coords.longitude,
    };

    sessionStorage.setItem("user-coordinates", JSON.stringify(userCoordinates));
    fetchUserWeatherInfo(userCoordinates);
}

const grantAccessButton = document.querySelector("[data-grantAccess]");
grantAccessButton.addEventListener("click", getLocation );

const searchInput = document.querySelector("[data-searchInput]");
searchForm.addEventListener("submit",(e) =>{
    e.preventDefault();
    let cityName = searchInput.value.trim();
    if(cityName === "") 
        return;
    else
    fetchSearchWeatherInfo(cityName);

});

async function fetchSearchWeatherInfo(city) {
    loadingScreen.classList.add("active");
    userInfoContainer.classList.remove("active");
    grantAccessContainer.classList.remove("active");

    try {
         const response = await fetch (
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
        );
        const data = await response.json();
         console.log("Search Weather Data:", data);
        loadingScreen.classList.remove("active");
        if(data.cod == "404") {
            alert("City not found");
            return;
        }

        searchForm.classList.add("active");
        userInfoContainer.classList.add("active");
        renderWeatherInfo(data);
    } catch(err) {
        loadingScreen.classList.remove("active");
        console.log("Search Error:", err);
    }
}
