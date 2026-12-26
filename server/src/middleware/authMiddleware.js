import passport from 'passport';

export const protect = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user, info) => {
    if (err) {
      return next(err);
    }

    if (!req.cookies?.jwt && !req.headers?.authorization) {
      return res.status(401).json({ message: 'Not authorized, no token provided' });
    }

    if (!user) {
      const message =
        info?.message === 'Account unavailable'
          ? 'Not authorized, account unavailable'
          : 'Not authorized, invalid or expired token';
      return res.status(401).json({ message });
    }

    req.user = user;
    return next();
  })(req, res, next);
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Forbidden: you do not have permission to perform this action',
      });
    }
    return next();
  };
};