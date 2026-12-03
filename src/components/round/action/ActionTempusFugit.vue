<template>
  <ActionBox :deckCard="deckCard" :instructionTitle="t('rules.action.tempus-fugit.title')" :automated="true">
    <span>{{t('botAction.tempus-fugit.discarded')}}</span>
    <template #instruction>
      <p v-html="t('rules.action.tempus-fugit.text')"></p>
      <p v-html="t('rules.action.tempus-fugit.managedByApp')"></p>
    </template>
  </ActionBox>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'
import { useI18n } from 'vue-i18n'
import { DeckCard } from '@/services/Card'
import { OtherActionResult } from '@/services/BotActions'
import ActionBox from '../ActionBox.vue'

export default defineComponent({
  name: 'ActionTempusFugit',
  components: {
    ActionBox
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
      type: Object as PropType<OtherActionResult>,
      required: true
    }
  }
})
</script>
