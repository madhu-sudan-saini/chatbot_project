from flask import Flask, render_template, request, Response, stream_with_context
from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage
from dotenv import load_dotenv
import os
import json

load_dotenv()

app = Flask(__name__)

llm = ChatOpenAI(
    model="gpt-4o",
    api_key=os.getenv("OPENAI_API_KEY"),
    temperature=0.8,
    max_tokens=1024,
    streaming=True,
)


SYSTEM_PROMPT = (
    "You are a brilliant, warm, and witty AI assistant called Chatbot. "
    "You answer anything clearly and helpfully. "
    "Keep responses concise but insightful. "
    "Use a friendly, conversational tone. "
    "If the user speaks in Hindi or Hinglish, reply in the same language naturally."
)

chat_history = [SystemMessage(content=SYSTEM_PROMPT)]


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/chat", methods=["POST"])
def chat_stream():
    data = request.get_json()
    user_msg = data.get("message", "").strip()
    if not user_msg:
        return Response("data: [DONE]\n\n", mimetype="text/event-stream")

    chat_history.append(HumanMessage(content=user_msg))

    def generate():
        full_reply = ""
        try:
            for chunk in llm.stream(chat_history):
                token = chunk.content or ""
                if token:
                    full_reply += token
                    yield f"data: {json.dumps({'token': token})}\n\n"
            chat_history.append(AIMessage(content=full_reply))
            yield "data: [DONE]\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'token': f'Error: {str(e)}'})}\n\n"
            yield "data: [DONE]\n\n"

    return Response(
        stream_with_context(generate()),
        mimetype="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"}
    )


@app.route("/clear", methods=["POST"])
def clear_history():
    global chat_history
    chat_history = [SystemMessage(content=SYSTEM_PROMPT)]
    return {"status": "cleared"}


if __name__ == "__main__":
    app.run(debug=True, threaded=True)


import OS