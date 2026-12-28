const express = require('express');
const bcrypt = require('../utils/bcrypt');
const { generateToken } = require('../utils/jwt');
const UserService = require('../infraestructure/service/user_serviceImpl');

const router = express.Router();

// Login: devuelve un token JWT
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'username and password are required' });
  }
  try {
    const user = await UserService.getUserByUsername(username);
    if (!user || !(await bcrypt.matchPassword(password, user.password))) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }
    res.json({ token: generateToken({ id: user.id, username: user.username }) });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
