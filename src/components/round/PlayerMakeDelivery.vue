<template>
  <div class="mt-4">
    <p v-if="deliveries.length > 0" class="alert alert-info" v-html="t('roundTurnPlayer.playerMakeDelivery.secondDelivery')"></p>
    <p class="small text-muted mb-2" v-html="t('roundTurnPlayer.playerMakeDelivery.markerPositions')"/>

    <div v-for="floor in floorNumbers" :key="floor" class="floor mb-3">
      <h5>{{t('roundTurnPlayer.playerMakeDelivery.floor', {floor})}}</h5>
      <div class="floor-windows">
        <div v-for="window in getWindowSelections(floor)" :key="window" class="window-box border rounded p-2">
          <div class="flex-grow-1">
            <div class="window-panes">
              <div v-for="(pane, i) in getWindowPanes(floor, window)" :key="i"
                  class="window-pane" :class="{ blocked: pane.blocked }"
                  :aria-label="pane.blocked ? t('roundTurnPlayer.playerMakeDelivery.blocked') : pane.player
                    ? t(`player.${pane.player}`) : t('roundTurnPlayer.playerMakeDelivery.empty')">
                <PlayerColorIcon v-if="pane.player" :player="pane.player" class="player-icon" aria-hidden="true"/>
              </div>
            </div>
            <div v-if="getDisplayFlowers(floor, window).length > 0" class="icon-row flowers">
              <FlowerIcon v-for="(flower, i) in getDisplayFlowers(floor, window)" :key="'f'+i" :flower="flower" class="flower-icon"/>
            </div>
          </div>
          <div v-if="canDeliver(floor, window)" class="mt-2">
            <button type="button" class="btn btn-outline-primary btn-sm" @click="deliverHere(floor, window)">
              {{t('roundTurnPlayer.playerMakeDelivery.deliverHere')}}
            </button>
          </div>
        </div>
      </div>
    </div>

    <ModalDialog :id="modalId" :title="t('roundTurnPlayer.playerMakeDelivery.selectFlowersTitle')">
      <template #body>
        <p class="small mb-1" v-html="t('roundTurnPlayer.playerMakeDelivery.selectFlowers', {count: selectingFloor ?? 0})"/>
        <FlowerSelection v-model="selectedFlowers" :max="selectingFloor ?? 0"/>
        <p v-if="!isArrangementAvailable" class="alert alert-warning mt-2 mb-0" v-html="t('roundTurnPlayer.playerMakeDelivery.arrangementNotAvailable')"/>
      </template>
      <template #footer>
        <button type="button" :disabled="!isSelectionValid" data-bs-dismiss="modal"
            class="btn btn-primary" @click="confirmDelivery">
          {{t('action.ok')}}
        </button>
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
          {{t('action.cancel')}}
        </button>
      </template>
    </ModalDialog>

    <button v-if="deliveries.length > 0" type="button" class="btn btn-primary btn-lg me-2" @click="finish">
      {{t('roundTurnPlayer.playerMakeDelivery.finishTurn')}}
    </button>
    <button type="button" class="btn btn-secondary" :class="deliveries.length > 0 ? 'btn-lg' : 'btn-sm mt-2'" @click="cancel">
      {{t('action.cancel')}}
    </button>
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import WindowStates, { Delivery, TOP_FLOOR } from '@/services/WindowStates'
import WindowSelection from '@/services/enum/WindowSelection'
import Flower from '@/services/enum/Flower'
import Player from '@/services/enum/Player'
import FlowerIcon from '@/components/structure/FlowerIcon.vue'
import PlayerColorIcon from '@/components/structure/PlayerColorIcon.vue'
import FlowerSelection from '@/components/structure/FlowerSelection.vue'
import ModalDialog from '@brdgm/brdgm-commons/src/components/structure/ModalDialog.vue'
import showModal from '@brdgm/brdgm-commons/src/util/modal/showModal'

/**
 * Select the window(s) for the player's delivery. With more than 1 delivery per action (Bike Messenger),
 * the player may finish the turn after the 1st delivery or make a 2nd one.
 * The deliveries are only emitted, the windows are not changed by this component.
 */
