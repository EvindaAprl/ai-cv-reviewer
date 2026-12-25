// Backend server URL, e.g., "https://your-backend.com" (empty = same origin)
const API_BASE_URL = "";

const modeState = {
  cv: "text",   // "text" or "file"
  job: "text",  // "text" or "file"
};

// DOM Elements
const cvText = document.getElementById("cv-text");
const cvFile = document.getElementById("cv-file");
const cvFileZone = document.getElementById("cv-file-zone");
const cvFileName = document.getElementById("cv-file-name");
const cvCounter = document.getElementById("cv-counter");

const jobText = document.getElementById("job-text");
const jobFile = document.getElementById("job-file");
const jobFileZone = document.getElementById("job-file-zone");
const jobFileName = document.getElementById("job-file-name");
const jobCounter = document.getElementById("job-counter");

const form = document.getElementById("review-form");
const submitBtn = document.getElementById("submit-btn");
const statusMsg = document.getElementById("status-msg");
const resultSection = document.getElementById("result-section");

const cvRemoveFile = document.getElementById("cv-remove-file");
const jobRemoveFile = document.getElementById("job-remove-file");
const btnSample = document.getElementById("btn-sample");
const btnClear = document.getElementById("btn-clear");
const scoreBox = document.getElementById("score-box");

// Sample CV Data
const SAMPLE_DATA = {
  cv: `AYU MAHARANI
Backend Developer
Yogyakarta, DI Yogyakarta | +62 812-2345-6789 | ayu.maharani.dev@example.com | linkedin.com/in/ayumaharani

RINGKASAN PROFESIONAL
Backend Developer dengan pengalaman 3 tahun merancang REST API, mengelola basis data relasional, dan mengoptimalkan performa layanan server untuk aplikasi web dan mobile. Terbiasa menulis kode yang terstruktur, melakukan pengujian API, serta berkolaborasi dengan tim frontend dan DevOps.

PENGALAMAN KERJA
Backend Developer | PT Arus Data Nusantara | Yogyakarta
Maret 2024 – Sekarang
- Mengembangkan dan memelihara layanan backend serta RESTful API menggunakan Node.js (Express / NestJS) dan PostgreSQL untuk sistem manajemen pesanan.
- Mengoptimalkan kueri SQL dan menambahkan indeks pada tabel transaksi sehingga waktu respons endpoint utama turun dari 650 ms menjadi 190 ms.
- Menerapkan caching dengan Redis untuk mengurangi beban basis data pada jam sibuk kampanye promo.

Junior Backend Engineer | CV Kode Karya Mandiri | Sleman
Agustus 2022 – Februari 2024
- Membangun modul autentikasi, manajemen peran pengguna, dan webhook pembayaran menggunakan Laravel dan MySQL.
- Menyusun dokumentasi API menggunakan OpenAPI/Swagger serta menulis unit test dan integration test.
- Membantu proses deployment aplikasi ke server Linux dan container Docker.

PENDIDIKAN
Sarjana Teknik Informatika (S.Kom) | Universitas Islam Indonesia | 2018 – 2022
IPK: 3,64 / 4,00

KEAHLIAN UTAMA
- Bahasa & Framework: JavaScript/TypeScript, Node.js, PHP (Laravel), Python
- Basis Data & Cache: PostgreSQL, MySQL, Redis
- Alat & Praktik: REST API, Git, Docker, Swagger/OpenAPI, Unit Testing

SERTIFIKASI
- Backend Web Development Certificate | 2023`,

  job: `LOWONGAN KERJA: FULLSTACK WEB DEVELOPER
Perusahaan: PT Ruang Niaga Digital
Lokasi: Bandung / Hybrid (2 hari WFO, 3 hari WFH)
Tipe Pekerjaan: Penuh Waktu (Full-Time)
Kisaran Gaji: Rp9.000.000 – Rp12.500.000 per bulan

TENTANG PERUSAHAAN
PT Ruang Niaga Digital membangun platform katalog produk, manajemen toko, dan pelaporan penjualan berbasis web untuk pelaku usaha ritel dan grosir.

TANGGUNG JABAB UTAMA
- Membangun antarmuka web yang responsif dan interaktif menggunakan React atau Next.js serta mengintegrasikannya dengan layanan API.
- Mengembangkan fitur sisi server, validasi data, dan pengelolaan basis data relasional untuk mendukung alur transaksi pengguna.
- Memperbaiki bug antarmuka dan alur data, serta meningkatkan kecepatan muat halaman web.
- Berkoordinasi dengan UI/UX designer, product manager, dan sesama engineer dalam siklus pengembangan fitur mingguan.

KUALIFIKASI
- Pendidikan minimal S1 Teknik Informatika, Ilmu Komputer, Sistem Informasi, atau pengalaman setara yang relevan.
- Pengalaman minimal 2 tahun sebagai Frontend Developer, Backend Developer, atau Fullstack Web Developer.
- Menguasai JavaScript/TypeScript, pengembangan antarmuka web modern, dan konsumsi/pembuatan REST API.
- Familiar dengan Git, basis data relasional (seperti PostgreSQL atau MySQL), dan alur kerja pengembangan tim.

KEUNTUNGAN (BENEFIT)
- BPJS Kesehatan dan BPJS Ketenagakerjaan
- Tunjangan kesehatan, tunjangan komunikasi, dan THR
- Anggaran pembelian perangkat kerja atau kursus teknis tahunan
- Jam kerja fleksibel dan budaya kerja kolaboratif

CARA MELAMAR
Kirimkan CV dan tautan GitHub/portofolio proyek ke email tech-hiring@ruangniaga.example.com dengan subjek:
"Lamaran Fullstack Web Developer - [Nama Lengkap]"
Batas waktu pendaftaran: 28 Februari 2027.`
};

