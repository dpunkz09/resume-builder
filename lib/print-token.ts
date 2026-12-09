import { createHmac, timingSafeEqual } from "node:crypto";

const TTL = 5 * 60 * 1000;
function signature(id: string, expires: number, secret: string) {
  return createHmac("sha256", secret).update(`resume-print:v1:${id}:${expires}`).digest("hex");
}
export function createPrintToken(id: string, now = Date.now(), secret = process.env.BETTER_AUTH_SECRET) {
  if (!secret || secret.length < 32) throw new Error("A strong BETTER_AUTH_SECRET is required for print tokens.");
  const expires = now + TTL;
  return `${expires}.${signature(id, expires, secret)}`;
}
export function verifyPrintToken(id: string, token: unknown, now = Date.now(), secret = process.env.BETTER_AUTH_SECRET) {
  if (!secret || secret.length < 32 || typeof token !== "string" || !/^\d{13}\.[a-f0-9]{64}$/.test(token)) return false;
  const [timestamp, digest] = token.split(".");
  const expires = Number(timestamp);
  if (expires <= now || expires > now + TTL) return false;
  return timingSafeEqual(Buffer.from(digest, "hex"), Buffer.from(signature(id, expires, secret), "hex"));
}
