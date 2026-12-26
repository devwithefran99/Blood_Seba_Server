export const getMe = (req, res) => {
  res.json(req.user);
};
