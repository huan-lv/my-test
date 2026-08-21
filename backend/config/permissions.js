// Object.freeze用于冻结对象 防止后续增删改
const ROLE = Object.freeze({
  USER: "user",
  ADMIN: "admin",
  SUPERADMIN: "superadmin",
});

const PERMISSION = Object.freeze({
  DASHBOARD_READ: "dashboard:read",

  ASSET_READ: "asset:read",
  ASSET_CREATE: "asset:create",
  ASSET_UPDATE: "asset:update",
  ASSET_DELETE: "asset:delete",

  FILE_UPLOAD: "file:upload",

  USER_READ: "user:read",
  USER_CREATE: "user:create",
  USER_UPDATE: "user:update",
  USER_DELETE: "user:delete",

  AI_CHAT: "ai:chat",
});
//
const isSuperRole = (role) => role === ROLE.ADMIN || role === ROLE.SUPERADMIN;
module.exports = {
  ROLE,
  PERMISSION,
  isSuperRole,
};