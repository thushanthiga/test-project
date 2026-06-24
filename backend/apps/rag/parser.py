import os
from PyPDF2 import PdfReader
from docx import Document as DocxDocument

class DocumentParser:
    @staticmethod
    def parse(file_path, file_type):
        if file_type == 'pdf':
            return DocumentParser._parse_pdf(file_path)
        elif file_type == 'docx':
            return DocumentParser._parse_docx(file_path)
        elif file_type in ['txt', 'md']:
            return DocumentParser._parse_text(file_path)
        else:
            raise ValueError(f"Unsupported file type: {file_type}")

    @staticmethod
    def _parse_pdf(path):
        reader = PdfReader(path)
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n"
        return text

    @staticmethod
    def _parse_docx(path):
        doc = DocxDocument(path)
        return "\n".join([para.text for para in doc.paragraphs])

    @staticmethod
    def _parse_text(path):
        with open(path, 'r', encoding='utf-8') as f:
            return f.read()
