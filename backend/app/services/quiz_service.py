import json
import re
import random
from typing import List, Dict, Any, Optional
from ..config import GROQ_API_KEY, GROQ_MODEL, GEMINI_API_KEY, GEMINI_MODEL
from .ai_service import call_gemini

CURATED_TOPIC_BANK: Dict[str, List[Dict[str, Any]]] = {
    "binary search trees": [
        {
            "question_text": "What is the average time complexity for searching an element in a balanced Binary Search Tree (BST)?",
            "option_a": "O(1)",
            "option_b": "O(log n)",
            "option_c": "O(n)",
            "option_d": "O(n log n)",
            "correct_option": "B",
            "explanation": "In a balanced BST, each comparison halves the search space, giving an average and worst-case time complexity of O(log n)."
        },
        {
            "question_text": "Which tree traversal produces nodes of a Binary Search Tree in sorted ascending order?",
            "option_a": "Pre-order traversal",
            "option_b": "In-order traversal",
            "option_c": "Post-order traversal",
            "option_d": "Level-order traversal",
            "correct_option": "B",
            "explanation": "In-order traversal visits left subtree, root, then right subtree (Left < Root < Right), which yields sorted ascending order in a BST."
        },
        {
            "question_text": "What is the worst-case time complexity of searching in an unbalanced (skewed) Binary Search Tree?",
            "option_a": "O(log n)",
            "option_b": "O(n)",
            "option_c": "O(n^2)",
            "option_d": "O(1)",
            "correct_option": "B",
            "explanation": "When a BST degenerates into a linear chain (like a linked list), searching an element takes O(n) comparisons in the worst case."
        }
    ],
    "sorting algorithms": [
        {
            "question_text": "Which sorting algorithm exhibits a guaranteed worst-case time complexity of O(n log n) and is based on divide-and-conquer?",
            "option_a": "Quick Sort",
            "option_b": "Merge Sort",
            "option_c": "Bubble Sort",
            "option_d": "Insertion Sort",
            "correct_option": "B",
            "explanation": "Merge Sort always divides the array into halves and merges in linear time, guaranteeing O(n log n) even in the worst case."
        },
        {
            "question_text": "What is the best-case time complexity of Insertion Sort when the input array is already sorted?",
            "option_a": "O(n^2)",
            "option_b": "O(n log n)",
            "option_c": "O(n)",
            "option_d": "O(1)",
            "correct_option": "C",
            "explanation": "When already sorted, Insertion Sort only needs a single comparison per element without shifting, taking linear O(n) time."
        },
        {
            "question_text": "Which sorting algorithm is known to be NOT in-place by default?",
            "option_a": "Heap Sort",
            "option_b": "Quick Sort",
            "option_c": "Standard Merge Sort",
            "option_d": "Selection Sort",
            "correct_option": "C",
            "explanation": "Standard Merge Sort requires O(n) auxiliary memory to merge sub-arrays, making it not in-place."
        }
    ],
    "database indexing": [
        {
            "question_text": "Which data structure is most commonly utilized for relational database indexes due to its high fan-out and shallow height?",
            "option_a": "Binary Search Tree",
            "option_b": "B+ Tree",
            "option_c": "Red-Black Tree",
            "option_d": "Hash Table",
            "correct_option": "B",
            "explanation": "B+ Trees minimize disk I/O operations because internal nodes store only keys and have large branching factors."
        },
        {
            "question_text": "What is the primary trade-off of adding multiple indexes to a database table?",
            "option_a": "Faster write/insert operations at the expense of read latency",
            "option_b": "Faster SELECT queries at the expense of slower INSERT/UPDATE/DELETE operations and increased disk storage",
            "option_c": "Loss of ACID transaction properties",
            "option_d": "Inability to perform JOIN operations",
            "correct_option": "B",
            "explanation": "Indexes speed up retrieval but every write operation must also update all relevant index structures, increasing write overhead."
        }
    ],
    "memory management": [
        {
            "question_text": "What occurs during virtual memory page faults in an operating system?",
            "option_a": "The CPU halts permanently",
            "option_b": "The referenced page is not in physical RAM and must be brought in from secondary storage",
            "option_c": "A segmentation fault terminates the application",
            "option_d": "The cache memory is cleared completely",
            "correct_option": "B",
            "explanation": "A page fault is an interrupt raised by the MMU when a program accesses a memory page mapped in virtual memory but not currently loaded in physical RAM."
        },
        {
            "question_text": "Which phenomenon describes severe paging activity where the system spends more time moving pages in and out than executing instructions?",
            "option_a": "Starvation",
            "option_b": "Deadlock",
            "option_c": "Thrashing",
            "option_d": "Fragmentation",
            "correct_option": "C",
            "explanation": "Thrashing occurs when the total working set exceeds physical memory, causing continuous page swapping."
        }
    ]
}

