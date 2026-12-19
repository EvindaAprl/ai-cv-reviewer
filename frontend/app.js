// Url FastAPI 
const API_BASE_URL = "https://cautious-space-lamp-v759w6qr64gcwgpp-8000.app.github.dev/";

let currentMode = "text";

const btnModeText = document.getElementById("btn-mode-text");
const btnModeFile = document.getElementById("btn-mode-file");
const inputTextGroup = document.getElementById("input-text-group");
const inputFileGroup = document.getElementById("input-file-group");

const form = document.getElementById("review-form");
const submitBtn = document.getElementById("submit-btn");
const statusMsg = document.getElementById("status-msg");
const resultSection = document.getElementById("result-section");

// Switch between Paste Text and Upload File modes
btnModeText.addEventListener("click", () => {
  currentMode = "text";
  btnModeText.classList.add("active");
  btnModeFile.classList.remove("active");
  inputTextGroup.classList.remove("hidden");
  inputFileGroup.classList.add("hidden");
});

btnModeFile.addEventListener("click", () => {
  currentMode = "file";
  btnModeFile.classList.add("active");
  btnModeText.classList.remove("active");
  inputFileGroup.classList.remove("hidden");
  inputTextGroup.classList.add("hidden");
});

// Function to display status or error messages
function showStatus(message, isError = true) {
  statusMsg.textContent = message;
  statusMsg.style.color = isError ? "#b91c1c" : "#1d4ed8";
  statusMsg.classList.remove("hidden");
}

// Function to render Gemini's JSON response to the DOM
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
}

form.addEventListener("submit", async (event) => {
  event.preventDefault(); // Prevent reload after submit
  resultSection.classList.add("hidden");
  statusMsg.classList.add("hidden");

  const jobDescription = document.getElementById("job-desc").value.trim();

  submitBtn.disabled = true;
  submitBtn.textContent = "Sedang menganalisis...";

  try {
    let response;

    if (currentMode === "text") {
      const cvText = document.getElementById("cv-text").value.trim();
      response = await fetch(`${API_BASE_URL}/api/review-text`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cv_text: cvText,
          job_description: jobDescription,
        }),
      });
    } else {
      const fileInput = document.getElementById("cv-file");
      if (!fileInput.files.length) {
        throw new Error("Silakan pilih file .pdf atau .docx terlebih dahulu.");
      }

      const formData = new FormData();
      formData.append("cv_file", fileInput.files[0]);
      formData.append("job_description", jobDescription);

      response = await fetch(`${API_BASE_URL}/api/review-file`, {
        method: "POST",
        body: formData,
      });
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Terjadi kesalahan saat memproses CV.");
    }

    renderResult(data);
  } catch (err) {
    showStatus(err.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Analisis CV";
  }
});