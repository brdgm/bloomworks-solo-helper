<template>
  <ActionBox :deckCard="deckCard" :instructionTitle="t('rules.action.delivery.title')">
    <BotWindowPlacement :floor="action.floor" :windowSelection="action.windowSelection" :windowStates="windowStates"/>
    <span class="fw-bold">{{t('botAction.vp', {vp: action.vp})}}</span>
    <span v-if="action.billboardFloor" class="fw-bold">{{t('botAction.delivery.billboardTarget', {floor: action.billboardFloor})}}</span>
    <template #instruction>
      <BotWindowPlacement :floor="action.floor" :windowSelection="action.windowSelection" :windowStates="windowStates"/>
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
import BotWindowPlacement from '../BotWindowPlacement.vue'
import WindowStates from '@/services/WindowStates'

export default defineComponent({
  name: 'ActionDelivery',
  components: {
    ActionBox,
    BotWindowPlacement
  },
  setup() {
    const { t } = useI18n()
    return { t }
  },
  props: {
    windowStates: {
      type: Object as PropType<WindowStates>,
      required: true
    },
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
