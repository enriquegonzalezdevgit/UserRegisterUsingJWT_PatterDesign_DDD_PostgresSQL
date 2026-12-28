const express = require('express');
const UserService = require('../infraestructure/service/user_serviceImpl');
const { authenticateToken, requireOwner } = require('../middleware/authenticate');

const router = express.Router();

// El hash de la contraseña nunca sale de la API
function toPublic({ password, ...user }) {
  return user;
}

function validate(req, res, next) {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ message: 'username, email and password are required' });
  }
  next();
}

function handleError(res, error) {
  if (error.cause?.code === '23505') {
    return res.status(409).json({ message: 'username or email already in use' });
  }
  console.error(error.message);
  res.status(500).json({ message: 'Internal server error' });
}

router.param('id', (req, res, next, id) => {
  if (!/^\d{1,9}$/.test(id)) {
    return res.status(400).json({ message: 'Invalid id' });
  }
  next();
});

// Registro: única ruta pública
router.post('/', validate, async (req, res) => {
  try {
    res.status(201).json(toPublic(await UserService.createUser(req.body)));
  } catch (error) {
    handleError(res, error);
  }
});

router.use(authenticateToken);

router.get('/', async (req, res) => {
  try {
    res.json((await UserService.getAllUsers()).map(toPublic));
  } catch (error) {
    handleError(res, error);
  }
});

router.get('/:id', async (req, res) => {
  try {
    const user = await UserService.getUserById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(toPublic(user));
  } catch (error) {
    handleError(res, error);
  }
});

router.put('/:id', requireOwner, validate, async (req, res) => {
  try {
    const user = await UserService.updateUser(req.params.id, req.body);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(toPublic(user));
  } catch (error) {
    handleError(res, error);
  }
});

router.delete('/:id', requireOwner, async (req, res) => {
  try {
    await UserService.deleteUser(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (error) {
    handleError(res, error);
  }
});

module.exports = router;
