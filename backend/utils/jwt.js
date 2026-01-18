const jwt = require("jsonwebtoken");
const gernerateToken = (data) => {
  return jwt.sign(data, process.env.JWT_SECRET, { expiresIn: "6h" });
};
const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new Error("token无效");
  }
};
module.exports = {
  gernerateToken,
  verifyToken,
};
