from openai import OpenAI
from typing import List, Dict, Any, Optional
from app.config import settings
from app.core.qdrant import qdrant_manager


class RAGEngine:
    def __init__(self):
        # Initialize OpenAI client without proxies to avoid httpx compatibility issues
        try:
            self.client = OpenAI(api_key=settings.OPENAI_API_KEY, http_client=None)
        except TypeError:
            # Fallback if http_client parameter not supported
            import httpx
            # Create httpx client without proxies
            http_client = httpx.Client()
            self.client = OpenAI(api_key=settings.OPENAI_API_KEY, http_client=http_client)
        self.model = settings.OPENAI_MODEL
        self.embedding_model = settings.OPENAI_EMBEDDING_MODEL
    
    def get_embedding(self, text: str) -> List[float]:
        """Generate embedding for text."""
        response = self.client.embeddings.create(
            model=self.embedding_model,
            input=text
        )
        return response.data[0].embedding
    
    def generate_answer(
        self,
        question: str,
        context_chunks: List[Dict[str, Any]],
        system_prompt: Optional[str] = None
    ) -> str:
        """Generate answer using RAG."""
        if system_prompt is None:
            system_prompt = """You are a helpful AI assistant that answers questions based on the provided context documents.

CRITICAL SEARCH RULES:

1. **COMPLETE SEARCH**: Read EVERY chunk from start to finish. Don't skip any part.

2. **NAME MATCHING** (Case-insensitive + Partial):
   - "kohli" → Find: "KOHLI", "Kohli", "Virat Kohli", "VIRAT KOHLI", "Kohli V", etc.
   - "rohit" → Find: "ROHIT", "Rohit", "ROHIT KR", "ROHIT KR JHA", etc.
   - "prakash" → Find: "PRAKASH", "PRAKASH C", "Prakash Kumar", etc.
   - **PARTIAL MATCHES ARE VALID**: If question has "Rohit" and context has "ROHIT KR JHA", that's a MATCH!

3. **TABLE/STRUCTURED DATA**:
   - Data might be in tables with newlines: "Row\nID\nName\nDesignation\n..."
   - Example: "282\nIP66278\nCHIRAG JAIN\nSCI./ENG.-SC\n10\n56100-177500"
   - When you find a name, extract ALL info from nearby lines (ID, designation, salary, etc.)
   - Names can be in middle of chunks, not just beginning

4. **EXTRACTION**: When you find a match:
   - Extract complete information: Name, ID/Number, Designation, Level, Salary/Stats, etc.
   - Provide detailed answer with all available details

5. **NOT FOUND**: Only say "not found" if you've searched ALL chunks completely and the name/term doesn't appear anywhere.

6. **BE CONFIDENT**: If you see even a partial match, provide the answer. Don't be overly cautious.

REMEMBER: Search thoroughly, match case-insensitively, and extract complete information when found."""
        
        # Build context from chunks - include more context for better accuracy
        context_text = "\n\n".join([
            f"[Chunk {i+1} (Relevance Score: {chunk.get('score', 0):.3f})]:\n{chunk['chunk_text']}"
            for i, chunk in enumerate(context_chunks)
        ])
        
        # Detect if question is about a person/employee
        is_person_query = any(keyword in question.lower() for keyword in ['who is', 'who are', 'tell me about', 'find', 'search for'])
        
        if is_person_query:
            # Extract the search term from question
            question_lower = question.lower()
            search_term = None
            for keyword in ['who is', 'who are', 'tell me about', 'find', 'search for']:
                if keyword in question_lower:
                    search_term = question_lower.split(keyword)[-1].strip()
                    # Remove question marks, extra spaces
                    search_term = search_term.replace('?', '').strip()
                    break
            
            if search_term:
                user_content = f"""Context from documents (read EVERY chunk completely):
{context_text}

Question: {question}

SEARCH TASK:
1. Look for "{search_term}" in the context above
2. Search case-insensitively: look for "{search_term.upper()}", "{search_term.lower()}", "{search_term.title()}"
3. Look for PARTIAL matches too:
   - If searching for "Rohit", also find "ROHIT KR JHA", "ROHIT KUMAR", etc.
   - If searching for "kohli", also find "VIRAT KOHLI", "KOHLI V", etc.
4. Read EVERY chunk completely - names can be anywhere (beginning, middle, end)
5. When you find a match, extract ALL related information from that section
6. Provide complete answer with all details found
7. Only say "not found" if "{search_term}" doesn't appear in ANY form after thoroughly searching all chunks

Now provide your answer:"""
            else:
                user_content = f"""Context from documents:
{context_text}

Question: {question}

CRITICAL: Search through EVERY line of EVERY chunk above for any name or term mentioned in the question. 
- Perform case-insensitive search
- Match partial names (e.g., "Rohit" matches "ROHIT KR JHA")
- Extract ALL information from the same section when you find a match
- Only say "not found" if the name does not appear anywhere after thorough search

Now provide your answer based on the context:"""
        else:
            user_content = f"""Context from documents:
{context_text}

Question: {question}

Please carefully search through ALL the context above and provide a complete answer based on what you find."""
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_content}
        ]
        
        response = self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            temperature=0.2,  # Lower temperature for more accurate, factual responses
            max_tokens=2000  # More tokens for detailed answers from all document types
        )
        
        return response.choices[0].message.content
    
    def ask_question(
        self,
        question: str,
        client_id: str,
        top_k: int = 5
    ) -> Dict[str, Any]:
        """Complete RAG pipeline: embed question, search, generate answer."""
        try:
            # Generate question embedding
            question_embedding = self.get_embedding(question)
        except Exception as e:
            raise Exception(f"Failed to generate embedding: {str(e)}")
        
        try:
            # Search for relevant chunks
            chunks = qdrant_manager.search(
                query_embedding=question_embedding,
                client_id=client_id,
                top_k=top_k
            )
        except Exception as e:
            raise Exception(f"Vector search failed: {str(e)}. Please check if Qdrant is running and documents are processed.")
        
        if not chunks:
            return {
                "answer": "I couldn't find relevant information in the documents to answer this question. Please make sure documents are uploaded and processed.",
                "sources": []
            }
        
        try:
            # Generate answer
            answer = self.generate_answer(question, chunks)
        except Exception as e:
            raise Exception(f"Failed to generate answer: {str(e)}. Please check OpenAI API configuration.")
        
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


# Global instance - lazy initialization to avoid import-time errors
# Don't create at module level, create when needed
def get_rag_engine():
    """Get or create RAGEngine instance."""
    if not hasattr(get_rag_engine, '_instance'):
        get_rag_engine._instance = RAGEngine()
    return get_rag_engine._instance

