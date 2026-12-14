import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'enlace-agenda-cuidadora',
    compatibilityDate: '2026-12-08',
    domains: ['planner.redenlace.cl'],
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
    assets: {
      notFoundHandling: 'single-page-application',
    },
  },
});
