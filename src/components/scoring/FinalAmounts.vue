<template>
  <p v-if="windowpanesFilled" class="alert alert-info" v-html="t('endOfGameAmounts.windowpanesFilled')"></p>

  <table>
    <thead>
      <tr>
        <th scope="col">{{t('endOfGameAmounts.vp.title')}}</th>
        <th scope="col">{{t('player.player')}}</th>
        <th scope="col">{{t('player.bot')}}</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">{{t('endOfGameAmounts.vp.scoreTrack')}}</th>
        <td>
          <NumberInput v-model="amount.playerScoreTrackVP" :aria-label="`${t('endOfGameAmounts.vp.scoreTrack')}: ${t('player.player')}`"/>
        </td>
        <td>{{botScoreTrackVP}}</td>
      </tr>
      <tr>
        <th scope="row">{{t('endOfGameAmounts.vp.milestones')}}</th>
        <td v-for="index in playerCount" :key="index" class="align-top">
          <NumberInput v-model="amount.milestonesVP[index-1]" :aria-label="`${t('endOfGameAmounts.vp.milestones')}: ${t(index == 1 ? 'player.player' : 'player.bot')}`"/>
          <div v-if="index == 2 && botMilestones.length > 0" class="small text-muted">
            {{t('endOfGameAmounts.vp.botMilestoneFloors', {floors: botMilestones.join(', ')})}}
          </div>
        </td>
      </tr>
    </tbody>
  </table>

  <h5 class="mt-4">{{t('endOfGameAmounts.billboards.title')}}</h5>
  <table>
    <thead>
      <tr>
        <th scope="col"></th>
        <th scope="col">{{t('endOfGameAmounts.billboards.majority')}}</th>
        <th scope="col">{{t('endOfGameAmounts.billboards.playerVP')}}</th>
        <th scope="col">{{t('endOfGameAmounts.billboards.botVP')}}</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="floor of floors" :key="floor">
        <th scope="row">{{t('endOfGameAmounts.billboards.floor', {floor})}}</th>
        <td class="wonBy">
          <div class="form-check" v-for="player in billboardWonSelection" :key="player">
            <label class="form-check-label">
              <input class="form-check-input" type="radio" :name="`billboardWonFloor${floor}`" v-model="billboardWinners[floor-1]" :value="player">
              <span class="text-nowrap">{{t(player == 'none' ? 'endOfGameAmounts.billboards.tied' : `player.${player}`)}}</span>
            </label>
          </div>
        </td>
        <td>
          <NumberInput v-model="amount.playerBillboardVP[floor-1]" :max="maxBillboardVP"
              :class="{invisible: billboardWinners[floor-1] != Player.PLAYER}"
              :aria-label="`${t('endOfGameAmounts.billboards.floor', {floor})}: ${t('endOfGameAmounts.billboards.playerVP')}`"/>
        </td>
        <td>{{billboardWinners[floor-1] == Player.BOT ? botBillboardVP : ''}}</td>
      </tr>
    </tbody>
  </table>

  <table class="mt-4">
    <thead>
      <tr>
        <th scope="col">{{t('endOfGameAmounts.floricultureSteps.title')}}</th>
        <th scope="col">{{t('player.player')}}</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="flower of flowers" :key="flower">
        <th scope="row">
          <FlowerIcon :flower="flower"/>
        </th>
        <td>
          <NumberInput v-model="amount.playerFloricultureSteps[flower]" :max="getFloricultureTrack(flower).max"
              :aria-label="`${t('endOfGameAmounts.floricultureSteps.title')}: ${flower}`"/>
        </td>
      </tr>
    </tbody>
  </table>

  <table class="mt-4">
    <thead>
      <tr>
        <th scope="col">{{t('endOfGameAmounts.playerStatus.title')}}</th>
        <th scope="col">{{t('player.player')}}</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">{{t('endOfGameAmounts.playerStatus.gardenExtensionsLarge')}}</th>
        <td>
          <NumberInput v-model="amount.playerGardenExtensionsLarge" :max="3" :aria-label="t('endOfGameAmounts.playerStatus.gardenExtensionsLarge')"/>
        </td>
      </tr>
      <tr>
        <th scope="row">{{t('endOfGameAmounts.playerStatus.gardenExtensionsSmall')}}</th>
        <td>
          <NumberInput v-model="amount.playerGardenExtensionsSmall" :max="3" :aria-label="t('endOfGameAmounts.playerStatus.gardenExtensionsSmall')"/>
        </td>
      </tr>
      <tr>
        <th scope="row">{{t('endOfGameAmounts.playerStatus.boosts')}}</th>
        <td>
          <NumberInput v-model="amount.playerBoosts" :aria-label="t('endOfGameAmounts.playerStatus.boosts')"/>
        </td>
      </tr>
      <tr>
        <th scope="row">{{t('endOfGameAmounts.playerStatus.leftoverMoney')}}</th>
        <td>
          <NumberInput v-model="amount.playerLeftoverMoney" :aria-label="t('endOfGameAmounts.playerStatus.leftoverMoney')"/>
        </td>
      </tr>
    </tbody>
  </table>

  <button type="button" class="btn btn-primary btn-lg mt-4" :disabled="!allBillboardsSelected" @click="next()">
    {{t('action.next')}}
  </button>
