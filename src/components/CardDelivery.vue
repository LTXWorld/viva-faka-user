<template>
  <section class="rounded-3xl border-2 border-violet-500 theme-panel p-5 sm:p-6 space-y-4 shadow-lg shadow-violet-500/10">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex flex-wrap items-center gap-2">
        <span class="px-2.5 py-0.5 rounded-full bg-violet-600 text-white text-xs font-extrabold">
          第 1 步 · 提取卡密直充
        </span>
        <h3 class="text-sm sm:text-base font-extrabold theme-text-primary">
          {{ subtitle || t('orderDetail.cardDelivery.title') }}
        </h3>
      </div>

      <span
        v-if="matchedRule"
        class="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/30">
        识别前缀：{{ matchedRule.prefix }}
      </span>
    </div>

    <div
      data-cat-target="card-code"
      class="p-4 rounded-2xl border space-y-2.5 transition-all duration-300"
      :class="
        activeHighlight === 'copy'
          ? 'card-cat-spotlight border-violet-500 bg-violet-500/10 dark:bg-violet-500/15'
          : 'theme-surface-soft border-violet-500/25'
      ">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-bold theme-text-secondary flex items-center gap-1.5">
          <span>🔑 {{ t('orderDetail.cardDelivery.label') }}</span>
          <span
            v-if="activeHighlight === 'copy'"
            class="inline-flex items-center gap-1 rounded-full bg-violet-500/20 px-2 py-0.5 text-[11px] font-extrabold text-violet-700 dark:text-violet-300">
            🐾 卡密就在这里
          </span>
        </span>
        <button
          v-if="!truncated"
          type="button"
          @click="copy"
          :disabled="copying"
          class="px-4 py-1.5 rounded-xl text-white text-xs font-extrabold transition-all disabled:opacity-50 cursor-pointer shadow-xs"
          :class="
            copied
              ? 'bg-emerald-500 hover:bg-emerald-500'
              : 'bg-violet-600 hover:bg-violet-500 active:scale-95'
          "
          aria-live="polite">
          {{ copied ? '已复制卡密 ✓' : '一键复制卡密' }}
        </button>
        <button
          v-else
          type="button"
          :disabled="downloading"
          @click="$emit('download')"
          class="px-4 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-extrabold transition-colors disabled:opacity-50 cursor-pointer">
          {{ t(downloading ? 'orderDetail.fulfillmentDownloading' : 'orderDetail.cardDelivery.download') }}
        </button>
      </div>

      <p v-if="truncated" class="text-xs theme-text-muted">
        {{ t('orderDetail.fulfillmentTotalLines', { count: lineCount }) }} · {{ t('orderDetail.fulfillmentTruncatedHint') }}
      </p>

      <pre
        class="max-h-60 overflow-y-auto whitespace-pre-wrap break-all font-mono text-base sm:text-lg font-extrabold tracking-wide leading-relaxed theme-text-primary select-all rounded-xl bg-white/80 dark:bg-black/35 border border-violet-500/20 px-3.5 py-2.5">{{ payload }}</pre>

      <p v-if="copyFailed" role="alert" class="text-xs text-rose-500 font-bold">
        {{ t('orderDetail.cardDelivery.copyFailed') }}
      </p>
    </div>

    <!-- Auto-Matched Prefix Direct Redemption Button (e.g. ZERO / 0 -> zero00ai.com) -->
    <div
      v-if="primaryRedeemTarget"
      data-cat-target="card-redeem"
      class="space-y-2 rounded-2xl px-2.5 py-2 -mx-2.5 transition-all duration-300"
      :class="
        activeHighlight === 'redeem'
          ? 'card-cat-spotlight bg-fuchsia-500/10 ring-2 ring-fuchsia-500/60'
          : ''
      ">
      <a
        :href="primaryRedeemTarget.url"
        target="_blank"
        rel="noopener noreferrer"
        @click="handleRedeemClick"
        class="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-orange-500 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-fuchsia-500/25 hover:opacity-95 transition-all"
        :class="activeHighlight === 'redeem' ? 'scale-[1.01]' : ''">
        <span>
          ⚡ {{ matchedRule ? `已匹配 ${matchedRule.prefix} 直充通道 (${targetHostname})` : `前往自助直充通道 (${targetHostname})` }} → 点击复制并前往充值
        </span>
        <span>↗</span>
      </a>
      <p class="text-xs theme-text-muted text-center">
        点击上方按钮将自动复制卡密并在新窗口打开充值网址，按页面提示粘贴即可完成充值
      </p>
    </div>
    <div
      v-else
      data-cat-target="card-redeem"
      class="pt-1 rounded-2xl px-2.5 py-2 -mx-2.5 transition-all duration-300"
      :class="
        activeHighlight === 'redeem'
          ? 'card-cat-spotlight bg-violet-500/10 ring-2 ring-violet-500/60'
          : ''
      ">
      <router-link
        to="/redeem"
        @click="handleRedeemClick"
        class="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-orange-500 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md hover:opacity-95 transition-opacity">
        <span>⚡ 复制卡密并前往核销导航页匹配充值网址</span>
        <span>→</span>
      </router-link>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAppStore } from '../stores/app'
