import re
import json
from typing import List, Dict, Any, Optional
from ..config import GROQ_API_KEY, GROQ_MODEL, GEMINI_API_KEY, GEMINI_MODEL

def call_gemini(api_key: str, prompt: str, system_instruction: str = "") -> str:
    """Call Google Gemini API using google-generativeai with model fallback."""
    import google.generativeai as genai
    genai.configure(api_key=api_key)
    
    # Try multiple active model names
    models_to_try = [GEMINI_MODEL or "gemini-1.5-flash", "gemini-1.5-flash", "gemini-1.5-pro", "gemini-2.0-flash", "gemini-pro"]
    last_err = None

    for m_name in models_to_try:
        try:
            generation_config = genai.types.GenerationConfig(
                temperature=0.4,
                max_output_tokens=1500
            )
            model = genai.GenerativeModel(
                model_name=m_name,
                system_instruction=system_instruction if system_instruction else None
            )
            response = model.generate_content(prompt, generation_config=generation_config)
            if response and response.text:
                return response.text.strip()
        except Exception as e:
            last_err = e
            continue
    
    if last_err:
        raise last_err
    return ""


def call_groq(api_key: str, prompt: str, system_instruction: str = "") -> str:
    """Call Groq API using Groq SDK."""
    from groq import Groq
    client = Groq(api_key=api_key)
    messages = []
    if system_instruction:
        messages.append({"role": "system", "content": system_instruction})
    messages.append({"role": "user", "content": prompt})
    response = client.chat.completions.create(
        model=GROQ_MODEL,
        messages=messages,
        temperature=0.3,
        max_tokens=1000
    )
    return response.choices[0].message.content.strip()

def generate_tutor_answer(
    question: str,
    retrieved_chunks: List[Dict[str, Any]],
    user_gemini_key: Optional[str] = None
) -> Dict[str, Any]:
    """
    Generate an answer grounded strictly on retrieved chunks.
    Prefers Gemini if key available, then Groq, then local extractive fallback.
    Never fabricates citations.
    """
    if not retrieved_chunks:
        return {
            "answer": "The uploaded documents do not provide sufficient information to answer this question. Please upload notes covering this topic or try rephrasing your inquiry.",
            "is_grounded": False,
            "sources": [],
            "confidence_note": "No relevant document passages passed the relevance threshold."
        }

    sources = [
        {
            "document_name": chunk["document_title"],
            "page_number": chunk["page_number"],
            "snippet": (chunk["content"][:220] + "...") if len(chunk["content"]) > 220 else chunk["content"]
        }
        for chunk in retrieved_chunks
    ]

    context_str = "\n\n".join([
        f"--- Document: {chunk['document_title']} | Page: {chunk['page_number']} ---\n{chunk['content']}"
        for chunk in retrieved_chunks
    ])

    system_prompt = (
        "You are PrepPilot AI, an academic tutor assisting students. "
        "You must answer questions strictly based on the provided Context excerpts from the student's study materials. "
        "Rules:\n"
        "1. Base your answer only on the provided context.\n"
        "2. When explaining, cite the specific document name and page number (e.g., '[Document Name, Page X]').\n"
        "3. If the provided context does not contain enough information to answer the question, respond with: "
        "'The uploaded documents do not provide sufficient information to answer this question.'\n"
        "4. Never fabricate citations or claim information came from a document when it did not.\n"
        "5. Maintain an encouraging, clear, and structured academic tone."
    )
    user_prompt = f"Context excerpts:\n{context_str}\n\nStudent Question: {question}"

    # 1. Try Gemini
    effective_gemini_key = user_gemini_key or GEMINI_API_KEY
    if effective_gemini_key:
        try:
            answer_text = call_gemini(effective_gemini_key, user_prompt, system_prompt)
            is_unsupported = "do not provide sufficient information" in answer_text.lower()
            return {
                "answer": answer_text,
                "is_grounded": not is_unsupported,
                "sources": [] if is_unsupported else sources,
                "confidence_note": "Grounded response powered by Google Gemini"
            }
        except Exception as e:
            print(f"Gemini API call failed: {e}. Trying fallback.")

    # 2. Try Groq
    if GROQ_API_KEY:
        try:
            answer_text = call_groq(GROQ_API_KEY, user_prompt, system_prompt)
            is_unsupported = "do not provide sufficient information" in answer_text.lower()
            return {
                "answer": answer_text,
                "is_grounded": not is_unsupported,
                "sources": [] if is_unsupported else sources,
                "confidence_note": f"Grounded response powered by {GROQ_MODEL}"
            }
        except Exception as err:
            print(f"Groq API call failed: {err}. Falling back to local extractor.")

    # 3. Transparent local fallback
    primary_chunk = retrieved_chunks[0]
    sentences = re.split(r'(?<=[.!?]) +', primary_chunk["content"])
    matched_sentences = []

    q_words = set(re.findall(r'\b\w{3,}\b', question.lower()))
    for s in sentences:
        s_words = set(re.findall(r'\b\w{3,}\b', s.lower()))
        overlap = len(q_words.intersection(s_words))
        if overlap > 0:
            matched_sentences.append((overlap, s.strip()))

    matched_sentences.sort(key=lambda x: x[0], reverse=True)
    summary_sentences = [s for _, s in matched_sentences[:3]]
    if not summary_sentences:
        summary_sentences = sentences[:2]

    synthesized_answer = (
        f"Based on your notes in **{primary_chunk['document_title']}** (Page {primary_chunk['page_number']}):\n\n"
        f"{' '.join(summary_sentences)}\n\n"
        f"*(Source: {primary_chunk['document_title']}, Page {primary_chunk['page_number']})*\n\n"
        f"---\n"
        f"💡 *Tip: Configure your Gemini API key in Settings or backend/.env for generative responses.*"
    )

    return {
        "answer": synthesized_answer,
        "is_grounded": True,
        "sources": sources,
        "confidence_note": "Generated using local extractive synthesis."
    }