export default defineComponent({
  name: 'PlayerMakeDelivery',
  components: {
    FlowerIcon,
    PlayerColorIcon,
    FlowerSelection,
    ModalDialog
  },
  emits: {
    deliver: (_deliveries: Delivery[]) => true,
    cancel: () => true
  },
  props: {
    windowStates: {
      type: Object as PropType<WindowStates>,
      required: true
    },
    maxDeliveries: {
      type: Number,
      default: 1
    }
  },
  setup() {
    const { t } = useI18n()
    const modalId = `modal-${useId()}`
    return { t, modalId }
  },
  data() {
    return {
      deliveries: [] as Delivery[],
      selectingFloor: undefined as number|undefined,
      selectingWindow: undefined as WindowSelection|undefined,
      selectedFlowers: [] as Flower[]
    }
  },
  computed: {
    floorNumbers() : number[] {
      const floors = []
      for (let floor = TOP_FLOOR; floor >= 1; floor--) {
        floors.push(floor)
      }
      return floors
    },
    previewWindowStates() : WindowStates {
      const preview = WindowStates.fromPersistence(this.windowStates.toPersistence())
      for (const delivery of this.deliveries) {
        preview.deliver(Player.PLAYER, delivery)
      }
      return preview
    },
    isArrangementAvailable() : boolean {
      if (this.selectingFloor === undefined || this.selectedFlowers.length !== this.selectingFloor) {
        return true
      }
      return this.previewWindowStates.isArrangementAvailable(this.selectingFloor, this.selectedFlowers)
    },
    isSelectionValid() : boolean {
      return this.selectedFlowers.length === this.selectingFloor && this.isArrangementAvailable
    }
  },
  methods: {
    getWindowSelections(floor: number) : WindowSelection[] {
      return WindowStates.getWindowSelections(floor)
    },
    getDisplayFlowers(floor: number, windowSelection: WindowSelection) : Flower[] {
      return this.previewWindowStates.getWindowState(floor, windowSelection)?.flowers ?? []
    },
    getWindowPanes(floor: number, windowSelection: WindowSelection) : { blocked: boolean, player?: Player }[] {
      const deliveries = this.previewWindowStates.getWindowState(floor, windowSelection)?.deliveries ?? []
      let deliveryIndex = 0
      return [0, 1, 2, 3].map(index => {
        const blocked = floor < TOP_FLOOR && (
          (windowSelection === WindowSelection.LEFT && index >= 2)
          || (windowSelection === WindowSelection.MIDDLE && index === 1)
          || (windowSelection === WindowSelection.RIGHT && index === 0)
        )
        return { blocked, player: blocked ? undefined : deliveries[deliveryIndex++] }
      })
    },
    getFreeSpaces(floor: number, windowSelection: WindowSelection) : number {
      return this.previewWindowStates.getFreeSpaces(floor, windowSelection)
    },
    canDeliver(floor: number, windowSelection: WindowSelection) : boolean {
      return this.getFreeSpaces(floor, windowSelection) > 0
    },
    deliverHere(floor: number, windowSelection: WindowSelection) : void {
      if (this.previewWindowStates.getWindowState(floor, windowSelection)) {
        this.addDelivery({ floor, windowSelection })
      }
      else {
        this.selectingFloor = floor
        this.selectingWindow = windowSelection
        this.selectedFlowers = []
        showModal(this.modalId)
      }
    },
    confirmDelivery() : void {
      if (this.selectingFloor === undefined || this.selectingWindow === undefined) {
        return
      }
      this.addDelivery({ floor: this.selectingFloor, windowSelection: this.selectingWindow, flowers: [...this.selectedFlowers] })
    },
    addDelivery(delivery: Delivery) : void {
      this.deliveries = [...this.deliveries, delivery]
      if (this.deliveries.length >= this.maxDeliveries) {
        this.finish()
      }
    },
    finish() : void {
      this.$emit('deliver', this.deliveries)
    },
    cancel() : void {
      this.deliveries = []
      this.$emit('cancel')
    }
  }
})
</script>

<style lang="scss" scoped>
.floor-windows {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}
.window-box {
  display: flex;
  flex-direction: column;
  width: 7rem;
}
.window-panes {
  display: grid;
  grid-template-columns: repeat(2, 1.65rem);
  gap: 0.1rem;
  margin-bottom: 0.3rem;
}
.window-pane {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.65rem;
  height: 1.65rem;
  border: 1px solid #888;
  background: #f8f9fa;
}
.window-pane.blocked {
  background: repeating-linear-gradient(45deg, #adb5bd, #adb5bd 3px, #e9ecef 3px, #e9ecef 6px);
}
.icon-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}
.flowers {
  gap: 0.1rem;
}
.flower-icon {
  width: 1.25rem;
}
.player-icon {
  width: 1rem;
}
</style>
