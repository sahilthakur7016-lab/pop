from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from app.config import settings
from app.database import engine, Base
from app.api import auth, users, clients, documents, qa, admin, user_dashboard
from app.utils.logging import logger
from datetime import datetime
import asyncio

# Initialize FastAPI app
app = FastAPI(
    title="Aurous AI Backend",
    description="Multi-tenant RAG-based backend system",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Rate limiting
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)

# Initialize rate limiter in qa module
qa.init_rate_limiter(limiter)


# Include routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(clients.router)
app.include_router(documents.router)
app.include_router(qa.router)
app.include_router(admin.router)
app.include_router(user_dashboard.router)


@app.on_event("startup")
async def startup_event():
    """Initialize database and services on startup."""
    logger.info("Starting Aurous AI Backend")
    
    # Try to create database tables (in production, use Alembic migrations)
    try:
        async with engine.begin() as conn:
            # Only create tables if they don't exist
            # In production, use: alembic upgrade head
            await conn.run_sync(Base.metadata.create_all)
        logger.info("Database initialized")
    except Exception as e:
        logger.warning(f"Database connection failed: {str(e)}")
        logger.warning("Server will start but database operations may fail.")
        logger.warning("Please ensure PostgreSQL is running and database exists.")
        logger.warning("Create database: CREATE DATABASE aurous_db;")
        logger.warning("Or update DATABASE_URL in .env file")
    
    logger.info("Application started successfully")


@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on shutdown."""
    logger.info("Shutting down Aurous AI Backend")


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "message": "Aurous AI Backend API",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    # Quick health check without database
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Global exception handler."""
    logger.error("Unhandled exception", error=str(exc), path=request.url.path)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Internal server error"}
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.ENVIRONMENT == "development"
    )

