import { createServer } from "node:http";
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { extname, join, relative, resolve, sep } from "node:path";

const scrypt = promisify(scryptCallback);
const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT || 3001);
const isProduction = process.env.NODE_ENV === "production";
const sessionCookie = "lokalmap_session";
const sessionLifetime = 7 * 24 * 60 * 60 * 1000;
const dataDirectory = resolve(process.env.DATA_DIR || "data");
const usersFile = join(dataDirectory, "users.json");
const distDirectory = resolve("dist");
const users = new Map();
const sessions = new Map();
let userChanges = Promise.resolve();

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function withUserLock(action) {
  const previous = userChanges;
  let release;
  userChanges = new Promise((resolveLock) => {
    release = resolveLock;
  });
  await previous;
  try {
    return await action();
  } finally {
    release();
  }
}

async function saveUsers() {
  await mkdir(dataDirectory, { recursive: true });
  await writeFile(usersFile, JSON.stringify([...users.values()], null, 2), { mode: 0o600 });
}

async function loadUsers() {
  await mkdir(dataDirectory, { recursive: true });
  let contents;
  try {
    contents = await readFile(usersFile, "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    await saveUsers();
    return;
  }

  const records = JSON.parse(contents);
  if (!Array.isArray(records)) throw new Error("The users database must contain a JSON array.");
  for (const record of records) {
    if (!record.username || !record.salt || !record.passwordHash) {
      throw new Error("The users database contains an invalid account record.");
    }
    users.set(record.username, record);
  }
}

async function createUserRecord(username, password, displayName = username) {
  const salt = randomBytes(16).toString("hex");
  const passwordHash = (await scrypt(password, salt, 64)).toString("hex");
  return {
    username,
    displayName,
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };
}

function publicUser(record) {
  return {
    username: record.username,
    name: record.displayName || record.username,
    role: "user",
    authProvider: "Akun server",
  };
}

async function seedDemoUser() {
  if (isProduction || users.has("demo_user")) return;
  await withUserLock(async () => {
    if (users.has("demo_user")) return;
    users.set("demo_user", await createUserRecord("demo_user", "LokalMap123", "Demo Lokal"));
    await saveUsers();
  });
  console.info("Development demo account: demo_user / LokalMap123 (disabled in production)");
}

function readCookies(request) {
  const cookies = new Map();
  for (const part of (request.headers.cookie || "").split(";")) {
    const separatorIndex = part.indexOf("=");
    if (separatorIndex < 0) continue;
    cookies.set(part.slice(0, separatorIndex).trim(), part.slice(separatorIndex + 1).trim());
  }
  return cookies;
}

function setSessionCookie(response, token) {
  const secure = isProduction ? "; Secure" : "";
  response.setHeader(
    "Set-Cookie",
    `${sessionCookie}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${sessionLifetime / 1000}${secure}`,
  );
}

function clearSessionCookie(response) {
  const secure = isProduction ? "; Secure" : "";
  response.setHeader("Set-Cookie", `${sessionCookie}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`);
}

function createSession(username, response) {
  const token = randomBytes(32).toString("base64url");
  sessions.set(token, { username, expiresAt: Date.now() + sessionLifetime });
  setSessionCookie(response, token);
}

function getSession(request) {
  const token = readCookies(request).get(sessionCookie);
  if (!token) return null;
  const session = sessions.get(token);
  if (!session || session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }
  const account = users.get(session.username);
  return account ? { token, account } : null;
}

function sendJson(response, status, value) {
  response.writeHead(status, {
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
  });
  response.end(value === null ? "" : JSON.stringify(value));
}

function readJsonBody(request) {
  return new Promise((resolveBody, rejectBody) => {
    if (!(request.headers["content-type"] || "").startsWith("application/json")) {
      rejectBody(new HttpError(415, "Content-Type harus application/json."));
      return;
    }

    const chunks = [];
    let size = 0;
    let rejected = false;
    request.on("data", (chunk) => {
      size += chunk.length;
      if (size > 16 * 1024) {
        rejected = true;
        rejectBody(new HttpError(413, "Ukuran request terlalu besar."));
        request.resume();
        return;
      }
      if (!rejected) chunks.push(chunk);
    });
    request.on("end", () => {
      if (rejected) return;
      try {
        resolveBody(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch {
        rejectBody(new HttpError(400, "Format JSON tidak valid."));
      }
    });
    request.on("error", rejectBody);
  });
}

async function register(request, response) {
  const body = await readJsonBody(request);
  const username = String(body.username || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!/^[a-z0-9._-]{3,20}$/.test(username)) {
    throw new HttpError(400, "Username harus 3–20 karakter: huruf, angka, titik, _ atau -.");
  }
  if (password.length < 8) {
    throw new HttpError(400, "Kata sandi harus memiliki minimal 8 karakter.");
  }

  const account = await withUserLock(async () => {
    if (users.has(username)) throw new HttpError(409, "Username sudah dipakai.");
    const record = await createUserRecord(username, password);
    users.set(username, record);
    await saveUsers();
    return record;
  });
  createSession(username, response);
  sendJson(response, 201, { user: publicUser(account) });
}

async function login(request, response) {
  const body = await readJsonBody(request);
  const username = String(body.username || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!/^[a-z0-9._-]{3,20}$/.test(username) || !password) {
    throw new HttpError(400, "Masukkan username dan kata sandi yang valid.");
  }

  const account = users.get(username);
  const salt = account?.salt || "0".repeat(32);
  const expectedHash = account ? Buffer.from(account.passwordHash, "hex") : Buffer.alloc(64);
  const actualHash = await scrypt(password, salt, 64);
  if (!account || expectedHash.length !== actualHash.length || !timingSafeEqual(expectedHash, actualHash)) {
    throw new HttpError(401, "Username atau kata sandi salah.");
  }

  createSession(username, response);
  sendJson(response, 200, { user: publicUser(account) });
}

async function updateProfile(request, response) {
  const body = await readJsonBody(request);
  const session = getSession(request);
  if (!session) throw new HttpError(401, "Sesi berakhir. Silakan masuk kembali.");
  const displayName = String(body.displayName || "").trim();
  if (!displayName || displayName.length > 40) {
    throw new HttpError(400, "Nama tampilan harus 1–40 karakter.");
  }

  const account = await withUserLock(async () => {
    const updated = { ...session.account, displayName };
    users.set(updated.username, updated);
    await saveUsers();
    return updated;
  });
  sendJson(response, 200, { user: publicUser(account) });
}

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

async function serveStatic(request, response, pathname) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    sendJson(response, 404, { error: "Halaman tidak ditemukan." });
    return;
  }

  const requestedPath = pathname === "/" ? "index.html" : decodeURIComponent(pathname).replace(/^[/\\]+/, "");
  const filePath = resolve(distDirectory, requestedPath);
  const fileRelativePath = relative(distDirectory, filePath);
  if (fileRelativePath.startsWith(`..${sep}`) || fileRelativePath === "..") {
    sendJson(response, 403, { error: "Akses ditolak." });
    return;
  }

  let body;
  let responseFilePath = filePath;
  try {
    body = await readFile(filePath);
  } catch (error) {
    if (error.code !== "ENOENT" && error.code !== "EISDIR") throw error;
    if (pathname.startsWith("/assets/") || extname(pathname)) {
      sendJson(response, 404, { error: "File tidak ditemukan." });
      return;
    }
    responseFilePath = join(distDirectory, "index.html");
    body = await readFile(responseFilePath);
  }

  response.writeHead(200, {
    "Cache-Control": pathname.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache",
    "Content-Type": contentTypes[extname(responseFilePath)] || "application/octet-stream",
    "X-Content-Type-Options": "nosniff",
  });
  response.end(request.method === "HEAD" ? undefined : body);
}

async function handleRequest(request, response) {
  const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);
  if (url.pathname === "/api/auth/register" && request.method === "POST") {
    await register(request, response);
    return;
  }
  if (url.pathname === "/api/auth/login" && request.method === "POST") {
    await login(request, response);
    return;
  }
  if (url.pathname === "/api/auth/logout" && request.method === "POST") {
    const token = readCookies(request).get(sessionCookie);
    if (token) sessions.delete(token);
    clearSessionCookie(response);
    sendJson(response, 200, { success: true });
    return;
  }
  if (url.pathname === "/api/auth/me" && request.method === "GET") {
    const session = getSession(request);
    if (!session) {
      sendJson(response, 401, { error: "Belum masuk." });
      return;
    }
    sendJson(response, 200, { user: publicUser(session.account) });
    return;
  }
  if (url.pathname === "/api/auth/profile" && request.method === "PATCH") {
    await updateProfile(request, response);
    return;
  }
  if (url.pathname.startsWith("/api/")) {
    sendJson(response, 404, { error: "API tidak ditemukan." });
    return;
  }
  if (isProduction) {
    await serveStatic(request, response, url.pathname);
    return;
  }
  sendJson(response, 404, { error: "Endpoint tidak ditemukan." });
}

await loadUsers();
await seedDemoUser();

const server = createServer((request, response) => {
  handleRequest(request, response).catch((error) => {
    if (response.headersSent) {
      response.destroy(error);
      return;
    }
    const status = error instanceof HttpError ? error.status : 500;
    if (status >= 500) console.error("Request failed:", error);
    sendJson(response, status, {
      error: status >= 500 ? "Terjadi kesalahan server." : error.message,
    });
  });
});

server.listen(port, host, () => {
  console.info(`LokalMap backend listening on http://${host}:${port}`);
});

server.on("error", (error) => {
  console.error("Backend server failed:", error);
  process.exitCode = 1;
});
