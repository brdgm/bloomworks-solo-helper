<template>
  <ActionBox :deckCard="deckCard" :instructionTitle="t('rules.pass.title')" :automated="true">
    <span class="pass">{{t('botAction.pass')}}</span>
    <template #instruction>
      <p v-html="t('rules.pass.managedByApp')"></p>
      <p v-html="t('rules.general.noBoardAction')"></p>
    </template>
  </ActionBox>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'
import { useI18n } from 'vue-i18n'
import { DeckCard } from '@/services/Card'
import ActionBox from '../ActionBox.vue'

export default defineComponent({
  name: 'ActionPass',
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
    }
  }
})
</script>

<style lang="scss" scoped>
.pass {
  font-weight: bold;
}
</style>
