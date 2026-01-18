const express = require("express");
const router = express.Router();
const authMiddle = require("../middle/auth.js");
const { getAIChat } = require("../controllers/ai.js");
router.post("/chat", authMiddle, getAIChat);
module.exports = router;
