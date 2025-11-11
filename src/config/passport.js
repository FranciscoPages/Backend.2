const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const { Strategy: JwtStrategy, ExtractJwt } = require('passport-jwt');
const User = require('../dao/models/userModel');
const bcrypt = require('bcrypt');

const { JWT_SECRET } = process.env;

if (!JWT_SECRET) throw new Error('Falta JWT_SECRET en .env');

const initializePassport = () => {
  // Estrategia local para login con email y password
  passport.use('local', new LocalStrategy(
    { usernameField: 'email', passwordField: 'password', session: false },
    async (email, password, done) => {
      try {
        const user = await User.findOne({ email });
        if (!user) return done(null, false, { message: 'Usuario no encontrado' });

        const isValid = bcrypt.compareSync(password, user.password);
        if (!isValid) return done(null, false, { message: 'Contraseña incorrecta' });

        const safeUser = user.toObject();
        delete safeUser.password;
        return done(null, safeUser);
      } catch (err) {
        return done(err);
      }
    }
  ));

  // Estrategia JWT
  const opts = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: JWT_SECRET
  };

  passport.use('jwt', new JwtStrategy(opts, async (jwt_payload, done) => {
    try {
      const user = await User.findById(jwt_payload.id).select('-password');
      if (user) return done(null, user);
      return done(null, false, { message: 'Token inválido' });
    } catch (err) {
      return done(err, false);
    }
  }));
};

module.exports = initializePassport;
