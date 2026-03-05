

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
        if(top < window.innerHeight - 50) {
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

// On lance la rotation toutes les 5 secondes
slides[current].classList.add("active");
setInterval(nextSlide, 7000);


// Liste de faits pour le résumé
const summaryFacts = [
    "Chaque année, 7 millions de personnes meurent à cause de la pollution de l’air.",
    "Recycler 1 tonne de papier permet d'économiser 17 arbres.",
    "Les océans contiennent plus de plastique que de poissons en poids.",
    "La pollution de l’eau affecte plus de 1,8 milliard de personnes dans le monde.",
    "Les véhicules sont responsables de 25% des émissions de CO₂ mondiales."
];

let summaryIndex = 0;
const summaryFactSpan = document.getElementById("summary-fact-text");

function showNextSummaryFact() {
    // fade out
    summaryFactSpan.style.opacity = 0;

    // attendre la fin du fade out avant de changer le texte
    setTimeout(() => {
        summaryFactSpan.textContent = summaryFacts[summaryIndex];
        // fade in
        summaryFactSpan.style.opacity = 1;

        summaryIndex = (summaryIndex + 1) % summaryFacts.length;
    }, 1000); // doit correspondre à la durée de transition CSS
}

// affichage initial
showNextSummaryFact();

// changer toutes les 4 secondes
setInterval(showNextSummaryFact, 6000);
// Liste de faits
const heroFacts = [
    "Chaque année, des milliers de tortues de mer meurent à cause du plastique.",
    "La pollution de l’air tue 7 millions de personnes chaque année.",
    "Les océans contiennent aujourd'hui plus de plastique que de poissons (en poids).",
    "La déforestation contribue à 10% des émissions mondiales de CO₂.",
    "Les glaciers fondent à un rythme record depuis 2010.",
    "Urgence climatique : La pollution cause des millions de décès chaque année."
];

let factIndex = 0;
const factSpan = document.getElementById("fact-text");
const heroAlert = document.getElementById("hero-facts");

function showNextFact() {
    // Mesurer la largeur du texte avant de l'afficher
    const tempSpan = document.createElement('span');
    tempSpan.style.visibility = 'hidden';
    tempSpan.style.position = 'absolute';
    tempSpan.style.whiteSpace = 'nowrap';
    tempSpan.textContent = heroFacts[factIndex];
    document.body.appendChild(tempSpan);
    const newWidth = tempSpan.offsetWidth + 24; // 24 = padding gauche + droite
    document.body.removeChild(tempSpan);

    // Fade out
    factSpan.style.opacity = 0;

    setTimeout(() => {
        // Changer le texte
        factSpan.textContent = heroFacts[factIndex];
        // Adapter la largeur du fond
        heroAlert.style.width = newWidth + 'px';
        // Fade in
        factSpan.style.opacity = 1;

        factIndex = (factIndex + 1) % heroFacts.length;
    }, 500);
}


//chatbot
// ----------------- FACTS -----------------
showNextFact();
setInterval(showNextFact, 6000);

// ----------------- CHATBOT -----------------
const chatbotContainer = document.getElementById("chatbot-container");
const chatbotToggle = document.getElementById("chatbot-toggle");
const chatbotMessages = document.getElementById("chatbot-messages");

const chatbotSendFloating = document.getElementById("chatbot-send-floating");
const chatbotInputFloating = document.getElementById("chatbot-text-floating");
const chatbotClose = document.getElementById("chatbot-close");

// Toggle ouverture/fermeture panel (avec animations)
chatbotToggle.addEventListener("click", () => {
    const isOpen = chatbotContainer.style.height === "400px";
    chatbotContainer.style.height = isOpen ? "0" : "400px";

    // Animation bouton
    chatbotToggle.classList.add("active");
    setTimeout(() => chatbotToggle.classList.remove("active"), 300);

    if (isOpen) {
        chatbotToggle.classList.remove("open");
    } else {
        chatbotToggle.classList.add("open");
    }
});

// Fermer avec la croix
chatbotClose.addEventListener("click", () => {
    chatbotContainer.style.height = "0";
    chatbotToggle.classList.remove("open");
});

// Envoi message (bouton + touche entrée)
chatbotSendFloating.addEventListener("click", sendMessage);
chatbotInputFloating.addEventListener("keypress", e => {
    if (e.key === "Enter") sendMessage();
});

// Fonction principale pour envoyer un message
async function sendMessage() {
    const text = chatbotInputFloating.value.trim();
    if (!text) return;

    // Message utilisateur
    const userMsg = document.createElement("div");
    userMsg.classList.add("message", "user");
    userMsg.textContent = text;
    chatbotMessages.appendChild(userMsg);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;

    chatbotInputFloating.value = "";

    // Message "loading"
    const loadingMsg = document.createElement("div");
    loadingMsg.classList.add("message", "bot");
    loadingMsg.textContent = "DemsBot réfléchit...";
    chatbotMessages.appendChild(loadingMsg);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;

    try {
        // Envoi au serveur Python/FastAPI qui appelle Gemini ou OpenAI
        const res = await fetch("http://127.0.0.1:8000/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: text })
        });

        const data = await res.json();

        // Afficher la réponse complète
        loadingMsg.textContent = data.reply;

    } catch (error) {
        console.error("Erreur serveur :", error);
        loadingMsg.textContent = "Erreur de connexion au serveur ❌";
    }
}

