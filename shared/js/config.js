export const APP = {
  name: "MyManager",
  storageKey: "mymanager_db_v1",
  sessionKey: "mymanager_session_v1",
  defaultLang: "fr",
  supportedLangs: ["fr","en","ar"],
};

export const ROLES = {
  ADMIN: "admin",
  CLIENT: "client",
};

export const ORDER_STATUS = {
  PENDING: "pending",
  VALIDATED: "validated",
  CANCELED: "canceled",
};
