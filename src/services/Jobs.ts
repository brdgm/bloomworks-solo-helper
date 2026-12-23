import Job from './enum/Job'
import findMandatory from '@brdgm/brdgm-commons/src/util/array/findMandatory'

/**
 * Player job (J01-J13) with the information which game phases the job affects
 * (for reminders at setup and in the job phase).
 */
export interface JobInfo {
  job: Job
  id: string
  startingMoney: number
  /** job has an effect during setup */
  setupEffect?: boolean
  /** job has an effect in the job phase (incl. turning a job card used last round right side up) */
  jobPhaseEffect?: boolean
}

const jobs : JobInfo[] = [
  { job: Job.STAR, id: 'J01', startingMoney: 6 },
  { job: Job.WINDOW_WASHER, id: 'J02', startingMoney: 6 },
  { job: Job.BARTENDER, id: 'J03', startingMoney: 6, setupEffect: true },
  { job: Job.WEDDING_PLANNER, id: 'J04', startingMoney: 5 },
  { job: Job.DJ, id: 'J05', startingMoney: 6, jobPhaseEffect: true },
  { job: Job.STOCK_TRADER, id: 'J06', startingMoney: 7, jobPhaseEffect: true },
  { job: Job.YOGA_TEACHER, id: 'J07', startingMoney: 6, jobPhaseEffect: true },
  { job: Job.DENTIST, id: 'J08', startingMoney: 4, jobPhaseEffect: true },
  { job: Job.MAGICIAN, id: 'J09', startingMoney: 8, jobPhaseEffect: true },
  { job: Job.GALLERIST, id: 'J10', startingMoney: 4, jobPhaseEffect: true },
  { job: Job.NUTRITIONIST, id: 'J11', startingMoney: 5 },
  { job: Job.BIKE_MESSENGER, id: 'J12', startingMoney: 4 },
  { job: Job.SILVERSPOON, id: 'J13', startingMoney: 11 }
]

export default {

  /**
   * Get job info
   * @param job Job
   * @returns Job info, undefined for no job
   */
  get(job?: Job) : JobInfo|undefined {
    return jobs.find(item => item.job == job)
  },

  /**
   * Starting money for the selected job, or the No Jobs variant.
   */
  getStartingMoney(job?: Job) : number {
    return job === undefined ? 6 : findMandatory(jobs, item => item.job === job).startingMoney
  },

  /**
   * Get all jobs
   */
  getAll() : JobInfo[] {
    return jobs
  }

}
