const jwt = require("jsonwebtoken");

const ACCESS_TOKEN_EXPIRES_IN =
  process.env.ACCESS_TOKEN_EXPIRES_IN || "15m";

const REFRESH_TOKEN_EXPIRES_IN =
  process.env.REFRESH_TOKEN_EXPIRES_IN || "7d";

// Access Token
const gernerateAccessToken = (data) => {
  //data-载荷payload
  return jwt.sign(data, process.env.JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRES_IN,
  });
};

// Refresh Token
const gernerateRefreshToken = (data) => {
  return jwt.sign(data, process.env.JWT_SECRET, {
    expiresIn: REFRESH_TOKEN_EXPIRES_IN,
  });
};

const verifyAccessToken = (token) => {
  try {
    //验证成功后返回之前输入的载荷+签发与过期时间
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new Error("Accesstoken无效");
  }
};

const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new Error("Refreshtoken无效");
  }
};

module.exports = {
  gernerateAccessToken,
  gernerateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};