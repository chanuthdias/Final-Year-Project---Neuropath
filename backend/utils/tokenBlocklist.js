
// In-memory Blocklist
// Key: Token String, Value: Expiration Timestamp (ms)
const revokedTokens = new Map();

/**
 * Add a token to the blocklist
 * @param {string} token - The JWT string
 * @param {number} expiresInSeconds - Time until the token naturally expires
 */
const revokeToken = (token, expiresInSeconds) => {
    if (!token || typeof token !== 'string') return;
    const expiry = Date.now() + (expiresInSeconds * 1000);
    revokedTokens.set(token, expiry);
};

/**
 * Check if a token is in the blocklist
 * @param {string} token 
 * @returns {boolean}
 */
const isTokenRevoked = (token) => {
    if (!token || typeof token !== 'string') return false;
    return revokedTokens.has(token);
};

// Periodic Cleanup: Remove tokens that have naturally expired to free memory
// Run every 1 minute
setInterval(() => {
    const now = Date.now();
    for (const [token, expiry] of revokedTokens.entries()) {
        if (now > expiry) {
            revokedTokens.delete(token);
        }
    }
}, 60 * 1000);

module.exports = { revokeToken, isTokenRevoked };
