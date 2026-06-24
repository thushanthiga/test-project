from .embeddings import EmbeddingEngine
from .vector_store import VectorStore
from .models import DocumentChunk

class SearchService:
    @staticmethod
    def semantic_search(query, n_results=5):
        # 1. Generate query embedding
        query_embedding = EmbeddingEngine.generate_embeddings([query])[0]
        
        # 2. Query vector store
        results = VectorStore.query(query_embedding, n_results=n_results)
        
        chunk_ids = results['ids'][0]
        distances = results['distances'][0]
        
        # 3. Retrieve chunk objects from DB in a single query (avoid N+1)
        # We use in_bulk to get a mapping of ID -> Object
        chunks_map = DocumentChunk.objects.filter(id__in=chunk_ids).select_related('document').in_bulk()
        
        # Return matched chunks with their context, preserving order from vector store
        search_results = []
        for i, chunk_id in enumerate(chunk_ids):
            # chunk_id from Chroma might need to be UUID if it's stored as such
            # though usually it's stringyfied UUID
            chunk = chunks_map.get(chunk_id)
            if not chunk:
                # Fallback in case types differ (UUID vs string)
                try:
                    import uuid
                    chunk = chunks_map.get(uuid.UUID(chunk_id))
                except:
                    continue

            if chunk:
                search_results.append({
                    'content': chunk.content,
                    'document_title': chunk.document.title,
                    'distance': distances[i]
                })
        
        return search_results
