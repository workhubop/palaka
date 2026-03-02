from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth, model, upload, feedback

app = FastAPI(title="Palaka Fermentation API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(model.router, prefix="/api/model", tags=["model"])
app.include_router(upload.router, prefix="/api/upload", tags=["upload"])
app.include_router(feedback.router, prefix="/api/feedback", tags=["feedback"])

@app.get("/api/health")
def health():
    return {"status": "ok"}
