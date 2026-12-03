<template>
  <span class="windowLocation">{{text}}</span>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'
import { useI18n } from 'vue-i18n'
import WindowSelection from '@/services/enum/WindowSelection'
import { TOP_FLOOR } from '@/services/WindowStates'

/**
 * Floor and window column of a window on the apartment board.
 */
export default defineComponent({
  name: 'WindowLocation',
  setup() {
    const { t } = useI18n()
    return { t }
  },
  props: {
    floor: {
      type: Number,
      required: true
    },
    windowSelection: {
      type: String as PropType<WindowSelection>,
      required: true
    }
  },
  computed: {
    text() : string {
      if (this.floor >= TOP_FLOOR) {
        return this.t('botAction.window.topFloor', {floor: this.floor})
      }
      const windowText = this.t(`botAction.window.${this.windowSelection}`)
      return this.t('botAction.window.floorWindow', {floor: this.floor, window: windowText})
    }
  }
})
</script>

<style lang="scss" scoped>
.windowLocation {
  display: block;
  font-weight: bold;
}
</style>