def generate_general_chat_answer(
    prompt: str,
    history: List[Dict[str, str]] = None,
    mode: str = "general",
    user_gemini_key: Optional[str] = None,
    preferred_model: str = "gemini"
) -> Dict[str, Any]:
    """
    General AI Assistant (ChatGPT/Gemini style) for hackathons, coding,
    B.Tech AIML curriculum questions, and resume optimization.
    """
    history = history or []

    system_instructions = {
        "general": (
            "You are PrepPilot Copilot, an expert AI assistant dedicated to B.Tech students in AI & ML (AIML). "
            "You help with coding, machine learning, deep learning, math/stats, hackathons, and career prep. "
            "Provide crisp, structured, practical answers with markdown code blocks where helpful."
        ),
        "hackathon_brainstorm": (
            "You are a Senior Hackathon Mentor for AI/ML students. "
            "Help the student brainstorm winning, high-impact hackathon project ideas. "
            "For each idea include: 1) Problem Statement, 2) Novel Solution, 3) Recommended Tech Stack (FastAPI, React, PyTorch/HuggingFace/Gemini), "
            "4) Feasibility in 24-48 hours, and 5) Resume Value."
        ),
        "code_helper": (
            "You are an expert Python, PyTorch, and Web full-stack coding tutor. "
            "Provide clean, production-ready, well-commented code snippets. Explain time/space complexity and best practices."
        ),
        "resume_review": (
            "You are a Technical Recruiter and Career Coach specializing in AI/ML student resumes. "
            "Help turn project descriptions and certifications into high-impact bullet points using the XYZ/STAR method: "
            "'Accomplished [X] as measured by [Y], by doing [Z]'."
        )
    }

    system_instruction = system_instructions.get(mode, system_instructions["general"])

    # Construct conversation prompt
    conv_text = ""
    for msg in history[-6:]: # Keep last 6 turns
        sender = "Student" if msg.get("role") == "user" else "Assistant"
        conv_text += f"{sender}: {msg.get('content')}\n\n"
    conv_text += f"Student: {prompt}\n\nAssistant:"

    effective_gemini_key = user_gemini_key or GEMINI_API_KEY

    # Try Gemini first if requested or configured
    if (preferred_model == "gemini" or not GROQ_API_KEY) and effective_gemini_key:
        try:
            reply = call_gemini(effective_gemini_key, conv_text, system_instruction)
            return {
                "reply": reply,
                "model_used": "Google Gemini 1.5 Flash",
                "suggestions": [
                    "How can I deploy this project on Hugging Face / Vercel?",
                    "What are the best certifications to back this up?",
                    "Turn this into a resume bullet point"
                ]
            }
        except Exception as e:
            print(f"Gemini call failed: {e}")

    # Try Groq
    if GROQ_API_KEY:
        try:
            reply = call_groq(GROQ_API_KEY, conv_text, system_instruction)
            return {
                "reply": reply,
                "model_used": f"Groq ({GROQ_MODEL})",
                "suggestions": [
                    "Can you optimize the code for better performance?",
                    "How can I present this to hackathon judges?",
                    "What dataset from Kaggle works best for this?"
                ]
            }
        except Exception as e:
            print(f"Groq call failed: {e}")

    # Heuristic local fallback tailored for B.Tech AIML students
    lower_p = prompt.lower()
    if "hackathon" in lower_p or mode == "hackathon_brainstorm":
        reply = (
            "### 🚀 High-Impact AIML Hackathon Ideas for B.Tech Students:\n\n"
            "1. **MediScan AI — Multimodal Chest X-Ray & EHR Analyzer**\n"
            "   - **Tech Stack:** PyTorch, TorchVision (DenseNet-121), FastAPI, React, Groq/Gemini for clinical notes summary.\n"
            "   - **Novelty:** Explainability via Grad-CAM heatmap visualization.\n"
            "   - **Resume Weight:** ⭐⭐⭐⭐⭐ (Demonstrates multimodal AI & Healthcare AI).\n\n"
            "2. **EcoRoute — AI-Driven Smart Traffic & Carbon Optimization**\n"
            "   - **Tech Stack:** Graph Neural Networks (PyG), OpenStreetMap API, Streamlit/Vite, Scikit-learn.\n"
            "   - **Resume Weight:** ⭐⭐⭐⭐ (High sustainability & systems engineering impact).\n\n"
            "3. **CodeSentinel — Real-Time Vulnerability & Secret Scanner using LLMs**\n"
            "   - **Tech Stack:** Tree-sitter AST parsing, Gemini/Groq API, FastAPI, GitHub Webhooks.\n"
            "   - **Resume Weight:** ⭐⭐⭐⭐⭐ (DevSecOps + LLM application).\n\n"
            "*(💡 Tip: Provide your Gemini API key in Settings to generate unlimited custom ideas!)*"
        )
    elif "resume" in lower_p or mode == "resume_review":
        reply = (
            "### 📄 High-Impact Resume Framework (for AIML 2nd Years):\n\n"
            "**Use the Google Formula:** *Accomplished [X] measured by [Y], by doing [Z]*\n\n"
            "- **Weak:** *'Built a machine learning project for classifying images with PyTorch.'*\n"
            "- **Strong:** *'Engineered a ResNet-50 computer vision pipeline in PyTorch for defect detection, achieving 94.2% F1-score across 15,000 images and reducing manual inspection latency by 40%.'*\n\n"
            "**Top Certifications that recruiters value:**\n"
            "1. **AWS Certified Machine Learning - Specialty (MLS-C01)** or **AWS Certified AI Practitioner**\n"
            "2. **DeepLearning.AI Machine Learning / Deep Learning Specialization (Andrew Ng)**\n"
            "3. **TensorFlow Developer Certificate**\n"
            "4. **Kaggle Competition Notebook Expert/Master badge**"
        )
    elif "code" in lower_p or "pytorch" in lower_p or mode == "code_helper":
        reply = (
            "### 🧠 PyTorch Custom Model Template:\n\n"
            "```python\n"
            "import torch\n"
            "import torch.nn as nn\n\n"
            "class AIMLClassifier(nn.Module):\n"
            "    def __init__(self, in_features=128, num_classes=5):\n"
            "        super().__init__()\n"
            "        self.network = nn.Sequential(\n"
            "            nn.Linear(in_features, 256),\n"
            "            nn.BatchNorm1d(256),\n"
            "            nn.ReLU(),\n"
            "            nn.Dropout(0.3),\n"
            "            nn.Linear(256, 128),\n"
            "            nn.ReLU(),\n"
            "            nn.Linear(128, num_classes)\n"
            "        )\n\n"
            "    def forward(self, x):\n"
            "        return self.network(x)\n\n"
            "# Device configuration\n"
            "device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')\n"
            "model = AIMLClassifier().to(device)\n"
            "print(f'Model initialized on {device}')\n"
            "```"
        )
    else:
        reply = (
            f"Here is academic guidance on **'{prompt}'** for B.Tech AIML studies:\n\n"
            "- **Core Concept:** Ground your learning in foundational mathematics (Linear Algebra, Multivariable Calculus, Probability) and implement algorithms from scratch in NumPy before relying on PyTorch or TensorFlow.\n"
            "- **Actionable Next Step:** Use the **My Timetable** tab to schedule deep learning revision blocks, and track targeted hackathons in **Career Hub**.\n\n"
            "*(💡 Set your personal Gemini API key in Settings to unlock deep real-time ChatGPT-style interactive chat!)*"
        )

    return {
        "reply": reply,
        "model_used": "PrepPilot AIML Assistant (Local Mode)",
        "suggestions": [
            "Give me 3 hackathon project ideas",
            "How do I write a resume bullet for my project?",
            "What should an AIML 2nd year student focus on?"
        ]
    }
