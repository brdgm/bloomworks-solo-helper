<template>
  <div class="sidebar">
    <div>
      <span class="fw-bold">{{t(`season.${season}`)}}</span> {{t('sideBar.year', {year})}}<br/>
      <span class="small">{{t('sideBar.startPlayer', {player: t(`player.${navigationState.startPlayer}`)})}}</span>
    </div>
    <hr/>
    <SideBarMarket :marketPrices="navigationState.marketPrices" :readOnly="readOnly"/>
    <hr/>
    <SideBarBot :botPersistence="navigationState.botPersistence" :season="season"/>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { useI18n } from 'vue-i18n'
import NavigationState from '@/util/NavigationState'
import Season from '@/services/enum/Season'
import SideBarMarket from './SideBarMarket.vue'
import SideBarBot from './SideBarBot.vue'

export default defineComponent({
  name: 'SideBar',
  components: {
    SideBarMarket,
    SideBarBot
  },
  setup() {
    const { t } = useI18n()
    return { t }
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
</style>
