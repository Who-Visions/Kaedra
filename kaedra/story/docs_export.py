"""
Local Markdown Screenplay Export — Muse Native edition.

Was: Google Docs / Google Drive export via googleapiclient + OAuth
(google_token.json, tools/google_auth.py). That Google path is removed:
there is no Google Docs export any more.

Now: screenplays, lore, and research are written as local Markdown
files under KAEDRA_HOME/veil-verse/ (Scripts, References, Assets, Lore,
Archive). Every public function keeps its name and signature; where the
old code returned a Google Doc/Drive id or URL, it now returns a local
path string (or a file:// URL for create_screenplay_doc, which callers
print as a link). get_credentials() returns None and says so plainly —
Google Docs export is an explicit unavailable path, not a silent stub.
"""
import re
import shutil
from datetime import datetime
from pathlib import Path
from typing import Optional, List

from kaedra.core.config import KAEDRA_HOME

# Paths
ROOT = Path(__file__).parent.parent  # kaedra_proper/kaedra
CONFIG_DIR = KAEDRA_HOME / "config"

# Local Veil Verse root (replaces the Google Drive folder tree).
LOCAL_ROOT = KAEDRA_HOME / "veil-verse"

# SJSU Screenplay Format Constants (kept as metadata in the .md header)
SCREENPLAY_FONT = "Courier New"
SCREENPLAY_FONT_SIZE = 12  # points

# Margins in points (72 points = 1 inch)
MARGINS = {
    "top": 72,        # 1 inch
    "bottom": 72,      # 1 inch
    "left": 108,      # 1.5 inches
    "right": 72,      # 1 inch
}

# Veil Verse Folder Structure
VEIL_VERSE_STRUCTURE = {
    "root": "Veil Verse",
    "subfolders": [
        "Scripts",       # Screenplay drafts, treatments
        "References",    # Research, inspiration docs
        "Assets",        # Photos, images, visual references
        "Lore",          # World-building, character bibles
        "Archive",       # Old versions, backups
    ]
}

# Backwards-compatible names: the old I: drive mount is gone; local
# paths below are the only storage now.
DRIVE_LOCAL_PATH = LOCAL_ROOT
DRIVE_MOUNTED = True


def _safe_filename(title: str, suffix: str = ".md") -> str:
    safe = re.sub(r"[^A-Za-z0-9._-]+", "_", title.strip()).strip("._") or "untitled"
    return f"{safe}{suffix}"


def _resolve_doc_path(doc_id: str) -> Optional[Path]:
    """Turn a doc id / path / file:// URL into a local Path, or None."""
    if not doc_id:
        return None
    text = str(doc_id)
    if text.startswith("file://"):
        text = text[len("file://"):]
    path = Path(text)
    if path.exists() and path.is_file():
        return path
    # Bare filename / title: search the local tree.
    for found in LOCAL_ROOT.rglob(_safe_filename(text)):
        return found
    for found in LOCAL_ROOT.rglob(f"{text}*.md"):
        return found
    return None


def get_credentials() -> None:
    """Google Docs export is unavailable natively — no OAuth any more.

    Returns None. Kept so old call sites that checked for credentials
    degrade the same way they did when no token file existed.
    """
    print("❌ Google Docs export is unavailable natively (Google APIs removed).")
    print("   Exports now go to local Markdown under:", LOCAL_ROOT)
    return None


def get_or_create_folder(name: str) -> Optional[str]:
    """Get (creating if needed) a local folder; returns its path string."""
    try:
        folder = LOCAL_ROOT / name
        folder.mkdir(parents=True, exist_ok=True)
        print(f"📁 Folder: {name} ({folder})")
        return str(folder)
    except Exception as e:
        print(f"❌ Folder operation failed: {e}")
        return None


def setup_veil_verse_structure() -> dict:
    """
    Create the full Veil Verse folder structure locally.
    Returns dict of {subfolder_name: local path string}.
    """
    try:
        LOCAL_ROOT.mkdir(parents=True, exist_ok=True)
        folder_ids = {"root": str(LOCAL_ROOT)}
        for subfolder_name in VEIL_VERSE_STRUCTURE["subfolders"]:
            folder = LOCAL_ROOT / subfolder_name
            folder.mkdir(parents=True, exist_ok=True)
            folder_ids[subfolder_name] = str(folder)
            print(f"  📁 {subfolder_name}")
        return folder_ids
    except Exception as e:
        print(f"❌ Structure setup failed: {e}")
        return {}


