import Job from './enum/Job'

/**
 * Player job (J01-J13) with the information which game phases the job affects
 * (for reminders at setup and in the job phase).
 */
export interface JobInfo {
  job: Job
  id: string
  /** job has an effect during setup */
  setupEffect?: boolean
  /** job has an effect in the job phase (incl. turning a job card used last round right side up) */
  jobPhaseEffect?: boolean
}

const jobs : JobInfo[] = [
  { job: Job.STAR, id: 'J01' },
  { job: Job.WINDOW_WASHER, id: 'J02' },
  { job: Job.BARTENDER, id: 'J03', setupEffect: true },
  { job: Job.WEDDING_PLANNER, id: 'J04' },
  { job: Job.DJ, id: 'J05', jobPhaseEffect: true },
  { job: Job.STOCK_TRADER, id: 'J06', jobPhaseEffect: true },
  { job: Job.YOGA_TEACHER, id: 'J07', jobPhaseEffect: true },
  { job: Job.DENTIST, id: 'J08', jobPhaseEffect: true },
  { job: Job.MAGICIAN, id: 'J09', jobPhaseEffect: true },
  { job: Job.GALLERIST, id: 'J10', jobPhaseEffect: true },
  { job: Job.NUTRITIONIST, id: 'J11' },
  { job: Job.BIKE_MESSENGER, id: 'J12' },
  { job: Job.SILVERSPOON, id: 'J13', setupEffect: true }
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
   * Get all jobs
   */
  getAll() : JobInfo[] {
    return jobs
  }

}
