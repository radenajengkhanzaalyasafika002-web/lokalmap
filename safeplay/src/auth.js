async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`/api/auth/${path}`, {
      credentials: "same-origin",
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error("Server login tidak dapat dihubungi. Jalankan backend dengan npm run server.");
  }

  const result = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(result?.error || "Permintaan ke server gagal.");
  return result;
}

export async function restoreAuthSession() {
  try {
    const response = await fetch("/api/auth/me", { credentials: "same-origin" });
    if (response.status === 401) return null;
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Gagal memulihkan sesi.");
    return result;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error("Server login tidak dapat dihubungi. Jalankan backend dengan npm run server.");
    }
    throw error;
  }
}

export function registerWithUsername(username, password) {
  return request("register", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export function signInWithUsername(username, password) {
  return request("login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export function signOutFromServer() {
  return request("logout", { method: "POST" });
}

export function updateServerProfile(displayName) {
  return request("profile", {
    method: "PATCH",
    body: JSON.stringify({ displayName }),
  });
}
