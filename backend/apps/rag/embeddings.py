from sentence_transformers import SentenceTransformer

class EmbeddingEngine:
    _instance = None

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            # Using a lightweight model for default local embeddings
            cls._instance = SentenceTransformer('all-MiniLM-L6-v2')
        return cls._instance

    @staticmethod
    def generate_embeddings(texts):
        model = EmbeddingEngine.get_instance()
        embeddings = model.encode(texts)
        return embeddings.tolist()
