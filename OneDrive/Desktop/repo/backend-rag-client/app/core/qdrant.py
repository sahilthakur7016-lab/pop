# from qdrant_client import QdrantClient
# from qdrant_client.models import Distance, VectorParams, PointStruct, Filter, FieldCondition, MatchValue
# from typing import List, Dict, Any, Optional
# from app.config import settings
# from app.utils.logging import logger
# import uuid


# class QdrantManager:
#     def __init__(self):
#         self.client = QdrantClient(
#             host=settings.QDRANT_HOST,
#             port=settings.QDRANT_PORT,
#             api_key=settings.QDRANT_API_KEY if settings.QDRANT_API_KEY else None,
#         )
#         self.collection_name = "document_chunks"
#         # Don't check collection on init - will check when actually needed
#         # self._ensure_collection()
    
#     def _ensure_collection(self):
#         """Ensure the collection exists with proper configuration."""
#         try:
#             collections = self.client.get_collections().collections
#             collection_names = [c.name for c in collections]
            
#             if self.collection_name not in collection_names:
#                 logger.info(f"Creating Qdrant collection '{self.collection_name}'")
#                 self.client.create_collection(
#                     collection_name=self.collection_name,
#                     vectors_config=VectorParams(
#                         size=1536,  # OpenAI text-embedding-3-small dimension
#                         distance=Distance.COSINE,
#                     ),
#                 )
#                 logger.info(f"Successfully created Qdrant collection '{self.collection_name}'")
#             else:
#                 logger.debug(f"Qdrant collection '{self.collection_name}' already exists")
#         except Exception as e:
#             # Connection error - Qdrant not available
#             logger.error(f"Failed to ensure Qdrant collection exists: {str(e)}")
#             logger.error(f"Qdrant host: {settings.QDRANT_HOST}, port: {settings.QDRANT_PORT}")
#             raise Exception(f"Qdrant connection failed: {str(e)}. Check if Qdrant is running and accessible.")
    
#     def add_chunks(
#         self,
#         chunks: List[Dict[str, Any]],
#         embeddings: List[List[float]],
#         client_id: str,
#         document_id: str
#     ):
#         """Add document chunks to Qdrant with metadata."""
#         try:
#             # Ensure collection exists before adding chunks
#             self._ensure_collection()
            
#             if not chunks or not embeddings:
#                 raise ValueError("Chunks and embeddings cannot be empty")
            
#             if len(chunks) != len(embeddings):
#                 raise ValueError(f"Mismatch: {len(chunks)} chunks but {len(embeddings)} embeddings")
            
#             points = []
#             for i, (chunk, embedding) in enumerate(zip(chunks, embeddings)):
#                 point_id = str(uuid.uuid4())
#                 point = PointStruct(
#                     id=point_id,
#                     vector=embedding,
#                     payload={
#                         "client_id": str(client_id),
#                         "document_id": str(document_id),
#                         "chunk_text": chunk["text"],
#                         "chunk_index": i,
#                         "page_number": chunk.get("page_number"),
#                     }
#                 )
#                 points.append(point)
            
#             logger.info(f"Upserting {len(points)} points to Qdrant collection '{self.collection_name}' for client_id={client_id}, document_id={document_id}")
#             self.client.upsert(
#                 collection_name=self.collection_name,
#                 points=points
#             )
#             logger.info(f"Successfully stored {len(points)} chunks in Qdrant")
#         except Exception as e:
#             logger.error(f"Qdrant add_chunks failed: {str(e)}")
#             logger.error(f"client_id={client_id}, document_id={document_id}, chunks_count={len(chunks) if chunks else 0}")
#             raise Exception(f"Failed to store chunks in Qdrant: {str(e)}")
    
#     def search(
#         self,
#         query_embedding: List[float],
#         client_id: str,
#         top_k: int = 5,
#         score_threshold: float = 0.3  # Lower threshold for better recall
#     ) -> List[Dict[str, Any]]:
#         """Search for similar chunks filtered by client_id."""
#         # Ensure collection exists before searching
#         self._ensure_collection()
        
#         # Create filter for client_id
#         query_filter = Filter(
#             must=[
#                 FieldCondition(
#                     key="client_id",
#                     match=MatchValue(value=str(client_id))
#                 )
#             ]
#         )
        
#         # Try different API methods based on qdrant-client version
#         hits = []
#         try:
#             # Method 1: Try search() method (qdrant-client 1.7.1+)
#             if hasattr(self.client, 'search'):
#                 results = self.client.search(
#                     collection_name=self.collection_name,
#                     query_vector=query_embedding,
#                     query_filter=query_filter,
#                     limit=top_k,
#                     score_threshold=score_threshold,
#                 )
#                 hits = results
#             # Method 2: Try query_points() method (older versions)
#             elif hasattr(self.client, 'query_points'):
#                 results = self.client.query_points(
#                     collection_name=self.collection_name,
#                     query_vector=query_embedding,
#                     query_filter=query_filter,
#                     top=top_k,
#                     score_threshold=score_threshold,
#                 )
#                 # Handle different response formats
#                 if hasattr(results, 'points'):
#                     hits = results.points
#                 elif isinstance(results, list):
#                     hits = results
#                 else:
#                     hits = []
#             else:
#                 raise AttributeError("Neither 'search' nor 'query_points' method found on QdrantClient")
#         except (AttributeError, TypeError) as e:
#             # Fallback: try query_points with different parameter format
#             try:
#                 from qdrant_client.models import Query, QueryFilter
#                 results = self.client.query_points(
#                     collection_name=self.collection_name,
#                     query=Query(
#                         vector=query_embedding,
#                         filter=QueryFilter(
#                             must=[
#                                 FieldCondition(
#                                     key="client_id",
#                                     match=MatchValue(value=str(client_id))
#                                 )
#                             ]
#                         ),
#                         top=top_k,
#                     )
#                 )
#                 if hasattr(results, 'points'):
#                     hits = results.points
#                 elif isinstance(results, list):
#                     hits = results
#                 else:
#                     hits = []
#             except Exception as fallback_error:
#                 logger.error(f"Qdrant search failed with all methods: {str(fallback_error)}")
#                 raise Exception(f"Qdrant search failed: {str(fallback_error)}")
        
