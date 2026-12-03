import { test, expect } from '@playwright/test';
for (let i = 0; i < 12; i++) {
  test(`synthetic worker task ${i}`, async ({}, info) => {
    console.log(JSON.stringify({ task: i, pid: process.pid, workerIndex: info.workerIndex }));
    await new Promise(resolve => setTimeout(resolve, 150));
    expect(info.retry).toBe(0);
  });
}
