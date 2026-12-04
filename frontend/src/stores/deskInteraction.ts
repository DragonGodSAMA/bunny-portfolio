import { defineStore } from 'pinia'

export type DeskObjectId = 'book' | 'envelope' | 'potted_plant' | 'monitor'

export const useDeskInteractionStore = defineStore('deskInteraction', {
  state: () => ({
    activeObjectId: null as DeskObjectId | null,
  }),
  actions: {
    selectObject(id: DeskObjectId) {
      this.activeObjectId = id
    },
    clearActiveObject() {
      this.activeObjectId = null
    },
  },
})