#         logger.info(f"Qdrant search: found {len(hits)} chunks for client_id={client_id}")
        
#         if len(hits) == 0:
#             logger.warning(f"No results found for client_id={client_id}")
#             return []
        
#         return [
#             {
#                 "chunk_text": hit.payload["chunk_text"],
#                 "document_id": hit.payload["document_id"],
#                 "chunk_index": hit.payload.get("chunk_index"),
#                 "page_number": hit.payload.get("page_number"),
#                 "score": hit.score,
#             }
#             for hit in hits
#         ]
    
#     def delete_document_chunks(self, client_id: str, document_id: str):
#         """Delete all chunks for a specific document."""
#         # Note: Qdrant doesn't have a direct delete by payload filter
#         # We need to search first, then delete by IDs
#         # For production, consider using scroll API for large deletions
#         results = self.client.scroll(
#             collection_name=self.collection_name,
#             scroll_filter=Filter(
#                 must=[
#                     FieldCondition(
#                         key="client_id",
#                         match=MatchValue(value=str(client_id))
#                     ),
#                     FieldCondition(
#                         key="document_id",
#                         match=MatchValue(value=str(document_id))
#                     )
#                 ]
#             ),
#             limit=10000,  # Adjust based on expected chunk count
#         )
        
#         if results[0]:  # If points found
#             point_ids = [point.id for point in results[0]]
#             self.client.delete(
#                 collection_name=self.collection_name,
#                 points_selector=point_ids
#             )


# # Global instance (lazy initialization)
# _qdrant_manager = None

# def get_qdrant_manager():
#     """Get or create QdrantManager instance (lazy initialization)."""
#     global _qdrant_manager
#     if _qdrant_manager is None:
#         _qdrant_manager = QdrantManager()
#     return _qdrant_manager

# # For backward compatibility
# qdrant_manager = None  # Will be initialized on first use
from qdrant_client import QdrantClient
from qdrant_client.models import (
    Distance,
    VectorParams,
    PointStruct,
    Filter,
    FieldCondition,
    MatchValue,
)
from typing import List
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

    def _ensure_collection(self):
        """Ensure Qdrant collection exists."""
        try:
            collections = self.client.get_collections().collections
            names = [c.name for c in collections]

            if self.collection_name not in names:
                logger.info(f"Creating Qdrant collection: {self.collection_name}")
                self.client.create_collection(
                    collection_name=self.collection_name,
                    vectors_config=VectorParams(
                        size=1536,
                        distance=Distance.COSINE,
                    )
                )
                logger.info("Qdrant collection created successfully.")

        except Exception as e:
            logger.error(f"Qdrant connection error: {e}")
            raise Exception(f"Failed to connect to Qdrant: {e}")

    def add_chunks(self, chunks, embeddings, client_id, document_id):
        """Insert document chunks with embeddings."""
        self._ensure_collection()

        points = []
        for i, (chunk, emb) in enumerate(zip(chunks, embeddings)):
            points.append(
                PointStruct(
                    id=str(uuid.uuid4()),
                    vector=emb,
                    payload={
                        "client_id": str(client_id),
                        "document_id": str(document_id),
                        "chunk_text": chunk["text"],
                        "chunk_index": i,
                        "page_number": chunk.get("page_number"),
                    }
                )
            )

        self.client.upsert(
            collection_name=self.collection_name,
            points=points
        )

    def search(self, query_embedding, client_id, top_k=5, score_threshold=0.3):
        """Search chunks using supported Qdrant API."""
        self._ensure_collection()

        qfilter = Filter(
            must=[
                FieldCondition(
                    key="client_id",
                    match=MatchValue(value=str(client_id))
                )
            ]
        )

        try:
            results = self.client.search(
                collection_name=self.collection_name,
                query_vector=query_embedding,
                query_filter=qfilter,
                limit=top_k,
                score_threshold=score_threshold,
            )

        except Exception as e:
            raise Exception(f"Qdrant search failed: {e}")

        return [
            {
                "chunk_text": hit.payload.get("chunk_text"),
                "document_id": hit.payload.get("document_id"),
                "chunk_index": hit.payload.get("chunk_index"),
                "page_number": hit.payload.get("page_number"),
                "score": hit.score,
            }
            for hit in results
        ]


_qdrant_manager = None

def get_qdrant_manager():
    global _qdrant_manager
    if _qdrant_manager is None:
        _qdrant_manager = QdrantManager()
    return _qdrant_manager
