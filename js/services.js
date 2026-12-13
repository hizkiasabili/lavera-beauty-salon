document.addEventListener("DOMContentLoaded", () => {
  const servicesContainer = document.getElementById("allServices");
  if (!servicesContainer) return;

  const searchInput = document.getElementById("serviceSearch");
  const categoryButtons = document.querySelectorAll(".filter-chip");
  const resultCount = document.getElementById("resultCount");
  const emptyState = document.getElementById("emptyServices");
  const clearButton = document.getElementById("clearSearch");
  let activeCategory = "Semua";

  function renderServices() {
    const keyword = searchInput.value.trim().toLowerCase();

    // Selection/filter: memilih object layanan sesuai kategori dan kata kunci.
    const filteredServices = SALON_SERVICES.filter((service) => {
      const matchesCategory = activeCategory === "Semua" || service.category === activeCategory;
      const searchableText = `${service.name} ${service.category} ${service.description}`.toLowerCase();
      const matchesKeyword = searchableText.includes(keyword);
      return matchesCategory && matchesKeyword;
    });

    // Looping melalui map untuk menampilkan hasil filter ke DOM.
    servicesContainer.innerHTML = filteredServices.map((service) => createServiceCard(service)).join("");
    resultCount.textContent = `Menampilkan ${filteredServices.length} dari ${SALON_SERVICES.length} layanan`;
    emptyState.classList.toggle("hidden", filteredServices.length !== 0);
    servicesContainer.classList.toggle("hidden", filteredServices.length === 0);
  }

  searchInput.addEventListener("input", renderServices);

  categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
      categoryButtons.forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      activeCategory = button.dataset.category;
      renderServices();
    });
  });

  clearButton.addEventListener("click", () => {
    searchInput.value = "";
    activeCategory = "Semua";
    categoryButtons.forEach((button) => button.classList.toggle("active", button.dataset.category === "Semua"));
    renderServices();
  });

  // Fitur jQuery tambahan: panel filter dapat dibuka/tutup dengan animasi.
  if (window.jQuery) {
    $("#filterToggle").on("click", function () {
      $("#filterPanel").slideToggle(180);
      $(this).toggleClass("is-open");
    });
  }

  renderServices();
});
