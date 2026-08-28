# LearnHub FAQ Chatbot 🤖

**CodeAlpha AI Internship — Task 2: Chatbot for FAQs**

---

## Project Description

LearnHub FAQ Chatbot is an NLP-powered web application that answers Frequently Asked Questions about an **Online Learning Platform**. Users type a question in a chat interface; the backend preprocesses the text using NLTK, converts it to a TF-IDF vector, computes cosine similarity against every FAQ in the dataset, and returns the most relevant answer — all without any external AI API.

---

## Features

- 30 realistic Online Learning Platform FAQs
- Full NLP preprocessing pipeline (lowercase → punctuation removal → tokenisation → stopword removal → lemmatisation)
- TF-IDF Vectorisation + Cosine Similarity for question matching
- Friendly fallback message when no good match is found
- Typing / loading indicator while the bot processes the question
- Clear Chat button to reset the conversation
- Send via button click **or** the Enter key
- Empty-input validation with an error banner
- Character counter (500-character limit)
- Responsive design — works on desktop, tablet, and mobile
- No external AI API used — all matching is done locally

---

## Technologies Used

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | HTML5, CSS3, JavaScript (Vanilla)   |
| Backend    | Python 3, Flask, Flask-CORS         |
| NLP        | NLTK (tokeniser, stopwords, WordNet lemmatiser) |
| ML / Text  | Scikit-learn (TfidfVectorizer, cosine_similarity) |
| Data       | JSON                                |

---

## Project Structure

```
CodeAlpha_FAQ_Chatbot/
├── frontend/
│   ├── index.html      # Chat UI structure
│   ├── style.css       # Responsive styling (CSS custom properties)
│   └── script.js       # Chat logic, API calls, DOM manipulation
├── backend/
│   ├── app.py          # Flask server + NLP pipeline
│   ├── faq_data.json   # 30 Online Learning Platform FAQs
│   └── requirements.txt
├── .gitignore
└── README.md
```

---

## How the NLP Chatbot Works

```
User Question
     │
     ▼
[1] Text Preprocessing (NLTK)
     • Lowercase conversion
     • Remove punctuation / special characters (regex)
     • Tokenisation (word_tokenize)
     • Stopword removal (NLTK English stopwords)
     • Lemmatisation (WordNetLemmatizer)
     │
     ▼
[2] TF-IDF Vectorisation (scikit-learn TfidfVectorizer)
     • Build a vocabulary from all preprocessed FAQ questions + user query
     • Convert each text into a numeric TF-IDF vector
     │
     ▼
[3] Cosine Similarity
     • Measure angle between the user query vector and every FAQ vector
     • Scores range from 0 (no match) to 1 (identical)
     │
     ▼
[4] Best Match Selection
     • Pick the FAQ with the highest similarity score
     • If score ≥ 0.15  →  return the matched FAQ answer
     • If score < 0.15  →  return the friendly fallback message
     │
     ▼
[5] JSON Response  →  Frontend displays the answer
```

---

## Installation Instructions

### Prerequisites

