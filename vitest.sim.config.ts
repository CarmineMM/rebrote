import { defineConfig } from 'vitest/config';

// Simulacion con bots (T-026): `npm run sim`. Tarda, asi que no va con `npm test`. Con el reporter de siempre: el que vitest pone solo a los
// asistentes de codigo se calla lo que escriben los casos que pasan, y aqui eso es justo lo que se busca (T-118).
export default defineConfig({
  test: { include: ['src/**/*.sim.ts'], testTimeout: 15 * 60 * 1000, reporters: ['default'] },
});
