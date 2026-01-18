
const crypto = require('crypto');

const ALGORITHM = 'aes-256-cbc';

if (!process.env.JWT_SECRET) {
    console.error("FATAL: JWT_SECRET is missing. Encryption cannot proceed.");
    process.exit(1);
}

// Use JWT_SECRET to derive a 32-byte key for AES-256
const SECRET_KEY = crypto.createHash('sha256').update(process.env.JWT_SECRET).digest();
const IV_LENGTH = 16;

exports.encrypt = (text) => {
    if (!text) return text;
    try {
        // Ensure text is string
        const stringText = typeof text === 'object' ? JSON.stringify(text) : String(text);
        const iv = crypto.randomBytes(IV_LENGTH);
        const cipher = crypto.createCipheriv(ALGORITHM, SECRET_KEY, iv);
        let encrypted = cipher.update(stringText);
        encrypted = Buffer.concat([encrypted, cipher.final()]);
        return iv.toString('hex') + ':' + encrypted.toString('hex');
    } catch (e) {
        console.error("Encryption error:", e);
        return text;
    }
};

exports.decrypt = (text) => {
    if (!text) return text;
    if (!text.includes(':')) return text; // Not encrypted
    try {
        const textParts = text.split(':');
        const iv = Buffer.from(textParts.shift(), 'hex');
        const encryptedText = Buffer.from(textParts.join(':'), 'hex');
        const decipher = crypto.createDecipheriv(ALGORITHM, SECRET_KEY, iv);
        let decrypted = decipher.update(encryptedText);
        decrypted = Buffer.concat([decrypted, decipher.final()]);
        const result = decrypted.toString();
        // Try to parse JSON if possible, else return string
        try { return JSON.parse(result); } catch { return result; }
    } catch (e) {
        console.error("Decryption error:", e);
        return text;
    }
};

exports.hash = (text) => {
    const stringText = typeof text === 'object' ? JSON.stringify(text) : String(text);
    return crypto.createHash('sha256').update(stringText).digest('hex');
};
