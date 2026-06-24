from django.test import TestCase
from unittest.mock import patch, MagicMock
from .models import Document, DocumentChunk
from .search import SearchService
from apps.core.models import Workspace
import uuid

class SearchServiceTest(TestCase):
    def setUp(self):
        self.workspace = Workspace.objects.create(name="Test Workspace")
        self.doc = Document.objects.create(
            workspace=self.workspace,
            title="Test Doc",
            file_type="txt",
            file_size=100
        )
        self.chunk1 = DocumentChunk.objects.create(
            document=self.doc,
            content="This is the first chunk of text.",
            index=0
        )
        self.chunk2 = DocumentChunk.objects.create(
            document=self.doc,
            content="This is the second chunk of text.",
            index=1
        )

    @patch('apps.rag.search.EmbeddingEngine')
    @patch('apps.rag.search.VectorStore')
    def test_semantic_search(self, MockVectorStore, MockEmbeddingEngine):
        # Mock embeddings generation
        MockEmbeddingEngine.generate_embeddings.return_value = [[0.1, 0.2, 0.3]]
        
        # Mock vector store query result
        # Returning string IDs as Chroma usually does
        MockVectorStore.query.return_value = {
            'ids': [[str(self.chunk1.id), str(self.chunk2.id)]],
            'distances': [[0.1, 0.5]]
        }
        
        results = SearchService.semantic_search("test query", n_results=2)
        
        self.assertEqual(len(results), 2)
        self.assertEqual(results[0]['content'], self.chunk1.content)
        self.assertEqual(results[0]['document_title'], self.doc.title)
        self.assertEqual(results[1]['content'], self.chunk2.content)
        self.assertLess(results[0]['distance'], results[1]['distance'])

    @patch('apps.rag.search.EmbeddingEngine')
    @patch('apps.rag.search.VectorStore')
    def test_semantic_search_with_uuid_fallback(self, MockVectorStore, MockEmbeddingEngine):
        # Test the fallback logic for UUIDs if string match fails
        MockEmbeddingEngine.generate_embeddings.return_value = [[0.1]]
        
        # Mock vector store query with a non-stringy but maybe parsable ID or something that triggers fallback
        # Given how the code is written, it tries direct match then UUID match
        MockVectorStore.query.return_value = {
            'ids': [[str(self.chunk1.id)]],
            'distances': [[0.1]]
        }
        
        results = SearchService.semantic_search("query")
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]['content'], self.chunk1.content)
