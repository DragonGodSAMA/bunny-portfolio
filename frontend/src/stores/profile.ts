import { defineStore } from 'pinia'

export interface Education {
  school: string
  major: string
  period: string
  gpa: string
  rank: string
}

export interface Skill {
  name: string
  status: string | null
}

export interface Project {
  name: string
  role: string
}

export interface Profile {
  name: string
  phone: string
  email: string
  location: string
  age: number
  gender: string
  github: string
  researchDirection: string
  education: Education[]
  skills: Skill[]
  projects: Project[]
  awards: string[]
}

export const useProfileStore = defineStore('profile', {
  state: () => ({
    profile: null as Profile | null,
    loading: false,
    error: null as string | null,
  }),
  actions: {
    async fetchProfile() {
      if (this.profile || this.loading) return

      this.loading = true
      this.error = null
      try {
        const response = await fetch('/api/profile')
        if (!response.ok) throw new Error(`Request failed: ${response.status}`)
        this.profile = await response.json() as Profile
      } catch (error) {
        this.error = error instanceof Error ? error.message : 'Unable to load profile'
      } finally {
        this.loading = false
      }
    },
  },
})
