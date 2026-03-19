document.addEventListener("DOMContentLoaded", () => {

/* ---------------- CONFIG ---------------- */

const apiKey = "7899406f56b7dec6ccf8aafccdbdde83";

const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const weatherCard = document.getElementById("weatherCard");

const voiceBtn = document.getElementById("voiceBtn");
const voiceBtn2 = document.getElementById("voiceBtn2");
const voiceStatus = document.getElementById("voiceStatus");

/* ---------------- SEARCH EVENTS ---------------- */

searchBtn.addEventListener("click", getWeather);

cityInput.addEventListener("keypress", (e) => {
if(e.key === "Enter") getWeather();
});


/* ---------------- VOICE SEARCH ---------------- */

const SpeechRecognition =
window.SpeechRecognition || window.webkitSpeechRecognition;

if(SpeechRecognition){

const recognition = new SpeechRecognition();

recognition.lang = "en-IN";
recognition.continuous = false;

const startVoice = () => {

recognition.start();

if(voiceBtn) voiceBtn.innerText = "Listening...";
if(voiceStatus) voiceStatus.innerText = "🎤 Listening...";

};

if(voiceBtn) voiceBtn.addEventListener("click", startVoice);
if(voiceBtn2) voiceBtn2.addEventListener("click", startVoice);

recognition.onresult = function(event){

let transcript = event.results[0][0].transcript.toLowerCase();

transcript = transcript
.replace("weather in","")
.replace("temperature in","")
.replace("weather","")
.replace("temperature","");

transcript = transcript.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"");

transcript = transcript.trim();

cityInput.value = transcript;

if(voiceBtn) voiceBtn.innerText = "🎤 Speak City";
if(voiceStatus) voiceStatus.innerText = `📍 You said: ${transcript}`;

getWeather();

};

recognition.onerror = function(){

if(voiceBtn) voiceBtn.innerText="🎤 Speak City";
if(voiceStatus) voiceStatus.innerText="Voice error";

};

}


/* ---------------- WEATHER API ---------------- */

async function getWeather(){

const city = cityInput.value.trim();

if(!city) return;

try{

const url =
`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`;

const response = await fetch(url);
const data = await response.json();

if(data.cod !== 200){
alert("City not found");
return;
}

displayWeather(data);

getHourly(city);

getForecast(city);

}catch(err){

console.error(err);
alert("Error fetching weather");

}

}


/* ---------------- DISPLAY WEATHER ---------------- */

function displayWeather(data){

document.getElementById("cityName").innerText = data.name;

document.getElementById("temperature").innerText =
Math.round(data.main.temp) + "°C";

document.getElementById("description").innerText =
data.weather[0].description;

document.getElementById("humidity").innerText =
"Humidity: " + data.main.humidity + "%";

document.getElementById("wind").innerText =
"Wind: " + data.wind.speed + " m/s";

document.getElementById("windKph").innerText =
Math.round(data.wind.speed * 3.6) + " kph";

document.getElementById("humidityValue").innerText =
data.main.humidity + "%";

document.getElementById("pressure").innerText =
data.main.pressure + " hPa";

document.getElementById("sunrise").innerText =
new Date(data.sys.sunrise * 1000).toLocaleTimeString();

document.getElementById("sunset").innerText =
new Date(data.sys.sunset * 1000).toLocaleTimeString();

const icon = data.weather[0].icon;

document.getElementById("weatherIcon").src =
`https://openweathermap.org/img/wn/${icon}@2x.png`;

weatherCard.style.display = "block";

setWeatherEffect(data.weather[0].main, data.main.temp);

}


/* ---------------- HOURLY FORECAST ---------------- */

async function getHourly(city){

const url =
`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`;

const res = await fetch(url);
const data = await res.json();

const container = document.getElementById("hourlyForecast");

container.innerHTML = "";

for(let i=0;i<8;i++){

const hour = new Date(data.list[i].dt_txt).getHours();

container.innerHTML += `

<div class="hour-box">
<p>${hour}:00</p>
<img src="https://openweathermap.org/img/wn/${data.list[i].weather[0].icon}.png">
<p>${Math.round(data.list[i].main.temp)}°</p>
</div>

`;

}

}


/* ---------------- 5 DAY FORECAST ---------------- */

async function getForecast(city){

const url =
`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`;

const res = await fetch(url);
const data = await res.json();

const forecast = document.getElementById("forecast");

forecast.innerHTML = "";

for(let i=0;i<5;i++){

const item = data.list[i*8];

const day = new Date(item.dt_txt)
.toLocaleDateString("en-US",{weekday:"short"});

forecast.innerHTML += `

<div class="forecast-day">
<p>${day}</p>
<img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png">
<p>${Math.round(item.main.temp)}°</p>
</div>

`;

}

}


/* ---------------- WEATHER EFFECTS ---------------- */

function setWeatherEffect(condition,temp){

clearEffects();

document.body.className="";

condition = condition.toLowerCase();

if(condition.includes("snow") || temp<=0){

document.body.classList.add("snow");
createSnow();

}
else if(
condition.includes("rain") ||
condition.includes("drizzle") ||
condition.includes("thunderstorm")
){

document.body.classList.add("rain");
createRain();

}
else if(condition.includes("clear")){

document.body.classList.add("clear");
createSun();

}
else if(condition.includes("cloud")){

document.body.classList.add("clouds");

}

}


/* ---------------- EFFECT GENERATORS ---------------- */

function createSun(){

const sun = document.createElement("div");

sun.classList.add("sun");

document.body.appendChild(sun);

}

function createSnow(){

for(let i=0;i<80;i++){

const snow = document.createElement("div");

snow.classList.add("snowflake");

snow.style.left = Math.random()*window.innerWidth+"px";

snow.style.animationDuration =
(Math.random()*3+2)+"s";

document.body.appendChild(snow);

}

}

function createRain(){

for(let i=0;i<100;i++){

const rain = document.createElement("div");

rain.classList.add("raindrop");

rain.style.left = Math.random()*window.innerWidth+"px";

rain.style.animationDuration =
(Math.random()*1+0.5)+"s";

document.body.appendChild(rain);

}

}

function clearEffects(){

document
.querySelectorAll(".snowflake,.raindrop,.sun")
.forEach(el=>el.remove());

}


/* ---------------- AI WEATHER CHATBOT ---------------- */

const sendBtn = document.getElementById("sendBtn");
const chatInput = document.getElementById("chatInput");
const chatBox = document.getElementById("chatBox");

sendBtn.addEventListener("click", sendMessage);

chatInput.addEventListener("keypress",(e)=>{
if(e.key==="Enter") sendMessage();
});


async function sendMessage(){

const message = chatInput.value.trim();

if(!message) return;

addMessage(message,"user");

chatInput.value="";

try{

const response = await fetch(
"https://openrouter.ai/api/v1/chat/completions",
{
method:"POST",
headers:{
"Content-Type":"application/json",
"Authorization":"Bearer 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"
},
body:JSON.stringify({
model:"openrouter/auto",
messages:[
{
role:"system",
content:"You are a helpful weather assistant."
},
{
role:"user",
content:message
}
]
})
});

const data = await response.json();

const reply =
data.choices?.[0]?.message?.content
|| "AI could not respond.";

addMessage(reply,"bot");

}catch(err){

console.error(err);

addMessage("Error connecting to AI.","bot");

}

}


function addMessage(text,type){

const msg = document.createElement("div");

msg.classList.add(
type==="user"?"user-msg":"bot-msg"
);

msg.innerText = text;

chatBox.appendChild(msg);

chatBox.scrollTop = chatBox.scrollHeight;

}

});