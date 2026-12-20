export const VIVA_WECHAT_ID = 'EDGzedzzz'
export const VIVA_HEROSMS_URL = 'https://herosms.com'
export const PRO_FALLBACK_PRICE = 650
export const PRO_WECHAT_DISCOUNT = 10

export function isLegacyInvoiceTempProduct(product: any): boolean {
  if (!product) return false
  if (Number(product.id) === 5 || String(product.slug || '') === '140') return true
  const zhTitle = String(product?.title?.['zh-CN'] || '')
  return zhTitle.includes('不同金额发票')
}

export function isProProduct(product: any): boolean {
  if (!product) return false
  if (Number(product.id) === 2) return true
  const text = `${String(product.slug || '')} ${String(product?.title?.['zh-CN'] || '')} ${String(product?.title?.['en-US'] || '')}`.toLowerCase()
  return /\bpro\b/.test(text) || text.includes('pro充值') || text.includes('chatgpt-pro') || text.includes('chatgpt pro')
}

export function isPlusProduct(product: any): boolean {
  if (!product || isLegacyInvoiceTempProduct(product) || isProProduct(product)) return false
  if (Number(product.id) === 1 || String(product.slug || '') === 'gpt-a-coupon') return true
  const text = `${String(product.slug || '')} ${String(product?.title?.['zh-CN'] || '')} ${String(product?.title?.['en-US'] || '')}`.toLowerCase()
  return text.includes('plus')
}

export function resolveAvailableStock(product: any): number {
  if (!product) return 0
  if (product.is_sold_out) return 0
  const fulfillment = String(product.fulfillment_type || 'auto')
  if (fulfillment === 'auto') {
    return Math.max(0, Number(product.auto_stock_available ?? 0))
  }
  const manual = Number(product.manual_stock_available ?? 0)
  return manual < 0 ? 99 : Math.max(0, manual)
}

export function pickVivaCoreProducts(products: any[]): { plusProduct: any | null; proProduct: any | null } {
  const list = Array.isArray(products) ? products : []
  const plusProduct =
    list.find((p) => Number(p?.id) === 1) ||
    list.find((p) => isPlusProduct(p)) ||
    list.find((p) => !isProProduct(p) && !isLegacyInvoiceTempProduct(p)) ||
    null

  const proProduct =
    list.find((p) => isProProduct(p) && Number(p?.id) !== Number(plusProduct?.id)) ||
    null

  return { plusProduct, proProduct }
}
