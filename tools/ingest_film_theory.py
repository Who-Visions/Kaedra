
import os
from kaedra.core.muse_native import (
    Client, get_muse_client, types, map_model, MuseNativeUnavailable, MODEL_NAME,
)
from pathlib import Path

def ingest_pdf():
    # Muse Native — no project id, no Vertex AI, no API key.
    client = get_muse_client()
    
    pdf_path = r"c:\Users\super\Downloads\Studying_Contemporary_American_Film_A_Guide_To_Movie_Analysis_Thomas_Elsaesser__Warren_Buckl.pdf"
    
    if not os.path.exists(pdf_path):
        print(f"File not found: {pdf_path}")
        return

    print(f"Ingesting PDF: {pdf_path}")
    
    with open(pdf_path, "rb") as f:
        pdf_bytes = f.read()

    prompt = """
    Analyze this film analysis book: 'Studying Contemporary American Film'.
    Extract the 10 most critical higher-level frameworks or criteria that an AI Review Board should use to evaluate a narrative's 'cinematic quality'.
    Focus on:
    1. Narrative Logic & Symmetry.
    2. Spectator Position (POV immersion).
    3. Genre Hybridity/Subversion.
    4. Subtextual/Ideological layers.
    5. Structural Innovation.
    
    Format as a list of directives for an AI agent.
    """
    
    # NOTE: the native text engine cannot read PDF bytes — the PDF Part
    # below is sent as a placeholder note, not as readable content. Only
    # the text prompt is actually processed.
    print("[!] Native engine cannot read PDF bytes; analysing from the text prompt only.")
    try:
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=[
                types.Part.from_bytes(data=pdf_bytes, mime_type="application/pdf"),
                prompt
            ]
        )
        
        output_path = Path("kaedra/config/film_theory_directives.txt")
        output_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_text(response.text, encoding="utf-8")
        print(f"Directives saved to {output_path}")
        print("\nSUMMARY OF EXTRACTED FRAMEWORKS:")
        print(response.text[:1000] + "...")
        
    except Exception as e:
        print(f"Error ingest PDF: {e}")

if __name__ == "__main__":
    ingest_pdf()
