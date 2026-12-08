"""
KAEDRA, Local document store.

Replaces Firestore (google.cloud.firestore / firebase-admin) for the
API server. Same call surface the server used against Firestore
(collection/document/set/get/update/delete/stream/add/order_by/
list_documents, doc.exists/to_dict/id), backed by plain in-memory
dicts for the server's lifetime. No Google credentials, no network.

If persistence is ever needed, this is the single place to add a
JSON-file backing store under KAEDRA_HOME.
"""

import itertools
import uuid
from typing import Any, Dict, Iterator, List, Optional


class DocumentSnapshot:
    def __init__(self, doc_id: str, data: Optional[Dict[str, Any]]):
        self.id = doc_id
        self._data = data

    @property
    def exists(self) -> bool:
        return self._data is not None

    def to_dict(self) -> Optional[Dict[str, Any]]:
        return dict(self._data) if self._data is not None else None


class DocumentReference:
    def __init__(self, store: "LocalStore", collection: str, doc_id: str):
        self._store = store
        self._collection = collection
        self.id = doc_id

    def _docs(self) -> Dict[str, Dict[str, Any]]:
        return self._store._data.setdefault(self._collection, {})

    def _sub(self, name: str) -> "CollectionReference":
        return CollectionReference(
            self._store, f"{self._collection}/{self.id}/{name}")

    def collection(self, name: str) -> "CollectionReference":
        return self._sub(name)

    def set(self, data: Dict[str, Any]) -> None:
        self._docs()[self.id] = dict(data)

    def update(self, data: Dict[str, Any]) -> None:
        current = self._docs().get(self.id, {})
        current.update(data)
        self._docs()[self.id] = current

    def get(self) -> DocumentSnapshot:
        return DocumentSnapshot(self.id, self._docs().get(self.id))

    def delete(self) -> None:
        self._docs().pop(self.id, None)


class CollectionReference:
    def __init__(self, store: "LocalStore", name: str):
        self._store = store
        self._name = name
        self._order_field: Optional[str] = None

    def _docs(self) -> Dict[str, Dict[str, Any]]:
        return self._store._data.setdefault(self._name, {})

    def document(self, doc_id: Optional[str] = None) -> DocumentReference:
        return DocumentReference(self._store, self._name,
                                 doc_id or uuid.uuid4().hex[:20])

    def add(self, data: Dict[str, Any]) -> DocumentReference:
        ref = self.document()
        ref.set(data)
        return ref

    def order_by(self, field: str) -> "CollectionReference":
        clone = CollectionReference(self._store, self._name)
        clone._order_field = field
        return clone

    def stream(self) -> Iterator[DocumentSnapshot]:
        items = list(self._docs().items())
        if self._order_field:
            items.sort(key=lambda kv: kv[1].get(self._order_field, 0))
        for doc_id, data in items:
            yield DocumentSnapshot(doc_id, data)

    def list_documents(self) -> List[DocumentReference]:
        return [DocumentReference(self._store, self._name, doc_id)
                for doc_id in list(self._docs().keys())]


class LocalStore:
    """In-memory Firestore-compatible store (server lifetime)."""

    def __init__(self):
        self._data: Dict[str, Dict[str, Dict[str, Any]]] = {}

    def collection(self, name: str) -> CollectionReference:
        return CollectionReference(self, name)


# Backwards-compatible alias for the old Firestore client name.
FirestoreClient = LocalStore