- **Python 3.9 or higher** — download from [python.org](https://www.python.org/downloads/)
- **pip** — bundled with Python
- A modern web browser (Chrome, Firefox, Edge, Safari)
- **VS Code** (recommended) with the Live Server extension

---

### Step 1 — Clone or Download the Project

If using Git:
```bash
git clone https://github.com/<your-username>/CodeAlpha_FAQ_Chatbot.git
cd CodeAlpha_FAQ_Chatbot
```

Or download the ZIP from GitHub and extract it.

---

### Step 2 — Create and Activate a Virtual Environment

Open a terminal inside the project root and run:

```bash
cd backend
python -m venv venv
```

**Activate the virtual environment:**

- **Windows (PowerShell):**
  ```powershell
  venv\Scripts\Activate.ps1
  ```
- **Windows (Command Prompt):**
  ```cmd
  venv\Scripts\activate.bat
  ```
- **macOS / Linux:**
  ```bash
  source venv/bin/activate
  ```

You should see `(venv)` appear at the start of your terminal prompt.

---

### Step 3 — Install Python Dependencies

With the virtual environment active:

```bash
pip install -r requirements.txt
```

This installs:
- `flask` — web framework
- `flask-cors` — cross-origin request support
- `nltk` — natural language processing toolkit
- `scikit-learn` — TF-IDF and cosine similarity

---

### Step 4 — Download Required NLTK Resources

The backend automatically downloads the necessary NLTK data files the first time it starts (`punkt`, `punkt_tab`, `stopwords`, `wordnet`, `omw-1.4`). No manual step is required.

If you prefer to download them manually, open a Python shell and run:

```python
import nltk
nltk.download('punkt')
nltk.download('punkt_tab')
nltk.download('stopwords')
nltk.download('wordnet')
nltk.download('omw-1.4')
```

---

## Running the Project

### Step 5 — Start the Flask Backend

Inside the `backend/` folder with the virtual environment active:

```bash
python app.py
```

You should see:
```
============================================================
  CodeAlpha FAQ Chatbot – Flask Backend
  Server running at: http://127.0.0.1:5000
  API endpoint:      POST http://127.0.0.1:5000/api/chat
============================================================
 * Running on http://127.0.0.1:5000
```

Keep this terminal open — the server must stay running while you use the chatbot.

---

### Step 6 — Open the Frontend in VS Code

**Option A — Live Server (recommended):**

1. Open VS Code.
2. Open the `CodeAlpha_FAQ_Chatbot` folder.
3. Install the **Live Server** extension (by Ritwick Dey) if not already installed.
4. Right-click `frontend/index.html` in the Explorer panel.
5. Select **"Open with Live Server"**.
6. Your browser opens automatically at `http://127.0.0.1:5500/frontend/index.html`.

**Option B — Direct file open:**

1. Open `frontend/index.html` directly in your browser by double-clicking it.
2. Note: Some browsers may block `fetch()` calls from `file://` URLs. Use Live Server if you see network errors.

---

## Testing the Chatbot

Once both the backend and frontend are running:

1. Open the chatbot in your browser.
2. Type a question in the input box and press **Enter** or click **Send**.
3. The bot will respond with the most relevant FAQ answer.

### Example Questions to Test

| Test Case | Example Question |
|-----------|-----------------|
| Account creation | `How do I sign up?` |
| Course enrollment | `How can I join a course?` |
| Certificate | `Will I get a certificate when I finish?` |
| Refund | `Can I get my money back?` |
| Password reset | `I forgot my password, what do I do?` |
| Mobile access | `Can I use this on my phone?` |
| Offline videos | `Can I watch videos without internet?` |
| Subscription | `What subscription plans are available?` |
| Support | `How do I reach customer support?` |
| Fallback test | `What is the capital of France?` ← should trigger fallback |
| Empty input | *(send with no text)* ← should show validation error |

---

## API Reference

### Health Check

```
GET http://127.0.0.1:5000/
```

**Response:**
```json
{ "status": "ok", "message": "FAQ Chatbot API is running." }
```

### Chat Endpoint

```
POST http://127.0.0.1:5000/api/chat
Content-Type: application/json
```

**Request body:**
```json
{ "question": "How do I enroll in a course?" }
```

**Success response:**
```json
{
  "answer": "Once logged in, browse or search for a course...",
  "found": true,
  "score": 0.6731,
  "matched_question": "How do I enroll in a course?"
}
```

**Fallback response (low similarity):**
```json
{
  "answer": "Sorry, I couldn't find a relevant answer...",
  "found": false,
  "score": 0.0,
  "matched_question": null
}
```

---

## Screenshots

> *(Add screenshots here after running the project)*

| Chat Interface | Mobile View |
|---|---|
| ![Desktop](screenshots/desktop.png) | ![Mobile](screenshots/mobile.png) |

---

## Uploading to GitHub

```bash
# Inside the project root
git init
git add .
git commit -m "Initial commit: CodeAlpha FAQ Chatbot - Task 2"
git branch -M main
git remote add origin https://github.com/<your-username>/CodeAlpha_FAQ_Chatbot.git
git push -u origin main
```

> **Note:** The `venv/` folder is excluded by `.gitignore` and will not be uploaded.

---

## Author

**Your Name**  
CodeAlpha AI Internship — Task 2  
[GitHub Profile](https://github.com/<your-username>)

---

## License

This project is created for educational purposes as part of the CodeAlpha AI Internship program.
