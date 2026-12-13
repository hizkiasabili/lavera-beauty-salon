const SALON_SERVICES = [
  { id: "haircut", name: "Haircut & Styling", category: "Rambut", price: 85000, duration: 60, description: "Potongan rambut dan penataan sesuai karakter serta gaya yang kamu inginkan.", icon: "✂", tag: "POPULAR", tone: "rose" },
  { id: "hair-spa", name: "Hair Spa", category: "Rambut", price: 120000, duration: 75, description: "Perawatan rambut dan kulit kepala untuk membantu rambut terasa lebih lembut.", icon: "❋", tag: "RELAXING", tone: "sand" },
  { id: "blow", name: "Blow & Styling", category: "Rambut", price: 65000, duration: 45, description: "Penataan rambut agar tampak lebih rapi, bervolume, dan siap untuk beraktivitas.", icon: "〰", tag: "", tone: "lavender" },
  { id: "facial", name: "Signature Facial", category: "Wajah", price: 150000, duration: 75, description: "Rangkaian perawatan wajah untuk membersihkan dan menyegarkan kulit.", icon: "✧", tag: "BEST SELLER", tone: "rose" },
  { id: "acne-care", name: "Acne Care", category: "Wajah", price: 175000, duration: 90, description: "Perawatan wajah yang difokuskan untuk kulit dengan kecenderungan berjerawat.", icon: "❀", tag: "", tone: "sand" },
  { id: "body-scrub", name: "Body Scrub", category: "Tubuh", price: 135000, duration: 60, description: "Perawatan eksfoliasi tubuh untuk membantu kulit terasa lebih halus.", icon: "✿", tag: "", tone: "lavender" },
  { id: "body-massage", name: "Relaxing Massage", category: "Tubuh", price: 180000, duration: 90, description: "Pijatan relaksasi untuk membantu tubuh beristirahat dan terasa lebih nyaman.", icon: "☼", tag: "RELAXING", tone: "rose" },
  { id: "manicure", name: "Manicure", category: "Kuku", price: 70000, duration: 45, description: "Perawatan kuku tangan, merapikan kutikula, dan membentuk kuku.", icon: "♡", tag: "", tone: "sand" },
  { id: "pedicure", name: "Pedicure", category: "Kuku", price: 85000, duration: 50, description: "Perawatan kuku kaki agar bersih, rapi, dan terasa lebih terawat.", icon: "✧", tag: "", tone: "lavender" }
];

const BOOKING_STORAGE_KEY = "lavera_beauty_bookings";

function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(Number(amount) || 0);
}

function getBookings() {
  try {
    const storedBookings = localStorage.getItem(BOOKING_STORAGE_KEY);
    return storedBookings ? JSON.parse(storedBookings) : [];
  } catch (error) {
    console.error("Gagal membaca data booking:", error);
    return [];
  }
}

function saveBookings(bookings) {
  try {
    localStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(bookings));
    return true;
  } catch (error) {
    console.error("Gagal menyimpan data booking:", error);
    return false;
  }
}

function getServiceById(serviceId) {
  return SALON_SERVICES.find((service) => service.id === serviceId);
}

function formatDateIndonesian(dateString) {
  if (!dateString) return "-";
  const date = new Date(`${dateString}T00:00:00`);
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(date);
}
