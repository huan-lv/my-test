export const PERMISSION = {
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
} as const;

export type Permission =
  (typeof PERMISSION)[keyof typeof PERMISSION];