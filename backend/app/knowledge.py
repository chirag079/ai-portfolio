from pathlib import Path

KNOWLEDGE_DIR = Path(__file__).resolve().parents[1] / "knowledge"

def load_knowledge_documents() -> list[dict[str, str]]:
    """Load curated, non-secret portfolio sources for indexing."""
    documents: list[dict[str, str]] = []
    for path in sorted(KNOWLEDGE_DIR.glob("*.md")):
        text = path.read_text(encoding="utf-8").strip()
        if text:
            documents.append({
                "source": path.stem,
                "title": path.stem.replace("_", " ").replace("-", " ").title(),
                "text": text,
            })
    return documents
