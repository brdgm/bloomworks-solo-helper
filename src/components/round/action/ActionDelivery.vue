<template>
  <ActionBox :deckCard="deckCard" :instructionTitle="t('rules.action.delivery.title')">
    <WindowLocation :floor="action.floor" :windowSelection="action.windowSelection"/>
    <span class="flowers">
      <FlowerIcon v-for="(flower, index) in action.flowers" :key="index" :flower="flower" class="flowerIcon"/>
    </span>
    <span>{{t('botAction.delivery.matches', {count: action.matchCount})}}</span>
    <span class="vp">{{t('botAction.vp', {vp: action.vp})}}</span>
    <span v-if="action.billboardFloor" class="fw-bold">{{t('botAction.delivery.billboardTarget', {floor: action.billboardFloor})}}</span>
    <template #instruction>
      <WindowLocation :floor="action.floor" :windowSelection="action.windowSelection"/>
      <p class="mt-3" v-html="t('botAction.delivery.instruction')"></p>
      <p v-if="action.billboardFloor" v-html="t('botAction.delivery.billboard', {floor: action.billboardFloor})"></p>
      <p v-html="t('rules.action.delivery.noFlowers')"></p>
      <p v-html="t('rules.general.scoringManagedByApp')"></p>
    </template>
  </ActionBox>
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
