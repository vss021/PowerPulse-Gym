import path from 'node:path';
import { createApp } from './app.js';
import { loadConfig } from './config.js';

let config;
try {
  config = loadConfig();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

const app = createApp({
  config,
  clientDir: path.resolve(import.meta.dirname, '../build'),
});

const server = app.listen(config.PORT, (error) => {
  if (error) {
    console.error(`Could not listen on port ${config.PORT}: ${error.code}`);
    process.exit(1);
  }
  console.log(`PowerPulse API listening on port ${server.address().port} (${config.NODE_ENV})`);
});

function shutDown(signal) {
  console.log(`${signal} received, shutting down`);
  server.close(() => process.exit(0));
  server.closeIdleConnections();
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on('SIGTERM', shutDown);
process.on('SIGINT', shutDown);
