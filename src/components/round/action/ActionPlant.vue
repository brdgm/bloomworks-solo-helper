<template>
  <ActionBox :deckCard="deckCard" :instructionTitle="t('rules.action.plant.title')" :automated="true">
    <span v-for="(item, index) in action.planted" :key="index" class="planted">
      <FlowerIcon :flower="item.flower" class="flowerIcon"/>
      <span>{{t('botAction.plant.planted', {season: t(`season.${item.season}`)})}}</span>
    </span>
    <span v-if="action.planted.length == 0">{{t('botAction.noAction')}}</span>
    <template #instruction>
      <p v-html="t('rules.action.plant.managedByApp')"></p>
      <p v-for="(item, index) in extensions" :key="index"
          v-html="t(`botAction.plant.extension.${item.extension}`, {season: t(`season.${item.season}`)})"></p>
      <p v-html="t('rules.general.noBoardAction')"></p>
    </template>
  </ActionBox>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'
import { useI18n } from 'vue-i18n'
import { DeckCard } from '@/services/Card'
import { PlantActionResult, PlantedFlower } from '@/services/BotActions'
import ActionBox from '../ActionBox.vue'
import FlowerIcon from '@/components/structure/FlowerIcon.vue'

export default defineComponent({
  name: 'ActionPlant',
  components: {
    ActionBox,
    FlowerIcon
  },
  setup() {
    const { t } = useI18n()
    return { t }
  },
  props: {
    deckCard: {
      type: Object as PropType<DeckCard>,
      required: true
    },
    action: {
      type: Object as PropType<PlantActionResult>,
      required: true
    }
  },
  computed: {
    extensions() : PlantedFlower[] {
      return this.action.planted.filter(item => item.extension)
    }
  }
})
</script>

<style lang="scss" scoped>
.planted {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.flowerIcon {
  width: 1.75rem;
}
</style>
