
import { describe, it, expect, beforeEach } from "vitest";
import jwt from "jsonwebtoken";
import { generateAuthToken } from "../src/utils/jwt.js";

const TEST_SECRET = "test-jwt-secret-for-unit-testing-only";

describe("JWT Authentication Utility", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = TEST_SECRET;
    delete process.env.JWT_EXPIRES_IN;
  });

  it("should generate a JWT token", () => {
    const token = generateAuthToken("user-123");

    expect(token).toBeTypeOf("string");
    expect(token.split(".")).toHaveLength(3);
  });

  it("should include the correct userId in the token payload", () => {
    const token = generateAuthToken("user-123");

    const decoded = jwt.verify(token, TEST_SECRET) as jwt.JwtPayload;

    expect(decoded.userId).toBe("user-123");
  });

  it("should set token expiration to one day by default", () => {
    const token = generateAuthToken("user-123");

    const decoded = jwt.verify(token, TEST_SECRET) as jwt.JwtPayload;

    expect(decoded.exp! - decoded.iat!).toBe(86400);
  });

  it("should throw an error when JWT_SECRET is missing", () => {
    delete process.env.JWT_SECRET;

    expect(() => generateAuthToken("user-123")).toThrow(
      "JWT_SECRET is not configured"
    );
  });
});
