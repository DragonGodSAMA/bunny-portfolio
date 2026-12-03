<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive } from 'vue'
import { TresCanvas } from '@tresjs/core'
import { PerspectiveCamera } from 'three'
import BunnyModel from './BunnyModel.vue'

const interaction = reactive({
  pointerX: 0,
  pointerY: 0,
  scrollY: 0,
  scrollAt: Number.NEGATIVE_INFINITY,
})

const camera = new PerspectiveCamera(38, 1, 0.1, 100)
camera.position.set(0, 0, 7)

function handlePointerMove(event: PointerEvent) {
  const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect()
  interaction.pointerX = ((event.clientX - bounds.left) / bounds.width) * 2 - 1
  interaction.pointerY = ((event.clientY - bounds.top) / bounds.height) * 2 - 1
}

function resetPointer() {
  interaction.pointerX = 0
  interaction.pointerY = 0
}

function handleScroll() {
  const scrollY = window.scrollY
  if (scrollY !== interaction.scrollY) {
    interaction.scrollAt = performance.now()
  }
  interaction.scrollY = scrollY
}

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <div
    class="relative h-72 w-full overflow-hidden rounded-[2rem] bg-gradient-to-br from-macaron-blue via-milk to-macaron-pink sm:h-80"
    role="img"
    aria-label="A softly floating 3D bunny"
    @pointermove="handlePointerMove"
    @pointerleave="resetPointer"
  >
    <TresCanvas
      class="absolute inset-0 h-full w-full"
      :camera="camera"
      :alpha="true"
      clear-color="#ffffff"
      :clear-alpha="0"
      :antialias="true"
      :fps-limit="30"
    >
      <TresAmbientLight :intensity="2.1" />
      <TresDirectionalLight :position="[3, 5, 6]" :intensity="2.2" />
      <BunnyModel
        :pointer-x="interaction.pointerX"
        :pointer-y="interaction.pointerY"
        :scroll-y="interaction.scrollY"
        :scroll-at="interaction.scrollAt"
      />
    </TresCanvas>
    <span class="pointer-events-none absolute bottom-4 left-0 right-0 text-center text-xs text-macaron-ink/60">
      move your cursor to say hello
    </span>
  </div>
</template>
