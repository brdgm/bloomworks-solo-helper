<template>
  <SideBar :navigationState="navigationState"/>
  <h1>{{t('player.player')}}: {{navigationState.playerTurnNumber}}</h1>

  <p v-if="navigationState.botPassed" class="mt-3 fst-italic" v-html="t('roundTurnPlayer.botPassed')"></p>

  <template v-if="completedDeliveries.length > 0">
    <p class="mt-4" v-html="t('roundTurnPlayer.deliveryCompleted')"/>
    <ul>
      <li v-for="(delivery, index) in completedDeliveries" :key="index">
        <WindowLocation :floor="delivery.floor" :windowSelection="delivery.windowSelection"/>
      </li>
    </ul>
    <p v-html="t('roundTurnPlayer.finishDeliveryTurn')"/>
    <button type="button" class="btn btn-primary btn-lg" @click="next">{{t('action.next')}}</button>
  </template>
  <template v-else-if="!showDeliveryActions">
    <p class="mt-4" v-html="t('roundTurnPlayer.selectAction')"/>

    <div class="actions">
      <button type="button" class="btn btn-primary btn-lg" @click="showDeliveryActions = true">
        {{t('roundTurnPlayer.makeDelivery')}}
      </button>
      <button type="button" class="btn btn-primary btn-lg" data-bs-toggle="modal" data-bs-target="#buyFlowerModal">
        {{t('roundTurnPlayer.buyFlower.title')}}
      </button>
      <button type="button" class="btn btn-primary btn-lg" @click="next">
        {{t('roundTurnPlayer.otherAction')}}
      </button>
      <button type="button" class="btn btn-outline-danger btn-lg" data-bs-toggle="modal" data-bs-target="#passModal">
        {{t('action.pass')}}
      </button>
    </div>
  </template>

  <PlayerMakeDelivery v-if="showDeliveryActions"
      :windowStates="navigationState.botPersistence.windowStates"
      :maxDeliveries="maxDeliveries"
      @deliver="deliver"
      @cancel="showDeliveryActions = false"/>

  <PlayerBuyFlowerModal :marketPrices="navigationState.marketPrices" @next="next"/>
  <PlayerPassSellFlowerModal :marketPrices="navigationState.marketPrices" :passingMoney="passingMoney" @pass="pass"/>

  <DebugInfo :navigationState="navigationState"/>

  <FooterButtons :backButtonRouteTo="backButtonRouteTo" endGameButtonType="abortGame"/>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import NavigationState from '@/util/NavigationState'
import FooterButtons from '@/components/structure/FooterButtons.vue'
import { RoundTurn, useStateStore } from '@/store/state'
import SideBar from '@/components/round/SideBar.vue'
import DebugInfo from '@/components/round/DebugInfo.vue'
import PlayerPassSellFlowerModal from '@/components/round/PlayerPassSellFlowerModal.vue'
import PlayerBuyFlowerModal from '@/components/round/PlayerBuyFlowerModal.vue'
import PlayerMakeDelivery from '@/components/round/PlayerMakeDelivery.vue'
import WindowLocation from '@/components/round/WindowLocation.vue'
import Player from '@/services/enum/Player'
import RouteCalculator from '@/services/RouteCalculator'
import getPassingMoney from '@/util/getPassingMoney'
import getMaxPlayerDeliveries from '@/util/getMaxPlayerDeliveries'
import { Delivery } from '@/services/WindowStates'

export default defineComponent({
  name: 'RoundTurnPlayer',
  components: {
    FooterButtons,
    SideBar,
    PlayerBuyFlowerModal,
    PlayerPassSellFlowerModal,
    PlayerMakeDelivery,
    WindowLocation,
    DebugInfo
  },
  setup() {
    const { t } = useI18n()
    const route = useRoute()
    const state = useStateStore()

    const navigationState = new NavigationState(route, state)
    const { round, turn } = navigationState
    const routeCalculator = new RouteCalculator({round, turn})

    return { t, navigationState, state, round, turn, routeCalculator }
  },
  data() {
    return {
      showDeliveryActions: false,
      completedDeliveries: [] as Delivery[]
    }
  },
  computed: {
    backButtonRouteTo() : string {
      return this.routeCalculator.getBackRouteTo(this.state)
    },
    passingMoney() : number {
      return getPassingMoney(this.navigationState.botPassed)
    },
    maxDeliveries() : number {
      return getMaxPlayerDeliveries(this.state.setup.job)
    }
  },
  methods: {
    next() : void {
      this.storeTurn(false)
    },
    deliver(deliveries: Delivery[]) : void {
      const windowStates = this.navigationState.botPersistence.windowStates
      for (const delivery of deliveries) {
        windowStates.deliver(Player.PLAYER, delivery)
      }
      this.showDeliveryActions = false
      this.completedDeliveries = deliveries
    },
    pass() : void {
      this.storeTurn(true)
    },
    storeTurn(pass: boolean) : void {
      const turnData : RoundTurn = {
        round: this.round,
        turn: this.turn,
        player: Player.PLAYER,
        market: this.navigationState.marketPrices.toPersistence(),
        botPersistence: this.navigationState.botPersistence.toPersistence()
      }
      if (pass) {
        turnData.pass = true
      }
      this.state.storeRoundTurn(turnData)
      void this.$router.push(this.routeCalculator.getNextRouteTo(this.state))
    }
  }
})
</script>

<style lang="scss" scoped>
.actions {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-width: 18rem;
}
</style>
