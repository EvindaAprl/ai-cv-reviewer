# AI CV Reviewer

**AI CV Reviewer** is a full-stack web application that automatically evaluates how well a candidate's CV matches a target job description using Generative AI. Users can either paste text directly or upload `.pdf`, `.docx`, or `.txt` files for both the CV and the job description to receive structured, actionable feedback.

🔗 **Live Demo:** [ai-cv-reviewer-iota.vercel.app](ai-cv-reviewer-iota.vercel.app)

## Architecture Flow

```
Frontend (HTML / CSS / Vanilla JS)
        │
        ▼  REST API (multipart/form-data)
Backend (Python FastAPI + In-Memory Document Parsing)
        │
        ▼  google-genai SDK (Pydantic Structured Output)
Google Gemini API (gemini-3.5-flash-lite)
```

## Key Features

* **Unified Flexible Input (`POST /api/review`):** Supports pasting text or uploading `.pdf`, `.docx`, and `.txt` files independently on **both** the Candidate CV and Job Description inputs via a single `multipart/form-data` endpoint.
* **Responsive 2-Column UI/UX:**
  * Side-by-side input cards on desktop that stack cleanly on mobile screens.
  * Independent mode toggle (`Paste Text` | `Upload File`) per card, quick file-upload button in the card footer, and real-time word & character counters.
  * Built-in **Match Score Range Guide** (`High: 75–100`, `Moderate: 50–74`, `Low: 0–49`) and user-friendly **Evaluation Rules** displayed below the results.
* **In-Memory Document Parsing:** Extracts text from PDFs (`pypdf`), Word documents (`python-docx`), and plain text files entirely in memory using `io.BytesIO`. No personal CV files are ever saved to the server disk.
* **Structured AI Output (JSON Schema):** Locks model responses to a strict Pydantic schema (`ReviewResult`) with `temperature=0.2` to guarantee consistent output containing:
  * `match_score` (`0–100`)
  * `summary`
  * `strengths`
  * `improvements`
* **Explicit Scoring Criteria & Prompt Security:**
  * **Weighted Evaluation:** `40%` technical keyword & tool match, `40%` experience relevance & seniority level, and `20%` measurable achievement impact (numbers/metrics).
  * **Strict Evidence Policy:** Applies a no-implied-assumptions rule—only skills and experience explicitly written in the text are evaluated.
  * **Prompt Injection Mitigation:** Instructs the model to ignore hidden commands or instructions outside the evaluation context embedded inside either the CV or the job description.
* **Input Guardrails & Validation:** Rejects overly short text inputs and detects scanned/image-only PDFs that lack extractable text.
* **Credential Security & CORS:** Protects the Gemini API key server-side using environment variables (`.env`), provides a `.env.example` template for collaborators, and secures cross-origin requests with `CORSMiddleware`.

## Tech Stack

* **Frontend:** HTML5, CSS3, Vanilla JavaScript (`fetch` API & `FormData`)
* **Backend:** Python, FastAPI, Uvicorn, Pydantic, `python-dotenv`, `python-multipart`
* **Document Parsing:** `pypdf`, `python-docx`
* **AI Model:** Google Gemini API (`google-genai` SDK — `gemini-3.5-flash-lite`)
* **Deployment & Version Control:** Vercel (`vercel.json`), GitHub Codespaces, Git, GitHub

## Project Structure

```
ai-cv-reviewer/
├── backend/
│   ├── main.py             # FastAPI app, parsing logic, Gemini integration
│   ├── requirements.txt    # Python dependencies
│   └── .env.example        # Environment variable template
├── frontend/
│   ├── index.html          # Main 2-column UI structure
│   ├── style.css           # Responsive styling
│   └── app.js              # API calls, toggles, counters & result rendering
└── vercel.json             # Full-stack Vercel deployment configuration
```

## API Endpoints

| Method | Endpoint | Content-Type | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/review` | `multipart/form-data` | Accepts pasted text or `.pdf`/`.docx`/`.txt` files for both the Candidate CV and Job Description, parses documents in memory, and returns structured evaluation feedback. |

## Local Setup & Installation

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv

# Activate virtual environment
# macOS/Linux:
source venv/bin/activate
# Windows:
venv\Scripts\activate

pip install -r requirements.txt
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` inside the `backend/` folder and add your Gemini API key:

```bash
cp .env.example .env
```

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 4. Run the Application

Start the FastAPI backend server:

```bash
uvicorn main:app --reload
```
**Note:** Make sure you are inside the backend/ directory.

Then open `frontend/index.html` in your browser (or serve it with a local static server / VS Code Live Server) and make sure the API base URL in `frontend/app.js` points to your running backend.

## Deployment (Vercel)

This project includes a `vercel.json` configuration for full-stack deployment—serving the **static frontend** and the **FastAPI serverless backend** under the same domain to avoid CORS issues. Set `GEMINI_API_KEY` in your Vercel project's Environment Variables before deploying.