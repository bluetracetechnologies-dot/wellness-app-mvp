import { createApp } from './app.js';
import { config } from './config.js';
import { store } from './lib/store.js';

async function main() {
  await store.load(); // ensure data file + seed exist on boot
  const app = createApp();
  app.listen(config.port, () => {
    // eslint-disable-next-line no-console
    console.log(`Wellness API listening on http://localhost:${config.port}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start server:', err);
  process.exit(1);
});
