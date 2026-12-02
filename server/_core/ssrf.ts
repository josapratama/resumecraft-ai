import dns from "dns/promises";
import net from "net";

function isPrivateIPv4(ip: string): boolean {
  const p = ip.split(".").map(Number);
  if (p.length !== 4 || p.some(n => Number.isNaN(n))) return true;
  const [a, b] = p;
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) ||
    a >= 224
  );
}

function isPrivateIP(ip: string): boolean {
  if (net.isIPv4(ip)) return isPrivateIPv4(ip);
  const l = ip.toLowerCase();
  if (l === "::1" || l === "::") return true;
  if (l.startsWith("::ffff:")) return isPrivateIPv4(l.slice(7));
  return l.startsWith("fc") || l.startsWith("fd") || l.startsWith("fe80");
}

export async function assertPublicUrl(url: URL): Promise<void> {
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Only http/https URLs are allowed");
  }
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) {
    throw new Error("URL points to a private address");
  }
  const addrs = net.isIP(host)
    ? [{ address: host }]
    : await dns.lookup(host, { all: true });
  if (addrs.length === 0 || addrs.some(a => isPrivateIP(a.address))) {
    throw new Error("URL points to a private address");
  }
}

/**
 * fetch() that blocks private/internal targets (SSRF), follows a limited
 * number of redirects (re-validating each hop) and enforces a timeout.
 */
export async function safeFetch(
  rawUrl: string,
  init: RequestInit = {},
  { maxRedirects = 3, timeoutMs = 15000 } = {}
): Promise<Response> {
  let current = new URL(rawUrl);
  for (let i = 0; i <= maxRedirects; i++) {
    await assertPublicUrl(current);
    const resp = await fetch(current, {
      ...init,
      redirect: "manual",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (resp.status >= 300 && resp.status < 400) {
      const loc = resp.headers.get("location");
      if (!loc) return resp;
      current = new URL(loc, current);
      continue;
    }
    return resp;
  }
  throw new Error("Too many redirects");
}

/** Read a response body as text, capped at maxBytes. */
export async function readTextCapped(resp: Response, maxBytes = 2_000_000): Promise<string> {
  const reader = resp.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      break;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf-8");
}
