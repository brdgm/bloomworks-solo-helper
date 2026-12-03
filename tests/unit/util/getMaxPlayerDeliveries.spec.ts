import getMaxPlayerDeliveries from '@/util/getMaxPlayerDeliveries'
import Job from '@/services/enum/Job'
import { expect } from 'chai'

describe('util/getMaxPlayerDeliveries', () => {
  it('max deliveries per job', () => {
    const expected = [
      { job: Job.BIKE_MESSENGER, max: 2 },
      { job: Job.STAR, max: 1 },
      { job: undefined, max: 1 }
    ]
    for (const { job, max } of expected) {
      expect(getMaxPlayerDeliveries(job), `job: ${job}`).to.eq(max)
    }
  })
})
