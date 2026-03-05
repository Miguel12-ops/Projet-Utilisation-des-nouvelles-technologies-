from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from openai import OpenAI
import os
from dotenv import load_dotenv

load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Message(BaseModel):
    message: str

# Création du client OpenAI en pointant vers Gemini
client = OpenAI(
    api_key=GEMINI_API_KEY,
    base_url="https://generativelanguage.googleapis.com/v1beta/openai/"
)

@app.post("/chat")
def chat_endpoint(data: Message):
    user_msg = data.message

    try:
        # Appel à Gemini via l’API OpenAI-compatible
        response = client.chat.completions.create(
            model="gemini-2.5-flash",  # modèle recommandé
            messages=[
                {"role": "system", "content": "Tu es DemsBot, un assistant sur l’environnement."},
                {"role": "user", "content": user_msg}
            ],
            max_tokens=8000
        )
        # Renvoie la réponse texte
        reply = response.choices[0].message.content
    except Exception as e:
        # En cas d’erreur
        reply = f"Erreur Gemini : {e}"

    return {"reply": reply}