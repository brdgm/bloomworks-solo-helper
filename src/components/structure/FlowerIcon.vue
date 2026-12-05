<template>
  <img :src="imageUrl" width="28" :alt="flower" draggable="false"/>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import Flower from '@/services/enum/Flower'

export default defineComponent({
  name: 'FlowerIcon',
  props: {
    flower: {
      type: String as () => Flower,
      required: true
    }
  },
  computed: {
    imageUrl() : string {
      return new URL(`/src/assets/icons/flower/${this.flower}.webp`, import.meta.url).toString()
    }
  }
})
</script>

<style scoped>
img {
  height: auto;
}
</style>
