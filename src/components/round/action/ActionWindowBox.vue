<template>
  <ActionBox :deckCard="deckCard" :instructionTitle="t('rules.action.window-box.title')">
    <WindowLocation :floor="action.floor" :windowSelection="action.windowSelection"/>
    <span class="flowers">
      <FlowerIcon v-for="(flower, index) in action.flowers" :key="index" :flower="flower" class="flowerIcon"/>
    </span>
    <span>{{t(markerSpaceKey)}}</span>
    <span class="vp">{{t('botAction.vp', {vp: action.vp})}}</span>
    <template #instruction>
      <WindowLocation :floor="action.floor" :windowSelection="action.windowSelection"/>
      <div class="flowers mt-3">
        <FlowerIcon v-for="(flower, index) in action.flowers" :key="index" :flower="flower" class="flowerIcon"/>
      </div>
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
import WindowLocation from '../WindowLocation.vue'
import FlowerIcon from '@/components/structure/FlowerIcon.vue'

export default defineComponent({
  name: 'ActionWindowBox',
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
      type: Object as PropType<WindowBoxActionResult>,
      required: true
    }
  },
  computed: {
    markerSpaceKey() : string {
      // top-left space of the right window is boarded up on the 2-player apartment board
      return this.action.windowSelection == WindowSelection.RIGHT
        ? 'botAction.window-box.markerTopRight'
        : 'botAction.window-box.markerTopLeft'
    },
    markerInstructionKey() : string {
      return this.action.windowSelection == WindowSelection.RIGHT
        ? 'botAction.window-box.instructionTopRight'
        : 'botAction.window-box.instructionTopLeft'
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
