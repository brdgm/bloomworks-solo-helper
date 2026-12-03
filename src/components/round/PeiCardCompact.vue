<template>
  <button v-if="deckCard && side" type="button" class="peiCardCompact" :class="{advanced: isAdvanced}" @click="showCard">
    <span class="banner" :class="{upright: !deckCard.rotated}">{{side.pass ? t('peiCard.pass') : ''}}</span>
    <span class="cardSide">
      <span class="cardText"><CardSideText :side="side"/></span>
      <span class="floor">{{floorText}}</span>
    </span>
  </button>
  <span v-else class="peiCardCompact empty"></span>

  <ModalDialog v-if="deckCard" :id="modalId" :title="title">
    <template #body>
      <div class="text-center mb-3">
        <PeiCard :deckCard="deckCard"/>
      </div>
      <p v-if="description" v-html="description"></p>
      <p v-html="t('rules.general.floors')"></p>
    </template>
  </ModalDialog>
</template>

<script lang="ts">
import { defineComponent, PropType, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import ModalDialog from '@brdgm/brdgm-commons/src/components/structure/ModalDialog.vue'
import showModal from '@brdgm/brdgm-commons/src/util/modal/showModal'
import { CardSide, DeckCard } from '@/services/Card'
import DifficultyLevel from '@/services/enum/DifficultyLevel'
import getCardSide from '@/util/getCardSide'
import CardSideText from './CardSideText.vue'
import PeiCard from './PeiCard.vue'

/**
 * Compact display of the active side of a Lady Pei card (e.g. top card of the discard pile in the sidebar).
 * Click shows the whole card.
 */
export default defineComponent({
  name: 'PeiCardCompact',
  components: {
    ModalDialog,
    CardSideText,
    PeiCard
  },
  setup() {
    const { t } = useI18n()
    const modalId = `modal-${useId()}`
    return { t, modalId }
  },
  props: {
    deckCard: {
      type: Object as PropType<DeckCard>,
      required: false
    },
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: false
    }
  },
  computed: {
    side() : CardSide|undefined {
      return this.deckCard ? getCardSide(this.deckCard) : undefined
    },
    isAdvanced() : boolean {
      return (this.deckCard?.card.level ?? DifficultyLevel.LEVEL_0) > DifficultyLevel.LEVEL_0
    },
    floorText() : string {
      return this.side?.floor ? this.t('peiCard.floor', {floor: this.side.floor}) : ''
    }
  },
  methods: {
    showCard() : void {
      showModal(this.modalId)
    }
  }
})
</script>

<style lang="scss" scoped>
.peiCardCompact {
  display: inline-flex;
  flex-direction: column;
  width: 4.5rem;
  height: 5.5rem;
  padding: 0;
  font: inherit;
  color: #000;
  text-align: center;
  text-transform: uppercase;
  background-color: #fff;
  border: 1px solid #000;
  border-radius: 0.3rem;
  overflow: hidden;
  cursor: pointer;
  &.advanced {
    border: 0.2rem solid #ed7d31;
  }
  &.empty {
    background-color: transparent;
    border: 1px dashed #888;
    cursor: default;
  }
}
.banner {
  display: block;
  height: 0.9rem;
  line-height: 0.9rem;
  font-size: 0.55rem;
  font-weight: bold;
  border-bottom: 1px solid #000;
  &.upright {
    background-color: #9dc3e6;
  }
}
.cardSide {
  display: flex;
  flex: 1;
  align-items: center;
  .cardText {
    display: block;
    flex: 1;
    font-size: 0.55rem;
    font-weight: bold;
    line-height: 1.1;
    padding-left: 0.6rem;
  }
  .floor {
    display: block;
    writing-mode: vertical-rl;
    width: 0.7rem;
    font-size: 0.5rem;
  }
}
</style>
