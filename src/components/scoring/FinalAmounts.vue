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

  <h5 class="mt-4">{{t('endOfGameAmounts.reputationAwards.title')}}</h5>
  <table>
    <thead>
      <tr>
        <th scope="col"></th>
        <th scope="col">{{t('endOfGameAmounts.reputationAwards.majority')}}</th>
        <th scope="col">{{t('endOfGameAmounts.reputationAwards.playerVP')}}</th>
        <th scope="col">{{t('endOfGameAmounts.reputationAwards.botVP')}}</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="floor of floors" :key="floor">
        <th scope="row">{{t('endOfGameAmounts.reputationAwards.floor', {floor})}}</th>
        <td class="wonBy">
          <div class="form-check" v-for="player in reputationAwardWonSelection" :key="player">
            <label class="form-check-label">
              <input class="form-check-input" type="radio" :name="`reputationAwardWonFloor${floor}`" v-model="reputationAwardWinners[floor-1]" :value="player">
              <span class="text-nowrap">{{t(player == 'none' ? 'endOfGameAmounts.reputationAwards.tied' : `player.${player}`)}}</span>
            </label>
          </div>
        </td>
        <td>
          <NumberInput v-model="amount.playerReputationAwardVP[floor-1]" :max="maxReputationAwardVP"
              :class="{invisible: reputationAwardWinners[floor-1] != Player.PLAYER}"
              :aria-label="`${t('endOfGameAmounts.reputationAwards.floor', {floor})}: ${t('endOfGameAmounts.reputationAwards.playerVP')}`"/>
        </td>
        <td>{{reputationAwardWinners[floor-1] == Player.BOT ? botReputationAwardVP : ''}}</td>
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

  <button type="button" class="btn btn-primary btn-lg mt-4" :disabled="!allReputationAwardsSelected" @click="next()">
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
import { BOT_REPUTATION_AWARD_VP, MAX_REPUTATION_AWARD_VP } from '@/util/getFinalScore'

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
    const reputationAwardWinners = ref<(Player|'none'|undefined)[]>(
      state.finalScoringAmount
        ? [1, 2, 3, 4].map(floor => state.finalScoringAmount?.reputationAwardsWon[floor-1] ?? 'none')
        : []
    )

    return { t, state, amount, playerCount, reputationAwardWinners, Player }
  },
  computed: {
    flowers() : Flower[] {
      return getAllEnumValues(Flower)
    },
    reputationAwardWonSelection() : (Player|'none')[] {
      return [...getAllEnumValues(Player), 'none']
    },
    floors() : number[] {
      return [4, 3, 2, 1]
    },
    maxReputationAwardVP() : number {
      return MAX_REPUTATION_AWARD_VP
    },
    botReputationAwardVP() : number {
      return BOT_REPUTATION_AWARD_VP
    },
    allReputationAwardsSelected() : boolean {
      return this.floors.every(floor => this.reputationAwardWinners[floor-1] !== undefined)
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
      this.amount.reputationAwardsWon = [1, 2, 3, 4].map(floor => {
        const winner = this.reputationAwardWinners[floor-1]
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
