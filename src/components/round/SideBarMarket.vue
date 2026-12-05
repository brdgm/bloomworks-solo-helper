<template>
  <button v-for="price in marketPrices.prices" :key="price.flower" type="button" class="flowerPrice"
      :disabled="readOnly" data-bs-toggle="modal" :data-bs-target="`#${modalId}`"
      @click="openPriceEdit(price.flower, price.tokens)">
    <FlowerIcon :flower="price.flower" class="flowerIcon"/>
    <span class="price buy">$<span class="value">{{price.price}}</span></span>
    <span class="price sell">$<span class="value">{{price.priceSell}}</span></span>
  </button>

  <ModalDialog :id="modalId" :title="t('sideBar.marketPrice.title')">
    <template #body>
      <p v-html="t('sideBar.marketPrice.description')"></p>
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
import { defineComponent, PropType, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import MarketPrices from '@/services/MarketPrices'
import Flower from '@/services/enum/Flower'
import FlowerIcon from '../structure/FlowerIcon.vue'
import ModalDialog from '@brdgm/brdgm-commons/src/components/structure/ModalDialog.vue'
import getMarketPrices, { MARKET_MAX_TOKENS, MarketPrice } from '@/util/getMarketPrices'

/**
 * Buy (red) and sell (green) price per flower color. Click allows to adjust a price by own effects.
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
      selectedFlower: undefined as Flower|undefined,
      editTokens: 0
    }
  },
  computed: {
    editPrices() : MarketPrice {
      return getMarketPrices(this.editTokens)
    },
    maxTokens() : number {
      return MARKET_MAX_TOKENS
    }
  },
  methods: {
    openPriceEdit(flower: Flower, tokens: number) : void {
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
.flowerPrice {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  width: 100%;
  margin-bottom: 0.25rem;
  padding: 0;
  font: inherit;
  background: none;
  border: none;
  color: inherit;
  &:disabled {
    opacity: 1;
  }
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
</style>