// Helper Functions
// Enable or disable the clear button
function updateClearButtonState() {
  const hasContent =
    cvText.value.trim().length > 0 ||
    jobText.value.trim().length > 0 ||
    cvFile.files.length > 0 ||
    jobFile.files.length > 0;

  btnClear.disabled = !hasContent;
}

// Count words and characters in real-time
function updateCounter(textarea, counterEl) {
  const value = textarea.value;
  const charCount = value.length;
  const trimmed = value.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;

  counterEl.textContent = `${wordCount} kata • ${charCount} karakter`;
}

// Toggle text input and file upload mode per card
function setCardMode(target, mode) {
  modeState[target] = mode;

  document
    .querySelectorAll(`.switch-btn[data-target="${target}"]`)
    .forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === mode);
    });

  const textareaEl = target === "cv" ? cvText : jobText;
  const fileZoneEl = target === "cv" ? cvFileZone : jobFileZone;

  if (mode === "text") {
    textareaEl.classList.remove("hidden");
    fileZoneEl.classList.add("hidden");
  } else {
    textareaEl.classList.add("hidden");
    fileZoneEl.classList.remove("hidden");
  }
}

function showStatus(message) {
  statusMsg.textContent = message;
  statusMsg.classList.remove("hidden");
}

// Display analysis results
function renderResult(data) {
  const score = data.match_score;

  document.getElementById("res-score").textContent = score;
  document.getElementById("res-summary").textContent = data.summary;

  // Reset previous score classes and apply the appropriate color based on the score range
  scoreBox.classList.remove("score-high", "score-mid", "score-low");

  if (score >= 75) {
    scoreBox.classList.add("score-high"); // Green (75 - 100)
  } else if (score >= 50) {
    scoreBox.classList.add("score-mid"); // Yellow (50 - 74)
  } else {
    scoreBox.classList.add("score-low"); // Red (0 - 49)
  }

  const strengthsList = document.getElementById("res-strengths");
  strengthsList.innerHTML = "";

  data.strengths.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    strengthsList.appendChild(li);
  });

  const improvementsList = document.getElementById("res-improvements");
  improvementsList.innerHTML = "";

  data.improvements.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    improvementsList.appendChild(li);
  });

  resultSection.classList.remove("hidden");
  resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Handle file selection and removal