def generate_questions_from_chunks_or_topic(
    topic: str,
    difficulty: str,
    question_count: int,
    chunks: List[Dict[str, Any]],
    user_gemini_key: Optional[str] = None
) -> List[Dict[str, Any]]:
    """
    Generate validated multiple choice questions.
    Uses Google Gemini or Groq LLM if configured, otherwise extracts from document chunks or curated topic bank.
    """
    context_snippets = "\n".join([f"Page {c['page_number']}: {c['content'][:300]}" for c in chunks[:5]])

    prompt = (
        f"Generate exactly {question_count} high-quality academic multiple-choice questions "
        f"for the topic '{topic}' at '{difficulty}' difficulty level.\n"
        f"Context from study notes (if helpful):\n{context_snippets}\n\n"
        "Return ONLY a valid JSON array of objects with the exact keys:\n"
        "[\n"
        "  {\n"
        '    "question_text": "...",\n'
        '    "option_a": "...",\n'
        '    "option_b": "...",\n'
        '    "option_c": "...",\n'
        '    "option_d": "...",\n'
        '    "correct_option": "A",\n'
        '    "explanation": "...",\n'
        '    "source_page": 1\n'
        "  }\n"
        "]\n"
        "Ensure correct_option is exactly one of 'A', 'B', 'C', or 'D'. Do not include markdown code block wrappers if possible, just raw JSON."
    )

    # 1. Try Google Gemini first if user key or system key is provided
    effective_gemini_key = user_gemini_key or GEMINI_API_KEY
    if effective_gemini_key:
        try:
            raw = call_gemini(
                effective_gemini_key,
                prompt,
                "You are an expert exam question author. Output strictly valid JSON."
            )
            if raw.startswith("```"):
                raw = re.sub(r"^```(?:json)?\s*", "", raw)
                raw = re.sub(r"\s*```$", "", raw)

            parsed = json.loads(raw)
            if isinstance(parsed, list) and len(parsed) > 0:
                validated = []
                for q in parsed:
                    if (
                        q.get("question_text") and
                        q.get("option_a") and
                        q.get("option_b") and
                        q.get("option_c") and
                        q.get("option_d") and
                        q.get("correct_option") in ["A", "B", "C", "D"]
                    ):
                        q["source_material_title"] = chunks[0]["document_title"] if chunks else None
                        validated.append(q)
                if len(validated) >= 1:
                    return validated[:question_count]
        except Exception as e:
            print(f"Gemini quiz question generation failed: {e}. Trying fallback.")

    # 2. Try Groq if configured
    if GROQ_API_KEY:
        try:
            from groq import Groq
            client = Groq(api_key=GROQ_API_KEY)

            res = client.chat.completions.create(
                model=GROQ_MODEL,
                messages=[
                    {"role": "system", "content": "You are an expert exam question author. Output strictly valid JSON."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3
            )

            raw = res.choices[0].message.content.strip()
            # Clean json if wrapped in ```json
            if raw.startswith("```"):
                raw = re.sub(r"^```(?:json)?\s*", "", raw)
                raw = re.sub(r"\s*```$", "", raw)

            parsed = json.loads(raw)
            if isinstance(parsed, list) and len(parsed) > 0:
                validated = []
                for q in parsed:
                    if (
                        q.get("question_text") and
                        q.get("option_a") and
                        q.get("option_b") and
                        q.get("option_c") and
                        q.get("option_d") and
                        q.get("correct_option") in ["A", "B", "C", "D"]
                    ):
                        q["source_material_title"] = chunks[0]["document_title"] if chunks else None
                        validated.append(q)
                if len(validated) >= 1:
                    return validated[:question_count]
        except Exception as e:
            print(f"Groq question generation failed: {e}. Falling back to rule-based generation.")

    # 3. Document-driven chunk extraction fallback
    generated_questions = []
    
    # Check if we have chunks with meaningful sentences
    if chunks:
        doc_title = chunks[0].get("document_title", "Uploaded Document")
        for i, chunk in enumerate(chunks):
            if len(generated_questions) >= question_count:
                break
            content = chunk["content"]
            page_num = chunk.get("page_number", 1)
            # Find definition sentences: "X is ...", "X refers to ...", "X defines ..."
            sentences = [s.strip() for s in re.split(r'\. |\n', content) if len(s.strip()) > 30]
            for s in sentences:
                if len(generated_questions) >= question_count:
                    break
                # Look for key pattern
                match = re.search(r'([A-Z][a-zA-Z\s]{2,25})\s+(?:is|are|refers to|means|defines|represents)\s+(.+)', s)
                if match:
                    term = match.group(1).strip()
                    definition = match.group(2).strip()
                    if len(term.split()) <= 4:
                        q_obj = {
                            "question_text": f"According to {doc_title} (Page {page_num}), which concept is defined as: '{definition[:120]}...'?",
                            "option_a": term,
                            "option_b": f"Alternative {term} variant",
                            "option_c": "Opposite parameter",
                            "option_d": "None of the above",
                            "correct_option": "A",
                            "explanation": f"As detailed on page {page_num} of {doc_title}: '{s}'.",
                            "source_page": page_num,
                            "source_material_title": doc_title
                        }
                        generated_questions.append(q_obj)

    # 3. Augment with curated bank if needed
    topic_key = topic.lower().strip()
    matched_bank_key = None
    for k in CURATED_TOPIC_BANK:
        if k in topic_key or topic_key in k:
            matched_bank_key = k
            break

    if matched_bank_key:
        bank_questions = CURATED_TOPIC_BANK[matched_bank_key]
        for bq in bank_questions:
            if len(generated_questions) >= question_count:
                break
            bq_copy = bq.copy()
            bq_copy["source_material_title"] = chunks[0]["document_title"] if chunks else "PrepPilot Academic Repository"
            bq_copy["source_page"] = chunks[0]["page_number"] if chunks else 1
            generated_questions.append(bq_copy)

    # 4. Fallback template questions if still below count
    while len(generated_questions) < question_count:
        idx = len(generated_questions) + 1
        q_obj = {
            "question_text": f"In the study of {topic}, which of the following best characterizes principle #{idx}?",
            "option_a": f"Primary canonical formulation of {topic} with verified properties",
            "option_b": f"Unrelated legacy exception having no impact on {topic}",
            "option_c": "Arbitrary variable with random distribution",
            "option_d": "Deprecated syntax discarded in standard specifications",
            "correct_option": "A",
            "explanation": f"The core formulation of {topic} establishes standard baseline properties as covered in academic guidelines.",
            "source_page": chunks[0]["page_number"] if chunks else 1,
            "source_material_title": chunks[0]["document_title"] if chunks else "PrepPilot Academic Repository"
        }
        generated_questions.append(q_obj)

    return generated_questions[:question_count]
