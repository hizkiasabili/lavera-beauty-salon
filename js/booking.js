/* Pengelolaan formulir, konfirmasi, riwayat, dan pembatalan booking. */
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("bookingForm");
  if (!form) return;

  const serviceSelect = document.getElementById("serviceSelect");
  const dateInput = document.getElementById("bookingDate");
  const timeSelect = document.getElementById("bookingTime");
  const successPanel = document.getElementById("successPanel");
  const formAlert = document.getElementById("formAlert");
  const historyContainer = document.getElementById("bookingHistory");
  const params = new URLSearchParams(window.location.search);

  // Mengisi pilihan layanan dari array object.
  SALON_SERVICES.forEach((service) => {
    const option = document.createElement("option");
    option.value = service.id;
    option.textContent = `${service.name} — ${formatRupiah(service.price)}`;
    serviceSelect.appendChild(option);
  });

  const requestedService = params.get("service");
  if (requestedService && getServiceById(requestedService)) {
    serviceSelect.value = requestedService;
  }

  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString().split("T")[0];
  dateInput.min = localToday;

  function updateSummary() {
    const selectedService = getServiceById(serviceSelect.value);
    document.getElementById("summaryService").textContent = selectedService ? selectedService.name : "Belum dipilih";
    document.getElementById("summaryDuration").textContent = selectedService ? `${selectedService.duration} menit` : "—";
    document.getElementById("summaryPrice").textContent = selectedService ? formatRupiah(selectedService.price) : "Rp0";
  }

  serviceSelect.addEventListener("change", updateSummary);
  updateSummary();

  function setError(fieldId, message) {
    const errorElement = document.getElementById(fieldId);
    if (errorElement) errorElement.textContent = message;
  }

  function clearErrors() {
    ["nameError", "phoneError", "emailError", "serviceError", "dateError", "timeError"]
      .forEach((id) => setError(id, ""));
    formAlert.classList.add("hidden");
    formAlert.textContent = "";
  }

  function validateForm() {
    clearErrors();
    let isValid = true;

    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const email = document.getElementById("customerEmail").value.trim();
    const serviceId = serviceSelect.value;
    const bookingDate = dateInput.value;
    const bookingTime = timeSelect.value;

    if (name.length < 3) {
      setError("nameError", "Nama minimal terdiri dari 3 karakter.");
      isValid = false;
    } else if (!/^[a-zA-ZÀ-ÿ\s'.-]+$/.test(name)) {
      setError("nameError", "Nama hanya boleh berisi huruf dan tanda baca sederhana.");
      isValid = false;
    }

    if (!/^08[0-9]{8,11}$/.test(phone)) {
      setError("phoneError", "Masukkan nomor HP Indonesia yang valid, diawali 08.");
      isValid = false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("emailError", "Masukkan alamat email yang valid.");
      isValid = false;
    }

    if (!getServiceById(serviceId)) {
      setError("serviceError", "Silakan pilih salah satu layanan.");
      isValid = false;
    }

    if (!bookingDate || bookingDate < localToday) {
      setError("dateError", "Pilih tanggal hari ini atau tanggal setelahnya.");
      isValid = false;
    } else {
      const chosenDay = new Date(`${bookingDate}T00:00:00`).getDay();
      if (chosenDay === 0) {
        setError("dateError", "Salon tutup pada hari Minggu. Pilih hari lain.");
        isValid = false;
      }
    }

    if (!bookingTime) {
      setError("timeError", "Silakan pilih jam kunjungan.");
      isValid = false;
    }

    if (!isValid) {
      formAlert.textContent = "Periksa kembali data yang ditandai sebelum mengirim booking.";
      formAlert.classList.remove("hidden");
    }
    return isValid;
  }

  function makeBookingCode() {
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    return `LVR-${Date.now().toString().slice(-5)}${randomPart}`;
  }

  function renderBookingHistory() {
    const bookings = getBookings().sort((a, b) => b.createdAt - a.createdAt);
    document.getElementById("historyCount").textContent = `${bookings.length} booking`;

    if (bookings.length === 0) {
      historyContainer.innerHTML = '<div class="history-empty">Belum ada booking. Yuk, jadwalkan perawatan pertamamu.</div>';
      return;
    }

    historyContainer.innerHTML = bookings.map((booking) => {
      const statusClass = booking.status === "Dibatalkan" ? "status-cancelled" : "status-pending";
      return `
        <article class="history-card">
          <div class="history-date"><strong>${formatDateIndonesian(booking.date)}</strong><small>${booking.time} WIB</small></div>
          <div class="history-detail"><h3>${booking.serviceName}</h3><p>${booking.customerName} · ${booking.code}</p></div>
          <div class="history-price"><strong>${formatRupiah(booking.price)}</strong><span class="status-pill ${statusClass}">${booking.status}</span></div>
          ${booking.status !== "Dibatalkan" ? `<button class="cancel-booking" type="button" data-code="${booking.code}" aria-label="Batalkan booking ${booking.code}">Batalkan</button>` : ""}
        </article>`;
    }).join("");
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    const selectedService = getServiceById(serviceSelect.value);
    const booking = {
      code: makeBookingCode(),
      customerName: document.getElementById("customerName").value.trim(),
      phone: document.getElementById("customerPhone").value.trim(),
      email: document.getElementById("customerEmail").value.trim(),
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      price: selectedService.price,
      duration: selectedService.duration,
      date: dateInput.value,
      time: timeSelect.value,
      note: document.getElementById("bookingNote").value.trim(),
      status: "Menunggu Konfirmasi",
      createdAt: Date.now()
    };

    const bookings = getBookings();
    bookings.push(booking);

    if (!saveBookings(bookings)) {
      formAlert.textContent = "Browser tidak dapat menyimpan booking. Periksa pengaturan penyimpanan browser.";
      formAlert.classList.remove("hidden");
      return;
    }

    document.getElementById("successCode").textContent = booking.code;
    document.getElementById("successSummary").innerHTML = `
      <div><span>Nama</span><strong>${escapeHTML(booking.customerName)}</strong></div>
      <div><span>Layanan</span><strong>${escapeHTML(booking.serviceName)}</strong></div>
      <div><span>Jadwal</span><strong>${formatDateIndonesian(booking.date)}, ${booking.time}</strong></div>
      <div><span>Estimasi biaya</span><strong>${formatRupiah(booking.price)}</strong></div>`;
    form.classList.add("hidden");
    successPanel.classList.remove("hidden");
    renderBookingHistory();
    successPanel.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  document.getElementById("newBookingButton").addEventListener("click", () => {
    form.reset();
    clearErrors();
    updateSummary();
    successPanel.classList.add("hidden");
    form.classList.remove("hidden");
    window.scrollTo({ top: form.offsetTop - 120, behavior: "smooth" });
  });

  // Event delegation: tombol batal tetap berfungsi untuk kartu yang dibuat dinamis.
  historyContainer.addEventListener("click", (event) => {
    const cancelButton = event.target.closest(".cancel-booking");
    if (!cancelButton) return;

    const bookingCode = cancelButton.dataset.code;
    const confirmed = window.confirm(`Batalkan booking ${bookingCode}?`);
    if (!confirmed) return;

    const updatedBookings = getBookings().map((booking) => {
      if (booking.code === bookingCode) return { ...booking, status: "Dibatalkan" };
      return booking;
    });
    saveBookings(updatedBookings);
    renderBookingHistory();
  });

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    }[character]));
  }

  renderBookingHistory();
});
