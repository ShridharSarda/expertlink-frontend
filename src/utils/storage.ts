// src/utils/storage.ts
export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem("user");
    if (!raw || raw === "undefined" || raw === "null") return null;
    return JSON.parse(raw);
  } catch (err) {
    console.error("Invalid user in localStorage:", err);
    return null;
  }
};

export const getStoredToken = () => {
  try {
    const raw = localStorage.getItem("token");
    if (!raw || raw === "undefined" || raw === "null") return null;
    return raw;
  } catch {
    return null;
  }
};