</template>

<script lang="ts">
import { useStateStore } from '@/store/state'
import { defineComponent, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { cloneDeep } from 'lodash'
import NumberInput from '@brdgm/brdgm-commons/src/components/form/NumberInput.vue'
import getAllEnumValues from '@brdgm/brdgm-commons/src/util/enum/getAllEnumValues'
import Flower from '@/services/enum/Flower'
import FlowerIcon from '../structure/FlowerIcon.vue'
import Player from '@/services/enum/Player'
import NavigationState from '@/util/NavigationState'
import getFloricultureTrack from '@/util/getFloricultureTracks'
import getEmptyFinalScoringAmount from '@/util/getEmptyFinalScoringAmount'
import { BOT_BILLBOARD_VP, MAX_BILLBOARD_VP } from '@/util/getFinalScore'

export default defineComponent({
  name: 'FinalAmounts',
  emits: {
    next: () => true
  },
  components: {
    NumberInput,
    FlowerIcon
  },
  props: {
    navigationState: {
      type: NavigationState,
      required: true
    }
  },
  setup() {
    const { t } = useI18n()
    const state = useStateStore()
    const playerCount = 2

    const amount = ref(cloneDeep(state.finalScoringAmount) ?? getEmptyFinalScoringAmount())
    const billboardWinners = ref<(Player|'none'|undefined)[]>(
      state.finalScoringAmount
        ? [1, 2, 3, 4].map(floor => state.finalScoringAmount?.billboardsWon[floor-1] ?? 'none')
        : []
    )

    return { t, state, amount, playerCount, billboardWinners, Player }
  },
  computed: {
    flowers() : Flower[] {
      return getAllEnumValues(Flower)
    },
    billboardWonSelection() : (Player|'none')[] {
      return [...getAllEnumValues(Player), 'none']
    },
    floors() : number[] {
      return [4, 3, 2, 1]
    },
    maxBillboardVP() : number {
      return MAX_BILLBOARD_VP
    },
    botBillboardVP() : number {
      return BOT_BILLBOARD_VP
    },
    allBillboardsSelected() : boolean {
      return this.floors.every(floor => this.billboardWinners[floor-1] !== undefined)
    },
    botScoreTrackVP() : number {
      return this.navigationState.botPersistence.vp
    },
    botMilestones() : number[] {
      return this.navigationState.botPersistence.claimedMilestones.toSorted((a, b) => a - b)
    },
    windowpanesFilled() : boolean {
      return this.navigationState.botPersistence.windowStates.isAllWindowpanesFilled()
    }
  },
  methods: {
    next() : void {
      this.amount.billboardsWon = [1, 2, 3, 4].map(floor => {
        const winner = this.billboardWinners[floor-1]
        return winner == 'none' ? undefined : winner
      })
      this.state.finalScoringAmount = cloneDeep(this.amount)
      this.$emit('next')
    },
    getFloricultureTrack
  }
})
</script>

<style lang="scss" scoped>
th, td {
  text-align: center;
  padding: 0.5rem;
}
tbody th {
  font-weight: normal;
  min-width: 10rem;
}
tbody tr:nth-child(odd) {
  background-color: #f2f2f2;
}
th {
  white-space: nowrap;
  vertical-align: middle;
}
input[type=text] {
  width: 5rem;
}
td.wonBy {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  text-align: left;
  @media (max-width: 600px) {
    display: block;
  }
}
</style>
