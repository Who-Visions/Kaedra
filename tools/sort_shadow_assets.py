"""
Sort Shadow Dweller Assets — IMAGE CLASSIFICATION UNAVAILABLE NATIVELY.

Was: vision classification via Gemini Vision (Flash). The Muse Native
engine is text-only and cannot see images, so classification has no
native equivalent. get_classification() raises MuseNativeUnavailable
and main() exits without moving any files — nothing is sorted on a
guess, and no file is ever misfiled by a blind model.
"""
import os
import shutil
import time
from datetime import datetime
from pathlib import Path
from rich.console import Console
from kaedra.core.muse_native import Client, get_muse_client, types, map_model, MuseNativeUnavailable
from dotenv import load_dotenv

# Config
load_dotenv()
IMAGE_DIR = Path(r"C:\Users\super\Watchtower\Shadow Dweller\Shadow Dweller")
BATCH_LIMIT = 50  # Safety limit for first run
MODEL_ID = "muse-native"  # Label only — vision classification is unavailable natively.

console = Console()

CATEGORIES = [
    "Minitor",
    "Sentinels",
    "Veil",
    "Cyberpunk City",
    "Abstract",
    "Character Portrait",
    "Tech Interface",
    "Other"
]

def get_classification(client, image_path):
    """Classify an image — UNAVAILABLE natively.

    Vision classification has no Muse Native equivalent: the native
    engine is text-only and cannot see image bytes. Raises instead of
    returning a blind guess.
    """
    raise MuseNativeUnavailable(
        "Image classification has no Muse Native equivalent: the native "
        "engine is text-only and cannot see images. No files were moved."
    )

def main():
    if not IMAGE_DIR.exists():
        console.print(f"[red]Directory not found: {IMAGE_DIR}[/]")
        return

    # Vision classification is unavailable natively (see module docstring):
    # exit before scanning or moving anything.
    console.print("[red]Image classification has no Muse Native equivalent — no files will be moved.[/]")
    console.print("[dim]The native engine is text-only and cannot see images.[/]")
    return

    # Create Category Folders
    for cat in CATEGORIES:
        (IMAGE_DIR / cat).mkdir(exist_ok=True)

    # Scan Files
    files = list(IMAGE_DIR.glob("*.png"))
    # Filter out files already in subfolders (glob is recursive? No, but check parent)
    files = [f for f in files if f.parent == IMAGE_DIR]
    
    console.print(f"Found {len(files)} images in root. Processing first {BATCH_LIMIT} with throttling...")
    
    processed = 0
    for image_file in files[:BATCH_LIMIT]:
        category = get_classification(client, image_file)
        
        if category:
            # Clean response just in case
            category = category.replace("*", "").strip()
            if category not in CATEGORIES:
                # Fallback if model hallucinates a new category
                console.print(f"[yellow]Model returned '{category}', defaulting to 'Other'[/]")
                category = "Other"
            
            # Get original date metadata (Creation time on Windows, or Modification time)
            timestamp = image_file.stat().st_mtime
            date_str = datetime.fromtimestamp(timestamp).strftime('%Y-%m-%d')
            
            # Construct new filename: YYYY-MM-DD_Originalname
            new_filename = f"{date_str}_{image_file.name}"
            
            console.print(f"[cyan]{image_file.name}[/] -> [bold magenta]{category}/{new_filename}[/]")
            
            # Move file and rename
            target_path = IMAGE_DIR / category / new_filename
            shutil.move(str(image_file), str(target_path))
            processed += 1
            
            # Rate limit politeness (Base 7s for 10 RPM safety)
            time.sleep(7) 
            
    console.print(f"[green]Sorted {processed} images successfully.[/]")

if __name__ == "__main__":
    main()
