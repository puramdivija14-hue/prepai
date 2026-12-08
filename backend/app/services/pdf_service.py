import os
from pathlib import Path
from typing import List, Dict, Any, Tuple
import fitz # PyMuPDF

MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024 # 25 MB

def validate_pdf_file(filename: str, file_size: int) -> Tuple[bool, str]:
    """Validate that the file is a PDF and within allowed size."""
    if not filename.lower().endswith(".pdf"):
        return False, "Invalid file format. Only PDF files are supported."
    if file_size > MAX_FILE_SIZE_BYTES:
        return False, f"File size exceeds maximum limit of {MAX_FILE_SIZE_BYTES // (1024 * 1024)}MB."
    return True, ""

def extract_text_and_chunks(file_path: str, chunk_size: int = 500, overlap: int = 100) -> Dict[str, Any]:
    """
    Extract text page-by-page using PyMuPDF and split into manageable chunks
    while preserving page numbers and document metadata.
    Detects scanned or image-only documents.
    """
    doc = fitz.open(file_path)
    page_count = len(doc)
    total_characters = 0
    pages_text: List[Dict[str, Any]] = []
    chunks: List[Dict[str, Any]] = []
    chunk_index = 0

    for page_idx in range(page_count):
        page = doc.load_page(page_idx)
        page_num = page_idx + 1
        raw_text = page.get_text("text").strip()
        total_characters += len(raw_text)

        pages_text.append({
            "page_number": page_num,
            "text": raw_text
        })

        if raw_text:
            # Chunk the page text with overlap
            words = raw_text.split()
            current_chunk_words: List[str] = []
            current_len = 0

            for word in words:
                current_chunk_words.append(word)
                current_len += len(word) + 1
                if current_len >= chunk_size:
                    chunk_content = " ".join(current_chunk_words)
                    chunks.append({
                        "chunk_index": chunk_index,
                        "page_number": page_num,
                        "content": chunk_content
                    })
                    chunk_index += 1
                    # Keep overlap
                    overlap_words = current_chunk_words[-max(1, overlap // 6):]
                    current_chunk_words = list(overlap_words)
                    current_len = sum(len(w) + 1 for w in current_chunk_words)

            if current_chunk_words:
                chunk_content = " ".join(current_chunk_words)
                chunks.append({
                    "chunk_index": chunk_index,
                    "page_number": page_num,
                    "content": chunk_content
                })
                chunk_index += 1

    doc.close()

    # Detect if PDF is scanned or image-only
    # If average characters per page is below 40, likely scanned/image-only
    avg_chars_per_page = (total_characters / page_count) if page_count > 0 else 0
    is_scanned_notice = avg_chars_per_page < 40

    preview_text = ""
    for p in pages_text:
        if p["text"]:
            preview_text += f"--- Page {p['page_number']} ---\n" + p["text"][:300] + "\n\n"
        if len(preview_text) > 1200:
            break

    return {
        "page_count": page_count,
        "total_characters": total_characters,
        "is_scanned_notice": is_scanned_notice,
        "preview_text": preview_text.strip(),
        "chunks": chunks
    }
