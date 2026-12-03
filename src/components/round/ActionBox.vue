<template>
  <button type="button" class="actionBox" :class="{automated, advanced: isAdvanced}" @click="showInstructions">
    <span class="banner" :class="{upright: !deckCard.rotated}">{{side.pass ? t('peiCard.pass') : ''}}</span>
    <span class="cardSide">
      <span class="cardText"><CardSideText :side="side"/></span>
      <span class="floor">{{floorText}}</span>
    </span>
    <span class="result">
      <slot></slot>
    </span>
    <span v-if="automated" class="managedByApp">{{t('botAction.managedByApp')}}</span>
    <span class="id">{{deckCard.card.id}}</span>
  </button>

  <ModalDialog :id="modalId" :title="instructionTitle" :scrollable="true">
    <template #body>
      <slot name="instruction"></slot>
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

/**
 * Tile for Lady Pei's action: card text of the active card side as printed, with the action result resolved by the app.
 * Automated actions are shown grey, actions the player carries out on the board as white card.
 * Click opens the rules text of the action.
 */
export default defineComponent({
  name: 'ActionBox',
  components: {
    ModalDialog,
    CardSideText
  },
  setup() {
    const { t } = useI18n()
    const modalId = `modal-${useId()}`
    return { t, modalId }
  },
  props: {
    deckCard: {
      type: Object as PropType<DeckCard>,
      required: true
    },
    instructionTitle: {
      type: String,
      required: true
    },
    automated: {
      type: Boolean,
      required: false
    }
  },
  computed: {
    side() : CardSide {
      return getCardSide(this.deckCard)
    },
    isAdvanced() : boolean {
      return this.deckCard.card.level > DifficultyLevel.LEVEL_0
    },
    floorText() : string {
      return this.side.floor ? this.t('peiCard.floor', {floor: this.side.floor}) : ''
    }
  },
  methods: {
    showInstructions() : void {
      showModal(this.modalId)
    }
  }
})
</script>

<style lang="scss" scoped>
.actionBox {
  display: flex;
  flex-direction: column;
  position: relative;
  width: 100%;
  max-width: 22rem;
  padding: 0;
  font: inherit;
  color: #000;
  text-align: center;
  background-color: #fff;
  border: 2px solid #000;
  border-radius: 0.5rem;
  overflow: hidden;
  cursor: pointer;
  background-image: url('@/assets/icons/help-semi-transparent.webp');
  background-repeat: no-repeat;
  background-position: left 5px bottom 5px;
  background-size: 1.25rem;
  &.advanced {
    border: 0.4rem solid #ed7d31;
  }
  &.automated {
    background-color: #e3e3e3;
    color: #444;
    .banner {
      background-color: #cfcfcf;
      &.upright {
        background-color: #b7cce0;
      }
    }
  }
}
.banner {
  display: block;
  height: 1.5rem;
  line-height: 1.5rem;
  font-weight: bold;
  font-size: 0.85rem;
  text-transform: uppercase;
  border-bottom: 1px solid #000;
  &.upright {
    background-color: #9dc3e6;
  }
}
.cardSide {
  display: flex;
  align-items: center;
  min-height: 4.5rem;
  text-transform: uppercase;
  .cardText {
    display: block;
    flex: 1;
    font-size: 1.1rem;
    font-weight: bold;
    padding-left: 1.5rem;
  }
  .floor {
    display: block;
    writing-mode: vertical-rl;
    width: 1.5rem;
    font-size: 0.8rem;
  }
}
.result {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
  padding: 0.75rem 1.5rem 1.5rem 1.5rem;
  border-top: 1px dashed #999;
}
.managedByApp {
  display: block;
  font-size: 0.75rem;
  font-style: italic;
  margin-top: -1.25rem;
  padding-bottom: 0.3rem;
}
.id {
  position: absolute;
  right: 0.3rem;
  bottom: 0.1rem;
  font-size: 0.55rem;
  color: #666;
}
</style>
