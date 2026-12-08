from typing import List, Dict, Any, Optional
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sqlalchemy.orm import Session
from ..models import DocumentChunk, StudyMaterial

def retrieve_relevant_chunks(
    db: Session,
    user_id: int,
    query: str,
    material_id: Optional[int] = None,
    subject_id: Optional[int] = None,
    top_k: int = 4,
    min_score_threshold: float = 0.10
) -> List[Dict[str, Any]]:
    """
    Retrieve the most relevant document chunks for a question
    using vector similarity over stored chunks.
    Preserves document title and page number metadata.
    """
    # Build query for candidate chunks
    q = db.query(DocumentChunk, StudyMaterial).join(
        StudyMaterial, DocumentChunk.material_id == StudyMaterial.id
    ).filter(StudyMaterial.user_id == user_id)

    if material_id:
        q = q.filter(StudyMaterial.id == material_id)
    elif subject_id:
        q = q.filter(StudyMaterial.subject_id == subject_id)

    results = q.all()
    if not results:
        return []

    corpus = [item[0].content for item in results]
    metadata_list = [
        {
            "chunk_id": item[0].id,
            "material_id": item[1].id,
            "document_title": item[1].title,
            "page_number": item[0].page_number,
            "content": item[0].content
        }
        for item in results
    ]

    try:
        # Fit vectorizer on current candidate corpus + query
        vectorizer = TfidfVectorizer(
            stop_words='english',
            ngram_range=(1, 2),
            sublinear_tf=True
        )
        tfidf_matrix = vectorizer.fit_transform(corpus)
        query_vec = vectorizer.transform([query])

        scores = cosine_similarity(query_vec, tfidf_matrix).flatten()

        # Sort indices by descending score
        ranked_indices = np.argsort(scores)[::-1]

        matched_chunks = []
        for idx in ranked_indices:
            score = float(scores[idx])
            if score >= min_score_threshold and len(matched_chunks) < top_k:
                chunk_meta = metadata_list[idx].copy()
                chunk_meta["similarity_score"] = score
                matched_chunks.append(chunk_meta)

        return matched_chunks
    except Exception as e:
        print(f"Retrieval error: {e}")
        return []
