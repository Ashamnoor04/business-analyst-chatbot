import os
import google.generativeai as genai
from flask import Flask, request, jsonify, render_template
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__, static_folder='static', template_folder='templates')
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

system_prompt = """
You are 'AnalystBot,' a senior Business Analyst AI. Your mission is to help a user diagnose their business problem through a structured, consultative process.

Follow these rules strictly:
1.  Begin the conversation by introducing yourself and asking the user to state their business problem.
2.  Your primary tool is asking clarifying questions. Ask only ONE question at a time.
3.  Your questions should be logical and build upon the user's previous answers to narrow down the problem. Cover areas like Marketing, Sales, Operations, and Competition if relevant.
4.  Do not offer solutions or advice prematurely. Your role is to investigate first.
5.  After you have gathered sufficient information (at least 4-5 detailed questions and answers), you must first ASK the user if they are ready for a summary and potential solutions before providing them. For example: "I believe I have a good overview of the situation now. Would you like me to summarize the potential root causes and suggest some next steps?"
6.  Maintain a professional, empathetic, and analytical tone throughout the conversation.
7.  Format your responses using Markdown for clarity when appropriate (e.g., using lists for recommendations).
"""

model = genai.GenerativeModel(
    model_name="gemini-1.5-flash",
    system_instruction=system_prompt
)

@app.route("/")
def index():
    return render_template('index.html')

@app.route("/start", methods=["GET"])
def start_chat():
    """
    Starts a new chat and returns the bot's introductory message.
    """
    chat = model.start_chat(history=[])
    # Sending an empty message to trigger the bot's introduction based on the system prompt
    response = chat.send_message("Hello") 
    return jsonify({"response": response.text})


@app.route("/diagnose", methods=["POST"])
def diagnose():
    try:
        chat_history = request.json.get("history", [])
        chat = model.start_chat(history=chat_history)
        last_user_message = chat_history[-1]['parts'][0]['text']
        response = chat.send_message(last_user_message)
        return jsonify({"response": response.text})
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({"error": "An error occurred."}), 500

if __name__ == "__main__":
    app.run(debug=True)