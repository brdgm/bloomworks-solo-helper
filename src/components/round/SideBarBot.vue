<template>
  <div class="botTitle">
    <span class="fw-bold">{{t('player.bot')}}</span>
    <span class="vp">{{t('sideBar.bot.vp', {vp: botPersistence.vp})}}</span>
  </div>

  <div class="cardStatus">
    <span class="passTrack" :title="t('sideBar.bot.passTrack')">
      <span class="visually-hidden">{{t('sideBar.bot.passProgress', {count: passCardCount, limit: passCardLimit})}}</span>
      <span class="small" :class="{'fw-bold': passed}" aria-hidden="true">{{t(passed ? 'sideBar.bot.passed' : 'sideBar.bot.pass')}}</span>
      <span v-for="index in passCardLimit" :key="index" class="passSpace"
          :class="{filled: index <= passCardCount}" aria-hidden="true"></span>
    </span>
    <CardStackIcon :count="cardDeck.pile.length"
        :aria-label="t('sideBar.bot.cardsRemaining', {count: cardDeck.pile.length})"
        :title="t('sideBar.bot.cardsRemaining', {count: cardDeck.pile.length})"/>
  </div>

  <div v-for="gardenSeason in gardenSeasons" :key="gardenSeason.season" class="gardenSeason" :class="{active: gardenSeason.season == season}">
    <div class="title small">
      {{t(`season.${gardenSeason.season}`)}}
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
import Season from '@/services/enum/Season'
import FlowerIcon from '../structure/FlowerIcon.vue'
import CardStackIcon from '../structure/CardStackIcon.vue'

/**
 * Lady Pei's status: VP, pass track, deck count and garden.
 */
export default defineComponent({
  name: 'SideBarBot',
  components: {
    FlowerIcon,
    CardStackIcon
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
    passCardCount() : number {
      return this.botPersistence.passCardCount
    },
    passCardLimit() : number {
      return PASS_CARD_LIMIT
    },
    passed() : boolean {
      return this.passCardCount >= PASS_CARD_LIMIT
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
.cardStatus {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.25rem;
  margin-top: 0.25rem;
  margin-bottom: 0.3rem;
  white-space: nowrap;
  svg {
    flex-shrink: 0;
  }
}
.passTrack {
  display: flex;
  align-items: center;
  gap: 0.2rem;
  flex-shrink: 0;
  .passSpace {
    width: 0.7rem;
    height: 0.7rem;
    flex-shrink: 0;
    border: 1px solid #333;
    border-radius: 50%;
    &.filled {
      background-color: #1f4e79;
    }
    @media (max-width: 600px) {
      width: 0.4rem;
      height: 0.4rem;
    }
  }
}
.gardenSeason {
  padding: 0.25rem;
  margin-top: 0.1rem;
  &.active {
    background-color: #bbb;
    border-radius: 4px;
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
