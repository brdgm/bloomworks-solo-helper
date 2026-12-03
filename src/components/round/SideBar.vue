<template>
  <div class="sidebar">
    <div>
      <span class="fw-bold">{{t(`season.${season}`)}}</span> {{t('sideBar.year', {year})}}

      <hr/>

      <div v-for="price in marketPrices.prices" :key="price.flower" class="flowerPrice"
          :data-bs-toggle="readOnly ? '' : 'modal'" data-bs-target="#marketPriceModal" :role="readOnly ? '' : 'button'"
          @click="openPriceEdit(price.flower, price.tokens)">
        <FlowerIcon :flower="price.flower" class="flowerIcon"/>
        <div class="price buy">$<span class="value">{{price.price}}</span></div>
        <div class="price sell">$<span class="value">{{price.priceSell}}</span></div>
      </div>

      <hr/>

      <div class="small fw-bold d-flex align-items-center gap-1 mb-1">
        <span>{{t('player.bot')}}</span>
        <CardStackIcon :count="cardDeck.pile.length"/>
      </div>
      <div v-for="season in gardenSeasons" :key="season.season" class="gardenSeason" :class="{active:isActiveSeason(season.season)}">
        <div class="title small">{{t(`season.${season.season}`)}}</div>
        <div class="flowers">
          <FlowerIcon v-for="flower in season.flowers" :key="flower" :flower="flower" class="flowerIcon"/>
        </div>
      </div>

    </div>
  </div>

  <ModalDialog id="marketPriceModal" :title="t('sideBar.marketPrice.title')">
    <template #body>
      <div v-if="selectedFlower" class="d-flex align-items-center gap-3">
        <FlowerIcon :flower="selectedFlower"/>
        <div class="price buy">$<span class="value">{{editPrices.buy}}</span></div>
        <div class="price sell">$<span class="value">{{editPrices.sell}}</span></div>
        <button type="button" class="btn btn-sm btn-outline-success" :disabled="editTokens <= 0" @click="increasePrice">{{t('sideBar.marketPrice.increase')}}</button>
        <button type="button" class="btn btn-sm btn-outline-danger" :disabled="editTokens >= maxTokens" @click="decreasePrice">{{t('sideBar.marketPrice.decrease')}}</button>
      </div>
    </template>
    <template #footer>
      <button type="button" class="btn btn-primary" data-bs-dismiss="modal" @click="applyPrice">{{t('action.ok')}}</button>
      <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">{{t('action.cancel')}}</button>
    </template>
  </ModalDialog>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { useI18n } from 'vue-i18n'
import { GardenSeason, useStateStore } from '@/store/state'
import NavigationState from '@/util/NavigationState'
import Season from '@/services/enum/Season'
import MarketPrices from '@/services/MarketPrices'
import CardDeck from '@/services/CardDeck'
import Flower from '@/services/enum/Flower'
import FlowerIcon from '../structure/FlowerIcon.vue'
import CardStackIcon from '../structure/CardStackIcon.vue'
import ModalDialog from '@brdgm/brdgm-commons/src/components/structure/ModalDialog.vue'
import getMarketPrices, { MARKET_MAX_TOKENS, MarketPrice } from '@/util/getMarketPrices'

export default defineComponent({
  name: 'SideBar',
  components: {
    FlowerIcon,
    CardStackIcon,
    ModalDialog
  },
  setup() {
    const { t } = useI18n()
    const state = useStateStore()
    return { t, state }
  },
  data() {
    return {
      selectedFlower: undefined as Flower|undefined,
      editTokens: 0
    }
  },
  props: {
    navigationState: {
      type: NavigationState,
      required: true
    },
    readOnly: {
      type: Boolean,
      required: false
    }
  },
  computed: {
    year() : number {
      return this.navigationState.year
    },
    season() : Season {
      return this.navigationState.season
    },
    turn() : number {
      return this.navigationState.turn
    },
    marketPrices() : MarketPrices {
      return this.navigationState.marketPrices
    },
    cardDeck() : CardDeck {
      return this.navigationState.botPersistence.cardDeck
    },
    gardenSeasons() : readonly GardenSeason[] {
      return this.navigationState.botPersistence.garden.seasons
    },
    editPrices() : MarketPrice {
      return getMarketPrices(this.editTokens)
    },
    maxTokens() : number {
      return MARKET_MAX_TOKENS
    }
  },
  methods: {
    isActiveSeason(season: Season) : boolean {
      return season === this.season
    },
    openPriceEdit(flower: Flower, tokens: number) : void {
      if (this.readOnly) {
        return
      }
      this.selectedFlower = flower
      this.editTokens = tokens
    },
    increasePrice() : void {
      this.editTokens = Math.max(0, this.editTokens - 1)
    },
    decreasePrice() : void {
      this.editTokens = Math.min(MARKET_MAX_TOKENS, this.editTokens + 1)
    },
    applyPrice() : void {
      if (this.selectedFlower) {
        this.marketPrices.setTokens(this.selectedFlower, this.editTokens)
      }
    }
  }
})
</script>

<style lang="scss" scoped>
.sidebar {
  float: right;
  width: 145px;
  margin-left: 15px;
  margin-bottom: 10px;
  margin-right: -12px;
  padding: 15px 10px 15px 15px;
  background-color: #ddd;
  border-top-left-radius: 15px;
  border-bottom-left-radius: 15px;
  hr {
    margin: 0.6rem 0;
  }
  @media (max-width: 600px) {
    font-size: 0.8rem;
    width: 110px;
  }
}
.flowerPrice {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  margin-bottom: 0.25rem;
  @media (max-width: 600px) {
    .flowerIcon {
      width: 1.5rem;
    }
  }
}
.price {
  &.buy {
    color: darkred;
  }
  &.sell {
    color: darkgreen;
  }
  .value {
    font-weight: bold;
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