def get_scripts_folder() -> Optional[str]:
    """Get the Scripts subfolder path (creates structure if needed)."""
    folders = setup_veil_verse_structure()
    return folders.get("Scripts")


def create_screenplay_doc(title: str, content: str, folder_id: Optional[str] = None) -> Optional[str]:
    """
    Create a local Markdown screenplay file.

    Args:
        title: Document title
        content: Screenplay text content
        folder_id: Optional local folder path (was a Drive folder id)

    Returns:
        file:// URL of the created .md file, or None on failure
    """
    try:
        folder = Path(folder_id) if folder_id else Path(get_scripts_folder())
        folder.mkdir(parents=True, exist_ok=True)
        filename = _safe_filename(title)
        path = folder / filename
        # Avoid clobbering an existing draft with the same title.
        if path.exists():
            stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            path = folder / _safe_filename(f"{title}_{stamp}")
        header = (
            f"# {title}\n\n"
            f"<!-- Screenplay export | font: {SCREENPLAY_FONT} {SCREENPLAY_FONT_SIZE}pt | "
            f"margins (pt): top {MARGINS['top']}, bottom {MARGINS['bottom']}, "
            f"left {MARGINS['left']}, right {MARGINS['right']} -->\n\n"
        )
        path.write_text(header + content, encoding="utf-8")
        print(f"📄 Created document: {title} ({path})")
        url = path.as_uri()
        print(f"🔗 Document: {url}")
        return url
    except Exception as e:
        print(f"❌ Failed to create document: {e}")
        return None


def append_to_doc(doc_id: str, content: str) -> bool:
    """
    Append content to an existing local Markdown doc.

    Args:
        doc_id: Local path / file:// URL of the doc (old Google Doc ids
            no longer resolve — returns False for those)
        content: Text to append

    Returns:
        True if successful
    """
    try:
        path = _resolve_doc_path(doc_id)
        if path is None:
            print(f"❌ Doc not found locally: {doc_id}")
            return False
        with open(path, "a", encoding="utf-8") as f:
            f.write(f"\n\n{content}")
        print(f"✅ Appended {len(content)} characters to document")
        return True
    except Exception as e:
        print(f"❌ Failed to append: {e}")
        return False


def list_screenplay_docs(max_results: int = 10) -> List[dict]:
    """List recent local screenplay .md files."""
    try:
        scripts = Path(get_scripts_folder())
        files = sorted(scripts.glob("*.md"), key=lambda p: p.stat().st_mtime,
                       reverse=True)[:max_results]
        return [{
            "id": str(f),
            "name": f.stem,
            "modifiedTime": datetime.fromtimestamp(
                f.stat().st_mtime).isoformat(),
            "webViewLink": f.as_uri(),
        } for f in files]
    except Exception as e:
        print(f"❌ Failed to list docs: {e}")
        return []


# ============================================================
# VEIL VERSE INTEGRATION HELPERS
# ============================================================

def get_folder_id(name: str) -> Optional[str]:
    """Get local folder path by name, setup structure if needed."""
    folders = setup_veil_verse_structure()
    return folders.get(name)


def upload_asset(file_path: str, category: str = None) -> Optional[str]:
    """
    Copy a file into the local Assets folder (or subfolder if category
    specified). Returns the local destination path.
    """
    source = Path(file_path)
    if not source.exists():
        print(f"❌ File not found: {file_path}")
        return None
    try:
        assets = Path(get_folder_id("Assets"))
        target_folder = assets / category if category else assets
        target_folder.mkdir(parents=True, exist_ok=True)
        dest = target_folder / source.name
        shutil.copy2(str(source), str(dest))
        print(f"📤 Uploaded: {source.name} → Assets/{category or ''}")
        return str(dest)
    except Exception as e:
        print(f"❌ Upload failed: {e}")
        return None


