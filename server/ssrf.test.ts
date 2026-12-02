import { describe, expect, it } from "vitest";
import { assertPublicUrl } from "./_core/ssrf";

const blocked = [
  "http://127.0.0.1/",
  "http://10.0.0.5/x",
  "http://172.16.0.1/",
  "http://172.31.255.255/",
  "http://192.168.1.1/",
  "http://169.254.169.254/latest/meta-data",
  "http://100.64.0.1/",
  "http://0.0.0.0/",
  "http://[::1]/",
  "http://[fd00::1]/",
  "http://[fe80::1]/",
  "http://[::ffff:127.0.0.1]/",
  "http://localhost/",
  "http://service.internal/",
  "http://printer.local/",
];

describe("assertPublicUrl", () => {
  it.each(blocked)("blocks %s", async u => {
    await expect(assertPublicUrl(new URL(u))).rejects.toThrow();
  });

  it("rejects non-http protocols", async () => {
    await expect(assertPublicUrl(new URL("file:///etc/passwd"))).rejects.toThrow(
      /http/
    );
    await expect(assertPublicUrl(new URL("ftp://1.1.1.1/"))).rejects.toThrow();
  });

  it("allows public IP literals without network access", async () => {
    await expect(assertPublicUrl(new URL("https://8.8.8.8/"))).resolves.toBeUndefined();
    await expect(assertPublicUrl(new URL("http://172.32.0.1/"))).resolves.toBeUndefined();
  });
});
