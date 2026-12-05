<template>
  <div class="mt-4">
    <p v-if="deliveries.length > 0" class="alert alert-info" v-html="t('roundTurnPlayer.playerMakeDelivery.secondDelivery')"></p>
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

    <ModalDialog :id="modalId" data-bs-backdrop="static" data-bs-keyboard="false">
      <template #header>
        <h5 class="modal-title">{{t(pendingDelivery ? 'roundTurnPlayer.playerMakeDelivery.rewardsTitle' : 'roundTurnPlayer.playerMakeDelivery.selectFlowersTitle')}}</h5>
      </template>
      <template #body>
        <template v-if="pendingDelivery">
          <ol class="mb-0">
            <li v-html="t('roundTurnPlayer.playerMakeDelivery.scoreVP', {vp: deliveryVP})"/>
            <li>
              <span>{{t('roundTurnPlayer.playerMakeDelivery.gainExpertise')}}</span>
              <FlowerIcon v-for="flower in deliveryFlowers" :key="flower" :flower="flower" class="expertise-icon ms-1"/>
            </li>
            <li v-html="t('roundTurnPlayer.playerMakeDelivery.gainWindowBonus')"/>
          </ol>
        </template>
        <template v-else>
          <p class="small mb-1" v-html="t('roundTurnPlayer.playerMakeDelivery.selectFlowers', {count: selectingFloor ?? 0})"/>
          <FlowerSelection v-model="selectedFlowers" :max="selectingFloor ?? 0"/>
          <p v-if="!isArrangementAvailable" class="alert alert-warning mt-2 mb-0" v-html="t('roundTurnPlayer.playerMakeDelivery.arrangementNotAvailable')"/>
        </template>
      </template>
      <template #footer>
        <button v-if="pendingDelivery" type="button" class="btn btn-primary" data-bs-dismiss="modal" @click="acknowledgeDelivery">
          {{t('action.ok')}}
        </button>
        <template v-else>
          <button type="button" :disabled="!isSelectionValid" class="btn btn-primary" @click="confirmDelivery">
            {{t('action.ok')}}
          </button>
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
            {{t('action.cancel')}}
          </button>
        </template>
      </template>
    </ModalDialog>

    <button v-if="deliveries.length > 0" type="button" class="btn btn-primary btn-lg me-2" @click="finish">
      {{t('roundTurnPlayer.playerMakeDelivery.finishDelivery')}}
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
import getWindowPanes, { type WindowPane } from '@/util/getWindowPanes'
import getWindowPaneVP from '@/util/getWindowPaneVP'
import getFlowerDeliveryVP from '@/util/getFlowerDeliveryVP'

/**
 * Select the window(s) for the player's delivery. With more than 1 delivery per action (Bike Messenger),
 * the player may finish delivering after the 1st delivery or make a 2nd one.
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
      selectedFlowers: [] as Flower[],
      pendingDelivery: undefined as Delivery|undefined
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
    displayWindowStates() : WindowStates {
      const preview = WindowStates.fromPersistence(this.previewWindowStates.toPersistence())
      if (this.pendingDelivery) {
        preview.deliver(Player.PLAYER, this.pendingDelivery)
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
    },
    deliveryFlowers() : Flower[] {
      if (!this.pendingDelivery) {
        return []
      }
      const { floor, windowSelection, flowers } = this.pendingDelivery
      return [...new Set(flowers ?? this.previewWindowStates.getWindowState(floor, windowSelection)?.flowers ?? [])]
    },
    deliveryVP() : number {
      if (!this.pendingDelivery) {
        return 0
      }
      const preview = this.previewWindowStates
      const { floor, windowSelection, flowers } = this.pendingDelivery
      const arrangement = flowers ?? preview.getWindowState(floor, windowSelection)?.flowers
      if (!arrangement) {
        throw new Error(`Flower arrangement missing for window on floor ${floor} and ${windowSelection}.`)
      }
      const previousPaneVP = getWindowPaneVP(preview.windowStates, Player.PLAYER)
      return getFlowerDeliveryVP(arrangement)
          + getWindowPaneVP(this.displayWindowStates.windowStates, Player.PLAYER) - previousPaneVP
    }
  },
  methods: {
    getWindowSelections(floor: number) : WindowSelection[] {
      return WindowStates.getWindowSelections(floor)
    },
    getDisplayFlowers(floor: number, windowSelection: WindowSelection) : Flower[] {
      return this.displayWindowStates.getWindowState(floor, windowSelection)?.flowers ?? []
    },
    getWindowPanes(floor: number, windowSelection: WindowSelection) : WindowPane[] {
      const deliveries = this.displayWindowStates.getWindowState(floor, windowSelection)?.deliveries ?? []
      return getWindowPanes(floor, windowSelection, deliveries)
    },
    getFreeSpaces(floor: number, windowSelection: WindowSelection) : number {
      return this.displayWindowStates.getFreeSpaces(floor, windowSelection)
    },
    canDeliver(floor: number, windowSelection: WindowSelection) : boolean {
      return this.getFreeSpaces(floor, windowSelection) > 0
    },
    deliverHere(floor: number, windowSelection: WindowSelection) : void {
      if (this.previewWindowStates.getWindowState(floor, windowSelection)) {
        this.pendingDelivery = { floor, windowSelection }
      }
      else {
        this.pendingDelivery = undefined
        this.selectingFloor = floor
        this.selectingWindow = windowSelection
        this.selectedFlowers = []
      }
      showModal(this.modalId)
    },
    confirmDelivery() : void {
      if (this.selectingFloor === undefined || this.selectingWindow === undefined) {
        return
      }
      this.pendingDelivery = { floor: this.selectingFloor, windowSelection: this.selectingWindow, flowers: [...this.selectedFlowers] }
    },
    acknowledgeDelivery() : void {
      if (this.pendingDelivery) {
        this.deliveries = [...this.deliveries, this.pendingDelivery]
        this.pendingDelivery = undefined
        if (this.deliveries.length >= this.maxDeliveries) {
          this.finish()
        }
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
  width: 8rem;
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
.expertise-icon {
  height: 1em;
  width: auto;
  vertical-align: middle;
}
</style>
