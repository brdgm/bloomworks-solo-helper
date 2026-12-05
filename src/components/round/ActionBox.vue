<template>
  <button type="button" class="actionBox" :class="{automated, advanced: isAdvanced}" @click="showInstructions">
    <span class="cardSide">
      <span class="cardText">{{instructionTitle}}</span>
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
import { DeckCard } from '@/services/Card'
import DifficultyLevel from '@/services/enum/DifficultyLevel'

/**
 * Tile for Lady Pei's resolved action and the values needed to carry it out.
 * Automated actions are shown grey, actions the player carries out on the board in a warm color.
 * Click opens the execution instructions.
 */
export default defineComponent({
  name: 'ActionBox',
  components: {
    ModalDialog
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
    isAdvanced() : boolean {
      return this.deckCard.card.level > DifficultyLevel.LEVEL_0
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
  background-color: #fff2d6;
  border: 2px solid #000;
  border-radius: 0.5rem;
  overflow: hidden;
  cursor: pointer;
  background-image: url('@/assets/icons/help-semi-transparent.webp');
  background-repeat: no-repeat;
  background-position: left 5px bottom 5px;
  background-size: 1.25rem;
  &.advanced {
    border-color: #ed7d31;
  }
  &.automated {
    background-color: #e3e3e3;
    color: #444;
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
    padding: 0 1.5rem;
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
