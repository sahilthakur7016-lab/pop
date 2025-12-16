from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct, Filter, FieldCondition, MatchValue
from typing import List, Dict, Any, Optional
from app.config import settings
from app.utils.logging import logger
import uuid


class QdrantManager:
    def __init__(self):
        self.client = QdrantClient(
            host=settings.QDRANT_HOST,
            port=settings.QDRANT_PORT,
            api_key=settings.QDRANT_API_KEY if settings.QDRANT_API_KEY else None,
        )
        self.collection_name = "document_chunks"
        # Don't check collection on init - will check when actually needed
        # self._ensure_collection()
    
    def _ensure_collection(self):
        """Ensure the collection exists with proper configuration."""
        try:
            collections = self.client.get_collections().collections
            collection_names = [c.name for c in collections]
            
            if self.collection_name not in collection_names:
                logger.info(f"Creating Qdrant collection '{self.collection_name}'")
                self.client.create_collection(
                    collection_name=self.collection_name,
                    vectors_config=VectorParams(
                        size=1536,  # OpenAI text-embedding-3-small dimension
                        distance=Distance.COSINE,
                    ),
                )
                logger.info(f"Successfully created Qdrant collection '{self.collection_name}'")
            else:
                logger.debug(f"Qdrant collection '{self.collection_name}' already exists")
        except Exception as e:
            # Connection error - Qdrant not available
            logger.error(f"Failed to ensure Qdrant collection exists: {str(e)}")
            logger.error(f"Qdrant host: {settings.QDRANT_HOST}, port: {settings.QDRANT_PORT}")
            raise Exception(f"Qdrant connection failed: {str(e)}. Check if Qdrant is running and accessible.")
    
    def add_chunks(
        self,
        chunks: List[Dict[str, Any]],
        embeddings: List[List[float]],
        client_id: str,
        document_id: str
    ):
        """Add document chunks to Qdrant with metadata."""
        try:
            # Ensure collection exists before adding chunks
            self._ensure_collection()
            
            if not chunks or not embeddings:
                raise ValueError("Chunks and embeddings cannot be empty")
            
            if len(chunks) != len(embeddings):
                raise ValueError(f"Mismatch: {len(chunks)} chunks but {len(embeddings)} embeddings")
            
            points = []
            for i, (chunk, embedding) in enumerate(zip(chunks, embeddings)):
                point_id = str(uuid.uuid4())
                point = PointStruct(
                    id=point_id,
                    vector=embedding,
                    payload={
                        "client_id": str(client_id),
                        "document_id": str(document_id),
                        "chunk_text": chunk["text"],
                        "chunk_index": i,
                        "page_number": chunk.get("page_number"),
                    }
                )
                points.append(point)
            
            logger.info(f"Upserting {len(points)} points to Qdrant collection '{self.collection_name}' for client_id={client_id}, document_id={document_id}")
            self.client.upsert(
                collection_name=self.collection_name,
                points=points
            )
            logger.info(f"Successfully stored {len(points)} chunks in Qdrant")
        except Exception as e:
            logger.error(f"Qdrant add_chunks failed: {str(e)}")
            logger.error(f"client_id={client_id}, document_id={document_id}, chunks_count={len(chunks) if chunks else 0}")
            raise Exception(f"Failed to store chunks in Qdrant: {str(e)}")
    
    def search(
        self,
        query_embedding: List[float],
        client_id: str,
        top_k: int = 5,
        score_threshold: float = 0.0  # Very low threshold for better recall, especially for names
    ) -> List[Dict[str, Any]]:
        """Search for similar chunks filtered by client_id."""
        # Ensure collection exists before searching
        self._ensure_collection()
        
        # Simple approach: get results and sort by score
        results = self.client.query_points(
            collection_name=self.collection_name,
            query=query_embedding,
            query_filter=Filter(
                must=[
                    FieldCondition(
                        key="client_id",
                        match=MatchValue(value=str(client_id))
                    )
                ]
            ),
            limit=top_k * 2,  # Get more results, then take top_k
        )
        
        hits = results.points
        
        # Filter by score threshold if specified
        if score_threshold > 0:
            hits = [hit for hit in hits if hit.score >= score_threshold]
        
        # Simple: take top_k results sorted by score
        hits = sorted(hits, key=lambda x: x.score, reverse=True)[:top_k]
        
        logger.info(f"Qdrant search: found {len(hits)} chunks for client_id={client_id}, threshold={score_threshold}")
        
        return [
            {
                "chunk_text": hit.payload["chunk_text"],
                "document_id": hit.payload["document_id"],
                "chunk_index": hit.payload.get("chunk_index"),
                "page_number": hit.payload.get("page_number"),
                "score": hit.score,
            }
            for hit in hits
        ]
    
    def delete_document_chunks(self, client_id: str, document_id: str):
        """Delete all chunks for a specific document."""
        # Note: Qdrant doesn't have a direct delete by payload filter
        # We need to search first, then delete by IDs
        # For production, consider using scroll API for large deletions
        results = self.client.scroll(
            collection_name=self.collection_name,
            scroll_filter=Filter(
                must=[
                    FieldCondition(
                        key="client_id",
                        match=MatchValue(value=str(client_id))
                    ),
                    FieldCondition(
                        key="document_id",
                        match=MatchValue(value=str(document_id))
                    )
                ]
            ),
            limit=10000,  # Adjust based on expected chunk count
        )
        
        if results[0]:  # If points found
            point_ids = [point.id for point in results[0]]
            self.client.delete(
                collection_name=self.collection_name,
                points_selector=point_ids
            )


# Global instance
qdrant_manager = QdrantManager()

