<script setup lang="ts">
import { onBeforeUnmount, reactive, ref, shallowRef } from 'vue'
import { TresCanvas } from '@tresjs/core'
import { gsap } from 'gsap'
import { Color, PerspectiveCamera, Vector3, type AmbientLight, type DirectionalLight, type Group, type PointLight } from 'three'
import BunnyModel from './BunnyModel.vue'
import { useDeskInteractionStore, type DeskObjectId } from '../stores/deskInteraction'

const interaction = useDeskInteractionStore()
const camera = new PerspectiveCamera(42, 1, 0.1, 100)
const defaultCameraPosition = new Vector3(-4.1, 7.4, 12.8)
const defaultCameraTarget = new Vector3(0, 0.45, 0)
const cameraTarget = { x: defaultCameraTarget.x, y: defaultCameraTarget.y, z: defaultCameraTarget.z }
const hoveredObjectId = shallowRef<DeskObjectId | null>(null)
const pointer = reactive({ x: 0, y: 0 })
const isNight = ref(false)
const ambientLight = shallowRef<AmbientLight | null>(null)
const directionalLight = shallowRef<DirectionalLight | null>(null)
const monitorGlow = shallowRef<PointLight | null>(null)
const windowLight = shallowRef<PointLight | null>(null)
const dayAmbientColor = new Color('#fff3df')
const nightAmbientColor = new Color('#9fb7e8')
const dayDirectionalColor = new Color('#ffdda9')
const nightDirectionalColor = new Color('#b6caff')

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
  book: { x: -1.85, y: 0.22, z: 0.35 },
  envelope: { x: -0.25, y: 0.22, z: 0.45 },
  potted_plant: { x: 2.35, y: 0.22, z: -0.1 },
  monitor: { x: 0.45, y: 0.22, z: -0.95 },
}
const focusOffsets: Record<DeskObjectId, number> = {
  book: 0.45,
  envelope: 0.4,
  potted_plant: 0.9,
  monitor: 1.08,
}
const focusDistances: Record<DeskObjectId, number> = {
  book: 4.6,
  envelope: 4.4,
  potted_plant: 5.1,
  monitor: 4.2,
}
const focusCameraAngles: Record<DeskObjectId, Vector3> = {
  book: new Vector3(-0.62, 0.48, 0.62).normalize(),
  envelope: new Vector3(-0.5, 0.52, 0.69).normalize(),
  potted_plant: new Vector3(-0.72, 0.48, 0.5).normalize(),
  monitor: new Vector3(-0.42, 0.58, 0.7).normalize(),
}

function handlePointerMove(event: PointerEvent) {
  const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect()
  pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1
  pointer.y = ((event.clientY - bounds.top) / bounds.height) * 2 - 1
}

function resetPointer() {
  pointer.x = 0
  pointer.y = 0
}

function updateLighting() {
  const ambient = ambientLight.value
  const directional = directionalLight.value
  const glow = monitorGlow.value
  const naturalLight = windowLight.value
  if (!ambient || !directional || !glow || !naturalLight) return

  const focusMultiplier = interaction.activeObjectId ? 0.52 : 1
  gsap.to(ambient, {
    intensity: (isNight.value ? 0.55 : 1.65) * focusMultiplier,
    duration: 1.1,
    ease: 'sine.inOut',
    overwrite: 'auto',
  })
  gsap.to(directional, {
    intensity: (isNight.value ? 0.85 : 2.35) * focusMultiplier,
    duration: 1.1,
    ease: 'sine.inOut',
    overwrite: 'auto',
  })

  const ambientColor = isNight.value ? nightAmbientColor : dayAmbientColor
  const directionalColor = isNight.value ? nightDirectionalColor : dayDirectionalColor
  gsap.to(ambient.color, {
    r: ambientColor.r,
    g: ambientColor.g,
    b: ambientColor.b,
    duration: 1.1,
    ease: 'sine.inOut',
    overwrite: 'auto',
  })
  gsap.to(directional.color, {
    r: directionalColor.r,
    g: directionalColor.g,
    b: directionalColor.b,
    duration: 1.1,
    ease: 'sine.inOut',
    overwrite: 'auto',
  })
  gsap.to(glow, {
    intensity: isNight.value ? (interaction.activeObjectId === 'monitor' ? 3.4 : 2.2) : 0,
    duration: 1.1,
    ease: 'sine.inOut',
    overwrite: 'auto',
  })
  gsap.to(naturalLight, {
    intensity: isNight.value ? 0.25 : 2.1,
    duration: 1.1,
    ease: 'sine.inOut',
    overwrite: 'auto',
  })
}

