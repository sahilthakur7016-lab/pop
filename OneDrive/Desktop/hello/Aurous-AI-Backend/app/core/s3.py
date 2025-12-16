import boto3
from botocore.exceptions import ClientError
from typing import BinaryIO, Optional
from app.config import settings
import uuid
from datetime import datetime


class S3Manager:
    def __init__(self):
        self.s3_client = boto3.client(
            's3',
            endpoint_url=settings.S3_ENDPOINT_URL,
            aws_access_key_id=settings.S3_ACCESS_KEY_ID,
            aws_secret_access_key=settings.S3_SECRET_ACCESS_KEY,
            region_name=settings.S3_REGION
        )
        self.bucket_name = settings.S3_BUCKET_NAME
        # Don't check bucket on init - will check when actually needed
        # self._ensure_bucket()
    
    def _ensure_bucket(self):
        """Ensure the S3 bucket exists."""
        try:
            self.s3_client.head_bucket(Bucket=self.bucket_name)
        except ClientError:
            # Bucket doesn't exist, create it
            try:
                if settings.S3_ENDPOINT_URL:  # MinIO
                    self.s3_client.create_bucket(Bucket=self.bucket_name)
                else:  # AWS S3
                    self.s3_client.create_bucket(
                        Bucket=self.bucket_name,
                        CreateBucketConfiguration={'LocationConstraint': settings.S3_REGION}
                    )
            except (ClientError, Exception) as e:
                # Bucket might already exist or S3 not available
                # Don't fail during startup if S3 is not running
                pass
        except Exception as e:
            # Connection error - S3 not available, but don't fail startup
            # This allows the app to start even if S3 is not running
            pass
    
    def upload_file(
        self,
        file_obj: BinaryIO,
        client_id: str,
        document_id: str,
        filename: str
    ) -> str:
        """Upload a file to S3 and return the S3 path."""
        # Ensure bucket exists before uploading
        self._ensure_bucket()
        
        # Generate S3 key: client_id/document_id/filename
        file_extension = filename.split('.')[-1] if '.' in filename else ''
        s3_key = f"{client_id}/{document_id}/{uuid.uuid4()}.{file_extension}"
        
        # Prepare upload arguments
        # Only use server-side encryption for AWS S3 (not for MinIO/local S3)
        # MinIO and local S3 implementations may not support KMS encryption
        extra_args = {}
        if not settings.S3_ENDPOINT_URL or 'amazonaws.com' in settings.S3_ENDPOINT_URL.lower():
            # AWS S3 - use encryption
            extra_args = {
                'ServerSideEncryption': 'AES256',  # Encryption at rest
            }
        # For MinIO/local S3, don't use encryption (they may not support KMS)
        
        if extra_args:
            self.s3_client.upload_fileobj(
                file_obj,
                self.bucket_name,
                s3_key,
                ExtraArgs=extra_args
            )
        else:
            # Upload without encryption for MinIO/local S3
            self.s3_client.upload_fileobj(
                file_obj,
                self.bucket_name,
                s3_key
            )
        
        return s3_key
    
    def download_file(self, s3_key: str) -> bytes:
        """Download a file from S3."""
        try:
            response = self.s3_client.get_object(Bucket=self.bucket_name, Key=s3_key)
            return response['Body'].read()
        except ClientError as e:
            raise Exception(f"Failed to download file from S3: {str(e)}")
    
    def delete_file(self, s3_key: str):
        """Delete a file from S3."""
        try:
            self.s3_client.delete_object(Bucket=self.bucket_name, Key=s3_key)
        except ClientError as e:
            raise Exception(f"Failed to delete file from S3: {str(e)}")
    
    def get_presigned_url(self, s3_key: str, expiration: int = 3600) -> str:
        """Generate a presigned URL for temporary access."""
        try:
            url = self.s3_client.generate_presigned_url(
                'get_object',
                Params={'Bucket': self.bucket_name, 'Key': s3_key},
                ExpiresIn=expiration
            )
            return url
        except ClientError as e:
            raise Exception(f"Failed to generate presigned URL: {str(e)}")


# Global instance - lazy initialization
_s3_manager = None

def get_s3_manager():
    """Get S3 manager instance (lazy initialization)."""
    global _s3_manager
    if _s3_manager is None:
        _s3_manager = S3Manager()
    return _s3_manager

# For backward compatibility - use function instead of instantiation
s3_manager = None  # Will be set lazily when needed

