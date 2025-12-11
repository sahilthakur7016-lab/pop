from typing import List, Dict
import tiktoken


def chunk_text(
    text: str,
    chunk_size: int = 1000,
    chunk_overlap: int = 200,
    encoding_name: str = "cl100k_base"
) -> List[Dict[str, any]]:
    """
    Split text into chunks with overlap.
    Returns list of dicts with 'text' and 'page_number' keys.
    """
    encoding = tiktoken.get_encoding(encoding_name)
    tokens = encoding.encode(text)
    
    chunks = []
    start = 0
    
    while start < len(tokens):
        end = start + chunk_size
        chunk_tokens = tokens[start:end]
        chunk_text = encoding.decode(chunk_tokens)
        
        chunks.append({
            "text": chunk_text,
            "page_number": None,  # Can be set if processing PDFs with page info
        })
        
        # Move start forward by chunk_size - overlap
        start += chunk_size - chunk_overlap
    
    return chunks


def chunk_text_simple(
    text: str,
    chunk_size: int = 1000,
    chunk_overlap: int = 200
) -> List[Dict[str, any]]:
    """
    Simple character-based chunking (fallback if tiktoken fails).
    """
    chunks = []
    start = 0
    text_length = len(text)
    
    while start < text_length:
        end = min(start + chunk_size, text_length)
        chunk_text = text[start:end]
        
        chunks.append({
            "text": chunk_text,
            "page_number": None,
        })
        
        start += chunk_size - chunk_overlap
    
    return chunks

