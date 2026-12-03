<script setup lang="ts">
import { shallowRef } from 'vue'
import type { Group } from 'three'
import { useLoop } from '@tresjs/core'

const props = defineProps<{
  pointerX: number
  pointerY: number
  scrollY: number
  scrollAt: number
}>()

const bunny = shallowRef<Group | null>(null)

useLoop().onRender(({ elapsed }) => {
  const group = bunny.value
  if (!group) return

  const scrollProgress = Math.min(props.scrollY / (window.innerHeight * 1.8), 1)
  const targetX = props.pointerX * 0.18 - scrollProgress * 0.55
  const targetRotationY = props.pointerX * 0.22 + scrollProgress * 0.16
  const targetRotationX = -props.pointerY * 0.1
  const jumpProgress = Math.max(0, 1 - (performance.now() - props.scrollAt) / 700)
  const jump = Math.sin(jumpProgress * Math.PI) * 0.42

  group.position.x += (targetX - group.position.x) * 0.045
  group.position.y = Math.sin(elapsed * 1.25) * 0.12 + jump
  group.rotation.x += (targetRotationX - group.rotation.x) * 0.045
  group.rotation.y += (targetRotationY - group.rotation.y) * 0.045
})
</script>

<template>
  <TresGroup ref="bunny">
    <TresMesh :position="[0, -0.5, 0]" :scale="[0.72, 0.85, 0.62]">
      <TresSphereGeometry :args="[1, 20, 16]" />
      <TresMeshStandardMaterial color="#fffaf7" :roughness="0.8" />
    </TresMesh>

    <TresMesh :position="[0, 0.42, 0.06]" :scale="[0.72, 0.68, 0.65]">
      <TresSphereGeometry :args="[1, 24, 18]" />
      <TresMeshStandardMaterial color="#fffaf7" :roughness="0.78" />
    </TresMesh>

    <TresMesh :position="[-0.38, 1.25, 0]" :rotation="[0, 0, 0.13]" :scale="[0.2, 0.72, 0.16]">
      <TresSphereGeometry :args="[1, 16, 12]" />
      <TresMeshStandardMaterial color="#fffaf7" :roughness="0.8" />
    </TresMesh>
    <TresMesh :position="[-0.38, 1.26, 0.13]" :rotation="[0, 0, 0.13]" :scale="[0.09, 0.48, 0.035]">
      <TresSphereGeometry :args="[1, 16, 12]" />
      <TresMeshStandardMaterial color="#f4c8db" :roughness="0.85" />
    </TresMesh>
    <TresMesh :position="[0.38, 1.25, 0]" :rotation="[0, 0, -0.13]" :scale="[0.2, 0.72, 0.16]">
      <TresSphereGeometry :args="[1, 16, 12]" />
      <TresMeshStandardMaterial color="#fffaf7" :roughness="0.8" />
    </TresMesh>
    <TresMesh :position="[0.38, 1.26, 0.13]" :rotation="[0, 0, -0.13]" :scale="[0.09, 0.48, 0.035]">
      <TresSphereGeometry :args="[1, 16, 12]" />
      <TresMeshStandardMaterial color="#f4c8db" :roughness="0.85" />
    </TresMesh>

    <TresMesh :position="[-0.25, 0.5, 0.59]" :scale="[0.055, 0.075, 0.045]">
      <TresSphereGeometry :args="[1, 12, 10]" />
      <TresMeshStandardMaterial color="#665f70" />
    </TresMesh>
    <TresMesh :position="[0.25, 0.5, 0.59]" :scale="[0.055, 0.075, 0.045]">
      <TresSphereGeometry :args="[1, 12, 10]" />
      <TresMeshStandardMaterial color="#665f70" />
    </TresMesh>
    <TresMesh :position="[0, 0.27, 0.7]" :scale="[0.09, 0.065, 0.06]">
      <TresSphereGeometry :args="[1, 12, 10]" />
      <TresMeshStandardMaterial color="#eca9c4" />
    </TresMesh>

    <TresMesh :position="[-0.58, -0.52, 0.05]" :rotation="[0, 0, -0.45]" :scale="[0.22, 0.42, 0.2]">
      <TresSphereGeometry :args="[1, 16, 12]" />
      <TresMeshStandardMaterial color="#fffaf7" :roughness="0.8" />
    </TresMesh>
    <TresMesh :position="[0.58, -0.52, 0.05]" :rotation="[0, 0, 0.45]" :scale="[0.22, 0.42, 0.2]">
      <TresSphereGeometry :args="[1, 16, 12]" />
      <TresMeshStandardMaterial color="#fffaf7" :roughness="0.8" />
    </TresMesh>
    <TresMesh :position="[-0.3, -1.2, 0.15]" :scale="[0.3, 0.22, 0.38]">
      <TresSphereGeometry :args="[1, 16, 12]" />
      <TresMeshStandardMaterial color="#fffaf7" :roughness="0.8" />
    </TresMesh>
    <TresMesh :position="[0.3, -1.2, 0.15]" :scale="[0.3, 0.22, 0.38]">
      <TresSphereGeometry :args="[1, 16, 12]" />
      <TresMeshStandardMaterial color="#fffaf7" :roughness="0.8" />
    </TresMesh>
  </TresGroup>
</template>
