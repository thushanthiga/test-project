from cryptography.fernet import Fernet
from django.conf import settings
import base64

class EncryptionService:
    @staticmethod
    def get_fernet():
        # Use SECRET_KEY to derive a stable key for AES
        # Ensure it's exactly 32 bytes for Fernet
        raw_key = settings.SECRET_KEY.encode('utf-8')
        
        # Simple padding/truncation for 32 bytes
        if len(raw_key) < 32:
            key = raw_key + b'0' * (32 - len(raw_key))
        else:
            key = raw_key[:32]
            
        encoded_key = base64.urlsafe_b64encode(key)
        return Fernet(encoded_key)

    @classmethod
    def encrypt(cls, plain_text):
        if not plain_text:
            return None
        f = cls.get_fernet()
        return f.encrypt(plain_text.encode('utf-8')).decode('utf-8')

    @classmethod
    def decrypt(cls, encrypted_text):
        if not encrypted_text:
            return None
        f = cls.get_fernet()
        try:
            return f.decrypt(encrypted_text.encode('utf-8')).decode('utf-8')
        except:
            return None
