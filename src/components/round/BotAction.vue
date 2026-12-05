<template>
  <div class="actionItem">
    <ActionPass v-if="!action" :deckCard="deckCard"/>
    <component v-else :is="componentName" :deckCard="deckCard" :action="action" v-bind="windowActionProps"/>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'
import { DeckCard } from '@/services/Card'
import { BotActionResult } from '@/services/BotActions'
import Action from '@/services/enum/Action'
import WindowStates from '@/services/WindowStates'
import ActionPlant from './action/ActionPlant.vue'
import ActionWindowBox from './action/ActionWindowBox.vue'
import ActionDelivery from './action/ActionDelivery.vue'
import ActionSale from './action/ActionSale.vue'
import ActionPriceHike from './action/ActionPriceHike.vue'
import ActionNoAction from './action/ActionNoAction.vue'
import ActionTempusFugit from './action/ActionTempusFugit.vue'
import ActionPass from './action/ActionPass.vue'

/**
 * Shows Lady Pei's resolved action of the drawn card, or her pass if no action is given.
 */
export default defineComponent({
  name: 'BotAction',
  components: {
    ActionPlant,
    ActionWindowBox,
    ActionDelivery,
    ActionSale,
    ActionPriceHike,
    ActionNoAction,
    ActionTempusFugit,
    ActionPass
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
      type: Object as PropType<BotActionResult>,
      required: false
    }
  },
  computed: {
    windowActionProps() : { windowStates?: WindowStates } {
      return this.action?.action === Action.DELIVERY || this.action?.action === Action.WINDOW_BOX
        ? { windowStates: this.windowStates }
        : {}
    },
    componentName() : string {
      return `action-${this.action?.action}`
    }
  }
})
</script>

<style lang="scss" scoped>
.actionItem {
  display: flow-root;
  margin-top: 1.5rem;
  max-width: 22rem;
}
</style>
