from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def home():
    return {"message": "Hackathon Backend Running!"}

@app.get("/health")
def health():
    return {"status": "healthy"}
