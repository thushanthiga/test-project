from celery import shared_task
from .models import Document, DocumentChunk
from .parser import DocumentParser
from .chunking import ChunkingService
from .embeddings import EmbeddingEngine
from .vector_store import VectorStore
import logging

logger = logging.getLogger(__name__)

@shared_task
def process_document_task(document_id):
    try:
        doc = Document.objects.get(id=document_id)
        file_path = doc.file.path
        
        # 1. Parse
        text = DocumentParser.parse(file_path, doc.file_type)
        
        # 2. Chunk
        chunks = ChunkingService.chunk_text(text)
        
        # 3. Generate Embeddings
        embeddings = EmbeddingEngine.generate_embeddings(chunks)
        
        # 4. Save Chunks and Index in Vector Store
        chunk_ids = []
        metadatas = []
        
        # Using a bulk create for the DB chunks
        chunk_objs = []
        for i, chunk_text in enumerate(chunks):
            chunk_objs.append(DocumentChunk(
                document=doc,
                content=chunk_text,
                embedding=embeddings[i],
                index=i
            ))
        
        created_chunks = DocumentChunk.objects.bulk_create(chunk_objs)
        
        for i, chunk_obj in enumerate(created_chunks):
            chunk_ids.append(str(chunk_obj.id))
            metadatas.append({"document_id": str(doc.id), "index": i})
            
        # Index in ChromaDB
        VectorStore.add_chunks(
            chunk_ids=chunk_ids,
            embeddings=embeddings,
            documents=chunks,
            metadatas=metadatas
        )
            
        doc.processed = True
        doc.save()
        
        return f"Processed {len(chunks)} chunks for {doc.title}"
    except Exception as e:
        logger.error(f"Error processing document {document_id}: {str(e)}")
        return str(e)