function toggleTimeOfDay() {
  isNight.value = !isNight.value
  updateLighting()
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
  const target = {
    x: position.x,
    y: position.y + focusOffsets[id],
    z: position.z,
  }
  const cameraOffset = focusCameraAngles[id].clone().multiplyScalar(focusDistances[id])
  const destination = {
    x: target.x + cameraOffset.x,
    y: target.y + cameraOffset.y,
    z: target.z + cameraOffset.z,
  }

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
  updateLighting()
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
  updateLighting()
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
  if (ambientLight.value) {
    gsap.killTweensOf(ambientLight.value)
    gsap.killTweensOf(ambientLight.value.color)
  }
  if (directionalLight.value) {
    gsap.killTweensOf(directionalLight.value)
    gsap.killTweensOf(directionalLight.value.color)
  }
  if (monitorGlow.value) gsap.killTweensOf(monitorGlow.value)
  if (windowLight.value) gsap.killTweensOf(windowLight.value)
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
  <div
    class="fixed inset-0 z-0 h-screen w-screen overflow-hidden bg-gradient-to-br transition-colors duration-1000 [height:100dvh] [width:100vw]"
    :class="isNight ? 'from-[#192438] via-[#29334d] to-[#39435a]' : 'from-[#eef5ff] via-[#fffaf3] to-[#fcebf2]'"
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
      :fps-limit="45"
    >
      <TresAmbientLight ref="ambientLight" color="#fff3df" :intensity="1.65" />
      <TresDirectionalLight ref="directionalLight" :position="[4, 8, 5]" color="#ffdda9" :intensity="2.35" />

      <TresGroup :position="[-2.45, 0.1, 2.15]" :rotation="[0, Math.PI, 0]" :scale="[0.6, 0.6, 0.6]">
        <BunnyModel
          :pointer-x="pointer.x"
          :pointer-y="pointer.y"
          :scroll-y="0"
          :scroll-at="Number.NEGATIVE_INFINITY"
        />
      </TresGroup>

      <TresMesh
        :position="[0, -2.14, 0]"
        :rotation="[-Math.PI / 2, 0, 0]"
        @click="handleBackgroundClick"
      >
        <TresPlaneGeometry :args="[30, 30]" />
        <TresMeshStandardMaterial color="#f4e9e4" :roughness="0.96" />
      </TresMesh>
      <TresMesh :position="[0, 2.1, -4.4]" @click="handleBackgroundClick">
        <TresPlaneGeometry :args="[30, 9]" />
        <TresMeshStandardMaterial color="#f8e9ee" :roughness="0.96" />
      </TresMesh>
      <TresMesh :position="[5.2, 2.1, 0]" :rotation="[0, -Math.PI / 2, 0]" @click="handleBackgroundClick">
        <TresPlaneGeometry :args="[30, 9]" />
        <TresMeshStandardMaterial color="#eaf1fa" :roughness="0.96" />
      </TresMesh>

      <TresGroup :position="[5.08, 2.1, -1.5]" :rotation="[0, -Math.PI / 2, 0]">
        <TresMesh>
          <TresPlaneGeometry :args="[2.55, 1.85]" />
          <TresMeshStandardMaterial
            color="#b9ddf3"
            :emissive="isNight ? '#465a83' : '#9dd7f1'"
            :emissive-intensity="isNight ? 0.35 : 0.7"
            :roughness="0.5"
          />
        </TresMesh>
        <TresMesh :position="[0, 0, 0.06]">
          <TresBoxGeometry :args="[2.8, 0.14, 0.12]" />
          <TresMeshStandardMaterial color="#fff4e8" :roughness="0.72" />
        </TresMesh>
        <TresMesh :position="[0, -0.93, 0.06]">
          <TresBoxGeometry :args="[2.8, 0.14, 0.12]" />
          <TresMeshStandardMaterial color="#fff4e8" :roughness="0.72" />
        </TresMesh>
        <TresMesh :position="[-1.33, 0, 0.06]">
          <TresBoxGeometry :args="[0.14, 1.85, 0.12]" />
          <TresMeshStandardMaterial color="#fff4e8" :roughness="0.72" />
        </TresMesh>
        <TresMesh :position="[1.33, 0, 0.06]">
          <TresBoxGeometry :args="[0.14, 1.85, 0.12]" />
          <TresMeshStandardMaterial color="#fff4e8" :roughness="0.72" />
        </TresMesh>
        <TresMesh :position="[0, 0, 0.07]">
          <TresBoxGeometry :args="[0.09, 1.72, 0.13]" />
          <TresMeshStandardMaterial color="#fff4e8" :roughness="0.72" />
        </TresMesh>
        <TresMesh :position="[0.72, 0.44, 0.1]" :scale="[0.2, 0.2, 0.08]">
          <TresSphereGeometry :args="[1, 12, 8]" />
          <TresMeshBasicMaterial :color="isNight ? '#fff1be' : '#ffe9a8'" />
        </TresMesh>
        <TresMesh :position="[-0.82, -0.37, 0.1]" :scale="[0.42, 0.62, 0.1]">
          <TresConeGeometry :args="[1, 1.7, 6]" />
          <TresMeshStandardMaterial color="#93bd9d" :roughness="0.9" />
        </TresMesh>
        <TresMesh :position="[-0.22, -0.48, 0.1]" :scale="[0.32, 0.48, 0.1]">
          <TresConeGeometry :args="[1, 1.4, 6]" />
          <TresMeshStandardMaterial color="#aacda7" :roughness="0.9" />
        </TresMesh>
        <TresMesh :position="[-0.82, -0.85, 0.11]" :scale="[0.1, 0.42, 0.1]">
          <TresCylinderGeometry :args="[0.35, 0.45, 1, 6]" />
          <TresMeshStandardMaterial color="#b89175" :roughness="0.95" />
        </TresMesh>
        <TresMesh :position="[-0.22, -0.82, 0.11]" :scale="[0.1, 0.34, 0.1]">
          <TresCylinderGeometry :args="[0.35, 0.45, 1, 6]" />
          <TresMeshStandardMaterial color="#b89175" :roughness="0.95" />
        </TresMesh>
        <TresPointLight ref="windowLight" :position="[-0.3, 0.25, 0.5]" color="#ffe6bf" :intensity="2.1" :distance="12" :decay="2" />
      </TresGroup>

      <TresGroup :position="[5, 2.1, 0.05]" :rotation="[0, -Math.PI / 2, 0]">
        <TresMesh :position="[0, 0, 0]">
          <TresBoxGeometry :args="[0.55, 2.05, 0.12]" />
          <TresMeshStandardMaterial color="#f3c9d8" :transparent="true" :opacity="0.84" :roughness="0.9" />
        </TresMesh>
        <TresMesh :position="[-0.14, 0, 0.08]">
          <TresBoxGeometry :args="[0.07, 2.05, 0.08]" />
          <TresMeshStandardMaterial color="#e8b3c8" :transparent="true" :opacity="0.55" />
        </TresMesh>
        <TresMesh :position="[0.14, 0, 0.08]">
          <TresBoxGeometry :args="[0.07, 2.05, 0.08]" />
          <TresMeshStandardMaterial color="#e8b3c8" :transparent="true" :opacity="0.55" />
        </TresMesh>
        <TresMesh :position="[0, 1.08, 0]">
          <TresBoxGeometry :args="[0.78, 0.1, 0.16]" />
          <TresMeshStandardMaterial color="#e8b3c8" />
        </TresMesh>
      </TresGroup>

      <TresMesh
        :position="[0, -0.05, 0]"
        @click="handleBackgroundClick"
      >
        <TresBoxGeometry :args="[6.8, 0.3, 3.2]" />
        <TresMeshStandardMaterial color="#f4d8c6" :roughness="0.88" />
      </TresMesh>

      <TresMesh :position="[-2.9, -1.08, 1.15]">
        <TresBoxGeometry :args="[0.22, 2, 0.22]" />
        <TresMeshStandardMaterial color="#e9c9b4" />
      </TresMesh>
      <TresMesh :position="[2.9, -1.08, 1.15]">
        <TresBoxGeometry :args="[0.22, 2, 0.22]" />
        <TresMeshStandardMaterial color="#e9c9b4" />
      </TresMesh>
      <TresMesh :position="[-2.9, -1.08, -1.15]">
        <TresBoxGeometry :args="[0.22, 2, 0.22]" />
        <TresMeshStandardMaterial color="#e9c9b4" />
      </TresMesh>
      <TresMesh :position="[2.9, -1.08, -1.15]">
        <TresBoxGeometry :args="[0.22, 2, 0.22]" />
        <TresMeshStandardMaterial color="#e9c9b4" />
      </TresMesh>

      <TresGroup :position="[-2.45, 0, 2.2]" :rotation="[0, Math.PI, 0]">
        <TresMesh :position="[0, -0.8, 0]">
          <TresBoxGeometry :args="[1.5, 0.16, 1.35]" />
          <TresMeshStandardMaterial color="#d9bce3" :roughness="0.8" />
        </TresMesh>
        <TresMesh :position="[0, -0.35, -0.54]">
          <TresBoxGeometry :args="[1.45, 0.82, 0.14]" />
          <TresMeshStandardMaterial color="#d9bce3" :roughness="0.8" />
        </TresMesh>
        <TresMesh :position="[-0.58, -1.46, 0.48]">
          <TresBoxGeometry :args="[0.12, 1.32, 0.12]" />
          <TresMeshStandardMaterial color="#c6a9d2" />
        </TresMesh>
        <TresMesh :position="[0.58, -1.46, 0.48]">
          <TresBoxGeometry :args="[0.12, 1.32, 0.12]" />
          <TresMeshStandardMaterial color="#c6a9d2" />
        </TresMesh>
        <TresMesh :position="[-0.58, -1.46, -0.48]">
          <TresBoxGeometry :args="[0.12, 1.32, 0.12]" />
          <TresMeshStandardMaterial color="#c6a9d2" />
        </TresMesh>
        <TresMesh :position="[0.58, -1.46, -0.48]">
          <TresBoxGeometry :args="[0.12, 1.32, 0.12]" />
          <TresMeshStandardMaterial color="#c6a9d2" />
        </TresMesh>
      </TresGroup>

      <TresGroup ref="book" :position="[objectPositions.book.x, objectPositions.book.y, objectPositions.book.z]" :rotation="[0, Math.PI / 2, 0]">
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
        <TresPointLight
          ref="monitorGlow"
          :position="[0, 1.12, 0.38]"
          color="#b9e8ff"
          :intensity="0"
          :distance="5"
          :decay="2"
        />
      </TresGroup>
    </TresCanvas>

    <div class="pointer-events-none absolute inset-x-5 bottom-5 z-10 flex items-center justify-between gap-2 sm:inset-x-8 sm:bottom-8">
      <p class="rounded-full bg-white/80 px-4 py-2 text-xs text-macaron-ink/70 shadow-soft backdrop-blur">
        move your mouse · click a desk object
      </p>
      <div class="pointer-events-auto flex items-center gap-2">
        <button
          class="rounded-full bg-white/90 px-4 py-2 text-xs text-macaron-ink shadow-soft backdrop-blur transition hover:bg-macaron-blue"
          type="button"
          @click="toggleTimeOfDay"
        >
          {{ isNight ? '🌙 Night' : '☀️ Day' }}
        </button>
        <button
          v-if="interaction.activeObjectId"
          class="rounded-full bg-white px-4 py-2 text-xs text-macaron-ink shadow-soft transition hover:bg-macaron-pink"
          type="button"
          @click="restoreScene"
        >
          Close
        </button>
      </div>
    </div>
  </div>
</template>
