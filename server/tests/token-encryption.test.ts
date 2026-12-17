
import { describe, it, expect, beforeEach } from "vitest";
import {
  encryptToken,
  decryptToken,
} from "../src/utils/token-encryption.js";

const TEST_KEY = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

describe("Token Encryption", () => {
  beforeEach(() => {
    process.env.GOOGLE_TOKEN_ENCRYPTION_KEY = TEST_KEY;
  });

  it("should encrypt a token differently from the original", () => {
    const originalToken = "sample-google-refresh-token";

    const result = encryptToken(originalToken);

    expect(result.encryptedToken).not.toBe(originalToken);
    expect(result.keyVersion).toBe("v1");
  });

  it("should decrypt an encrypted token to the original value", () => {
    const originalToken = "sample-google-refresh-token";

    const encrypted = encryptToken(originalToken);

    const decrypted = decryptToken(
      encrypted.encryptedToken,
      encrypted.keyVersion
    );

    expect(decrypted).toBe(originalToken);
  });

  it("should generate different ciphertext for the same token", () => {
    const originalToken = "sample-google-refresh-token";

    const first = encryptToken(originalToken);
    const second = encryptToken(originalToken);

    expect(first.encryptedToken).not.toBe(second.encryptedToken);
  });

  it("should reject decryption with an incorrect key", () => {
    const encrypted = encryptToken("sample-google-refresh-token");

    process.env.GOOGLE_TOKEN_ENCRYPTION_KEY =
      "abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789";

    expect(() =>
      decryptToken(encrypted.encryptedToken, encrypted.keyVersion)
    ).toThrow();
  });

  it("should reject a tampered encrypted token", () => {
    const encrypted = encryptToken("sample-google-refresh-token");

    const parts = encrypted.encryptedToken.split(":");

    parts[2] = Buffer.from("tampered-data").toString("base64");

    const tamperedToken = parts.join(":");

    expect(() =>
      decryptToken(tamperedToken, encrypted.keyVersion)
    ).toThrow();
  });
});
