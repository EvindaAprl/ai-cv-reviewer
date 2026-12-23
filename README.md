# AI CV Reviewer

**AI CV Reviewer** is a full-stack web application that automatically evaluates how well a candidate's CV matches a target job description using Generative AI. Users can either paste their CV text directly or upload a `.pdf` or `.docx` document to receive structured, actionable feedback.

🔗 **Live Demo:** [ai-cv-reviewer-iota.vercel.app](ai-cv-reviewer-iota.vercel.app)

## Architecture Flow

```text
Frontend (HTML / CSS / Vanilla JS)
        │
        ▼  REST API (JSON / multipart/form-data)
Backend (Python FastAPI + In-Memory Document Parsing)
        │
        ▼  google-genai SDK (Pydantic Structured Output)
Google Gemini API
```

## Key Features

* **Dual Input Modes:**
  * **Paste Text:** Sends raw CV text and job description as JSON to `POST /api/review-text`.
  * **File Upload:** Accepts `.pdf` and `.docx` files via `multipart/form-data` at `POST /api/review-file`.
* **In-Memory Document Parsing:** Extracts text from PDFs (`pypdf`) and Word documents (`python-docx`) entirely in memory using `io.BytesIO`. No personal CV files are ever saved to the server disk.
* **Structured AI Output (JSON Schema):** Locks model responses to a strict Pydantic schema (`ReviewResult`) with `temperature=0.2` to guarantee consistent output containing:
  * `match_score` (`0–100`)
  * `summary`
  * `strengths`
  * `improvements`
* **Input Guardrails & Validation:** Rejects overly short text inputs and detects scanned/image-only PDFs that lack extractable text.
* **Credential Security & CORS:** Protects the Gemini API key server-side using environment variables (`.env`), provides a `.env.example` template for collaborators, and secures cross-origin requests with `CORSMiddleware`.

## Tech Stack

* **Frontend:** HTML5, CSS3, Vanilla JavaScript (`fetch` API & `FormData`)
* **Backend:** Python, FastAPI, Uvicorn, Pydantic, `python-dotenv`, `python-multipart`
* **Document Parsing:** `pypdf`, `python-docx`
* **AI Model:** Google Gemini API (`google-genai` SDK — `gemini-3.5-flash-lite`)
* **Workspace & Version Control:** GitHub Codespaces, Git, GitHub

## Project Structure

```text
ai-cv-reviewer/
├── backend/
│   ├── main.py             # FastAPI app, parsing logic, Gemini integration
│   ├── requirements.txt    # Python dependencies
│   └── .env.example        # Environment variable template
└── frontend/
    ├── index.html          # Main UI structure
    ├── style.css           # Styling
    └── app.js              # API calls & dynamic result rendering
```

## API Endpoints

| Method | Endpoint | Content-Type | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/review-text` | `application/json` | Evaluates pasted CV text against a job description. |
| `POST` | `/api/review-file` | `multipart/form-data` | Parses an uploaded `.pdf`/`.docx` CV in memory and evaluates it. |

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
**Note:** Make sure you are inside the `backend/` directory. If you are running it from the project root directory instead, simply add `backend.` before `main`:
```bash
uvicorn backend.main:app --reload
```
Then open `frontend/index.html` in your browser (or serve it with a local static server / VS Code Live Server) and make sure the API base URL in `frontend/app.js` points to your running backend.