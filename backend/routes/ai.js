const express = require("express");

const router = express.Router();

const authMiddle = require("../middle/auth.js");
const { isAllow } = authMiddle;
const { PERMISSION } = require("../config/permissions.js");

const { getAIChat } = require("../controllers/ai.js");

router.post(
  "/chat",
  authMiddle,
  isAllow(PERMISSION.AI_CHAT),
  getAIChat,
);

module.exports = router;