<script setup lang="ts">
import BunnyDeskScene from '../components/BunnyDeskScene.vue'
import { useProfileStore } from '../stores/profile'

const profileStore = useProfileStore()
</script>

<template>
  <BunnyDeskScene />
  <main class="pointer-events-none fixed left-5 top-28 z-10 max-w-xs sm:left-8">
    <section class="pointer-events-none rounded-[2rem] bg-milk/90 p-5 shadow-soft backdrop-blur sm:p-6">
      <p v-if="profileStore.loading">Loading profile...</p>
      <p v-else-if="profileStore.error" class="text-red-500">{{ profileStore.error }}</p>
      <template v-else-if="profileStore.profile">
        <p class="text-sm font-semibold tracking-wide text-macaron-ink/70">A BUNNY'S PROGRAMMER DESK</p>
        <h1 class="font-rounded mt-2 text-3xl text-macaron-ink sm:text-4xl">
          {{ profileStore.profile.name }}
        </h1>
        <p class="mt-4 text-macaron-ink/75">
          {{ profileStore.profile.location }} · {{ profileStore.profile.age }} · {{ profileStore.profile.gender }}
        </p>
      </template>
    </section>
  </main>
</template>
