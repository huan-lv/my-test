const jwt = require("jsonwebtoken");
//Access Token
const gernerateAccessToken = (data) => {
  return jwt.sign(data, process.env.JWT_SECRET, { expiresIn: "14s" });
};
//Refresh Token
const gernerateRefreshToken=(data)=>{
  return jwt.sign(data, process.env.JWT_SECRET, { expiresIn: "12h" });
}
//
const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new Error("Accesstoken无效");
  }
};
const verifyRefreshToken=(token)=>{
    try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new Error("Refreshtoken无效");
  }
}
module.exports = {
  gernerateAccessToken,
  gernerateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken
};
