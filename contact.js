
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("enquiryForm");
  if (!form) return;

  const guests = document.getElementById("bookingGuests");
  const checkin = document.getElementById("bookingIn");
  const checkout = document.getElementById("bookingOut");
  const room = document.getElementById("bookingRoom");

  const guestInfo = document.getElementById("guestInfo");
  const summaryGuests = document.getElementById("summaryGuests");
  const summaryNights = document.getElementById("summaryNights");
  const summaryRoom = document.getElementById("summaryRoom");
  const status = document.getElementById("formStatus");

  const minus = document.getElementById("guestMinus");
  const plus = document.getElementById("guestPlus");

  const today = new Date();
  const localDate = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
  ).toISOString().split("T")[0];

  checkin.min = localDate;
  checkout.min = localDate;

  function updateGuests() {
    let count = Number(guests.value);

    count = Math.max(1, Math.min(20, count || 1));
    guests.value = count;

    const label = count === 1 ? "guest" : "guests";

    guestInfo.textContent = `${count} ${label} selected`;
    summaryGuests.textContent = `${count} ${label}`;

    minus.disabled = count <= 1;
    plus.disabled = count >= 20;
  }

  function updateDates() {
    checkout.min = checkin.value || localDate;

    if (checkout.value && checkout.value <= checkin.value) {
      checkout.value = "";
    }

    if (!checkin.value || !checkout.value) {
      summaryNights.textContent = "Select dates";
      return;
    }

    const start = new Date(checkin.value + "T00:00:00");
    const end = new Date(checkout.value + "T00:00:00");

    const nights = Math.round(
      (end - start) / 86400000
    );

    summaryNights.textContent =
      `${nights} ${nights === 1 ? "night" : "nights"}`;
  }

  function updateRoom() {
    summaryRoom.textContent = room.value;
  }

  minus.addEventListener("click", () => {
    guests.value = Number(guests.value) - 1;
    updateGuests();
  });

  plus.addEventListener("click", () => {
    guests.value = Number(guests.value) + 1;
    updateGuests();
  });

  guests.addEventListener("input", updateGuests);
  checkin.addEventListener("change", updateDates);
  checkout.addEventListener("change", updateDates);
  room.addEventListener("change", updateRoom);

  // Carry room-cart selections into the enquiry form.
  const params = new URLSearchParams(window.location.search);
  const selectedRooms = (params.get("rooms") || "")
    .split(",")
    .map(value => value.trim())
    .filter(Boolean);
  if (selectedRooms.length) {
    const roomNames = selectedRooms.join(", ");
    if (selectedRooms.length === 1) {
      const matchingOption = [...room.options].find(option =>
        option.textContent.trim().toLowerCase() === selectedRooms[0].toLowerCase()
      );
      if (matchingOption) room.value = matchingOption.value;
    }
    const existingMessage = document.getElementById("bookingMessage");
    if (existingMessage && !existingMessage.value.trim()) {
      existingMessage.value = `Room selection from the rooms page: ${roomNames}`;
    }
  }

  // Initial state
  updateGuests();
  updateDates();
  updateRoom();

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    if (checkout.value <= checkin.value) {
      status.textContent =
        "Please select a check-out date after check-in.";
      return;
    }

    const name = document.getElementById("guestName").value.trim();
    const phone = document.getElementById("guestPhone").value.trim();
    const message = document.getElementById("bookingMessage").value.trim();

    const start = new Date(checkin.value + "T00:00:00");
    const end = new Date(checkout.value + "T00:00:00");

    const nights = Math.round((end - start) / 86400000);

    const whatsappMessage =
`Hello Infinity Homestay!

I would like to enquire about a stay.

GUEST DETAILS
Name: ${name}
Phone: ${phone}
Guests: ${guests.value}

BOOKING DETAILS
Check-in: ${checkin.value}
Check-out: ${checkout.value}
Duration: ${nights} nights
Room preference: ${room.value}

SPECIAL REQUESTS
${message || "No additional requests."}

Please confirm availability and pricing. Thank you!`;

    // Configure the property WhatsApp number here.
    const WHATSAPP_NUMBER = String(window.INFINITY_WHATSAPP_NUMBER || "").replace(/\D/g, "");

    if (!WHATSAPP_NUMBER) {
      status.textContent =
        "Please configure the property's WhatsApp number before submitting.";
      return;
    }

    const url =
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

    window.open(url, "_blank", "noopener,noreferrer");

    status.textContent = "Your WhatsApp enquiry is ready.";
  });
});
