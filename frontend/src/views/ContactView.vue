<script setup lang="ts">
import { useProfileStore } from '../stores/profile'

const profileStore = useProfileStore()
</script>

<template>
  <main class="rounded-[2rem] bg-milk p-8 shadow-soft sm:p-12">
    <h1 class="font-rounded text-3xl text-macaron-ink">Contact</h1>
    <div v-if="profileStore.profile" class="mt-5 space-y-2 text-macaron-ink/75">
      <p>{{ profileStore.profile.phone }}</p>
      <p>{{ profileStore.profile.email }}</p>
      <a class="text-blue-500 underline" :href="profileStore.profile.github" target="_blank">
        GitHub
      </a>
    </div>
  </main>
</template>
