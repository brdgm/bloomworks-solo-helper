<template>
  <ActionBox :deckCard="deckCard" :instructionTitle="t('rules.action.no-action.title')" :automated="true">
    <span>{{t('botAction.noAction')}}</span>
    <template #instruction>
      <p v-html="t('rules.action.no-action.text')"></p>
      <p v-html="t('rules.general.noBoardAction')"></p>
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
  name: 'ActionNoAction',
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
