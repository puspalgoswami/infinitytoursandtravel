"use strict";
// @ts-nocheck
// Source for script.js. Keep this file in sync when updating site interactions.
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));
// Smooth tab-pill navigation and shimmer-to-image handoff.
const navTabs = $(".nav-tabs");
if (navTabs) {
    const tabs = Array.from(navTabs.querySelectorAll(".nav-tab"));
    const currentPage = location.pathname.split("/").pop() || "index.html";
    const activeTab = tabs.find((tab) => tab.getAttribute("href") === currentPage) || tabs[0];
    const moveGlider = () => {
        if (!activeTab) return;
        navTabs.style.setProperty("--glider-x", `${activeTab.offsetLeft - 4}px`);
        navTabs.style.setProperty("--glider-width", `${activeTab.offsetWidth}px`);
    };
    tabs.forEach((tab) => tab.classList.toggle("active", tab === activeTab));
    activeTab?.setAttribute("aria-current", "page");
    requestAnimationFrame(moveGlider);
    window.addEventListener("resize", moveGlider, { passive: true });
}
$$("img").forEach((img) => {
    if (img.closest(".brand, .footer-logo")) return;
    img.classList.add("image-handoff");
    const reveal = () => img.classList.add("is-ready");
    if (img.complete && img.naturalWidth > 0) reveal();
    else {
        img.addEventListener("load", reveal, { once: true });
        img.addEventListener("error", reveal, { once: true });
    }
});
const header = $("#header");
const menuToggle = $("#menuToggle");
const nav = $("#nav");
function setHeaderState() {
    header?.classList.toggle("scrolled", window.scrollY > 30);
}
if (header) {
    window.addEventListener("scroll", setHeaderState, { passive: true });
    setHeaderState();
}
const mobileMenuFab = $("#mobileMenuFab");
function syncMenuButtons(open) {
    [menuToggle, mobileMenuFab].forEach((button) => {
        button?.setAttribute("aria-expanded", String(open));
        button?.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    });
}
function closeMenu() {
    nav?.classList.remove("open");
    syncMenuButtons(false);
}
function toggleMenu() {
    const open = nav?.classList.toggle("open") ?? false;
    syncMenuButtons(open);
}
menuToggle?.addEventListener("click", toggleMenu);
mobileMenuFab?.addEventListener("click", toggleMenu);
nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape")
        closeMenu();
});
const localISO = (date) => {
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
};
const tomorrow = () => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return localISO(date);
};
const datePairs = [
    [$("#quickIn"), $("#quickOut")],
    [$("#bookingIn"), $("#bookingOut")],
];
datePairs.forEach(([checkin, checkout]) => {
    if (!checkin || !checkout)
        return;
    checkin.min = localISO(new Date());
    checkout.min = tomorrow();
    checkin.addEventListener("change", () => {
        if (!checkin.value)
            return;
        const next = new Date(`${checkin.value}T12:00:00`);
        next.setDate(next.getDate() + 1);
        const minCheckout = localISO(next);
        checkout.min = minCheckout;
        if (!checkout.value || checkout.value < minCheckout)
            checkout.value = minCheckout;
    });
});
const quickForm = $("#quickForm");
quickForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const checkin = $("#quickIn");
    const checkout = $("#quickOut");
    if (!checkin?.value || !checkout?.value || checkout.value <= checkin.value) {
        checkout?.setCustomValidity("Choose a check-out date after check-in.");
        checkout?.reportValidity();
        checkout?.setCustomValidity("");
        return;
    }
    const quickGuests = $("#quickGuests");
    const params = new URLSearchParams({ checkin: checkin.value, checkout: checkout.value });
    if (quickGuests?.value)
        params.set("guests", quickGuests.value);
    window.location.href = `contact.html?${params.toString()}#booking`;
});
$$(".room-select").forEach((button) => button.addEventListener("click", () => {
    const roomSelect = $("#bookingRoom");
    if (roomSelect && button.dataset.room)
        roomSelect.value = button.dataset.room;
    $("#booking")?.scrollIntoView({ behavior: "smooth" });
}));
$$(".filter").forEach((button) => button.addEventListener("click", () => {
    $$(".filter").forEach((item) => item.classList.toggle("active", item === button));
    const filter = button.dataset.filter ?? "all";
    $$(".gallery-item").forEach((figure) => {
        figure.classList.toggle("hidden", filter !== "all" && figure.dataset.category !== filter);
    });
}));
// Carry selected rooms from the room catalogue into the enquiry form.
const params = new URLSearchParams(window.location.search);
const selectedRooms = params.get("rooms");
const queryCheckin = params.get("checkin");
const queryCheckout = params.get("checkout");
const queryGuests = params.get("guests");
if (queryCheckin && $("#bookingIn")) $("#bookingIn").value = queryCheckin;
if (queryCheckout && $("#bookingOut")) $("#bookingOut").value = queryCheckout;
if (queryGuests && $("#bookingGuests")) {
    const guestSelect = $("#bookingGuests");
    if (Array.from(guestSelect.options).some(option => option.value === queryGuests || option.textContent.trim() === queryGuests)) {
        guestSelect.value = queryGuests;
    }
}
if (selectedRooms) {
    const message = $("#bookingMessage");
    if (message && !message.value.trim())
        message.value = `Rooms selected: ${selectedRooms}`;
    const roomSelect = $("#bookingRoom");
    const firstRoom = selectedRooms.split(",")[0]?.trim().replace(/^Room 0?(\\d+)$/i, "Room $1");
    if (roomSelect && firstRoom) {
        const matchingOption = Array.from(roomSelect.options).find((option) => option.textContent.trim().toLowerCase() === firstRoom.toLowerCase());
        if (matchingOption)
            roomSelect.value = matchingOption.value;
    }
}
const enquiryForm = $("#enquiryForm");
enquiryForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const getValue = (selector) => $(selector)?.value.trim() ?? "";
    const checkin = getValue("#bookingIn");
    const checkout = getValue("#bookingOut");
    if (!checkin || !checkout || checkout <= checkin) {
        const out = $("#bookingOut");
        out?.setCustomValidity("Choose a check-out date after check-in.");
        out?.reportValidity();
        out?.setCustomValidity("");
        return;
    }
    const status = $("#formStatus");
    const whatsappNumber = String(window.INFINITY_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
    if (!/^\d{10,15}$/.test(whatsappNumber)) {
        if (status)
            status.textContent = "The property WhatsApp number has not been configured yet. Please ask the host for the correct number before publishing this form.";
        return;
    }
    const message = [
        "Hello, I would like to enquire about staying at Infinity Homestay.",
        `Name: ${getValue("#guestName")}`,
        `Phone: ${getValue("#guestPhone")}`,
        `Check-in: ${checkin}`,
        `Check-out: ${checkout}`,
        `Guests: ${getValue("#bookingGuests")}`,
        `Room: ${getValue("#bookingRoom")}`,
        `Special requests: ${getValue("#bookingMessage") || "None"}`,
    ].join("\n");
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    if (status)
        status.textContent = "Your enquiry message has been prepared in WhatsApp. Sending it there does not confirm a reservation.";
});

