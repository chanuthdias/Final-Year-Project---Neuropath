import base64
import hashlib
import json
from Crypto.Cipher import AES
from Crypto.Random import get_random_bytes
from app.core.config import get_settings


BLOCK_SIZE = 16


def _pad(data: bytes) -> bytes:
    pad_len = BLOCK_SIZE - len(data) % BLOCK_SIZE
    return data + bytes([pad_len] * pad_len)


def _unpad(data: bytes) -> bytes:
    pad_len = data[-1]
    if pad_len < 1 or pad_len > BLOCK_SIZE:
        raise ValueError("Invalid padding")
    return data[:-pad_len]


def _key() -> bytes:
    secret = get_settings().jwt_secret.encode("utf-8")
    return hashlib.sha256(secret).digest()


def encrypt(value) -> str:
    if value is None:
        return value
    raw = json.dumps(value).encode("utf-8") if isinstance(value, (dict, list)) else str(value).encode("utf-8")
    iv = get_random_bytes(16)
    cipher = AES.new(_key(), AES.MODE_CBC, iv)
    encrypted = cipher.encrypt(_pad(raw))
    return f"{iv.hex()}:{encrypted.hex()}"


def decrypt(value):
    if not value or not isinstance(value, str) or ":" not in value:
        return value
    try:
        iv_hex, encrypted_hex = value.split(":", 1)
        cipher = AES.new(_key(), AES.MODE_CBC, bytes.fromhex(iv_hex))
        decrypted = _unpad(cipher.decrypt(bytes.fromhex(encrypted_hex))).decode("utf-8")
        try:
            return json.loads(decrypted)
        except json.JSONDecodeError:
            return decrypted
    except Exception:
        return value


def hash_value(value) -> str:
    raw = json.dumps(value, sort_keys=True) if isinstance(value, (dict, list)) else str(value)
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()
