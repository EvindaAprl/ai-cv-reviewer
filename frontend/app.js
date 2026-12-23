// Backend server URL, e.g., "https://your-backend.com" (empty = same origin)
const API_BASE_URL = "";

const modeState = {
  cv: "text",   // "text" or "file"
  job: "text",  // "text" or "file"
};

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

// 1. Fungsi penghitung kata dan karakter real-time
function updateCounter(textarea, counterEl) {
  const value = textarea.value;
  const charCount = value.length;
  const trimmed = value.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
  counterEl.textContent = `${wordCount} kata • ${charCount} karakter`;
}

cvText.addEventListener("input", () => updateCounter(cvText, cvCounter));
jobText.addEventListener("input", () => updateCounter(jobText, jobCounter));

// 2. Fungsi toggle mode Tempel Teks / Unggah File per kartu
function setCardMode(target, mode) {
  modeState[target] = mode;

  document
    .querySelectorAll(`.switch-btn[data-target="${target}"]`)
    .forEach((btn) => btn.classList.toggle("active", btn.dataset.mode === mode));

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

document.querySelectorAll(".switch-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    setCardMode(btn.dataset.target, btn.dataset.mode);
  });
});

// 3. Tombol cepat unggah file di bagian footer kartu
document.querySelectorAll(".quick-upload-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const inputId = btn.dataset.trigger; // "cv-file" atau "job-file"
    const target = inputId.startsWith("cv") ? "cv" : "job";
    setCardMode(target, "file");
    document.getElementById(inputId).click();
  });
});

// 4. Tampilkan nama file yang dipilih
cvFile.addEventListener("change", () => {
  cvFileName.textContent = cvFile.files.length ? cvFile.files[0].name : "Belum ada file dipilih";
});

jobFile.addEventListener("change", () => {
  jobFileName.textContent = jobFile.files.length ? jobFile.files[0].name : "Belum ada file dipilih";
});

function showStatus(message) {
  statusMsg.textContent = message;
  statusMsg.classList.remove("hidden");
}

function renderResult(data) {
  document.getElementById("res-score").textContent = data.match_score;
  document.getElementById("res-summary").textContent = data.summary;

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

// 5. Kirim ke backend (/api/review)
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