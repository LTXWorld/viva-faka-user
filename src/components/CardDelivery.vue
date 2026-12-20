<template>
  <section class="rounded-3xl border-2 border-violet-500 theme-panel p-5 sm:p-6 space-y-4 shadow-md">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <span class="px-2.5 py-0.5 rounded-full bg-violet-600 text-white text-xs font-extrabold">
          第 1 步 · 提取卡密直充
        </span>
        <h3 class="text-sm sm:text-base font-extrabold theme-text-primary">
          {{ t('orderDetail.cardDelivery.title') }}
        </h3>
      </div>

      <span
        v-if="matchedRule"
        class="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/30">
        识别前缀：{{ matchedRule.prefix }}
      </span>
    </div>

    <div class="p-3.5 rounded-2xl theme-surface-soft border theme-border space-y-2.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-bold theme-text-secondary">{{ t('orderDetail.cardDelivery.label') }}</span>
        <button
          v-if="!truncated"
          type="button"
          @click="copy"
          :disabled="copying"
          class="px-3.5 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-extrabold transition-colors disabled:opacity-50"
          aria-live="polite">
          {{ copied ? '已复制卡密 ✓' : '一键复制卡密' }}
        </button>
        <button
          v-else
          type="button"
          :disabled="downloading"
          @click="$emit('download')"
          class="px-3.5 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-extrabold transition-colors disabled:opacity-50">
          {{ t(downloading ? 'orderDetail.fulfillmentDownloading' : 'orderDetail.cardDelivery.download') }}
        </button>
      </div>

      <p v-if="truncated" class="text-xs theme-text-muted">
        {{ t('orderDetail.fulfillmentTotalLines', { count: lineCount }) }} · {{ t('orderDetail.fulfillmentTruncatedHint') }}
      </p>

      <pre
        class="max-h-60 overflow-y-auto whitespace-pre-wrap break-all font-mono text-sm sm:text-base font-extrabold leading-relaxed theme-text-primary select-all">{{ payload }}</pre>

      <p v-if="copyFailed" role="alert" class="text-xs text-rose-500 font-bold">
        {{ t('orderDetail.cardDelivery.copyFailed') }}
      </p>
    </div>

    <!-- Auto-Matched Prefix Direct Redemption Button (e.g. ZERO / 0 -> zero00ai.com) -->
    <div v-if="primaryRedeemTarget" class="space-y-2">
      <a
        :href="primaryRedeemTarget.url"
        target="_blank"
        rel="noopener noreferrer"
        @click="copySilently"
        class="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-orange-500 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-fuchsia-500/20 hover:opacity-95 transition-opacity">
        <span>
          ⚡ {{ matchedRule ? `已匹配 ${matchedRule.prefix} 直充通道 (${targetHostname})` : `前往自助直充通道 (${targetHostname})` }} → 点击复制并前往充值
        </span>
        <span>↗</span>
      </a>
      <p class="text-xs theme-text-muted text-center">
        点击上方按钮将自动复制卡密并在新窗口打开充值网址，按页面提示粘贴即可完成充值
      </p>
    </div>
    <div v-else class="pt-1">
      <router-link
        to="/redeem"
        class="w-full py-2.5 px-4 rounded-2xl border border-violet-500/40 bg-violet-500/10 text-violet-600 dark:text-violet-300 font-extrabold text-xs flex items-center justify-center gap-1.5 hover:bg-violet-500/20 transition-colors">
        <span>⚡ 前往卡密核销导航页匹配充值网址</span>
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

const props = defineProps<{ payload: string; lineCount?: number; downloading?: boolean }>()
defineEmits<{ download: [] }>()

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
    clearTimeout(timer)
    timer = setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    copied.value = false
    copyFailed.value = true
  } finally {
    copying.value = false
  }
}

const copySilently = () => {
  if (!truncated.value && props.payload) {
    void copy()
  }
}

onMounted(() => {
  if (!appStore.config) {
    void appStore.loadConfig()
  }
})

onUnmounted(() => clearTimeout(timer))
</script>
