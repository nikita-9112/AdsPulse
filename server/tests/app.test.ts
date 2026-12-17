
import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("Express App Integration Tests", () => {
  it("should return 200 for the health endpoint", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: "AdsPulse API is running!",
    });
  });

  it("should return 404 for an unknown API route", async () => {
    const response = await request(app).get("/api/unknown-route");

    expect(response.status).toBe(404);
  });
});
