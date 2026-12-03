<template>
  <ActionBox :deckCard="deckCard" :instructionTitle="t('rules.action.delivery.title')">
    <WindowLocation :floor="action.floor" :windowSelection="action.windowSelection"/>
    <span class="flowers">
      <FlowerIcon v-for="(flower, index) in action.flowers" :key="index" :flower="flower" class="flowerIcon"/>
    </span>
    <span class="instruction" v-html="t('botAction.delivery.instruction')"></span>
    <span>{{t('botAction.delivery.matches', {count: action.matchCount})}}</span>
    <span class="vp">{{t('botAction.vp', {vp: action.vp})}}</span>
    <template #instruction>
      <p v-html="t('rules.action.delivery.note')"></p>
      <p v-html="t('rules.action.delivery.vp')"></p>
      <p v-html="t('rules.action.delivery.openWindow')"></p>
      <ul>
        <li v-html="t('rules.action.delivery.floorSelection')"></li>
        <li v-html="t('rules.action.delivery.maxVP')"></li>
      </ul>
      <p v-html="t('rules.action.delivery.marker')"></p>
      <p v-html="t('rules.action.delivery.billboard')"></p>
      <p v-html="t('rules.general.floors')"></p>
    </template>
  </ActionBox>
  <p v-if="action.billboardFloor" class="alert alert-warning mt-3" v-html="t('botAction.delivery.billboard', {floor: action.billboardFloor})"></p>
  <p v-if="action.fallbackFrom" class="alert alert-warning mt-3" v-html="t('botAction.delivery.fallback')"></p>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'
import { useI18n } from 'vue-i18n'
import { DeckCard } from '@/services/Card'
import { DeliveryActionResult } from '@/services/BotActions'
import ActionBox from '../ActionBox.vue'
import WindowLocation from '../WindowLocation.vue'
import FlowerIcon from '@/components/structure/FlowerIcon.vue'

export default defineComponent({
  name: 'ActionDelivery',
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
      type: Object as PropType<DeliveryActionResult>,
      required: true
    }
  }
})
</script>

<style lang="scss" scoped>
.flowers {
  display: flex;
  gap: 0.2rem;
}
.flowerIcon {
  width: 1.75rem;
}
.vp {
  font-weight: bold;
}
</style>