const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("show");
        }
    });
});

document.querySelectorAll(".learn-card, .impact-card, .split-section")
    .forEach(el => observer.observe(el));

    const token = "0ac2fefe6c8ed60dd3422cf0b3ba2951ae5c9e4e"; // WAQI API
const heroFactText = document.getElementById("fact-text");
const airStatus = document.querySelector(".air-status");
const airCityTemp = document.querySelector(".air-card .air-info span");
const alertsSection = document.querySelector(".alerts-section .alert-card p");
const tipCard = document.querySelector(".tips-section .tip-card p");

// Polluants pour conseil/stat
const pollutantsList = ["pm25","pm10","no2","o3","so2","co"];

// Générer un conseil simple selon AQI
function generateAdvice(aqi) {
    if(aqi <= 50) return "Air bon 🌿 Profitez de l’extérieur !";
    if(aqi <= 100) return "Air modéré ⚠️ Prudence pour les sensibles.";
    if(aqi <= 150) return "Air médiocre ⚠️ Limitez l’activité physique.";
    return "Air très pollué 🔴 Restez à l'intérieur si possible !";
}

// Déterminer le niveau AQI pour l’affichage
function getAQILevel(aqi) {
    if(aqi <= 50) return { text: "Bonne", className: "low" };
    if(aqi <= 100) return { text: "Modérée", className: "medium" };
    if(aqi <= 150) return { text: "Élevée", className: "high" };
    return { text: "Critique", className: "critical" };
}

// Récupérer la qualité de l’air via géolocalisation
function updateHeroAir() {
    if(!navigator.geolocation) {
        heroFactText.textContent = "Géolocalisation non disponible.";
        return;
    }

    navigator.geolocation.getCurrentPosition(async pos => {
        const { latitude, longitude } = pos.coords;

        try {
            const res = await fetch(`https://api.waqi.info/feed/geo:${latitude};${longitude}/?token=${token}`);
            const data = await res.json();
            if(data.status !== "ok") {
                heroFactText.textContent = "Impossible de récupérer les données.";
                return;
            }

            const city = data.data.city.name;
            const aqi = data.data.aqi;
            const iaqi = data.data.iaqi;

            // Mettre à jour la carte air
            const level = getAQILevel(aqi);
            airStatus.textContent = level.text;
            airStatus.className = `air-status ${level.className}`;
            airCityTemp.textContent = `${city} • ${iaqi?.t?.v ?? "--"}°C`;

            // Hero fact
            heroFactText.textContent = generateAdvice(aqi);

            // Alertes section
            if(aqi > 100) alertsSection.textContent = "⚠️ Niveau de pollution élevé aujourd’hui.";
            else alertsSection.textContent = "Air globalement bon pour la santé.";

            // Conseil du jour
            tipCard.textContent = `Température ${iaqi?.t?.v ?? "--"}°C : privilégiez la marche ou le vélo pour réduire votre empreinte carbone.`;

        } catch(err) {
            console.error(err);
            heroFactText.textContent = "Erreur lors de la récupération des données.";
        }
    }, () => {
        heroFactText.textContent = "Impossible de récupérer votre position.";
    });
}

// Appel initial
updateHeroAir();