// backend/src/app.js

import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import pool from './db.js';

import api from "./api/index.js";

import * as middlewares from "./middlewares.js";

// --- OpenTelemetry Imports ---
import { trace, SpanStatusCode } from "@opentelemetry/api";
import { logs } from "@opentelemetry/api-logs";
import { metrics } from "@opentelemetry/api";
// -----------------------------

const SERVICE_NAME = process.env.OTEL_SERVICE_NAME || "webcodex-backend";
const tracer = trace.getTracer(SERVICE_NAME);
// Logs are not automatically captured by instrumentation, so we use the API
const logger = logs.getLogger(SERVICE_NAME);
const meter = metrics.getMeter(SERVICE_NAME);

// Custom Metrics: Track the health check duration and the intentional crash count
const readinessHistogram = meter.createHistogram("app.readiness.duration_ms", {
  description: "Execution time of readiness DB check in milliseconds",
});
const crashCounter = meter.createCounter("app.crash.trigger.count", {
  description: "Number of times the /crash route was triggered",
});
// -----------------------------

const app = express();

app.use(morgan("dev"));
app.use(helmet());
app.use(cors());
app.use(express.json());

// --- Middleware: Basic request logging (overrides morgan when logging to Loki) ---
// We can still use morgan, but these custom logs provide structured data
app.use((req, _res, next) => {
    logger.emit({
        body: "HTTP request received",
        attributes: {
            event: "http_request",
            method: req.method,
            url: req.originalUrl || req.url,
            // OTel auto-instrumentation will add 'trace_id' and 'span_id' for correlation
        },
    });
    next();
});
// -----------------------------

app.get("/", (_req, res) => {
	res.json({
		message: "WebCodeX 🦄🌈✨👋🌎🌍🌏✨🌈🦄",
	});
});


// Health check — liveness probe
app.get('/health', (_req, res) => {
  logger.emit({
    body: "Liveness check OK",
    attributes: { event: "liveness_ok", route: "/health" },
  });
  res.status(200).json({ status: 'OK', message: 'Backend is alive' });
});

app.get("/ready", async (req, res) => {
  const start = Date.now();

  // Create a custom trace span around the critical DB check
  await tracer.startActiveSpan("route.ready.db_check", async (span) => {
    try {
      // Simple query to check if DB is reachable
      await pool.query("SELECT 1");

      const dur = Date.now() - start;
      readinessHistogram.record(dur, { result: "ok" }); // Record metric
      logger.emit({
        body: "Readiness DB check succeeded",
        attributes: { event: "readiness_ok", route: "/ready", duration_ms: dur },
      });

      res.status(200).json({ status: "READY", message: "Database reachable" });
      span.setStatus({ code: SpanStatusCode.OK });

    } catch (err) {
      const dur = Date.now() - start;
      readinessHistogram.record(dur, { result: "error" }); // Record error metric
      console.error("DB readiness check failed:", err.message);

      logger.emit({
        body: "Readiness DB check failed",
        attributes: { event: "readiness_fail", route: "/ready", error: err?.message },
      });

      res.status(503).json({ status: "UNREADY", message: "Database unreachable" });
      span.recordException(err); // Record error in trace span
      span.setStatus({ code: SpanStatusCode.ERROR, message: err?.message || "DB check failed" });

    } finally {
      span.end(); // End the trace span
    }
  });
});

// Intentional crash route for testing restart policy
app.get('/crash', (req, res) => {
  crashCounter.add(1, { route: "/crash", method: "GET" }); // Increment crash counter

  tracer.startActiveSpan("route.crash", (span) => {
    logger.emit({
      body: "Simulating crash via /crash",
      attributes: { event: "crash_triggered", route: "/crash" },
    });

    res.status(200).send('💥 Crashing now...');

    span.setStatus({ code: SpanStatusCode.ERROR, message: "Intentional crash" });
    span.end();

    // Exit with code 1 (crash)
    setTimeout(() => process.exit(1), 300);
  });
});

app.use("/api/v1", api);

app.use(middlewares.notFound);
app.use(middlewares.errorHandler);

export default app;
