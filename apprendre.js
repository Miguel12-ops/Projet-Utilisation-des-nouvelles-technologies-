let currentSlideIndex = 0;
let filteredSlides = [];

/* ================= OUVRIR MODAL ================= */
function openImpactModal(type) {
    const modal = document.getElementById("impact-modal");
    const allSlides = document.querySelectorAll("#impact-slider .slide");

    // Filtrer les slides selon le type
    filteredSlides = Array.from(allSlides).filter(
        slide => slide.dataset.type === type
    );

    if (filteredSlides.length === 0) {
        console.log("Aucune slide trouvée pour :", type);
        return;
    }

    currentSlideIndex = 0;

    // Retirer 'active' sur toutes les slides
    allSlides.forEach(slide => slide.classList.remove("active"));

    // Activer la première slide correspondante
    filteredSlides[currentSlideIndex].classList.add("active");

    // Ouvrir le modal
    modal.classList.add("active");

    // Empêcher le scroll de l'arrière-plan
    document.body.style.overflow = "hidden";
}

/* ================= FERMER MODAL ================= */
function closeImpactModal() {
    const modal = document.getElementById("impact-modal");

    modal.classList.remove("active");

    // Réactiver scroll
    document.body.style.overflow = "auto";
}

/* ================= CHANGER SLIDE ================= */
function changeSlide(direction) {
    if (filteredSlides.length === 0) return;

    // Retirer 'active' actuelle
    filteredSlides[currentSlideIndex].classList.remove("active");

    // Calcul du nouvel index
    currentSlideIndex += direction;

    if (currentSlideIndex < 0) {
        currentSlideIndex = filteredSlides.length - 1;
    }

    if (currentSlideIndex >= filteredSlides.length) {
        currentSlideIndex = 0;
    }

    // Activer nouvelle slide
    filteredSlides[currentSlideIndex].classList.add("active");
}

/* ================= FERMER SI CLIC EXTÉRIEUR ================= */
window.addEventListener("click", function (e) {
    const modal = document.getElementById("impact-modal");

    if (e.target === modal) {
        closeImpactModal();
    }
});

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

/* ================= ANIMATION AU SCROLL ================= */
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


// ================= MODALS "EN SAVOIR PLUS" =================
const modals = document.querySelectorAll('.modal'); // tous les modals
const btns = document.querySelectorAll('.learn-btn'); // tous les boutons "En savoir plus"
const closes = document.querySelectorAll('.modal .close'); // toutes les croix

// Ouvrir modal
btns.forEach(btn => {
    btn.addEventListener('click', e => {
        e.preventDefault();
        const modalId = btn.getAttribute('href'); // #modal-air, #modal-industrie, etc.
        const modal = document.querySelector(modalId);
        if(modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden'; // bloquer le scroll arrière-plan
        }
    });
});

// Fermer modal avec la croix
closes.forEach(close => {
    close.addEventListener('click', () => {
        const modal = close.closest('.modal');
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    });
});

// Fermer modal si clic en dehors du contenu
window.addEventListener('click', e => {
    modals.forEach(modal => {
        if(e.target === modal) {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });
});

// ===================== MODAL REMERCIEMENT =====================
const thankyouModal = document.getElementById("thankyou-modal");
const thankyouClose = document.getElementById("thankyou-close");

function showThankYouModal() {
    thankyouModal.classList.add("active");
}

thankyouClose.addEventListener("click", () => {
    thankyouModal.classList.remove("active");
});

// Modifier la fonction sendReport pour afficher le modal
sendReport.addEventListener("click", () => {
    if(!pollutionPhoto.files.length) return showReportFeedback("Veuillez choisir une photo.", "red");
    if(!navigator.geolocation) return showReportFeedback("Géolocalisation non disponible.", "red");

    navigator.geolocation.getCurrentPosition(position => {
        const { latitude, longitude } = position.coords;
        L.marker([latitude, longitude]).addTo(map)
         .bindPopup("Zone polluée signalée 🌱")
         .openPopup();

        pollutionPhoto.value = "";
        showReportFeedback("Signalement envoyé avec succès ! ✅", "green");
        showNotification("Merci ! Votre signalement a été ajouté à la carte.");

        // Afficher le modal de remerciement
        showThankYouModal();
    }, () => showReportFeedback("Impossible de récupérer votre position.", "red"));
});