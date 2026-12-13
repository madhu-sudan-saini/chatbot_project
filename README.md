# Chatbot

A sleek, dark-themed AI chatbot web app powered by **OpenAI GPT-4o** through **LangChain**, served with **Flask**. It supports typed messages, voice input, and streaming replies, with natural support for English, Hindi, and Hinglish.

![Python](https://img.shields.io/badge/Python-3.9%2B-blue)
![Flask](https://img.shields.io/badge/Flask-web%20framework-black)
![LangChain](https://img.shields.io/badge/LangChain-OpenAI-green)
![Model](https://img.shields.io/badge/Model-GPT--4o-purple)

---

## Features

- **GPT-4o conversations** via `langchain-openai`
- **Streaming responses** using Server-Sent Events (SSE)
- **Voice input** using the browser Web Speech API (Hindi/English)
- **Bilingual** — replies in English, Hindi, or Hinglish matching the user
- **Conversation memory** kept in-memory for the session
- **Clear chat** endpoint to reset history
- **Modern UI** — gradient accents, animated voice waves, quick-suggestion chips, responsive layout
- **Auto-resizing input** and Enter-to-send support

---

## Tech Stack

| Layer      | Technology                                   |
| ---------- | -------------------------------------------- |
| Backend    | Python, Flask                                 |
| LLM        | OpenAI GPT-4o via `langchain-openai`         |
| Config     | `python-dotenv`                               |
| Frontend   | HTML, CSS, Vanilla JavaScript                 |
| Streaming  | Server-Sent Events (SSE)                       |
| Voice      | Web Speech API (`SpeechRecognition`)           |

---

## Project Structure

```
project/
└── chatbot_project/
    └── chatbot_project/
        ├── app.py                 # Flask app, routes, LLM streaming logic
        ├── requirements.txt       # Python dependencies
        ├── .env                   # Environment variables (API key) — not committed
        ├── templates/
        │   └── index.html         # Landing / input UI
        └── static/
            ├── css/
            │   └── style.css      # Styling and animations
            └── js/
                └── script.js      # Input handling, voice recognition, send logic
```

---

## Getting Started

### Prerequisites

- Python 3.9+
- An OpenAI API key with access to `gpt-4o`
- A modern browser (Chrome recommended for voice input)

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd project/chatbot_project/chatbot_project
```

### 2. Create a virtual environment

```bash
python -m venv venv

# Linux / macOS
source venv/bin/activate

# Windows
venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

Create a `.env` file in the same directory as `app.py`:

```env
OPENAI_API_KEY=your_openai_api_key_here
```

### 5. Run the app

```bash
python app.py
```

The app will be available at **http://127.0.0.1:5000**.

---

## Configuration

Key settings live in `app.py`:

| Setting          | Location            | Default                         |
| ---------------- | ------------------- | ------------------------------- |
| Model            | `ChatOpenAI(model=...)` | `gpt-4o`                    |
| Temperature      | `ChatOpenAI(...)`   | `0.8`                           |
| Max tokens       | `ChatOpenAI(...)`   | `1024`                          |
| System prompt    | `SYSTEM_PROMPT`     | Friendly, concise, bilingual AI |
| Server port      | `app.run(...)`      | `5000`                          |

To change the assistant's personality, edit `SYSTEM_PROMPT` in `app.py`.

---

## API Endpoints

| Method | Route     | Description                                              |
| ------ | --------- | ------------------------------------------------------- |
| `GET`  | `/`       | Renders the landing/input page (`index.html`)            |
| `POST` | `/chat`   | Accepts `{ "message": "..." }`, streams tokens via SSE   |
| `POST` | `/clear`  | Resets the conversation history                          |

### Example: streaming chat

```bash
curl -N -X POST http://127.0.0.1:5000/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello, who are you?"}'
```

Each SSE event looks like:

```
data: {"token": "Hello"}
data: {"token": " there!"}
data: [DONE]
```

---

## How It Works

1. The user types a message (or uses voice input) and submits it.
2. The message is appended to `chat_history` as a `HumanMessage`.
3. `ChatOpenAI` streams the response chunk by chunk.
4. Each chunk is sent to the client as an SSE event (`data: {"token": ...}`).
5. When streaming finishes, the full reply is stored as an `AIMessage` for context.

---

## Known Limitations / Roadmap

- The frontend `send()` in `static/js/script.js` redirects to `/chat-page`, which is **not yet implemented** in `app.py`. The streaming `/chat` endpoint exists but is not wired to a chat view yet.
- There is currently **no chat display UI** — `index.html` is a landing/input screen only.
- Conversation history is stored **in memory** and is not persisted; it resets when the server restarts.
- History is **global** to the server process, so it is not isolated per user/session.

Planned improvements:

- Add a `/chat-page` route and chat message UI that consumes the `/chat` SSE stream.
- Per-session conversation storage.
- Persist chat history (database or file).

---

## Security Notes

- **Never commit your `.env` file** or expose your `OPENAI_API_KEY`.
- Add `.env` to `.gitignore`.

---

## License

This project is provided for educational purposes. Add a license of your choice if you plan to distribute it.
