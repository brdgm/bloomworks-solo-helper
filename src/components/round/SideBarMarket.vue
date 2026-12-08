<template>
  <div v-for="price in marketPrices.prices" :key="price.flower" class="flowerPrice">
    <FlowerIcon :flower="price.flower" class="flowerIcon"/>
    <span class="price buy">$<span class="value">{{price.price}}</span></span>
    <span class="price sell">$<span class="value">{{price.priceSell}}</span></span>
  </div>
  <button v-if="!readOnly" type="button" class="btn btn-secondary btn-sm adjustButton"
      data-bs-toggle="modal" :data-bs-target="`#${modalId}`"
      @click="total = undefined">{{t('sideBar.marketPrice.adjust')}}</button>

  <ModalDialog :id="modalId" :title="t('sideBar.marketPrice.title')" scrollable>
    <template #body>
      <p v-html="t('sideBar.marketPrice.description')"></p>
      <div class="marketHeader">
        <span></span>
        <span>{{t('sideBar.marketPrice.buyPrice')}}</span>
        <span>{{t('sideBar.marketPrice.sellPrice')}}</span>
      </div>
      <div v-for="price in marketPrices.prices" :key="price.flower" class="editRow">
        <FlowerIcon :flower="price.flower"/>
        <span class="price buy">$<span class="value">{{price.price}}</span></span>
        <span class="price sell">$<span class="value">{{price.priceSell}}</span></span>
        <span class="marketActions">
          <button type="button" class="btn btn-sm btn-outline-secondary" :disabled="price.tokens <= 0"
              :title="t('sideBar.marketPrice.increase')" :aria-label="t('sideBar.marketPrice.increase')"
              @click="increasePrice(price.flower)">+</button>
          <button type="button" class="btn btn-sm btn-outline-secondary" :disabled="price.tokens >= maxTokens"
              :title="t('sideBar.marketPrice.decrease')" :aria-label="t('sideBar.marketPrice.decrease')"
              @click="decreasePrice(price.flower)">−</button>
          <button type="button" class="btn btn-sm btn-outline-danger"
              @click="buyFlower(price.flower)">{{t('sideBar.marketPrice.buy')}}</button>
          <button type="button" class="btn btn-sm btn-outline-success"
              @click="sellFlower(price.flower)">{{t('sideBar.marketPrice.sell')}}</button>
        </span>
      </div>
    </template>
    <template #footer>
      <output v-if="total !== undefined">
        {{total < 0 ? t('sideBar.marketPrice.totalPay', { amount: -total }) : t('sideBar.marketPrice.totalReceive', { amount: total })}}
      </output>
      <button type="button" class="btn btn-secondary ms-auto" data-bs-dismiss="modal">{{t('action.close')}}</button>
    </template>
  </ModalDialog>
</template>

<script lang="ts">
import { defineComponent, PropType, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import MarketPrices from '@/services/MarketPrices'
import Flower from '@/services/enum/Flower'
import FlowerIcon from '../structure/FlowerIcon.vue'
import ModalDialog from '@brdgm/brdgm-commons/src/components/structure/ModalDialog.vue'
import { MARKET_MAX_TOKENS } from '@/util/getMarketPrices'

/**
 * Buy (red) and sell (green) price per flower color, with a button opening a dialog to record
 * own market effects (adjust price, buy/sell flowers). All changes are applied immediately.
 */
export default defineComponent({
  name: 'SideBarMarket',
  components: {
    FlowerIcon,
    ModalDialog
  },
  setup() {
    const { t } = useI18n()
    const modalId = `modal-${useId()}`
    return { t, modalId }
  },
  props: {
    marketPrices: {
      type: Object as PropType<MarketPrices>,
      required: true
    },
    readOnly: {
      type: Boolean,
      required: false
    }
  },
  data() {
    return {
      total: undefined as number|undefined
    }
  },
  computed: {
    maxTokens() : number {
      return MARKET_MAX_TOKENS
    }
  },
  methods: {
    // increasing the price removes the bottommost token of the column
    increasePrice(flower: Flower) : void {
      this.marketPrices.removeToken(flower)
    },
    // decreasing the price adds a token to the highest empty space of the column
    decreasePrice(flower: Flower) : void {
      this.marketPrices.addToken(flower)
    },
    // buying a flower removes the bottommost token (price raises)
    buyFlower(flower: Flower) : void {
      this.total = (this.total ?? 0) - this.marketPrices.getPrice(flower)
      this.marketPrices.removeToken(flower)
    },
    // selling a flower adds a token to the highest empty space (price drops)
    sellFlower(flower: Flower) : void {
      this.total = (this.total ?? 0) + this.marketPrices.getSellPrice(flower)
      this.marketPrices.addToken(flower)
    }
  }
})
</script>

<style lang="scss" scoped>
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
.adjustButton {
  margin-top: 0.25rem;
  font-size: 0.75rem;
  padding: 0.1rem 0.5rem;
}
.marketHeader,
.editRow {
  display: grid;
  grid-template-columns: 28px 2rem 2rem auto;
  align-items: center;
  gap: 0.5rem;
}
.marketHeader {
  padding: 0 0.5rem;
  > span {
    text-align: center;
  }
}
.editRow {
  padding: 0.5rem;
  > .price {
    text-align: center;
  }
  &:nth-of-type(even) {
    background-color: #f5f5f5;
  }
}
.marketActions {
  display: flex;
  gap: 0.75rem;
}
@media (max-width: 420px) {
  .marketActions {
    grid-column: 2 / -1;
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
</style>
