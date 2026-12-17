
import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const mocks = vi.hoisted(() => ({
  userCreate: vi.fn(),
  userFindUnique: vi.fn(),
  userFindMany: vi.fn(),
}));

vi.mock("../src/config/prisma.js", () => ({
  prisma: {
    user: {
      create: mocks.userCreate,
      findUnique: mocks.userFindUnique,
      findMany: mocks.userFindMany,
    },
  },
}));

import app from "../src/app.js";

const TEST_SECRET = "adspulse-integration-test-secret";

describe("Authentication API Integration Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.JWT_SECRET = TEST_SECRET;
    delete process.env.JWT_EXPIRES_IN;
  });

  // Authentication tests


  it("should register a new user successfully", async () => {
    mocks.userCreate.mockResolvedValue({
      id: "user-123",
      email: "test@example.com",
      displayName: "Test User",
      createdAt: new Date(),
    });

    const response = await request(app)
      .post("/api/users")
      .send({
        email: "test@example.com",
        displayName: "Test User",
        password: "password123",
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.email).toBe("test@example.com");
    expect(mocks.userCreate).toHaveBeenCalledOnce();

    const createCall = mocks.userCreate.mock.calls[0][0];
    expect(createCall.data.email).toBe("test@example.com");
    expect(createCall.data.passwordHash).not.toBe("password123");
  });

  it("should reject invalid registration data", async () => {
    const response = await request(app)
      .post("/api/users")
      .send({
        email: "invalid-email",
        password: "123",
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Validation failed");
    expect(mocks.userCreate).not.toHaveBeenCalled();
  });

  it("should reject duplicate email registration", async () => {
    mocks.userCreate.mockRejectedValue({
      code: "P2002",
    });

    const response = await request(app)
      .post("/api/users")
      .send({
        email: "existing@example.com",
        displayName: "Existing User",
        password: "password123",
      });

    expect(response.status).toBe(409);
    expect(response.body.message).toBe(
      "An account with this email already exists"
    );
  });


  it("should login successfully with valid credentials", async () => {
    const passwordHash = await bcrypt.hash("password123", 12);

    mocks.userFindUnique.mockResolvedValue({
      id: "user-123",
      email: "test@example.com",
      displayName: "Test User",
      passwordHash,
    });

    const response = await request(app)
      .post("/api/users/login")
      .send({
        email: "test@example.com",
        password: "password123",
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.email).toBe("test@example.com");

    // JWT must not be exposed in the JSON response.
    expect(response.body.data.token).toBeUndefined();

    // JWT must be issued through an HttpOnly cookie.
    const cookies = response.headers["set-cookie"] as unknown as string[];
    expect(cookies.some((cookie) => cookie.includes("adspulse.token="))).toBe(true);
    expect(cookies.some((cookie) => cookie.includes("HttpOnly"))).toBe(true);
  });

  it("should reject login with an incorrect password", async () => {
    const passwordHash = await bcrypt.hash("correct-password", 12);

    mocks.userFindUnique.mockResolvedValue({
      id: "user-123",
      email: "test@example.com",
      displayName: "Test User",
      passwordHash,
    });

    const response = await request(app)
      .post("/api/users/login")
      .send({
        email: "test@example.com",
        password: "wrong-password",
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  it("should reject login for an unknown email", async () => {
    mocks.userFindUnique.mockResolvedValue(null);

    const response = await request(app)
      .post("/api/users/login")
      .send({
        email: "unknown@example.com",
        password: "password123",
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });


  it("should reject profile access without an authentication token", async () => {
    const response = await request(app).get("/api/users/me");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe(
      "Authentication token is required"
    );
  });

  it("should reject an invalid authentication token", async () => {
    const response = await request(app)
      .get("/api/users/me")
      .set("Cookie", "adspulse.token=invalid-token");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe(
      "Invalid or expired authentication token"
    );
  });

  it("should reject an expired authentication token", async () => {
    const expiredToken = jwt.sign(
      { userId: "user-123" },
      TEST_SECRET,
      { expiresIn: "-1s" }
    );

    const response = await request(app)
      .get("/api/users/me")
      .set("Cookie", `adspulse.token=${expiredToken}`);

    expect(response.status).toBe(401);
    expect(response.body.message).toBe(
      "Invalid or expired authentication token"
    );
  });

  it("should reject a valid JWT signed with the wrong secret", async () => {
    const wrongSecretToken = jwt.sign(
      { userId: "user-123" },
      "different-test-secret"
    );

    const response = await request(app)
      .get("/api/users/me")
      .set("Cookie", `adspulse.token=${wrongSecretToken}`);

    expect(response.status).toBe(401);
  });



  it("should return the profile with a valid authentication cookie", async () => {
    const token = jwt.sign(
      { userId: "user-123" },
      TEST_SECRET,
      { expiresIn: "1d" }
    );

    mocks.userFindUnique.mockResolvedValue({
      id: "user-123",
      email: "test@example.com",
      displayName: "Test User",
      authProvider: "LOCAL",
      createdAt: new Date(),
    });

    const response = await request(app)
      .get("/api/users/me")
      .set("Cookie", `adspulse.token=${token}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.email).toBe("test@example.com");
    expect(mocks.userFindUnique).toHaveBeenCalledOnce();
  });

  it("should accept a valid Bearer token", async () => {
    const token = jwt.sign(
      { userId: "user-123" },
      TEST_SECRET
    );

    mocks.userFindUnique.mockResolvedValue({
      id: "user-123",
      email: "test@example.com",
      displayName: "Test User",
      authProvider: "LOCAL",
      createdAt: new Date(),
    });

    const response = await request(app)
      .get("/api/users/me")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.email).toBe("test@example.com");
  });

  it("should logout successfully and clear the authentication cookie", async () => {
    const token = jwt.sign(
      { userId: "user-123" },
      TEST_SECRET
    );

    const response = await request(app)
      .post("/api/users/logout")
      .set("Cookie", `adspulse.token=${token}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Logout successful");

    const cookies = response.headers["set-cookie"] as unknown as string[];

    expect(
      cookies.some((cookie) =>
        cookie.includes("adspulse.token=") &&
        cookie.includes("Expires=Thu, 01 Jan 1970")
      )
    ).toBe(true);
  });


});
