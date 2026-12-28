const { verifyToken } = require('../utils/jwt');

// Exige un token JWT válido en la cabecera Authorization
function authenticateToken(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Missing token' });
  }
  try {
    req.user = verifyToken(token);
  } catch (error) {
    return res.status(403).json({ message: 'Invalid token' });
  }
  next();
}

// Cada usuario solo puede modificar o eliminar su propia cuenta
function requireOwner(req, res, next) {
  if (String(req.user.id) !== req.params.id) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  next();
}

module.exports = { authenticateToken, requireOwner };
