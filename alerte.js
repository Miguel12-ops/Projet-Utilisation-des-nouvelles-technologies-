const token = "0ac2fefe6c8ed60dd3422cf0b3ba2951ae5c9e4e";

function showAlertLevel(level, color, advice) {
    const alertBox = document.getElementById("alert-level");
    const adviceBox = document.getElementById("advice");

    alertBox.textContent = `Niveau : ${level}`;
    alertBox.className = `alert-level ${color}`;
    adviceBox.textContent = advice;

    // Animation dynamique
    alertBox.style.transform = "scale(1.05)";
    setTimeout(() => alertBox.style.transform = "scale(1)", 300);

    // Fond dynamique selon niveau
    const recommendationsCard = adviceBox.parentElement;
    recommendationsCard.style.background = color === "low" ? "#e6f7ec" :
                                           color === "medium" ? "#fff4e0" :
                                           color === "high" ? "#fff1e6" : "#ffe6e6";
}

async function getAirQuality() {
    if (!navigator.geolocation) {
        showAlertLevel("N/A", "medium", "Géolocalisation non disponible.");
        return;
    }

    navigator.geolocation.getCurrentPosition(async pos => {
        const { latitude, longitude } = pos.coords;

        try {
            const res = await fetch(`https://api.waqi.info/feed/geo:${latitude};${longitude}/?token=${token}`);
            const data = await res.json();
            if(data.status !== "ok") return showAlertLevel("N/A", "medium", "Impossible de récupérer les données.");

            const city = data.data.city.name;
            const aqi = data.data.aqi;
            const iaqi = data.data.iaqi;

            document.getElementById("city").textContent = city;
            document.getElementById("temperature").textContent = `Température : ${iaqi?.t?.v ?? "--"}°C`;
            document.getElementById("weather").textContent = `Conditions : ${iaqi?.w?.v ?? "--"}`;

            // Polluants
            const pollutants = ["pm25","pm10","no2","o3","so2","co"];
            pollutants.forEach(p => {
                const el = document.getElementById(p);
                if(el) el.textContent = iaqi?.[p]?.v ?? "--";
            });

            analyseAQI(aqi);

            // Animation des cards
            document.querySelectorAll(".alert-card, .pollutants, .recommendations").forEach(el => {
                el.classList.add("show");
            });

        } catch(e) {
            console.error(e);
            showAlertLevel("N/A", "medium", "Erreur de connexion à l'API.");
        }
    }, () => {
        showAlertLevel("N/A", "medium", "Impossible de récupérer votre position.");
    });
}

function analyseAQI(aqi) {
    if(aqi <= 50) showAlertLevel("Faible", "low", "Air bon. Profitez de l'extérieur !");
    else if(aqi <= 100) showAlertLevel("Modéré", "medium", "Qualité moyenne. Attention aux groupes sensibles.");
    else if(aqi <= 150) showAlertLevel("Élevé", "high", "Risque pour groupes sensibles. Limitez activité physique.");
    else showAlertLevel("Critique", "critical", "Air très pollué ! Évitez les activités extérieures prolongées.");
}

// Rafraîchissement automatique toutes les 5 minutes
setInterval(getAirQuality, 5 * 60 * 1000);

getAirQuality();

/* ================= ONGLETS / NAVBAR ================= */
const tabs = document.querySelectorAll(".tab");
const indicator = document.querySelector(".tab-indicator");

function moveIndicator(element) {
    const { offsetLeft, offsetWidth } = element;
    indicator.style.left = offsetLeft + "px";
    indicator.style.width = offsetWidth + "px";
}

// Initialisation
const activeTab = document.querySelector(".tab.active");
if(activeTab) moveIndicator(activeTab);

tabs.forEach(tab => {
    tab.addEventListener("click", () => {
        tabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        moveIndicator(tab);
    });
});