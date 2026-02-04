// backend/src/otel.js

import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';

import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-proto';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-proto';
import { PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';

// OTLP endpoint – in staging this will be http://lgtm:4318
const endpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://lgtm:4318';

// Only send telemetry from "production" (your stage VM)
const isProd = process.env.NODE_ENV === 'production';

const sdk = new NodeSDK({
  traceExporter: isProd
    ? new OTLPTraceExporter({
        url: `${endpoint}/v1/traces`,
      })
    : undefined,

  metricReader: isProd
    ? new PeriodicExportingMetricReader({
        exporter: new OTLPMetricExporter({
          url: `${endpoint}/v1/metrics`,
        }),
        exportIntervalMillis: 10000,
      })
    : undefined,

  instrumentations: [getNodeAutoInstrumentations()],
});

// Allow fully disabling OTEL via env (for local development)
if (process.env.OTEL_SDK_DISABLED !== 'true') {
  sdk.start();
  console.log('✅ OpenTelemetry initialized');
} else {
  console.log('ℹ️ OTEL_SDK_DISABLED=true – telemetry disabled');
}
