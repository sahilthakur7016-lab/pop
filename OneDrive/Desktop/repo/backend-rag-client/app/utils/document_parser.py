from typing import BinaryIO, Tuple
import PyPDF2
from docx import Document as DocxDocument
from pptx import Presentation
import io


def extract_text_from_pdf(file_obj: BinaryIO) -> Tuple[str, int]:
    """Extract text from PDF file. Returns (text, page_count)."""
    try:
        # Reset file pointer to beginning
        file_obj.seek(0)
        
        pdf_reader = PyPDF2.PdfReader(file_obj)
        text_parts = []
        page_count = len(pdf_reader.pages)
        
        if page_count == 0:
            raise Exception("PDF has no pages")
        
        for page_num, page in enumerate(pdf_reader.pages):
            try:
                text = page.extract_text()
                if text and text.strip():
                    text_parts.append(text)
            except Exception as page_error:
                # Continue with other pages if one fails
                continue
        
        if not text_parts:
            raise Exception("No text could be extracted from PDF. The PDF might be scanned (image-based) or corrupted.")
        
        full_text = "\n\n".join(text_parts)
        if not full_text or len(full_text.strip()) == 0:
            raise Exception("Extracted text is empty. PDF might be scanned (image-based) or have no text content.")
        
        return full_text, page_count
    except Exception as e:
        raise Exception(f"Failed to extract text from PDF: {str(e)}")


def extract_text_from_docx(file_obj: BinaryIO) -> Tuple[str, int]:
    """Extract text from DOCX file. Returns (text, page_count)."""
    try:
        doc = DocxDocument(file_obj)
        paragraphs = [para.text for para in doc.paragraphs if para.text.strip()]
        text = "\n\n".join(paragraphs)
        # DOCX doesn't have explicit pages, estimate based on content
        page_count = max(1, len(text) // 2000)  # Rough estimate
        return text, page_count
    except Exception as e:
        raise Exception(f"Failed to extract text from DOCX: {str(e)}")


def extract_text_from_pptx(file_obj: BinaryIO) -> Tuple[str, int]:
    """Extract text from PPTX file. Returns (text, slide_count)."""
    try:
        file_obj.seek(0)
        prs = Presentation(file_obj)
        text_parts = []
        slide_count = len(prs.slides)
        
        for slide in prs.slides:
            slide_text = []
            for shape in slide.shapes:
                if hasattr(shape, "text") and shape.text:
                    slide_text.append(shape.text)
            if slide_text:
                text_parts.append("\n".join(slide_text))
        
        if not text_parts:
            raise Exception("No text could be extracted from PPTX")
        
        full_text = "\n\n".join(text_parts)
        return full_text, slide_count
    except Exception as e:
        raise Exception(f"Failed to extract text from PPTX: {str(e)}")


def extract_text(file_obj: BinaryIO, filename: str) -> Tuple[str, int]:
    """Extract text from file based on extension."""
    file_extension = filename.split('.')[-1].lower()
    
    if file_extension == 'pdf':
        return extract_text_from_pdf(file_obj)
    elif file_extension in ['docx', 'doc']:
        return extract_text_from_docx(file_obj)
    elif file_extension in ['pptx', 'ppt']:
        return extract_text_from_pptx(file_obj)
    else:
        raise ValueError(f"Unsupported file type: {file_extension}")

