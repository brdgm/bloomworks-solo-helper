<template>
  <ActionBox :deckCard="deckCard" :instructionTitle="t('rules.action.price-hike.title')" :automated="true">
    <template v-if="action.floor && action.windowSelection">
      <WindowLocation :floor="action.floor" :windowSelection="action.windowSelection"/>
      <span>{{t('botAction.price-hike.pricesIncreased')}}</span>
      <span class="flowers">
        <FlowerIcon v-for="(flower, index) in action.flowers" :key="index" :flower="flower" class="flowerIcon"/>
      </span>
    </template>
    <span v-else>{{t('botAction.noAction')}}</span>
    <template #instruction>
      <p v-html="t('rules.action.price-hike.floor')"></p>
      <p v-html="t('rules.action.price-hike.windowBox')"></p>
      <p v-html="t('rules.action.price-hike.noWindowBox')"></p>
      <p v-html="t('rules.general.floors')"></p>
      <p v-html="t('rules.general.marketManagedByApp')"></p>
    </template>
  </ActionBox>
  <p v-if="!action.floor" class="alert alert-warning mt-3" v-html="t('botAction.price-hike.noWindowBox')"></p>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'
import { useI18n } from 'vue-i18n'
import { DeckCard } from '@/services/Card'
import { PriceHikeActionResult } from '@/services/BotActions'
import ActionBox from '../ActionBox.vue'
import WindowLocation from '../WindowLocation.vue'
import FlowerIcon from '@/components/structure/FlowerIcon.vue'

export default defineComponent({
  name: 'ActionPriceHike',
  components: {
    ActionBox,
    WindowLocation,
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
      type: Object as PropType<PriceHikeActionResult>,
      required: true
    }
  }
})
</script>

<style lang="scss" scoped>
.flowers {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.2rem;
}
.flowerIcon {
  width: 1.75rem;
}
</style>
