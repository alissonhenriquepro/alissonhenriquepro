// Login do admin: a senha fica só na variável de ambiente ADMIN_PASSWORD.
// O token é "<expiração>.<assinatura HMAC>", então trocar a senha invalida todos os tokens.
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const HOURS = 12;
const MIN_PASSWORD = 12;

const sha = (s) => createHash("sha256").update(String(s)).digest();
const same = (a, b) => timingSafeEqual(sha(a), sha(b));
const sign = (exp) => createHmac("sha256", process.env.ADMIN_PASSWORD).update(`admin.${exp}`).digest("hex");

export const authConfigured = () => (process.env.ADMIN_PASSWORD || "").length >= MIN_PASSWORD;

export function login(user, password) {
  const userOk = same(String(user).trim().toLowerCase(), (process.env.ADMIN_USER || "alisson").toLowerCase());
  const passOk = same(password, process.env.ADMIN_PASSWORD);
  if (!userOk || !passOk) return null;
  const exp = Date.now() + HOURS * 3600_000;
  return `${exp}.${sign(exp)}`;
}

export function isAdmin(req) {
  if (!authConfigured()) return false;
  const [exp, sig] = (req.headers.get("authorization") || "").replace(/^Bearer /, "").split(".");
  return Boolean(sig) && same(sig, sign(exp)) && Number(exp) > Date.now();
}
