import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import User from '../models/User.js';

const cookieOrBearerExtractor = (req) => {
  if (req?.cookies?.jwt) {
    return req.cookies.jwt;
  }
  return ExtractJwt.fromAuthHeaderAsBearerToken()(req);
};

export const configurePassport = (passport) => {
  passport.use(
    new JwtStrategy(
      {
        jwtFromRequest: cookieOrBearerExtractor,
        secretOrKey: process.env.JWT_SECRET,
        passReqToCallback: true,
      },
      async (req, payload, done) => {
        try {
          const userId = payload.userId || payload.id || payload.sub;
          if (!userId) {
            return done(null, false);
          }

          const user = await User.findById(userId).select('-password');

          if (!user || !user.isActive) {
            return done(null, false, { message: 'Account unavailable' });
          }

          return done(null, user);
        } catch (err) {
          return done(err, false);
        }
      }
    )
  );
};