document.addEventListener("DOMContentLoaded", () => {
  const yearElement = document.getElementById("currentYear");
  if (yearElement) yearElement.textContent = new Date().getFullYear();

  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.textContent = isOpen ? "✕" : "☰";
    });
  }

  renderFeaturedServices();

  // Fitur jQuery: membuka dan menutup jawaban FAQ dengan animasi.
  if (window.jQuery) {
    $(".faq-question").on("click", function () {
      const answer = $(this).next(".faq-answer");
      $(".faq-answer").not(answer).slideUp(220);
      $(".faq-question").not(this).removeClass("is-open").find("span").text("＋");
      answer.slideToggle(220);
      $(this).toggleClass("is-open");
      $(this).find("span").text($(this).hasClass("is-open") ? "−" : "＋");
    });
  }
});

function createServiceCard(service, compact = false) {
  const tag = service.tag ? `<span class="service-tag">${service.tag}</span>` : "";
  return `
    <article class="service-card">
      <div class="service-visual ${service.tone}">
        <span class="service-visual-icon">${service.icon}</span>
        ${tag}
        <span class="service-category">${service.category}</span>
      </div>
      <div class="service-card-body">
        <div class="service-card-title"><h3>${service.name}</h3><span>${formatRupiah(service.price)}</span></div>
        <p>${service.description}</p>
        <div class="service-card-bottom"><small>◷ ${service.duration} menit</small><a href="booking.html?service=${encodeURIComponent(service.id)}">Pilih layanan <span>→</span></a></div>
      </div>
    </article>`;
}

function renderFeaturedServices() {
  const target = document.getElementById("featuredServices");
  if (!target || typeof SALON_SERVICES === "undefined") return;

  // Looping digunakan untuk membangun kartu layanan dari object data.
  const featured = SALON_SERVICES.filter((service) =>
    ["haircut", "facial", "body-massage"].includes(service.id)
  );
  target.innerHTML = featured.map((service) => createServiceCard(service, true)).join("");
}