import { copyText } from '../utils/clipboard'
import { getCardRedeemRules, matchCardRedeemRule } from '../utils/cardRedeem'

const props = defineProps<{
  payload: string
  lineCount?: number
  downloading?: boolean
  subtitle?: string
  activeHighlight?: 'copy' | 'redeem' | ''
}>()

const emit = defineEmits<{
  download: []
  copied: []
  'redeem-click': []
}>()

const { t } = useI18n()
const appStore = useAppStore()

const truncated = computed(() => (props.lineCount || 0) > 100)
const copied = ref(false)
const copying = ref(false)
const copyFailed = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

const firstCardLine = computed(() => {
  const lines = String(props.payload || '').split(/\r?\n/)
  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed) return trimmed
  }
  return ''
})

const rules = computed(() => getCardRedeemRules(appStore.config?.card_redeem_rules))

const matchedRule = computed(() => {
  if (!firstCardLine.value || !rules.value.length) return undefined
  const direct = matchCardRedeemRule(firstCardLine.value, rules.value)
  if (direct) return direct
  // Also allow digit '0' prefix to match 'ZERO' rule if admin configured ZERO (or vice versa)
  const upper = firstCardLine.value.toUpperCase()
  if (upper.startsWith('0')) {
    const zeroRule = rules.value.find((r) => r.prefix.toUpperCase() === 'ZERO' || r.prefix === '0')
    if (zeroRule) return zeroRule
  }
  return undefined
})

const primaryRedeemTarget = computed(() => {
  if (matchedRule.value) return matchedRule.value
  // If store only configured a single redemption website, surface it directly for convenience
  if (rules.value.length === 1) return rules.value[0]
  return undefined
})

const targetHostname = computed(() => {
  if (!primaryRedeemTarget.value?.url) return ''
  try {
    return new URL(primaryRedeemTarget.value.url).hostname
  } catch {
    return primaryRedeemTarget.value.url
  }
})

const copy = async () => {
  copying.value = true
  copyFailed.value = false
  try {
    await copyText(props.payload)
    copied.value = true
    emit('copied')
    clearTimeout(timer)
    timer = setTimeout(() => {
      copied.value = false
    }, 2500)
  } catch {
    copied.value = false
    copyFailed.value = true
  } finally {
    copying.value = false
  }
}

const handleRedeemClick = () => {
  if (!truncated.value && props.payload) {
    void copy()
  }
  emit('redeem-click')
}

onMounted(() => {
  if (!appStore.config) {
    void appStore.loadConfig()
  }
})

onUnmounted(() => clearTimeout(timer))
</script>

<style scoped>
.card-cat-spotlight {
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.25), 0 12px 28px -12px rgba(139, 92, 246, 0.4);
  animation: card-cat-pulse 2s ease-in-out infinite;
}

@keyframes card-cat-pulse {
  0%, 100% {
    box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.22), 0 12px 28px -12px rgba(139, 92, 246, 0.35);
  }
  50% {
    box-shadow: 0 0 0 5px rgba(139, 92, 246, 0.38), 0 14px 32px -10px rgba(139, 92, 246, 0.5);
  }
}

@media (prefers-reduced-motion: reduce) {
  .card-cat-spotlight {
    animation: none;
  }
}
</style>
