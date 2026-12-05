<template>
  <ActionBox :deckCard="deckCard" :instructionTitle="t('rules.action.window-box.title')">
    <BotWindowPlacement :floor="action.floor" :windowSelection="action.windowSelection"
        :windowStates="windowStates" placeFlowers/>
    <span class="fw-bold">{{t('botAction.vp', {vp: action.vp})}}</span>
    <template #instruction>
      <BotWindowPlacement :floor="action.floor" :windowSelection="action.windowSelection"
          :windowStates="windowStates" placeFlowers/>
      <p class="mt-3" v-html="t(markerInstructionKey)"></p>
      <p v-html="t('rules.general.scoringManagedByApp')"></p>
    </template>
  </ActionBox>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'
import { useI18n } from 'vue-i18n'
import { DeckCard } from '@/services/Card'
import { WindowBoxActionResult } from '@/services/BotActions'
import WindowSelection from '@/services/enum/WindowSelection'
import ActionBox from '../ActionBox.vue'
import BotWindowPlacement from '../BotWindowPlacement.vue'
import WindowStates from '@/services/WindowStates'

export default defineComponent({
  name: 'ActionWindowBox',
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
      type: Object as PropType<WindowBoxActionResult>,
      required: true
    }
  },
  computed: {
    markerInstructionKey() : string {
      return this.action.windowSelection == WindowSelection.RIGHT
        ? 'botAction.window-box.instructionTopRight'
        : 'botAction.window-box.instructionTopLeft'
    }
  }
})
</script>
