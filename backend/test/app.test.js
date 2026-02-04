import request from "supertest";
import app from "../src/app.js";

// ✅ Test 1 — Root route should return welcome message
describe("GET /", () => {
  it("responds with the welcome JSON", async () => {
    const res = await request(app).get("/");
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ message: "WebCodeX 🦄🌈✨👋🌎🌍🌏✨🌈🦄" });
  });
});

// ✅ Test 2 — API base route should return greeting
describe("GET /api/v1", () => {
  it("responds with API greeting", async () => {
    const res = await request(app).get("/api/v1");
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ message: "API - WebCodeX Task Manager" });
  });

  it("returns a JSON object with a message key", async () => {
    const res = await request(app).get("/api/v1");
    expect(res.headers["content-type"]).toMatch(/application\/json/);
    expect(Object.keys(res.body)).toContain("message");
  });
});

// ✅ Test 3 — Emoji route basic checks
describe("GET /api/v1/emojis", () => {
  it("responds with an array of emojis", async () => {
    const res = await request(app).get("/api/v1/emojis");
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it("returns exactly three emojis", async () => {
    const res = await request(app).get("/api/v1/emojis");
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(3);
  });

  it("does not allow POST requests", async () => {
    const res = await request(app).post("/api/v1/emojis").send({});
    expect([404, 405]).toContain(res.statusCode);
  });
});

// ✅ Test 4 — Unknown route should return 404
describe("Unknown route", () => {
  it("returns 404 with a not found message", async () => {
    const res = await request(app).get("/this/route/does/not/exist");
    expect(res.statusCode).toBe(404);
    expect(typeof res.body.message).toBe("string");
  });
});

// ✅ Test 5 — Performance check (optional, quick)
describe("GET / performance", () => {
  it("responds within 200ms", async () => {
    const start = Date.now();
    const res = await request(app).get("/");
    const duration = Date.now() - start;
    expect(res.statusCode).toBe(200);
    expect(duration).toBeLessThan(200);
  });
});
