<script setup lang="ts">
import BunnyDeskScene from '../components/BunnyDeskScene.vue'
import { useProfileStore } from '../stores/profile'

const profileStore = useProfileStore()
</script>

<template>
  <main class="grid items-center gap-6 rounded-[2rem] bg-milk p-6 shadow-soft sm:p-10 md:grid-cols-2">
    <section class="px-2 py-4 sm:px-4">
      <p v-if="profileStore.loading">Loading profile...</p>
      <p v-else-if="profileStore.error" class="text-red-500">{{ profileStore.error }}</p>
      <template v-else-if="profileStore.profile">
        <p class="text-sm text-macaron-ink/70">Hello, I'm</p>
        <h1 class="font-rounded mt-2 text-4xl text-macaron-ink sm:text-6xl">
          {{ profileStore.profile.name }}
        </h1>
        <p class="mt-4 text-macaron-ink/75">
          {{ profileStore.profile.location }} · {{ profileStore.profile.age }} · {{ profileStore.profile.gender }}
        </p>
      </template>
    </section>
    <BunnyDeskScene />
  </main>
</template>
