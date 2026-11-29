import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { CartItem } from './cart'

const storageKey = 'viva-buy-now-item'

function loadItem(): CartItem | null {
    try {
        const saved = JSON.parse(sessionStorage.getItem(storageKey) || 'null')
        return saved?.productId > 0 && saved?.quantity > 0 ? saved : null
    } catch {
        return null
    }
}

export const useBuyNowStore = defineStore('buyNow', () => {
    const item = ref<CartItem | null>(loadItem())

    const hasItem = computed(() => item.value !== null)

    const setItem = (newItem: CartItem) => {
        item.value = { ...newItem }
        try {
            sessionStorage.setItem(storageKey, JSON.stringify(item.value))
        } catch {
            // The in-memory checkout remains usable without session storage.
        }
    }

    const clear = () => {
        item.value = null
        try {
            sessionStorage.removeItem(storageKey)
        } catch {
            // The in-memory state has already been cleared.
        }
    }

    return {
        item,
        hasItem,
        setItem,
        clear,
    }
})
