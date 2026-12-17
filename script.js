/* =========================================
   REALESTATE RANCHI (1ACRE) - UNIFIED SCRIPT
   Connects frontend to Node/Express backend
   with localStorage fallback if offline.
   ========================================= */

const API_BASE_URL = window.location.origin.startsWith("http")
  ? window.location.origin
  : "http://localhost:3000";

async function postToBackend(endpoint, payload, storageKey) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (response.ok) {
      return await response.json();
    }
    throw new Error("Server returned non-OK status");
  } catch (err) {
    const existing = JSON.parse(localStorage.getItem(storageKey) || "[]");
    existing.push({ ...payload, savedAt: new Date().toISOString(), offlineFallback: true });
    localStorage.setItem(storageKey, JSON.stringify(existing));
    return { success: true, offline: true };
  }
}

// Auth Modal Controls
function openModal() {
  const modal = document.getElementById("authModal");
  if (modal) {
    modal.classList.add("show");
    modal.style.display = "flex";
  }
}

function closeModal() {
  const modal = document.getElementById("authModal");
  if (modal) {
    modal.classList.remove("show");
    modal.style.display = "none";
  }
}

function showRegister() {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  if (loginForm && registerForm) {
    loginForm.style.display = "none";
    registerForm.style.display = "block";
  }
}

function showLogin() {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  if (loginForm && registerForm) {
    registerForm.style.display = "none";
    loginForm.style.display = "block";
  }
}

// Contact Modal Controls
function openContactModal(agentName = "RealEstate Ranchi Team") {
  const modal = document.getElementById("contactModal");
  const heading = document.getElementById("contactModalTitle");
  if (heading) {
    heading.textContent = `Contact ${agentName}`;
  }
  if (modal) {
    modal.style.display = "flex";
    modal.classList.add("show");
  }
}

function closeContactModal() {
  const modal = document.getElementById("contactModal");
  if (modal) {
    modal.style.display = "none";
    modal.classList.remove("show");
  }
}

window.addEventListener("click", function (event) {
  const contactModal = document.getElementById("contactModal");
  const authModal = document.getElementById("authModal");
  if (contactModal && event.target === contactModal) closeContactModal();
  if (authModal && event.target === authModal) closeModal();
});

// Search Handler
function handleSearch(event) {
  event.preventDefault();
  const input = document.getElementById("searchInput");
  const query = input ? input.value.trim() : "";

  if (!query) {
    alert("Please enter a location or property type (e.g., Morabadi, 2 BHK, Ratu Road).");
    return;
  }

  const normalized = query.toLowerCase();
  const routeMap = {
    "1 bhk": "1-BHK.html",
    "1-bhk": "1-BHK.html",
    "2 bhk": "2-BHK.html",
    "2-bhk": "2-BHK.html",
    "3 bhk": "3-BHK.html",
    "3-bhk": "3-BHK.html",
    bootimore: "butimore.html",
    loan: "loan.html",
    help: "help.html",
    about: "about.html",
  };

  for (const [key, page] of Object.entries(routeMap)) {
    if (normalized.includes(key)) {
      window.location.href = page;
      return;
    }
  }

  window.location.href = `properties.html?search=${encodeURIComponent(query)}`;
}

// Property Filter (properties.html)
function filterProperties(type, clickedBtn) {
  const cards = document.querySelectorAll(".property-item");
  const buttons = document.querySelectorAll(".filter-btn");

  buttons.forEach((btn) => btn.classList.remove("active"));
  if (clickedBtn) clickedBtn.classList.add("active");

  cards.forEach((card) => {
    if (type === "all" || card.classList.contains(type)) {
      card.style.display = "block";
    } else {
      card.style.display = "none";
    }
  });
}

// Image Gallery Slider (1-BHK, 2-BHK, 3-BHK)
let slideIndex = 1;

function plusSlides(n) {
  showSlides((slideIndex += n));
}

function currentSlide(n) {
  showSlides((slideIndex = n));
}

function showSlides(n) {
  const slides = document.getElementsByClassName("mySlides");
  const dots = document.getElementsByClassName("demo");
  const captionText = document.getElementById("caption");

  if (!slides.length) return;

  if (n > slides.length) slideIndex = 1;
  if (n < 1) slideIndex = slides.length;

  for (let i = 0; i < slides.length; i++) {
    slides[i].style.display = "none";
  }
  for (let i = 0; i < dots.length; i++) {
    dots[i].classList.remove("active");
  }

  slides[slideIndex - 1].style.display = "block";
  if (dots[slideIndex - 1]) {
    dots[slideIndex - 1].classList.add("active");
    if (captionText) captionText.textContent = dots[slideIndex - 1].alt;
  }
}

document.addEventListener("DOMContentLoaded", function () {
  if (document.getElementsByClassName("mySlides").length > 0) {
    showSlides(slideIndex);
  }

  const params = new URLSearchParams(window.location.search);
  const searchParam = params.get("search");
  if (searchParam && document.getElementById("propertyGrid")) {
    const searchBox = document.getElementById("searchInput");
    if (searchBox) searchBox.value = searchParam;
    const term = searchParam.toLowerCase();
    document.querySelectorAll(".property-item").forEach((card) => {
      card.style.display = card.textContent.toLowerCase().includes(term) ? "block" : "none";
    });
  }

  // Contact Inquiry Form
  const contactForm = document.getElementById("contactInquiryForm");
  if (contactForm) {
    contactForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      const name = document.getElementById("contactName").value.trim();
      const email = document.getElementById("contactEmail").value.trim();
      const message = document.getElementById("contactMessage").value.trim();
      const target = document.getElementById("contactModalTitle")?.textContent || "General";

      const result = await postToBackend(
        "/api/inquiries",
        { name, email, message, target },
        "realestate_inquiries"
      );

      alert(
        result.offline
          ? "Inquiry saved locally! Run node server.js to save directly to backend."
          : "Thank you! Your inquiry has been sent to our Ranchi team."
      );
      contactForm.reset();
      closeContactModal();
    });
  }

  // Login Form
  const loginFormEl = document.getElementById("loginFormElement");
  if (loginFormEl) {
    loginFormEl.addEventListener("submit", async function (e) {
      e.preventDefault();
      const username = document.getElementById("loginUsername").value.trim();
      const password = document.getElementById("loginPassword").value.trim();

      const result = await postToBackend(
        "/api/auth/login",
        { username, password },
        "realestate_sessions"
      );

      alert(result.offline ? `Welcome back, ${username} (Local Session)` : `Logged in as ${username}!`);
      loginFormEl.reset();
      closeModal();
    });
  }

  // Register Form
  const registerFormEl = document.getElementById("registerFormElement");
  if (registerFormEl) {
    registerFormEl.addEventListener("submit", async function (e) {
      e.preventDefault();
      const username = document.getElementById("regUsername").value.trim();
      const email = document.getElementById("regEmail").value.trim();
      const password = document.getElementById("regPassword").value.trim();

      const result = await postToBackend(
        "/api/auth/register",
        { username, email, password },
        "realestate_users"
      );

      alert(result.offline ? "Account registered locally!" : "Registration successful! You can now log in.");
      registerFormEl.reset();
      showLogin();
    });
  }
});
