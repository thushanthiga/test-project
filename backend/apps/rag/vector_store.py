import chromadb
from django.conf import settings
import os

class VectorStore:
    _instance = None

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            # Persistent storage for ChromaDB
            persist_path = os.path.join(settings.BASE_DIR, 'chroma_db')
            os.makedirs(persist_path, exist_ok=True)
            cls._instance = chromadb.PersistentClient(path=persist_path)
        return cls._instance

    @staticmethod
    def get_collection(name="document_chunks"):
        client = VectorStore.get_instance()
        return client.get_or_create_collection(name=name)

    @staticmethod
    def add_chunks(chunk_ids, embeddings, documents, metadatas):
        collection = VectorStore.get_collection()
        collection.add(
            ids=chunk_ids,
            embeddings=embeddings,
            documents=documents,
            metadatas=metadatas
        )

    @staticmethod
    def query(query_embedding, n_results=5):
        collection = VectorStore.get_collection()
        return collection.query(
            query_embeddings=[query_embedding],
            n_results=n_results
        )
