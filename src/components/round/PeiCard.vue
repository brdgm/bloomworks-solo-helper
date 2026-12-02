<template>
  <span class="peiCard" :class="{rotated: deckCard.rotated, advanced: isAdvanced}">
    <span class="banner upright" :class="{pass: card.upright.pass}">{{card.upright.pass ? t('peiCard.pass') : ''}}</span>
    <span class="side">
      <span class="text">
        <span v-for="line in getTextLines(card.upright)" :key="line" class="line">{{line}}</span>
      </span>
      <span class="floor">{{getFloorText(card.upright)}}</span>
    </span>
    <span class="side upsideDown">
      <span class="text">
        <span v-for="line in getTextLines(card.rotated)" :key="line" class="line">{{line}}</span>
      </span>
      <span class="floor">{{getFloorText(card.rotated)}}</span>
    </span>
    <span class="id">{{card.id}}</span>
    <span class="banner rotatedBanner upsideDown" :class="{pass: card.rotated.pass}">{{card.rotated.pass ? t('peiCard.pass') : ''}}</span>
  </span>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'
import { useI18n } from 'vue-i18n'
import Card, { CardSide, DeckCard } from '@/services/Card'
import Action from '@/services/enum/Action'
import DifficultyLevel from '@/services/enum/DifficultyLevel'

/**
 * Lady Pei card as on the print-and-play cards: upright side at the top, rotated side upside-down at the bottom.
 * If the card lies rotated, the whole card is turned by 180 degrees.
 */
export default defineComponent({
  name: 'PeiCard',
  setup() {
    const { t } = useI18n()
    return { t }
  },
  props: {
    deckCard: {
      type: Object as PropType<DeckCard>,
      required: true
    }
  },
  computed: {
    card() : Card {
      return this.deckCard.card
    },
    isAdvanced() : boolean {
      return this.card.level > DifficultyLevel.LEVEL_0
    }
  },
  methods: {
    getTextLines(side: CardSide) : string[] {
      const lines = [this.getActionText(side)]
      if (side.floorSelection) {
        let selectionText = this.t(`peiCard.floorSelection.${side.floorSelection}`)
        if (side.windowSelection) {
          const windowSelectionText = this.t(`peiCard.windowSelection.${side.windowSelection}`)
          selectionText += ` ${windowSelectionText}`
        }
        lines.push(selectionText)
      }
      return lines
    },
    getActionText(side: CardSide) : string {
      let text = side.action == Action.PLANT && side.plantCount && side.plantCount > 1
        ? this.t('peiCard.action.plantCount', {count: side.plantCount})
        : this.t(`peiCard.action.${side.action}`)
      if (side.temporary) {
        // text variation selector: show the arrow as text glyph, not as emoji
        text += ' ↪\uFE0E'
      }
      return text
    },
    getFloorText(side: CardSide) : string {
      return side.floor ? this.t('peiCard.floor', {floor: side.floor}) : ''
    }
  }
})
</script>

<style lang="scss" scoped>
.peiCard {
  display: inline-flex;
  flex-direction: column;
  position: relative;
  width: 10rem;
  height: 14rem;
  border: 1px solid #000;
  border-radius: 0.5rem;
  background-color: #fff;
  overflow: hidden;
  text-transform: uppercase;
  &.advanced {
    border: 0.4rem solid #ed7d31;
  }
  &.rotated {
    transform: rotate(180deg);
  }
}
.banner {
  display: block;
  height: 1.5rem;
  line-height: 1.5rem;
  text-align: center;
  font-weight: bold;
  font-size: 0.85rem;
  border-bottom: 1px solid #000;
  &.upright {
    background-color: #9dc3e6;
  }
  &.rotatedBanner {
    border-bottom: none;
    border-top: 1px solid #000;
  }
}
.side {
  display: flex;
  flex: 1;
  align-items: center;
  position: relative;
  .text {
    display: flex;
    flex-direction: column;
    flex: 1;
    text-align: center;
    font-size: 0.95rem;
    padding-left: 1.2rem;
  }
  .floor {
    display: block;
    writing-mode: vertical-rl;
    width: 1.2rem;
    font-size: 0.8rem;
    text-align: center;
  }
}
.side + .side {
  border-top: 1px dashed #bbb;
}
.upsideDown {
  transform: rotate(180deg);
}
.id {
  position: absolute;
  right: 0.3rem;
  bottom: 1.6rem;
  font-size: 0.55rem;
  color: #666;
}
</style>
