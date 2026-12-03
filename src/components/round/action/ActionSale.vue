<template>
  <ActionBox :deckCard="deckCard" :instructionTitle="t('rules.action.sale.title')" :automated="true">
    <span class="sale">
      <FlowerIcon :flower="action.flower" class="flowerIcon"/>
      <span class="vp">{{t('botAction.vp', {vp: action.vp})}}</span>
    </span>
    <span v-if="action.marketFull" v-html="t('botAction.sale.marketFull')"></span>
    <template #instruction>
      <p v-html="t('rules.action.sale.text')"></p>
      <p v-html="t('rules.general.tieBreak')"></p>
      <p v-html="t('rules.general.marketManagedByApp')"></p>
    </template>
  </ActionBox>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'
import { useI18n } from 'vue-i18n'
import { DeckCard } from '@/services/Card'
import { SaleActionResult } from '@/services/BotActions'
import ActionBox from '../ActionBox.vue'
import FlowerIcon from '@/components/structure/FlowerIcon.vue'

export default defineComponent({
  name: 'ActionSale',
  components: {
    ActionBox,
    FlowerIcon
  },
  setup() {
    const { t } = useI18n()
    return { t }
  },
  props: {
    deckCard: {
      type: Object as PropType<DeckCard>,
      required: true
    },
    action: {
      type: Object as PropType<SaleActionResult>,
      required: true
    }
  }
})
</script>

<style lang="scss" scoped>
.sale {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.flowerIcon {
  width: 1.75rem;
}
.vp {
  font-weight: bold;
}
</style>
