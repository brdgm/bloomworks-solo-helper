<template>
  <div class="botTitle">
    <span class="fw-bold">{{t('player.bot')}}</span>
    <span class="vp">{{t('sideBar.bot.vp', {vp: botPersistence.vp})}}</span>
  </div>

  <div class="passTrack" :title="t('sideBar.bot.passTrack')">
    <span class="small">{{t('sideBar.bot.pass')}}</span>
    <span v-for="index in passCardLimit" :key="index" class="passSpace" :class="{filled: index <= passCardCount}"></span>
    <span v-if="passed" class="small fw-bold">{{t('sideBar.bot.passed')}}</span>
  </div>

  <div class="deck">
    <span class="deckCount">
      <CardStackIcon :count="cardDeck.pile.length"/>
      <span class="small">{{t('sideBar.bot.deck')}}</span>
    </span>
    <PeiCardCompact :deckCard="topDiscardCard" :title="t('sideBar.bot.topDiscard.title')"
        :description="t('sideBar.bot.topDiscard.description')"/>
  </div>

  <div v-if="claimedMilestones.length > 0" class="small">
    {{t('sideBar.bot.milestones', {floors: claimedMilestones.join(', ')})}}
  </div>

  <div v-for="gardenSeason in gardenSeasons" :key="gardenSeason.season" class="gardenSeason" :class="{active: gardenSeason.season == season}">
    <div class="title small">
      {{t(`season.${gardenSeason.season}`)}}
      <span v-if="gardenSeason.bigExtension > 0" class="extension">{{t('sideBar.bot.extension.large')}}</span>
      <span v-for="index in gardenSeason.smallExtensions" :key="index" class="extension">{{t('sideBar.bot.extension.small')}}</span>
    </div>
    <div class="flowers">
      <FlowerIcon v-for="(flower, index) in gardenSeason.flowers" :key="index" :flower="flower" class="flowerIcon"/>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'
import { useI18n } from 'vue-i18n'
import { GardenSeason } from '@/store/state'
import BotPersistenceWrapper, { PASS_CARD_LIMIT } from '@/services/BotPersistenceWrapper'
import CardDeck from '@/services/CardDeck'
import { DeckCard } from '@/services/Card'
import Season from '@/services/enum/Season'
import FlowerIcon from '../structure/FlowerIcon.vue'
import CardStackIcon from '../structure/CardStackIcon.vue'
import PeiCardCompact from './PeiCardCompact.vue'

/**
 * Lady Pei's status: VP, pass track, deck, top card of the discard pile, claimed milestones and garden.
 */
export default defineComponent({
  name: 'SideBarBot',
  components: {
    FlowerIcon,
    CardStackIcon,
    PeiCardCompact
  },
  setup() {
    const { t } = useI18n()
    return { t }
  },
  props: {
    botPersistence: {
      type: Object as PropType<BotPersistenceWrapper>,
      required: true
    },
    season: {
      type: String as PropType<Season>,
      required: true
    }
  },
  computed: {
    cardDeck() : CardDeck {
      return this.botPersistence.cardDeck
    },
    topDiscardCard() : DeckCard|undefined {
      return this.cardDeck.discard[0]
    },
    passCardCount() : number {
      return this.botPersistence.passCardCount
    },
    passCardLimit() : number {
      return PASS_CARD_LIMIT
    },
    passed() : boolean {
      return this.passCardCount >= PASS_CARD_LIMIT
    },
    claimedMilestones() : readonly number[] {
      return this.botPersistence.claimedMilestones
    },
    gardenSeasons() : readonly GardenSeason[] {
      return this.botPersistence.garden.seasons
    }
  }
})
</script>

<style lang="scss" scoped>
.botTitle {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  .vp {
    font-weight: bold;
  }
}
.passTrack {
  display: flex;
  align-items: center;
  gap: 0.2rem;
  margin-top: 0.25rem;
  .passSpace {
    display: inline-block;
    width: 0.8rem;
    height: 0.8rem;
    border: 1px solid #333;
    border-radius: 50%;
    &.filled {
      background-color: #1f4e79;
    }
  }
}
.deck {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin-top: 0.4rem;
  margin-bottom: 0.3rem;
  .deckCount {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
}
.gardenSeason {
  padding: 0.25rem;
  margin-top: 0.1rem;
  &.active {
    background-color: #bbb;
    border-radius: 4px;
  }
  .extension {
    font-size: 0.7rem;
    font-weight: bold;
    padding: 0 0.2rem;
    border: 1px solid #666;
    border-radius: 3px;
  }
  .flowers {
    display: flex;
    flex-wrap: wrap;
  }
  .flowerIcon {
    width: 1.5rem;
    @media (max-width: 600px) {
      width: 1.3rem;
    }
  }
}
</style>
