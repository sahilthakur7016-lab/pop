from openai import OpenAI
from typing import List, Dict, Any, Optional
import httpx
from app.config import settings
from app.core.qdrant import get_qdrant_manager


class RAGEngine:
    def __init__(self):
        # Create httpx client without proxies to avoid compatibility issues
        # Use explicit client to bypass proxies argument error
        try:
            # Try with explicit httpx client first
            http_client = httpx.Client(timeout=60.0)
            self.client = OpenAI(
                api_key=settings.OPENAI_API_KEY,
                http_client=http_client
            )
        except TypeError as e:
            if 'proxies' in str(e):
                # Fallback: create client without http_client if proxies error
                # This handles cases where httpx version is incompatible
                self.client = OpenAI(api_key=settings.OPENAI_API_KEY)
            else:
                raise
        self.model = settings.OPENAI_MODEL
        self.embedding_model = settings.OPENAI_EMBEDDING_MODEL
    
    def get_embedding(self, text: str) -> List[float]:
        """Generate embedding for text."""
        response = self.client.embeddings.create(
            model=self.embedding_model,
            input=text
        )
        # OpenAI v2 compatibility: response.data is a list, access first item
        if hasattr(response, 'data') and len(response.data) > 0:
            return response.data[0].embedding
        # Fallback for different response structure
        return response.embedding if hasattr(response, 'embedding') else []
    
    def generate_answer(
        self,
        question: str,
        context_chunks: List[Dict[str, Any]],
        system_prompt: Optional[str] = None
    ) -> str:
        """Generate answer using RAG."""
        if system_prompt is None:
            system_prompt = """You are a helpful AI assistant that answers questions based on the provided context documents.
            Use only the information from the context to answer. If the context doesn't contain enough information,
            say so. Be concise and accurate."""
        
        # Build context from chunks
        context_text = "\n\n".join([
            f"[Document: {chunk.get('document_id', 'unknown')}]\n{chunk['chunk_text']}"
            for chunk in context_chunks
        ])
        
        messages = [
            {"role": "system", "content": system_prompt},
            {
                "role": "user",
                "content": f"Context:\n{context_text}\n\nQuestion: {question}\n\nAnswer:"
            }
        ]
        
        response = self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            temperature=0.7,
            max_tokens=1000
        )
        
        return response.choices[0].message.content
    
    def ask_question(
        self,
        question: str,
        client_id: str,
        top_k: int = 5
    ) -> Dict[str, Any]:
        """Complete RAG pipeline: embed question, search, generate answer."""
        # Generate question embedding
        question_embedding = self.get_embedding(question)
        
        # Search for relevant chunks
        qdrant_mgr = get_qdrant_manager()
        chunks = qdrant_mgr.search(
            query_embedding=question_embedding,
            client_id=client_id,
            top_k=top_k
        )
        
        if not chunks:
            return {
                "answer": "I couldn't find relevant information in the documents to answer this question.",
                "sources": []
            }
        
        # Generate answer
        answer = self.generate_answer(question, chunks)
        
        # Format sources
        sources = [
            {
                "document_id": chunk["document_id"],
                "snippet": chunk["chunk_text"][:500],  # First 500 chars
                "score": chunk["score"]
            }
            for chunk in chunks
        ]
        
        return {
            "answer": answer,
            "sources": sources
        }


# Global instance (lazy initialization)
_rag_engine = None

def get_rag_engine():
    """Get or create RAGEngine instance (lazy initialization)."""
    global _rag_engine
    if _rag_engine is None:
        _rag_engine = RAGEngine()
    return _rag_engine

# For backward compatibility - will be initialized on first use
rag_engine = None

