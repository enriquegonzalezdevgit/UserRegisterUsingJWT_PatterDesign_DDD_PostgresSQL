const jwt = require('jsonwebtoken');

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not defined. Copy .env.example to .env');
  }
  return secret;
}

function generateToken(payload, expiresIn = '1h') {
  return jwt.sign(payload, getSecret(), { expiresIn });
}

function verifyToken(token) {
  return jwt.verify(token, getSecret());
}

module.exports = { generateToken, verifyToken };
