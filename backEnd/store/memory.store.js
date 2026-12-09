const tokens = [];

export default {
  async save({ userId, tokenHash, family, expiresAt }) {
    tokens.push({ userId, tokenHash, family, expiresAt, revoked: false });
  },

  async find(tokenHash) {
    return tokens.find((t) => t.tokenHash === tokenHash) || null;
  },

  async revoke(tokenHash) {
    const t = tokens.find((t) => t.tokenHash === tokenHash);
    if (t) t.revoked = true;
  },

  async revokeFamily(family) {
    tokens.forEach((t) => { if (t.family === family) t.revoked = true; });
  },

  async revokeAllForUser(userId) {
    tokens.forEach((t) => { if (String(t.userId) === String(userId)) t.revoked = true; });
  },

  _dump() { return tokens; },
};
