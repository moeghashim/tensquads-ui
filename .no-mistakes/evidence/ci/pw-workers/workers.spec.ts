import { test, expect } from '@playwright/test';
for (let i = 0; i < 8; i++) {
  test(`disposable runner task ${i}`, async ({}, info) => {
    expect(info.retry).toBe(0);
    console.log(JSON.stringify({ workerIndex: info.workerIndex, parallelIndex: info.parallelIndex, configuredWorkers: info.config.workers, retries: info.project.retries, timeout: info.timeout }));
  });
}
