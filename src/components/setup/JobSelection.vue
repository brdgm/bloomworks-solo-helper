<template>
  <h3 class="mt-4 mb-3">{{t('setup.job.title')}}</h3>

  <div class="row">
    <div class="col-auto">
      <label for="jobSelection" class="form-label">{{t('setup.job.select')}}</label>
      <select class="form-select" id="jobSelection" v-model="job">
        <option :value="undefined">{{t('setup.job.noJob')}}</option>
        <option v-for="jobInfo in jobs" :key="jobInfo.job" :value="jobInfo.job">
          {{jobInfo.id}} {{t(`job.${jobInfo.job}`)}}
        </option>
      </select>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { useI18n } from 'vue-i18n'
import { useStateStore } from '@/store/state'
import Job from '@/services/enum/Job'
import Jobs, { JobInfo } from '@/services/Jobs'

export default defineComponent({
  name: 'JobSelection',
  setup() {
    const { t } = useI18n()
    const state = useStateStore()
    return { t, state }
  },
  computed: {
    jobs() : JobInfo[] {
      return Jobs.getAll()
    },
    job: {
      get() : Job|undefined {
        return this.state.setup.job
      },
      set(value: Job|undefined) {
        this.state.setup.job = value
      }
    }
  }
})
</script>