def copy_doc(doc_id: str, new_title: str, folder_id: str = None) -> Optional[str]:
    """Copy a local doc to a new title/location. Returns the new path."""
    try:
        src = _resolve_doc_path(doc_id)
        if src is None:
            print(f"❌ Doc not found locally: {doc_id}")
            return None
        folder = Path(folder_id) if folder_id else src.parent
        folder.mkdir(parents=True, exist_ok=True)
        dest = folder / _safe_filename(new_title)
        shutil.copy2(str(src), str(dest))
        print(f"📋 Copied to: {new_title}")
        return str(dest)
    except Exception as e:
        print(f"❌ Copy failed: {e}")
        return None


def archive_doc(doc_id: str, version: str = None) -> Optional[str]:
    """Archive a doc to the Archive folder with a version stamp."""
    try:
        src = _resolve_doc_path(doc_id)
        if src is None:
            print(f"❌ Doc not found locally: {doc_id}")
            return None
        original_title = src.stem
        version = version or datetime.now().strftime("%Y-%m-%d_%H%M")
        archive_title = f"{original_title}_v{version}"
        archive_id = get_folder_id("Archive")
        return copy_doc(doc_id, archive_title, archive_id)
    except Exception as e:
        print(f"❌ Archive failed: {e}")
        return None


def save_research(topic: str, content: str) -> Optional[str]:
    """Save research summary to the References folder (local .md)."""
    folder_id = get_folder_id("References")
    if not folder_id:
        return None
    title = f"Research - {topic} ({datetime.now().strftime('%Y-%m-%d')})"
    return create_screenplay_doc(title, content, folder_id)


def get_references_folder() -> Optional[str]:
    """Get the References subfolder path."""
    return get_folder_id("References")


def get_assets_folder() -> Optional[str]:
    """Get the Assets subfolder path."""
    return get_folder_id("Assets")


def get_lore_folder() -> Optional[str]:
    """Get the Lore subfolder path."""
    return get_folder_id("Lore")


def get_archive_folder() -> Optional[str]:
    """Get the Archive subfolder path."""
    return get_folder_id("Archive")


# ============================================================
# LOCAL DRIVE FUNCTIONS (local filesystem — no mounted drive needed)
# ============================================================

def local_upload_asset(file_path: str, category: str = None) -> Optional[str]:
    """Copy a file into the local Assets folder. (Was: I: drive mount.)"""
    return upload_asset(file_path, category)


def batch_upload_assets(file_paths: list, category: str = None, progress: bool = True) -> list:
    """Batch upload multiple files to local Assets."""
    results = []
    total = len(file_paths)

    for i, path in enumerate(file_paths):
        if progress:
            print(f"[{i+1}/{total}] ", end="")

        result = local_upload_asset(path, category)
        results.append({"path": path, "result": result, "success": result is not None})

    success_count = sum(1 for r in results if r["success"])
    print(f"\n✅ Uploaded {success_count}/{total} files to Assets/{category or ''}")

    return results


def get_local_path(folder: str) -> Optional[Path]:
    """Get local path for a Veil Verse subfolder."""
    return LOCAL_ROOT / folder


def get_file_link(name: str) -> Optional[str]:
    """Search for a file by name under the local Veil Verse tree and
    return its file:// link."""
    try:
        for found in LOCAL_ROOT.rglob("*"):
            if found.is_file() and found.name == name:
                url = found.as_uri()
                print(f"🔗 Resolved: {name} -> {url}")
                return url
        return None
    except Exception as e:
        print(f"❌ Failed to resolve link: {e}")
        return None


if __name__ == "__main__":
    print("=== Local Markdown Screenplay Export Test ===")

    test_content = """INT. VOID CHAMBER - NIGHT

KRONOS
(stern)
The council has spoken. Your narrative lacks coherence.

KAEDRA crosses to the shadows, her presence flickering.

KAEDRA
(whispering)
Then let the shadows write it for me.

                         (She vanishes into darkness)

FADE OUT.
"""

    url = create_screenplay_doc("Kaedra Screenplay Draft", test_content)
    if url:
        print(f"\n✅ Test successful! Open: {url}")
    else:
        print("\n❌ Test failed.")
