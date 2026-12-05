<script setup lang="ts">
import { onMounted } from 'vue'
import { useProfileStore } from './stores/profile'

const profileStore = useProfileStore()

onMounted(() => {
  profileStore.fetchProfile()
})
</script>

<template>
  <div class="relative z-20 mx-auto min-h-screen max-w-6xl px-5 py-6">
    <nav class="relative z-20 mb-6 flex flex-wrap items-center justify-between gap-4 rounded-full bg-white/75 px-5 py-3 shadow-soft backdrop-blur">
      <RouterLink to="/" class="font-rounded text-lg text-macaron-ink">
        Chen Zhuo
      </RouterLink>
      <div class="flex gap-2 text-sm">
        <RouterLink class="rounded-full px-3 py-2 hover:bg-macaron-pink" to="/">
          Home
        </RouterLink>
        <RouterLink class="rounded-full px-3 py-2 hover:bg-macaron-blue" to="/projects">
          Projects
        </RouterLink>
        <RouterLink class="rounded-full px-3 py-2 hover:bg-macaron-yellow" to="/research">
          Research
        </RouterLink>
        <RouterLink class="rounded-full px-3 py-2 hover:bg-macaron-mint" to="/contact">
          Contact
        </RouterLink>
      </div>
    </nav>
    <RouterView />
  </div>
</template>
