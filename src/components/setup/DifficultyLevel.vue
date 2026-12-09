<template>
  <h3 class="mt-4 mb-3">{{t('setup.difficultyLevel.title')}}</h3>

  <div class="row">
    <div class="col-3 col-sm-2 col-md-1 text-end">
      <label for="difficultyLevel" class="form-label">{{t('setup.difficultyLevel.easy')}}</label>
    </div>
    <div class="col-6 col-sm-8 col-md-5">
      <input type="range" class="form-range" :min="minLevel" :max="maxLevel" id="difficultyLevel" v-model.number="difficultyLevel">
    </div>
    <div class="col-3 col-sm-2 col-md-1">
      <label for="difficultyLevel" class="form-label">{{t('setup.difficultyLevel.hard')}}</label>
    </div>
  </div>
  <div class="row">
    <div class="col-6 offset-3 col-sm-8 offset-sm-2 col-md-5 offset-md-1">
      <i>{{t(`difficultyLevel.${difficultyLevel}`)}}</i>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { useI18n } from 'vue-i18n'
import { useStateStore } from '@/store/state'
import DifficultyLevel from '@/services/enum/DifficultyLevel'

export default defineComponent({
  name: 'DifficultyLevel',
  setup() {
    const { t } = useI18n()
    const state = useStateStore()
    return { t, state }
  },
  computed: {
    minLevel() : number {
      return DifficultyLevel.LEVEL_1
    },
    maxLevel() : number {
      return DifficultyLevel.LEVEL_3
    },
    difficultyLevel: {
      get() : DifficultyLevel {
        return this.state.setup.difficultyLevel
      },
      set(value: DifficultyLevel) {
        this.state.setup.difficultyLevel = value
      }
    }
  }
})
</script>
