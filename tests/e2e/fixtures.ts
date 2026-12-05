import { test as base } from '@playwright/test'

export const test = base.extend<{ blockStatistics: void }>({
  blockStatistics: [async ({ context }, use) => {
    await context.route('https://docs.google.com/forms/**', route => route.fulfill({
      status: 200,
      headers: { 'x-test-stats': 'blocked' }
    }))
    await use()
  }, { auto: true }]
})

export { expect } from '@playwright/test'
