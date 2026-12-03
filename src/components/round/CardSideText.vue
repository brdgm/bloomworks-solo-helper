<template>
  <span v-for="line in lines" :key="line" class="line">{{line}}</span>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'
import { useI18n } from 'vue-i18n'
import { CardSide } from '@/services/Card'
import Action from '@/services/enum/Action'

/**
 * Card text of one side of a Lady Pei card as printed, e.g. "PLANT 2", "DELIVER / FLOOR ?+1", "PRICE HIKE / FLOOR ? L".
 */
export default defineComponent({
  name: 'CardSideText',
  setup() {
    const { t } = useI18n()
    return { t }
  },
  props: {
    side: {
      type: Object as PropType<CardSide>,
      required: true
    }
  },
  computed: {
    lines() : string[] {
      const lines = [this.actionText]
      if (this.side.floorSelection) {
        let selectionText = this.t(`peiCard.floorSelection.${this.side.floorSelection}`)
        if (this.side.windowSelection) {
          const windowSelectionText = this.t(`peiCard.windowSelection.${this.side.windowSelection}`)
          selectionText += ` ${windowSelectionText}`
        }
        lines.push(selectionText)
      }
      return lines
    },
    actionText() : string {
      let text = this.side.action == Action.PLANT && this.side.plantCount && this.side.plantCount > 1
        ? this.t('peiCard.action.plantCount', {count: this.side.plantCount})
        : this.t(`peiCard.action.${this.side.action}`)
      if (this.side.temporary) {
        // text variation selector: show the arrow as text glyph, not as emoji
        text += ' ↪\uFE0E'
      }
      return text
    }
  }
})
</script>

<style lang="scss" scoped>
.line {
  display: block;
}
</style>
