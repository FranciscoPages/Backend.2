const passport = require('passport');

const authJwt = passport.authenticate('jwt', { session: false });

module.exports = { authJwt };
