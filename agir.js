// ====================== CONSTANTES & ÉTATS ======================
const dailyChallenges = [
    { name: "Marcher au lieu de prendre la voiture", points: 10, difficulty: "Facile", icon: "fa-shoe-prints" },
    { name: "Ramasser des déchets dans votre quartier", points: 15, difficulty: "Moyen", icon: "fa-trash" },
    { name: "Réduire votre consommation d'électricité", points: 10, difficulty: "Moyen", icon: "fa-bolt" },
    { name: "Trier vos déchets correctement", points: 5, difficulty: "Facile", icon: "fa-recycle" }
];

let userPoints = 0;
let completedDays = {}; // suivi des jours complétés
const weekDays = ['mon','tue','wed','thu','fri','sat','sun'];
let selectedChallenges = new Set();

// ====================== UTILITAIRES ======================
const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);

function showNotification(message, color = "#2e7d32") {
    const notif = document.createElement("div");
    notif.className = "notif";
    notif.textContent = message;
    notif.style.cssText = `
        position: fixed; bottom: 20px; right: 20px;
        background: ${color}; color: white;
        padding: 12px 20px; border-radius: 12px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 9999; opacity: 0; transition: 0.4s;
    `;
    document.body.appendChild(notif);
    setTimeout(() => notif.style.opacity = 1, 50);
    setTimeout(() => {
        notif.style.opacity = 0;
        setTimeout(() => notif.remove(), 400);
    }, 3000);
}

function getTodayKey() {
    const days = ['sun','mon','tue','wed','thu','fri','sat'];
    return days[new Date().getDay()];
}

function showReportFeedback(message, color) {
    const feedbackEl = $("#report-feedback");
    if(feedbackEl) {
        feedbackEl.textContent = message;
        feedbackEl.style.color = color;
    }
}

// ====================== TIMELINE & PROGRESSION ======================
const progressLine = $(".progress-active");
const dayElements = weekDays.map(day => $(`#day-${day}`));

function updateProgressBar() {
    const completedCount = dayElements.filter(el => el?.classList.contains('completed')).length;
    const percent = completedCount === 0 ? 0 : (completedCount - 1) / (weekDays.length - 1) * 100;
    if(progressLine) progressLine.style.width = percent + "%";
}

function completeDay(index) {
    const el = dayElements[index];
    if(el && !el.classList.contains('completed')) {
        el.classList.add('completed');
        updateProgressBar();
    }
}

function markTodayCompleted() {
    const today = getTodayKey();
    completedDays[today] = true;
    const index = weekDays.indexOf(today);
    completeDay(index);
}

// ====================== DÉFIS QUOTIDIENS ======================
const challengesList = $("#challenges-list");

function renderChallenges() {
    if(!challengesList) return;
    challengesList.innerHTML = "";

    dailyChallenges.forEach((challenge, index) => {
        const card = document.createElement("div");
        card.className = "challenge-card";
        card.innerHTML = `
            <i class="fa-solid ${challenge.icon}"></i>
            <span class="difficulty">${challenge.difficulty}</span>
            <span class="challenge-name">${challenge.name}</span>
            <button data-index="${index}">Je m'engage</button>
        `;
        challengesList.appendChild(card);
    });
}

function toggleChallengeSelection(index) {
    const card = challengesList.children[index];
    if(!card) return;

    card.classList.toggle("selected");
    card.classList.contains("selected") ? selectedChallenges.add(index) : selectedChallenges.delete(index);
}

function completeChallenge(index) {
    const challenge = dailyChallenges[index];
    if(!challenge) return;

    // Ajouter points et badge
    userPoints += challenge.points;
    $("#user-points").textContent = userPoints;

    const badge = document.createElement("div");
    badge.className = "badge";
    badge.textContent = challenge.name;
    $("#badges")?.appendChild(badge);

    showNotification(`Défi complété : ${challenge.name} ! +${challenge.points} points`);

    // Marquer le jour
    markTodayCompleted();
}

// Délégation d'événement pour tous les boutons "Je m'engage"
challengesList.addEventListener("click", e => {
    if(e.target.tagName === "BUTTON") {
        const index = parseInt(e.target.dataset.index);
        toggleChallengeSelection(index);
        completeChallenge(index);
    }
});

// ====================== CARTE LEAFLET ======================
const map = L.map('map').setView([48.8566, 2.3522], 13);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

const pollutionMarkers = [];
const sendReport = $("#send-report");
const pollutionPhoto = $("#pollution-photo");

sendReport?.addEventListener("click", () => {
    if(!pollutionPhoto.files.length) return showReportFeedback("Veuillez choisir une photo.", "red");
    if(!navigator.geolocation) return showReportFeedback("Géolocalisation non disponible.", "red");

    navigator.geolocation.getCurrentPosition(position => {
        const { latitude, longitude } = position.coords;
        const marker = L.marker([latitude, longitude])
                        .addTo(map)
                        .bindPopup("Zone polluée signalée 🌱")
                        .openPopup();
        pollutionMarkers.push(marker);

        pollutionPhoto.value = "";
        showReportFeedback("Signalement envoyé avec succès ! ✅", "green");
        showNotification("Merci ! Votre signalement a été ajouté à la carte.");

        // Ouvrir modal de remerciement
        const thankYouModal = $("#thankyou-modal");
        if(thankYouModal) thankYouModal.classList.add("active");
    }, () => showReportFeedback("Impossible de récupérer votre position.", "red"));
});

// Fermer modal merci
const thankYouClose = $("#thankyou-close");
thankYouClose?.addEventListener("click", () => {
    $("#thankyou-modal")?.classList.remove("active");
});

// ====================== INITIALISATION ======================
renderChallenges();
markTodayCompleted();
updateProgressBar();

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
moveIndicator(activeTab);

tabs.forEach(tab => {
    tab.addEventListener("click", () => {
        tabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        moveIndicator(tab);
    });
});