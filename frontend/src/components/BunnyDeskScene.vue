<script setup lang="ts">
import { onBeforeUnmount, shallowRef } from 'vue'
import { TresCanvas } from '@tresjs/core'
import { gsap } from 'gsap'
import { PerspectiveCamera, Vector3, type Group } from 'three'
import BunnyModel from './BunnyModel.vue'
import { useDeskInteractionStore, type DeskObjectId } from '../stores/deskInteraction'

const interaction = useDeskInteractionStore()
const camera = new PerspectiveCamera(38, 1, 0.1, 100)
const defaultCameraPosition = new Vector3(0, 4.4, 9)
const defaultCameraTarget = new Vector3(0, 0.5, 0)
const cameraTarget = { x: defaultCameraTarget.x, y: defaultCameraTarget.y, z: defaultCameraTarget.z }
const hoveredObjectId = shallowRef<DeskObjectId | null>(null)

camera.position.copy(defaultCameraPosition)
camera.lookAt(defaultCameraTarget)

const book = shallowRef<Group | null>(null)
const envelope = shallowRef<Group | null>(null)
const pottedPlant = shallowRef<Group | null>(null)
const monitor = shallowRef<Group | null>(null)

const objectRefs: Record<DeskObjectId, typeof book> = {
  book,
  envelope,
  potted_plant: pottedPlant,
  monitor,
}

const objectPositions: Record<DeskObjectId, { x: number; y: number; z: number }> = {
  book: { x: -2.35, y: 0.2, z: 0.3 },
  envelope: { x: -0.65, y: 0.2, z: 0.55 },
  potted_plant: { x: 2.45, y: 0.2, z: -0.25 },
  monitor: { x: 0.45, y: 0.2, z: -1.05 },
}

function getObject(id: DeskObjectId) {
  return objectRefs[id].value
}

function setHoveredObject(id: DeskObjectId, isHovered: boolean) {
  const object = getObject(id)
  if (!object) return

  hoveredObjectId.value = isHovered ? id : hoveredObjectId.value === id ? null : hoveredObjectId.value
  const isActive = interaction.activeObjectId === id
  gsap.to(object.scale, {
    x: isHovered || isActive ? 1.045 : 1,
    y: isHovered || isActive ? 1.045 : 1,
    z: isHovered || isActive ? 1.045 : 1,
    duration: 0.2,
    overwrite: 'auto',
  })
}

function focusObject(id: DeskObjectId) {
  const position = objectPositions[id]
  const target = { x: position.x, y: position.y + 0.35, z: position.z }
  const destination = { x: position.x * 0.82, y: position.y + 1.55, z: position.z + 4.2 }

  gsap.to(camera.position, {
    ...destination,
    duration: 0.9,
    ease: 'power3.inOut',
    overwrite: 'auto',
    onUpdate: () => camera.lookAt(cameraTarget.x, cameraTarget.y, cameraTarget.z),
  })
  gsap.to(cameraTarget, {
    ...target,
    duration: 0.9,
    ease: 'power3.inOut',
    overwrite: 'auto',
    onUpdate: () => camera.lookAt(cameraTarget.x, cameraTarget.y, cameraTarget.z),
  })
}

function selectObject(id: DeskObjectId) {
  const selected = getObject(id)
  if (!selected) return

  const previousId = interaction.activeObjectId
  if (previousId && previousId !== id) {
    const previousObject = getObject(previousId)
    if (previousObject) {
      gsap.to(previousObject.position, {
        y: objectPositions[previousId].y,
        duration: 0.45,
        ease: 'power2.out',
        overwrite: 'auto',
      })
      if (hoveredObjectId.value !== previousId) {
        gsap.to(previousObject.scale, { x: 1, y: 1, z: 1, duration: 0.2, overwrite: 'auto' })
      }
    }
  }

  interaction.selectObject(id)
  gsap.to(selected.position, {
    y: objectPositions[id].y + 0.5,
    duration: 0.5,
    ease: 'back.out(1.7)',
    overwrite: 'auto',
  })
  setHoveredObject(id, true)
  focusObject(id)
}

