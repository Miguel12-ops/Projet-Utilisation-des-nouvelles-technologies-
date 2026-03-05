const token = "0ac2fefe6c8ed60dd3422cf0b3ba2951ae5c9e4e";
let cities = [];
let chart = null;

const pollutantsList = ["pm25", "pm10", "no2", "o3", "so2", "co"];

const addCityBtn = document.getElementById("add-city-btn");
const cityInput = document.getElementById("city-input");
const citiesCards = document.getElementById("cities-cards");

// Ajouter une ville depuis l'input
addCityBtn.addEventListener("click", async () => {
    const cityName = cityInput.value.trim();
    if (!cityName) return;

    if (!cities.includes(cityName)) {
        cities.push(cityName);
        cityInput.value = "";
        await renderCities();
        updateChart();
    } else {
        alert("Cette ville est déjà ajoutée !");
    }
});

// Supprimer une ville
function removeCity(city) {
    cities = cities.filter(c => c !== city);
    renderCities();
    updateChart();
}

// Récupérer les données WAQI pour une ville
async function getCityData(city) {
    try {
        const res = await fetch(`https://api.waqi.info/feed/${city}/?token=${token}`);
        const data = await res.json();
        if (data.status !== "ok") return null;
        return data.data;
    } catch (e) {
        console.error(e);
        return null;
    }
}

// Afficher toutes les villes
async function renderCities() {
    citiesCards.innerHTML = "";

    for (const city of cities) {
        const data = await getCityData(city);
        if (!data) continue;

        const aqi = data.aqi;
        const iaqi = data.iaqi;

        // Recommandation
        let advice = "";
        if (aqi <= 50) advice = "Air bon. Profitez de l'extérieur !";
        else if (aqi <= 100) advice = "Qualité moyenne. Attention aux groupes sensibles.";
        else if (aqi <= 150) advice = "Risque pour groupes sensibles. Limitez activité physique.";
        else advice = "Air très pollué ! Évitez les activités extérieures prolongées.";

        const card = document.createElement("div");
        card.className = "alert-card";
        card.innerHTML = `
            <h3>${city}</h3>
            <p>AQI : ${aqi}</p>
            <p>Température : ${iaqi?.t?.v ?? "--"}°C</p>
            <p>Conditions : ${iaqi?.w?.v ?? "--"}</p>

            <div class="pollutants">
                <h4>Polluants</h4>
                <div class="pollutant-grid">
                    ${pollutantsList.map(p => `<div class="pollutant">${p.toUpperCase()}: ${iaqi?.[p]?.v ?? "--"}</div>`).join('')}
                </div>
            </div>

            <div class="recommendations">
                <h4>Recommandations</h4>
                <p class="advice">${advice}</p>
            </div>

            <button class="remove-btn" onclick="removeCity('${city}')">Supprimer</button>
        `;
        citiesCards.appendChild(card);
    }
}

// Graphique comparatif
async function updateChart() {
    const labels = pollutantsList.map(p => p.toUpperCase());
    const datasets = [];

    for (const city of cities) {
        const data = await getCityData(city);
        if (!data) continue;
        const iaqi = data.iaqi;
        const values = pollutantsList.map(p => iaqi?.[p]?.v ?? 0);

        datasets.push({
            label: city,
            data: values,
            borderColor: `hsl(${Math.random() * 360}, 70%, 50%)`,
            backgroundColor: 'transparent',
            tension: 0.3
        });
    }

    if (chart) chart.destroy();

    const ctx = document.getElementById("chart").getContext("2d");
    chart = new Chart(ctx, {
        type: 'line',
        data: { labels, datasets },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' },
                title: { display: true, text: 'Comparaison des polluants' }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

// Onglets / Navbar
const tabs = document.querySelectorAll(".tab");
const indicator = document.querySelector(".tab-indicator");

function moveIndicator(element) {
    const { offsetLeft, offsetWidth } = element;
    indicator.style.left = offsetLeft + "px";
    indicator.style.width = offsetWidth + "px";
}

// Initial
const activeTab = document.querySelector(".tab.active");
moveIndicator(activeTab);

tabs.forEach(tab => {
    tab.addEventListener("click", () => {
        tabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        moveIndicator(tab);
    });
});

// Scroll animation pour les sections
const animatedElements = document.querySelectorAll(".animate");
function animateOnScroll() {
    animatedElements.forEach(el => {
        const top = el.getBoundingClientRect().top;
        if (top < window.innerHeight - 50) {
            el.style.opacity = 1;
            el.style.transform = "translateY(0)";
        }
    });
}
window.addEventListener("scroll", animateOnScroll);
animateOnScroll();

const slides = document.querySelectorAll(".slide");
let current = 0;

function nextSlide() {
    slides[current].classList.remove("active");
    current = (current + 1) % slides.length;
    slides[current].classList.add("active");
}