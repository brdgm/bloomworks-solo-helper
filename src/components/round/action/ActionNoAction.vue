<template>
  <ActionBox :deckCard="deckCard" :instructionTitle="t('rules.action.no-action.title')" :automated="true">
    <span>{{t('botAction.noAction')}}</span>
    <template #instruction>
      <p v-html="t('rules.action.no-action.text')"></p>
      <template v-if="action.fallbackFrom">
        <hr/>
        <p v-html="t('rules.action.no-action.notPossible')"></p>
      </template>
    </template>
  </ActionBox>
  <p v-if="action.fallbackFrom" class="alert alert-warning mt-3" v-html="t('botAction.no-action.notPossible')"></p>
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
