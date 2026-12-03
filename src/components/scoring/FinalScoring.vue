<template>
  <table>
    <thead>
      <tr>
        <th scope="col">{{t('endOfGame.vp.title')}}</th>
        <th scope="col">{{t('player.player')}}</th>
        <th scope="col">{{t('player.bot')}}</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="category in categories" :key="category">
        <th scope="row">{{t(`endOfGame.vp.${category}`)}}</th>
        <td>{{score.player[category]}}</td>
        <td>{{isBotScored(category) ? score.bot[category] : '-'}}</td>
      </tr>
    </tbody>
    <tfoot>
      <tr>
        <th scope="row">{{t('endOfGame.vp.total')}}</th>
        <td><b>{{score.player.total}}</b></td>
        <td><b>{{score.bot.total}}</b></td>
      </tr>
    </tfoot>
  </table>

  <p v-if="isTie" class="alert alert-info mt-3 tie" v-html="t('endOfGame.tie', {player: t(`player.${tieWinner}`)})"></p>

  <p class="mt-3" v-html="t('endOfGame.difficultyLevel', {level: t(`difficultyLevel.${state.setup.difficultyLevel}`)})"></p>
</template>

<script lang="ts">
import { useStateStore, FinalScoringAmount, RoundTurn } from '@/store/state'
import { defineComponent, PropType } from 'vue'
import { useI18n } from 'vue-i18n'
import toNumber from '@brdgm/brdgm-commons/src/util/form/toNumber'
import postGameStats from '@brdgm/brdgm-commons/src/util/stats/postGameStats'
import getAllEnumValues from '@brdgm/brdgm-commons/src/util/enum/getAllEnumValues'
import { version } from '@/../package.json'
import Player from '@/services/enum/Player'
import Flower from '@/services/enum/Flower'
import NavigationState from '@/util/NavigationState'
import getFinalScore, { FinalScore, FinalScoreResult } from '@/util/getFinalScore'

type ScoreCategory = Exclude<keyof FinalScore, 'total'>

const CATEGORIES : ScoreCategory[] = ['scoreTrack', 'milestones', 'billboards', 'floriculture', 'extensions', 'leftoverResources']
const BOT_NOT_SCORED = new Set<ScoreCategory>(['floriculture', 'leftoverResources'])

function getPlayerTurns(turns: RoundTurn[], round: number) : number {
  return turns.filter(t => t.round == round && t.player == Player.PLAYER && !t.pass).length
}

export default defineComponent({
  name: 'FinalScoring',
  setup() {
    const { t } = useI18n()
    const state = useStateStore()
    return { t, state }
  },
  props: {
    amount: {
      type: Object as PropType<FinalScoringAmount>,
      required: true
    },
    navigationState: {
      type: NavigationState,
      required: true
    }
  },
  computed: {
    categories() : ScoreCategory[] {
      return CATEGORIES
    },
    score() : FinalScoreResult {
      const { vp, garden } = this.navigationState.botPersistence
      return getFinalScore(this.amount, {
        scoreTrackVP: vp,
        largeExtensions: garden.totalBigExtensions,
        smallExtensions: garden.totalSmallExtensions
      })
    },
    isTie() : boolean {
      return this.score.player.total > 0 && this.score.player.total == this.score.bot.total
    },
    tieWinner() : Player {
      // tie: the player left of the first player tile holder (in the last season) wins
      return this.navigationState.startPlayer == Player.PLAYER ? Player.BOT : Player.PLAYER
    }
  },
  methods: {
    isBotScored(category: ScoreCategory) : boolean {
      return !BOT_NOT_SCORED.has(category)
    }
  },
  mounted() {
    // send anonymous game stats - max. once per game
    if (!this.state.gameStatsSend) {
      const allTurns = this.state.rounds.flatMap(r => r.turns)
      const { player, bot } = this.score
      const { windowStates } = this.navigationState.botPersistence
      const stats = {
        version,
        difficultyLevel: this.state.setup.difficultyLevel,
        playerPower: this.state.setup.job ?? 'none',
        playerTotalVP: player.total,
        playerScoreTrackVP: player.scoreTrack,
        playerMilestonesVP: player.milestones,
        playerBillboardsVP: player.billboards,
        playerFloricultureVP: player.floriculture,
        playerExtensionsVP: player.extensions,
        playerLeftoverResourcesVP: player.leftoverResources,
        botTotalVP: bot.total,
        botScoreTrackVP: bot.scoreTrack,
        botMilestonesVP: bot.milestones,
        botBillboardsVP: bot.billboards,
        botFloricultureVP: 0,
        playerBillboardsWon: this.amount.billboardsWon.filter(p => p == Player.PLAYER).length,
        botBillboardsWon: this.amount.billboardsWon.filter(p => p == Player.BOT).length,
        playerFloricultureSteps: getAllEnumValues(Flower).reduce((sum, flower) => sum + toNumber(this.amount.playerFloricultureSteps[flower]), 0),
        botFloricultureSteps: 0,
        playerExtensionSmall: toNumber(this.amount.playerGardenExtensionsSmall),
        playerExtensionLarge: toNumber(this.amount.playerGardenExtensionsLarge),
        playerTurnsRound1: getPlayerTurns(allTurns, 1),
        playerTurnsRound2: getPlayerTurns(allTurns, 2),
        playerTurnsRound3: getPlayerTurns(allTurns, 3),
        playerTurnsRound4: getPlayerTurns(allTurns, 4),
        playerTurnsRound5: getPlayerTurns(allTurns, 5),
        playerTurnsRound6: getPlayerTurns(allTurns, 6),
        playerTurnsRound7: getPlayerTurns(allTurns, 7),
        playerTurnsRound8: getPlayerTurns(allTurns, 8),
        playerTurnsRound9: getPlayerTurns(allTurns, 9),
        playerTurnsRound10: getPlayerTurns(allTurns, 10),
        playerTurnsRound11: getPlayerTurns(allTurns, 11),
        playerTurnsRound12: getPlayerTurns(allTurns, 12),
        playerTurnsTotal: allTurns.filter(t => t.player == Player.PLAYER && !t.pass).length,
        botTurnsTotal: allTurns.filter(t => t.player == Player.BOT && !t.pass).length,
        playerDeliveryCount: windowStates.getTotalDeliveriesByPlayer(Player.PLAYER),
        botDeliveryCount: windowStates.getTotalDeliveriesByPlayer(Player.BOT),
        marketTotalPrice: this.navigationState.marketPrices.getTotalMarketPrice(),
        // obsolete fields of the old solo mode, new statistics fields will be defined later
        botPaidCardVP: 0,
        botSoloBoardVP: 0,
        botDeliveryVP: 0,
        botFloricultureStarsVP: 0
      }
      postGameStats(stats,
        import.meta.env.VITE_STATS_FORM_URL,
        import.meta.env.VITE_STATS_FIELD_MAPPING)
      this.state.gameStatsSend = true
    }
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
}
tbody tr:nth-child(odd) {
  background-color: #f2f2f2;
}
.tie {
  max-width: 40rem;
}
</style>