function bindFileControls(fileInput, fileNameEl, removeBtn) {
  fileInput.addEventListener("change", () => {
    if (fileInput.files.length) {
      fileNameEl.textContent = fileInput.files[0].name;
      removeBtn.classList.remove("hidden");
      updateClearButtonState();
    } else {
      fileNameEl.textContent = "Belum ada file dipilih";
      removeBtn.classList.add("hidden");
    }
  });

  removeBtn.addEventListener("click", () => {
    fileInput.value = ""; // Clear the selected file
    fileNameEl.textContent = "Belum ada file dipilih";
    removeBtn.classList.add("hidden");
    updateClearButtonState();
  });
}

// Event Listeners

// Real-time text counters
cvText.addEventListener("input", () => {
  updateCounter(cvText, cvCounter);
  updateClearButtonState();
});

jobText.addEventListener("input", () => {
  updateCounter(jobText, jobCounter);
  updateClearButtonState();
});

// Text / File mode switch
document.querySelectorAll(".switch-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    setCardMode(btn.dataset.target, btn.dataset.mode);
  });
});

// Quick upload button in the card footer section
document.querySelectorAll(".quick-upload-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const inputId = btn.dataset.trigger; // "cv-file" or "job-file"
    const target = inputId.startsWith("cv") ? "cv" : "job";

    setCardMode(target, "file");
    document.getElementById(inputId).click();
  });
});

// Bind file controls
bindFileControls(cvFile, cvFileName, cvRemoveFile);
bindFileControls(jobFile, jobFileName, jobRemoveFile);

// Send data to backend (/api/review)
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  resultSection.classList.add("hidden");
  statusMsg.classList.add("hidden");

  const formData = new FormData();

  if (modeState.cv === "file") {
    if (!cvFile.files.length) {
      showStatus("Silakan pilih file CV (.pdf, .docx, atau .txt) terlebih dahulu.");
      return;
    }

    formData.append("cv_file", cvFile.files[0]);
  } else {
    formData.append("cv_text", cvText.value.trim());
  }

  if (modeState.job === "file") {
    if (!jobFile.files.length) {
      showStatus("Silakan pilih file deskripsi pekerjaan (.pdf, .docx, atau .txt) terlebih dahulu.");
      return;
    }

    formData.append("job_file", jobFile.files[0]);
  } else {
    formData.append("job_text", jobText.value.trim());
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Sedang menganalisis...";

  try {
    const response = await fetch(`${API_BASE_URL}/api/review`, {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Terjadi kesalahan saat memproses CV.");
    }

    renderResult(data);
  } catch (err) {
    showStatus(err.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Analisis CV Sekarang";
  }
});

// Load sample data
btnSample.addEventListener("click", () => {
  setCardMode("cv", "text");
  setCardMode("job", "text");

  cvText.value = SAMPLE_DATA.cv;
  jobText.value = SAMPLE_DATA.job;

  updateCounter(cvText, cvCounter);
  updateCounter(jobText, jobCounter);

  statusMsg.classList.add("hidden");

  updateClearButtonState();
});

// Clear all inputs, files, counters, status messages, and results
btnClear.addEventListener("click", () => {
  cvText.value = "";
  jobText.value = "";

  updateCounter(cvText, cvCounter);
  updateCounter(jobText, jobCounter);

  cvFile.value = "";
  cvFileName.textContent = "Belum ada file dipilih";
  cvRemoveFile.classList.add("hidden");

  jobFile.value = "";
  jobFileName.textContent = "Belum ada file dipilih";
  jobRemoveFile.classList.add("hidden");

  statusMsg.classList.add("hidden");
  resultSection.classList.add("hidden");

  updateClearButtonState();
});
