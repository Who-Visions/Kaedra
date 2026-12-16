"""
Kaedra Storage Utilities — local edition.

Was: Google Cloud Storage (google.cloud.storage) buckets/blobs.
Now: plain local filesystem storage under KAEDRA_HOME/storage/<bucket>/.
The public function names are unchanged (get_storage_client,
ensure_bucket, upload_to_gcs, delete_from_gcs, blob_exists) and the
client exposes the same bucket()/blob() shape the old call sites used,
so existing code keeps working — but nothing leaves this box and no
Google endpoint is called. URIs are "local://<bucket>/<blob>" instead
of "gs://...".
"""
import shutil
from pathlib import Path
from typing import Optional

from kaedra.core.config import KAEDRA_HOME

STORAGE_ROOT = KAEDRA_HOME / "storage"


class _LocalBlob:
    """Local stand-in for a GCS blob (file on disk)."""

    def __init__(self, path: Path):
        self.path = path
        self.name = path.name

    def upload_from_filename(self, local_path: str) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(local_path, self.path)

    def upload_from_string(self, data: bytes, content_type: Optional[str] = None) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        if isinstance(data, str):
            data = data.encode("utf-8")
        self.path.write_bytes(data)

    def download_as_bytes(self) -> bytes:
        return self.path.read_bytes()

    def delete(self) -> None:
        self.path.unlink(missing_ok=True)

    def exists(self) -> bool:
        return self.path.exists()


class _LocalBucket:
    """Local stand-in for a GCS bucket (a directory)."""

    def __init__(self, root: Path, name: str):
        self.root = root
        self.name = name
        self.path = root / name

    def blob(self, blob_name: str) -> _LocalBlob:
        return _LocalBlob(self.path / blob_name)

    def exists(self) -> bool:
        return self.path.exists()


class LocalStorageClient:
    """Local stand-in for google.cloud.storage.Client."""

    def __init__(self, root: Path = STORAGE_ROOT):
        self.root = Path(root)
        self.root.mkdir(parents=True, exist_ok=True)

    def bucket(self, bucket_name: str) -> _LocalBucket:
        return _LocalBucket(self.root, bucket_name)

    def get_bucket(self, bucket_name: str) -> _LocalBucket:
        bucket = _LocalBucket(self.root, bucket_name)
        if not bucket.exists():
            raise FileNotFoundError(f"Local bucket not found: {bucket_name}")
        return bucket

    def create_bucket(self, bucket_name: str, location: Optional[str] = None) -> _LocalBucket:
        bucket = _LocalBucket(self.root, bucket_name)
        bucket.path.mkdir(parents=True, exist_ok=True)
        return bucket


def get_storage_client():
    """Return the local storage client (no credentials, no Google)."""
    return LocalStorageClient()


def ensure_bucket(bucket_name: str):
    """Ensure the local ingestion bucket (directory) exists."""
    client = get_storage_client()
    try:
        bucket = client.get_bucket(bucket_name)
        return bucket
    except Exception:
        print(f"   📁 Creating local bucket: {bucket_name}")
        return client.create_bucket(bucket_name)


def upload_to_gcs(local_path: str, bucket_name: str, destination_blob_name: str) -> str:
    """Uploads a file to local storage and returns its local:// uri."""
    bucket = ensure_bucket(bucket_name)
    blob = bucket.blob(destination_blob_name)
    blob.upload_from_filename(local_path)
    return f"local://{bucket_name}/{destination_blob_name}"


def delete_from_gcs(bucket_name: str, blob_name: str):
    """Deletes a blob from local storage."""
    client = get_storage_client()
    try:
        bucket = client.get_bucket(bucket_name)
        blob = bucket.blob(blob_name)
        blob.delete()
    except Exception as e:
        print(f"   ⚠️ Failed to delete {blob_name} from local storage: {e}")


def blob_exists(bucket_name: str, blob_name: str) -> bool:
    """Checks if a blob exists in local storage."""
    client = get_storage_client()
    try:
        bucket = client.get_bucket(bucket_name)
        blob = bucket.blob(blob_name)
        return blob.exists()
    except Exception:
        return False