// Side-arrow controls for the nearby tourist-spots carousel.
const attractionTrack = $("#attractionTrack");
const attractionPrev = $(".attraction-prev");
const attractionNext = $(".attraction-next");
const scrollAttractions = (direction) => {
    if (!attractionTrack) return;
    const firstCard = attractionTrack.querySelector("article");
    const gap = Number.parseFloat(getComputedStyle(attractionTrack).columnGap || getComputedStyle(attractionTrack).gap) || 18;
    const distance = firstCard ? firstCard.getBoundingClientRect().width + gap : attractionTrack.clientWidth * 0.8;
    attractionTrack.scrollBy({ left: direction * distance, behavior: "smooth" });
};
attractionPrev?.addEventListener("click", () => scrollAttractions(-1));
attractionNext?.addEventListener("click", () => scrollAttractions(1));

const year = $("#year");
if (year)
    year.textContent = String(new Date().getFullYear());



// Floating WhatsApp enquiry shortcut, available on every page.
(() => {
    const number = String(window.INFINITY_WHATSAPP_NUMBER || "").replace(/\D/g, "");
    if (!number || document.querySelector(".floating-whatsapp-link")) return;
    const message = "Hi! I'm interested in Infinity Homestay. Could you please share the room details, availability and booking information?";
    const link = document.createElement("a");
    link.className = "floating-whatsapp-link";
    link.href = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", "Enquire with Infinity Homestay on WhatsApp");
    link.title = "Chat with us on WhatsApp";
    link.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 3.2A12.5 12.5 0 0 0 5.2 22l-1.6 6 6.2-1.6A12.4 12.4 0 1 0 16 3.2Zm0 22.6c-2 0-3.9-.5-5.6-1.5l-.4-.2-3.7 1 1-3.6-.2-.4A10.1 10.1 0 1 1 16 25.8Zm5.6-7.6c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.5-1.6-.9-.8-1.6-1.8-1.8-2.1-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.6-.1-.2-.7-1.7-1-2.3-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.6s1.1 3 1.3 3.2c.2.2 2.2 3.4 5.3 4.7.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.4Z"/></svg>';
    document.body.appendChild(link);
})();


// Live weather for Infinity Homestay, Lamahatta (Open-Meteo; no API key).
(() => {
    const temperature = document.getElementById("weatherTemperature");
    const weatherBanner = document.getElementById("headerWeather");
    if (!temperature || !weatherBanner) return;

    const endpoint = "https://api.open-meteo.com/v1/forecast?latitude=27.03&longitude=88.36&current=temperature_2m&temperature_unit=celsius&timezone=Asia%2FKolkata";
    const loadWeather = async () => {
        try {
            const response = await fetch(endpoint, { cache: "no-store" });
            if (!response.ok) throw new Error("Weather service unavailable");
            const data = await response.json();
            const value = data?.current?.temperature_2m;
            if (typeof value !== "number" || !Number.isFinite(value)) throw new Error("Temperature unavailable");
            temperature.textContent = `${Math.round(value)}°C`;
            const updated = data.current.time ? `Updated ${data.current.time.replace("T", " ")}` : "Live weather";
            weatherBanner.title = `${updated} · Weather data by Open-Meteo`;
            weatherBanner.setAttribute("aria-label", `Current temperature ${Math.round(value)} degrees Celsius in Lamahatta`);
        } catch (error) {
            temperature.textContent = "—°C";
            weatherBanner.title = "Live weather is temporarily unavailable · Lamahatta";
            weatherBanner.setAttribute("aria-label", "Live weather temporarily unavailable in Lamahatta");
        }
    };
    loadWeather();
    window.setInterval(loadWeather, 15 * 60 * 1000);
})();
