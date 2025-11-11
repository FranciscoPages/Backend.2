const User = require('../dao/models/userModel');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const { JWT_SECRET, JWT_EXPIRES_IN, BCRYPT_ROUNDS } = process.env;

if (!JWT_SECRET) throw new Error('Falta JWT_SECRET en .env');

const register = async (req, res) => {
  try {
    const { first_name, last_name, email, age, password, cart } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ error: 'El email ya está en uso' });

    const saltRounds = parseInt(BCRYPT_ROUNDS || '10', 10);
    const hashedPassword = bcrypt.hashSync(password, saltRounds);

    const newUser = await User.create({
      first_name,
      last_name,
      email,
      age,
      password: hashedPassword,
      cart
    });

    const userResponse = newUser.toObject();
    delete userResponse.password;

    res.status(201).json({ message: 'Usuario registrado correctamente', user: userResponse });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al registrar usuario' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Credenciales inválidas' });

    const isValid = bcrypt.compareSync(password, user.password);
    if (!isValid) return res.status(401).json({ error: 'Credenciales inválidas' });

    const payload = { id: user._id, email: user.email, role: user.role };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN || '1h' });

    const userResponse = user.toObject();
    delete userResponse.password;

    res.json({ message: 'Login exitoso', token, user: userResponse });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
};

module.exports = { register, login };
