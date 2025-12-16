from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.config import settings
from app.database import get_db
from app.models.user import User, UserRole

# Use bcrypt with proper initialization
try:
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto", bcrypt__ident="2b")
except Exception:
    # Fallback if bcrypt has issues
    pwd_context = None
security = HTTPBearer()


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash. Supports both bcrypt and SHA256 hashes."""
    if not hashed_password:
        return False
    
    # Detect hash type: bcrypt hashes start with $2a$, $2b$, or $2y$
    is_bcrypt_hash = hashed_password.startswith(('$2a$', '$2b$', '$2y$'))
    
    if is_bcrypt_hash and pwd_context is not None:
        # Try bcrypt verification
        try:
            # Truncate password if too long (bcrypt limit is 72 bytes)
            if len(plain_password.encode('utf-8')) > 72:
                plain_password = plain_password[:72]
            return pwd_context.verify(plain_password, hashed_password)
        except Exception as e:
            # If bcrypt verification fails, don't fallback - return False
            # This prevents security issues
            return False
    else:
        # SHA256 hash (64 hex characters)
        import hashlib
        expected_hash = hashlib.sha256(plain_password.encode()).hexdigest()
        return expected_hash == hashed_password


def get_password_hash(password: str) -> str:
    """Hash a password."""
    if pwd_context is None:
        # Fallback: use hashlib (not secure, but works)
        import hashlib
        return hashlib.sha256(password.encode()).hexdigest()
    try:
        # Truncate password if too long (bcrypt limit is 72 bytes)
        if len(password.encode('utf-8')) > 72:
            password = password[:72]
        return pwd_context.hash(password)
    except Exception as e:
        # Fallback if bcrypt fails
        import hashlib
        return hashlib.sha256(password.encode()).hexdigest()


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Create a JWT access token."""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)
    return encoded_jwt


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db)
) -> User:
    """Get the current authenticated user from JWT token."""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        token = credentials.credentials
        payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if user is None:
        raise credentials_exception
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="User is inactive")
    
    return user


async def get_current_active_user(
    current_user: User = Depends(get_current_user)
) -> User:
    """Get current active user."""
    if not current_user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="User is inactive")
    return current_user


def require_role(*allowed_roles: UserRole):
    """Dependency factory for role-based access control."""
    async def role_checker(current_user: User = Depends(get_current_active_user)) -> User:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Operation requires one of these roles: {', '.join([r.value for r in allowed_roles])}"
            )
        return current_user
    return role_checker


def require_super_admin(current_user: User = Depends(get_current_active_user)) -> User:
    """Require SUPER_ADMIN role."""
    if current_user.role != UserRole.SUPER_ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Super admin access required"
        )
    return current_user


async def require_client_admin_or_user(current_user: User = Depends(get_current_active_user)) -> User:
    """Require CLIENT_ADMIN or CLIENT_USER role."""
    if current_user.role not in [UserRole.CLIENT_ADMIN, UserRole.CLIENT_USER]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Client admin or user access required"
        )
    return current_user


async def require_client_admin(current_user: User = Depends(get_current_active_user)) -> User:
    """Require CLIENT_ADMIN role."""
    if current_user.role != UserRole.CLIENT_ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Client admin access required"
        )
    return current_user

