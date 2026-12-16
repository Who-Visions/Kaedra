
import os
from kaedra.core.muse_native import (
    Client, get_muse_client, types, map_model, MuseNativeUnavailable, MODEL_NAME,
)
from pathlib import Path

def ingest_jahn():
    # Muse Native — no API key, no Google endpoint.
    client = get_muse_client()
    
    pdf_path = r"c:\Users\super\Downloads\pppf.pdf"
    
    if not os.path.exists(pdf_path):
        print(f"File not found: {pdf_path}")
        return

    print(f"Ingesting Manfred Jahn's Narratology PDF: {pdf_path}")
    
    with open(pdf_path, "rb") as f:
        pdf_bytes = f.read()

    prompt = """
    Analyze Manfred Jahn's 'A Guide to Narratological Film Analysis'.
    Extract exactly 7 sophisticated 'Narratological Audit' filters for an AI Review Board.
    Focus on:
    1. FCD (Filmic Composition Device) Intentionality: Is the creative intelligence clear?
    2. Focalization Nuance: Distinguish between DIV, PIV, and OV effectively.
    3. The Audio Code: How sound/silence is used narratologically.
    4. OPI (Online Perception Illusion): Strategies of deception.
    5. Transcripts & Storyboards: Relationship between text and visual panels.
    6. Reality Effect vs. Goofs: Audit for verisimilitude.
    7. Communicative Cooperation: Is the FCD being cooperative or using 'mind-bender' tactics?

    Format as a structured System Instruction block for an AI Council.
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
        
        output_path = Path("kaedra/config/jahn_narratology_directives.txt")
        output_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_text(response.text, encoding="utf-8")
        print(f"Directives saved to {output_path}")
        print("\nNARRATOLOGICAL DIRECTIVES:")
        print(response.text)
        
    except Exception as e:
        print(f"Error ingesting PDF: {e}")

if __name__ == "__main__":
    ingest_jahn()