function restoreScene() {
  for (const id of Object.keys(objectRefs) as DeskObjectId[]) {
    const object = getObject(id)
    if (!object) continue

    gsap.to(object.position, {
      y: objectPositions[id].y,
      duration: 0.5,
      ease: 'power2.inOut',
      overwrite: 'auto',
    })
    gsap.to(object.scale, {
      x: hoveredObjectId.value === id ? 1.045 : 1,
      y: hoveredObjectId.value === id ? 1.045 : 1,
      z: hoveredObjectId.value === id ? 1.045 : 1,
      duration: 0.25,
      overwrite: 'auto',
    })
  }

  interaction.clearActiveObject()
  gsap.to(camera.position, {
    x: defaultCameraPosition.x,
    y: defaultCameraPosition.y,
    z: defaultCameraPosition.z,
    duration: 0.9,
    ease: 'power3.inOut',
    overwrite: 'auto',
    onUpdate: () => camera.lookAt(cameraTarget.x, cameraTarget.y, cameraTarget.z),
  })
  gsap.to(cameraTarget, {
    x: defaultCameraTarget.x,
    y: defaultCameraTarget.y,
    z: defaultCameraTarget.z,
    duration: 0.9,
    ease: 'power3.inOut',
    overwrite: 'auto',
    onUpdate: () => camera.lookAt(cameraTarget.x, cameraTarget.y, cameraTarget.z),
  })
}

function handleBackgroundClick() {
  if (interaction.activeObjectId) restoreScene()
}

onBeforeUnmount(() => {
  gsap.killTweensOf(camera.position)
  gsap.killTweensOf(cameraTarget)
  for (const id of Object.keys(objectRefs) as DeskObjectId[]) {
    const object = getObject(id)
    if (object) {
      gsap.killTweensOf(object.position)
      gsap.killTweensOf(object.scale)
    }
  }
})
</script>

