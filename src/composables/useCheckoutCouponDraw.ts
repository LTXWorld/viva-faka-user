import { ref } from 'vue'
import type { CouponDrawClaim } from '../api/order'

interface StoredClaim extends CouponDrawClaim {
  buyer: string
  cart: string
  selected: boolean
}

const sessionKey = 'viva-checkout-coupon-draw'

function newCheckoutId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID()
  if (!window.crypto?.getRandomValues) return ''

  const bytes = window.crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

function readSession(): { checkoutId?: string; claim?: StoredClaim } {
  try {
    const session = JSON.parse(sessionStorage.getItem(sessionKey) || 'null')
    if (typeof session?.checkoutId !== 'string' || !session.checkoutId) return {}

    const claim = session.claim
    if (typeof claim?.token === 'string' && typeof claim.buyer === 'string' && typeof claim.cart === 'string'
      && Date.parse(claim.expires_at) > Date.now()) {
      return { checkoutId: session.checkoutId, claim }
    }
    return { checkoutId: session.checkoutId }
  } catch {
    return {}
  }
}

export function useCheckoutCouponDraw() {
  const saved = readSession()
  const checkoutId = ref(saved.checkoutId || newCheckoutId())
  const drawClaim = ref<StoredClaim | null>(saved.claim ?? null)

  function saveClaim(claim: StoredClaim | null) {
    drawClaim.value = claim
    try {
      sessionStorage.setItem(sessionKey, JSON.stringify({ checkoutId: checkoutId.value, claim }))
    } catch {
      // Continue with in-memory state if the browser blocks session storage.
    }
  }

  function resetCheckoutId() {
    checkoutId.value = newCheckoutId()
    saveClaim(null)
  }

  saveClaim(drawClaim.value)
  return { checkoutId, drawClaim, saveClaim, resetCheckoutId }
}
