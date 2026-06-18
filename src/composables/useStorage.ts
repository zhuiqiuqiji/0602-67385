import { ref } from 'vue'
import type { Stroke } from './useCanvasEngine'
import type { FoldMode } from './useSymmetry'
import type { ScoreResult } from './useScoring'

export interface Artwork {
  id: string
  name: string
  strokes: Stroke[]
  fold: FoldMode
  score: ScoreResult | null
  imageData: string
  createdAt: number
}

const STORAGE_KEY = 'papercut-artworks'

export function useStorage() {
  const artworks = ref<Artwork[]>([])

  function load() {
    try {
      const data = localStorage.getItem(STORAGE_KEY)
      if (data) {
        artworks.value = JSON.parse(data)
      }
    } catch {
      artworks.value = []
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(artworks.value))
    } catch {
      console.warn('Storage full, could not save')
    }
  }

  function addArtwork(artwork: Omit<Artwork, 'id' | 'createdAt'>): Artwork {
    const newArtwork: Artwork = {
      ...artwork,
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      createdAt: Date.now(),
    }
    artworks.value.unshift(newArtwork)
    save()
    return newArtwork
  }

  function deleteArtwork(id: string) {
    artworks.value = artworks.value.filter(a => a.id !== id)
    save()
  }

  function getArtwork(id: string): Artwork | undefined {
    return artworks.value.find(a => a.id === id)
  }

  function exportImage(dataUrl: string, filename: string) {
    const link = document.createElement('a')
    link.download = filename
    link.href = dataUrl
    link.click()
  }

  function printImage(dataUrl: string) {
    const printWindow = window.open('', '_blank')
    if (!printWindow) return
    printWindow.document.write(`
      <html>
        <head><title>剪纸作品打印</title></head>
        <body style="display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;background:white;">
          <img src="${dataUrl}" style="max-width:90vw;max-height:90vh;"/>
        </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.onload = () => {
      printWindow.print()
    }
  }

  load()

  return {
    artworks,
    load,
    addArtwork,
    deleteArtwork,
    getArtwork,
    exportImage,
    printImage,
  }
}
