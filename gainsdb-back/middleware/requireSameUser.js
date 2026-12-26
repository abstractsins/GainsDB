// Use after authMiddleware on routes with a user id in the URL (:userId or :id).
// Being logged in isn't enough: the id must belong to the logged-in user.
const requireSameUser = (req, res, next) => {
  const requestedId = req.params.userId ?? req.params.id;
  const ownId = req.user?.id;

  if (!Number.isInteger(ownId) || requestedId !== String(ownId)) {
    return res.status(403).json({ error: "You can only access your own data" });
  }
  next();
};

export default requireSameUser;
