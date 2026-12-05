<template>
  <span class="placement">
    <span class="fw-bold">{{t('botAction.window.topFloor', {floor})}}</span>
    <span class="floor-windows">
      <span v-for="window in windows" :key="window.selection" class="window"
          :class="{ inactive: !window.selected }"
          :aria-label="t('botAction.window.floorWindow', {floor, window: t(`botAction.window.${window.selection}`)})">
        <span class="window-panes">
          <span v-for="(pane, index) in window.panes" :key="index" class="window-pane"
              :class="{ blocked: pane.blocked, target: pane.target }"
              :aria-label="pane.target ? t('botWindowPlacement.marker') : pane.blocked
                ? t('roundTurnPlayer.playerMakeDelivery.blocked') : pane.player
                  ? t(`player.${pane.player}`) : t('roundTurnPlayer.playerMakeDelivery.empty')">
            <PlayerColorIcon v-if="pane.player" :player="pane.player" class="player-icon" aria-hidden="true"/>
          </span>
        </span>
        <span class="flower-box" :class="{ target: window.selected && placeFlowers }"
            :aria-label="window.selected && placeFlowers ? t('botWindowPlacement.flowers') : undefined">
          <span v-for="(flower, index) in window.flowers" :key="index" class="flower-pane">
            <FlowerIcon :flower="flower" class="flower-icon"/>
          </span>
        </span>
      </span>
    </span>
    <span v-if="windows.length > 1" class="window-label fw-bold">{{t(`botAction.window.${windowSelection}`)}}</span>
  </span>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue'
import { useI18n } from 'vue-i18n'
import WindowStates from '@/services/WindowStates'
import WindowSelection from '@/services/enum/WindowSelection'
import Flower from '@/services/enum/Flower'
import getWindowPanes, { type WindowPane } from '@/util/getWindowPanes'
import FlowerIcon from '@/components/structure/FlowerIcon.vue'
import PlayerColorIcon from '@/components/structure/PlayerColorIcon.vue'

interface PlacementWindow {
  selection: WindowSelection
  selected: boolean
  flowers: Flower[]
  panes: (WindowPane & { target: boolean })[]
}

export default defineComponent({
  name: 'BotWindowPlacement',
  components: {
    FlowerIcon,
    PlayerColorIcon
  },
  props: {
    floor: {
      type: Number,
      required: true
    },
    windowSelection: {
      type: String as PropType<WindowSelection>,
      required: true
    },
    windowStates: {
      type: Object as PropType<WindowStates>,
      required: true
    },
    placeFlowers: {
      type: Boolean,
      default: false
    }
  },
  setup() {
    const { t } = useI18n()
    return { t }
  },
  computed: {
    windows() : PlacementWindow[] {
      return WindowStates.getWindowSelections(this.floor).map(selection => {
        const state = this.windowStates.getWindowState(this.floor, selection)
        const deliveries = state?.deliveries ?? []
        const selected = selection === this.windowSelection
        return {
          selection,
          selected,
          flowers: state?.flowers ?? [],
          panes: getWindowPanes(this.floor, selection, deliveries).map(pane => ({
            ...pane,
            target: selected && !pane.blocked && pane.deliveryIndex === deliveries.length - 1
          }))
        }
      })
    }
  }
})
</script>

<style lang="scss" scoped>
.placement {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: 100%;
  container-type: inline-size;
}
.floor-windows {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
}
.window {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  flex: 0 0 5.5rem;
  padding: 0.5rem 0.2rem;
  border: 1px solid #888;
  border-radius: 0.25rem;
  background: #fff;
}
.inactive {
  filter: grayscale(1);
  opacity: 0.35;
}
.window-label {
  display: none;
}
@container (width < 17.5rem) {
  .inactive {
    display: none;
  }
  .window-label {
    display: block;
    text-align: center;
  }
}
.window-panes {
  display: grid;
  grid-template-columns: repeat(2, 1.65rem);
  gap: 0.15rem;
}
.window-pane {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 1.65rem;
  border: 1px solid #888;
  background: #f8f9fa;
}
.blocked {
  background: repeating-linear-gradient(45deg, #adb5bd, #adb5bd 3px, #e9ecef 3px, #e9ecef 6px);
}
.flower-box {
  display: flex;
  width: 100%;
  min-height: 1.5rem;
  border: 1px solid #888;
}
.flower-pane {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  min-width: 0;
  & + & {
    border-left: 1px solid #aaa;
  }
}
.target {
  outline: 2px solid #b45309;
  outline-offset: 1px;
  background-color: #ffe0a3;
}
.player-icon {
  width: 1.1rem;
}
.flower-icon {
  width: 100%;
  max-width: 1.25rem;
}
</style>