<template>
  <div class="relative h-72 w-full overflow-hidden rounded-[2rem] bg-gradient-to-br from-macaron-blue via-milk to-macaron-pink sm:h-80">
    <TresCanvas
      class="absolute inset-0 h-full w-full"
      :camera="camera"
      :alpha="true"
      clear-color="#ffffff"
      :clear-alpha="0"
      :antialias="true"
      :fps-limit="30"
    >
      <TresAmbientLight :intensity="1.8" />
      <TresDirectionalLight :position="[3, 6, 5]" :intensity="2.4" />

      <TresGroup :position="[-2.85, 0.58, -1.45]" :scale="[0.32, 0.32, 0.32]">
        <BunnyModel :pointer-x="0" :pointer-y="0" :scroll-y="0" :scroll-at="Number.NEGATIVE_INFINITY" />
      </TresGroup>

      <TresMesh
        :position="[0, 0, 0]"
        @click="handleBackgroundClick"
      >
        <TresBoxGeometry :args="[7.2, 0.3, 4.2]" />
        <TresMeshStandardMaterial color="#f4d8c6" :roughness="0.88" />
      </TresMesh>

      <TresMesh :position="[-3.1, -1.05, 1.65]">
        <TresBoxGeometry :args="[0.22, 2, 0.22]" />
        <TresMeshStandardMaterial color="#e9c9b4" />
      </TresMesh>
      <TresMesh :position="[3.1, -1.05, 1.65]">
        <TresBoxGeometry :args="[0.22, 2, 0.22]" />
        <TresMeshStandardMaterial color="#e9c9b4" />
      </TresMesh>
      <TresMesh :position="[-3.1, -1.05, -1.65]">
        <TresBoxGeometry :args="[0.22, 2, 0.22]" />
        <TresMeshStandardMaterial color="#e9c9b4" />
      </TresMesh>
      <TresMesh :position="[3.1, -1.05, -1.65]">
        <TresBoxGeometry :args="[0.22, 2, 0.22]" />
        <TresMeshStandardMaterial color="#e9c9b4" />
      </TresMesh>

      <TresGroup ref="book" :position="[objectPositions.book.x, objectPositions.book.y, objectPositions.book.z]">
        <TresMesh
          :position="[0, 0.13, 0]"
          @pointer-enter="setHoveredObject('book', true)"
          @pointer-leave="setHoveredObject('book', false)"
          @click.stop="selectObject('book')"
        >
          <TresBoxGeometry :args="[1.25, 0.22, 1.45]" />
          <TresMeshStandardMaterial color="#f3a9c5" :roughness="0.72" />
        </TresMesh>
        <TresMesh :position="[0, 0.26, 0]">
          <TresBoxGeometry :args="[1.15, 0.045, 1.35]" />
          <TresMeshStandardMaterial color="#fff4e8" />
        </TresMesh>
      </TresGroup>

      <TresGroup ref="envelope" :position="[objectPositions.envelope.x, objectPositions.envelope.y, objectPositions.envelope.z]">
        <TresMesh
          :position="[0, 0.13, 0]"
          @pointer-enter="setHoveredObject('envelope', true)"
          @pointer-leave="setHoveredObject('envelope', false)"
          @click.stop="selectObject('envelope')"
        >
          <TresBoxGeometry :args="[1.25, 0.12, 0.85]" />
          <TresMeshStandardMaterial color="#d5e9f8" :roughness="0.7" />
        </TresMesh>
        <TresMesh :position="[0, 0.21, 0.01]" :rotation="[0, 0, Math.PI]">
          <TresConeGeometry :args="[0.62, 0.32, 4]" />
          <TresMeshStandardMaterial color="#b9d8f1" :roughness="0.72" />
        </TresMesh>
      </TresGroup>

      <TresGroup ref="pottedPlant" :position="[objectPositions.potted_plant.x, objectPositions.potted_plant.y, objectPositions.potted_plant.z]">
        <TresMesh
          :position="[0, 0.32, 0]"
          @pointer-enter="setHoveredObject('potted_plant', true)"
          @pointer-leave="setHoveredObject('potted_plant', false)"
          @click.stop="selectObject('potted_plant')"
        >
          <TresCylinderGeometry :args="[0.32, 0.42, 0.62, 8]" />
          <TresMeshStandardMaterial color="#f0bd9e" :roughness="0.82" />
        </TresMesh>
        <TresMesh :position="[-0.2, 0.92, 0]" :scale="[0.22, 0.48, 0.2]" :rotation="[0, 0, -0.42]">
          <TresSphereGeometry :args="[1, 8, 6]" />
          <TresMeshStandardMaterial color="#a9d8b8" :roughness="0.78" />
        </TresMesh>
        <TresMesh :position="[0.18, 1.02, 0]" :scale="[0.22, 0.5, 0.2]" :rotation="[0, 0, 0.38]">
          <TresSphereGeometry :args="[1, 8, 6]" />
          <TresMeshStandardMaterial color="#8fc8a5" :roughness="0.78" />
        </TresMesh>
        <TresMesh :position="[0, 1.2, -0.08]" :scale="[0.2, 0.45, 0.18]">
          <TresSphereGeometry :args="[1, 8, 6]" />
          <TresMeshStandardMaterial color="#b7dfbd" :roughness="0.78" />
        </TresMesh>
      </TresGroup>

      <TresGroup ref="monitor" :position="[objectPositions.monitor.x, objectPositions.monitor.y, objectPositions.monitor.z]">
        <TresMesh
          :position="[0, 1.12, 0]"
          @pointer-enter="setHoveredObject('monitor', true)"
          @pointer-leave="setHoveredObject('monitor', false)"
          @click.stop="selectObject('monitor')"
        >
          <TresBoxGeometry :args="[2.1, 1.35, 0.16]" />
          <TresMeshStandardMaterial color="#d8cbed" :roughness="0.7" />
        </TresMesh>
        <TresMesh :position="[0, 1.12, 0.095]">
          <TresBoxGeometry :args="[1.78, 1.03, 0.025]" />
          <TresMeshStandardMaterial color="#c6e8f4" :emissive="'#b8e4f2'" :emissive-intensity="0.22" />
        </TresMesh>
        <TresMesh :position="[0, 0.33, 0]">
          <TresBoxGeometry :args="[0.16, 0.48, 0.16]" />
          <TresMeshStandardMaterial color="#d8cbed" />
        </TresMesh>
        <TresMesh :position="[0, 0.1, 0.12]">
          <TresBoxGeometry :args="[0.8, 0.1, 0.5]" />
          <TresMeshStandardMaterial color="#d8cbed" />
        </TresMesh>
      </TresGroup>
    </TresCanvas>

    <div class="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
      <p class="rounded-full bg-white/75 px-3 py-1 text-[10px] text-macaron-ink/70">
        click the desk objects to explore
      </p>
      <button
        v-if="interaction.activeObjectId"
        class="pointer-events-auto rounded-full bg-white px-3 py-1 text-xs text-macaron-ink shadow-soft transition hover:bg-macaron-pink"
        type="button"
        @click="restoreScene"
      >
        Close
      </button>
    </div>
  </div>
</template>
