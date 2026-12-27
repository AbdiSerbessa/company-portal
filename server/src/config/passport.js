import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (!process.env.JWT_SECRET) {
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });
}

const cookieOrBearerExtractor = (req) => {
  if (req?.cookies?.jwt) {
    return req.cookies.jwt;
  }
  return ExtractJwt.fromAuthHeaderAsBearerToken()(req);
};

export const configurePassport = (passport) => {
  const secretOrKey = process.env.JWT_SECRET;
  if (!secretOrKey) {
    throw new Error('JWT_SECRET is missing. Set it in server/.env before starting the server.');
  }

  passport.use(
    new JwtStrategy(
      {
        jwtFromRequest: cookieOrBearerExtractor,
        secretOrKey,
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