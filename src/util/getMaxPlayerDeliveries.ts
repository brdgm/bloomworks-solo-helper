import Job from '@/services/enum/Job'

/**
 * Gets the max. number of deliveries the player may make in one Make a Flower Delivery action:
 * 2 for the Bike Messenger job, otherwise 1.
 * @param job Player job (undefined = no job)
 */
export default function getMaxPlayerDeliveries(job?: Job) : number {
  return job == Job.BIKE_MESSENGER ? 2 : 1
}
