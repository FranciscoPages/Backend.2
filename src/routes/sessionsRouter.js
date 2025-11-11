const express = require('express');
const router = express.Router();
const passport = require('passport');
const { register, login } = require('../controllers/authController');

// Registro
router.post('/register', register);

// Login
router.post('/login', login);

// Current (devuelve el usuario asociado al JWT)
router.get('/current',
  passport.authenticate('jwt', { session: false, failWithError: true }),
  (req, res) => {
    res.json({ user: req.user });
  },
  (err, req, res, next) => {
    res.status(401).json({ error: 'No autorizado', details: err?.message || err });
  }
);

module.exports = router;
