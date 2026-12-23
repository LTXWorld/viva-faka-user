<template>
  <div class="min-h-[calc(100vh-8rem)] theme-page pt-24 pb-14 px-4 sm:px-6 flex flex-col justify-center">
    <div class="max-w-5xl w-full mx-auto space-y-8">
      <!-- Top Vibrant Badges + Direct Headline -->
      <div class="text-center space-y-3 max-w-2xl mx-auto">
        <div class="inline-flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
          <span
            class="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 inline-flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            30 秒全自动发卡
          </span>
          <span
            class="px-3 py-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
            🧾 支持开具报销发票
          </span>
          <span
            class="px-3 py-1 rounded-full bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-400 border border-fuchsia-500/30">
            🎰 下单抽随机立减券
          </span>
        </div>

        <h1 class="text-3xl sm:text-5xl font-extrabold tracking-tight theme-text-primary pt-1">
          今天需要充哪一款？
        </h1>
        <p class="text-xs sm:text-sm theme-text-muted">
          免注册填邮箱即买 · 支持原号无损直充 · 点击下方卡片直接进入购买
        </p>
      </div>

      <!-- GPT Reset Card Dynamic Notice Bar -->
      <ResetCardNoticeBar />

      <!-- Loading Skeleton -->
      <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        <div v-for="n in 2" :key="n" class="rounded-3xl border theme-border theme-panel p-7 h-80 animate-pulse space-y-5">
          <div class="h-6 w-40 rounded-full theme-skeleton"></div>
          <div class="h-9 w-52 rounded-xl theme-skeleton"></div>
          <div class="h-4 w-full rounded-lg theme-skeleton"></div>
          <div class="space-y-2.5 pt-2">
            <div class="h-4 w-4/5 rounded-lg theme-skeleton"></div>
            <div class="h-4 w-3/4 rounded-lg theme-skeleton"></div>
            <div class="h-4 w-2/3 rounded-lg theme-skeleton"></div>
          </div>
        </div>
      </div>

      <!-- TWO GIANT VIBRANT CHOICE CARDS -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        <!-- CARD 1: ChatGPT Plus (Emerald -> Cyan) -->
        <article
          role="button"
          tabindex="0"
          @click="handleSelectPlus"
          @keydown.enter="handleSelectPlus"
          class="group cursor-pointer relative rounded-3xl border-2 border-emerald-500/60 hover:border-emerald-400 theme-panel p-6 sm:p-8 flex flex-col justify-between gap-7 shadow-lg hover:shadow-emerald-500/15 transition-all overflow-hidden focus:outline-none focus:ring-2 focus:ring-emerald-500">
          <div
            class="pointer-events-none absolute -top-20 -right-20 w-60 h-60 rounded-full bg-gradient-to-br from-emerald-400/25 to-cyan-500/20 blur-2xl group-hover:scale-110 transition-transform"></div>

          <div class="relative space-y-4">
            <div class="flex items-center justify-between gap-2">
              <span
                class="px-3 py-1 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 text-white text-xs font-extrabold shadow-xs">
                🔥 90% 玩家首选 · 性价比主力
              </span>
              <span
                class="text-xs font-bold"
                :class="plusStock > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'">
                {{ plusStock > 0 ? `现货 ${plusStock} 张` : '暂时补货中' }}
              </span>
            </div>

            <div>
              <div class="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                OpenAI Standard Flagship
              </div>
              <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight theme-text-primary mt-0.5">
                ChatGPT Plus
              </h2>
              <p class="text-xs sm:text-sm theme-text-secondary mt-1 leading-relaxed">
                直充到你自己的 ChatGPT 个人账号（独享非共享号），第一时间畅享 GPT 最新旗舰模型与全套前沿能力。
              </p>
            </div>

            <ul class="space-y-2.5 text-xs sm:text-sm theme-text-primary pt-1">
              <li class="flex items-start gap-2.5">
                <span
                  class="mt-0.5 w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xs font-extrabold shrink-0">✓</span>
                <span><strong>直充自己账号 · 质保一个月</strong>：保留全部历史对话与个人记忆，享完整 30 天稳定质保</span>
              </li>
              <li class="flex items-start gap-2.5">
                <span
                  class="mt-0.5 w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xs font-extrabold shrink-0">✓</span>
                <span><strong>解锁 GPT 最新模型与最新能力</strong>：满血畅用最新旗舰推理模型、Codex 编程、Deep Research、联网绘图与高级语音</span>
              </li>
              <li class="flex items-start gap-2.5">
                <span
                  class="mt-0.5 w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xs font-extrabold shrink-0">✓</span>
                <span><strong>24 小时全自动秒发卡</strong>：付款即出卡密、30 秒自助直充到账，支持抽立减券与报销开票</span>
              </li>
            </ul>
          </div>

          <div class="relative pt-5 border-t theme-border flex items-center justify-between gap-4">
            <div class="flex items-baseline gap-1.5">
              <span class="text-3xl sm:text-4xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                ¥{{ plusPriceDisplay }}
              </span>
              <span class="text-xs theme-text-muted font-semibold">起 / 月卡密</span>
            </div>
            <div
              class="px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-extrabold text-sm shadow-md shadow-emerald-500/25 group-hover:translate-x-0.5 transition-transform shrink-0">
              选 Plus 立即购买 →
            </div>
          </div>
        </article>

        <!-- CARD 2: ChatGPT Pro (Violet -> Fuchsia -> Orange) -->
        <article
          role="button"
          tabindex="0"
          @click="handleSelectPro"
          @keydown.enter="handleSelectPro"
          class="group cursor-pointer relative rounded-3xl border-2 border-fuchsia-500/60 hover:border-fuchsia-400 theme-panel p-6 sm:p-8 flex flex-col justify-between gap-7 shadow-lg hover:shadow-fuchsia-500/15 transition-all overflow-hidden focus:outline-none focus:ring-2 focus:ring-fuchsia-500">
          <div
            class="pointer-events-none absolute -top-20 -right-20 w-60 h-60 rounded-full bg-gradient-to-br from-violet-500/25 via-fuchsia-500/25 to-orange-500/20 blur-2xl group-hover:scale-110 transition-transform"></div>

          <div class="relative space-y-4">
            <div class="flex items-center justify-between gap-2">
              <span
                class="px-3 py-1 rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-600 to-orange-500 text-white text-xs font-extrabold shadow-xs">
                👑 算力天花板 · 无限满血尊享
              </span>
              <span class="text-xs font-bold text-fuchsia-600 dark:text-fuchsia-400">
                {{ proStock > 0 ? `现货 ${proStock} 张` : '微信人工直充在线' }}
              </span>
            </div>

            <div>
              <div class="text-xs font-extrabold uppercase tracking-wider text-fuchsia-600 dark:text-fuchsia-400">
                OpenAI Ultimate Tier
              </div>
              <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight theme-text-primary mt-0.5">
                ChatGPT Pro
              </h2>
              <p class="text-xs sm:text-sm theme-text-secondary mt-1 leading-relaxed">
                相比 Plus 实现用量与算力大跃升：专为重度 AI 编程、高强度科研分析与超长上下文任务打造的顶配旗舰版。
              </p>
            </div>

            <ul class="space-y-2.5 text-xs sm:text-sm theme-text-primary pt-1">
              <li class="flex items-start gap-2.5">
                <span
                  class="mt-0.5 w-5 h-5 rounded-full bg-fuchsia-500/20 text-fuchsia-600 dark:text-fuchsia-400 flex items-center justify-center text-xs font-extrabold shrink-0">✓</span>
                <span><strong>远超 Plus 的海量用量与超大 Token 窗口</strong>：高频对话与 Codex 编程额度大幅倍增，超长上下文一次吃透大型代码库与长文档，告别限额焦虑</span>
              </li>
              <li class="flex items-start gap-2.5">
                <span
                  class="mt-0.5 w-5 h-5 rounded-full bg-fuchsia-500/20 text-fuchsia-600 dark:text-fuchsia-400 flex items-center justify-center text-xs font-extrabold shrink-0">✓</span>
                <span><strong>独占 Pro 满血深度推理与新功能优先权</strong>：解锁最高档 Pro 专属深度思考算力及 OpenAI 前沿新能力最高优先级体验</span>
              </li>
              <li class="flex items-start gap-2.5">
                <span
                  class="mt-0.5 w-5 h-5 rounded-full bg-fuchsia-500/20 text-fuchsia-600 dark:text-fuchsia-400 flex items-center justify-center text-xs font-extrabold shrink-0">✓</span>
                <span><strong>直充自己账号 · 质保一个月</strong>：原号独享无损直充，享完整 30 天稳定质保、24 小时自动秒发卡与报销开票</span>
              </li>
            </ul>
          </div>

          <div class="relative pt-5 border-t theme-border flex items-center justify-between gap-4">
            <div class="flex items-baseline gap-1.5 flex-wrap">
              <span
                class="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-violet-600 via-fuchsia-500 to-orange-500 bg-clip-text text-transparent tabular-nums">
                ¥{{ proPriceDisplay }}
              </span>
              <span class="text-xs theme-text-muted font-semibold">
                / 月卡密
              </span>
            </div>
            <div
              class="px-5 py-3 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-orange-500 text-white font-extrabold text-sm shadow-md shadow-fuchsia-500/25 group-hover:translate-x-0.5 transition-transform shrink-0">
              选 Pro 立即购买 →
            </div>
          </div>
        </article>
      </div>
    </div>

    <!-- Fallback Pro WeChat Modal (Only shown if backend has no Pro product configured at all) -->
    <Teleport to="body">
      <div
        v-if="showProFallbackModal"
        @click="showProFallbackModal = false"
        class="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
        <div
          @click.stop
          class="w-full max-w-md rounded-3xl border-2 border-fuchsia-500/50 theme-panel p-6 space-y-4 shadow-2xl">
          <div class="flex items-center justify-between border-b theme-border pb-3">
            <h3 class="font-extrabold text-base theme-text-primary">👑 ChatGPT Pro 人工特惠直充</h3>
            <button
              type="button"
              @click="showProFallbackModal = false"
              class="px-2.5 py-1 rounded-lg border theme-border text-xs font-semibold">
              关闭 ✕
            </button>
          </div>
          <p class="text-xs sm:text-sm theme-text-secondary leading-relaxed">
            当前自助卡密正在补仓，如需紧急充值可添加站长微信咨询补货进度（支持开具发票）：
          </p>
          <div class="p-3.5 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 flex items-center justify-between gap-3">
            <div>
              <div class="text-xs theme-text-muted">站长微信号</div>
              <div class="font-mono font-extrabold text-base text-emerald-600 dark:text-emerald-400">{{ wechatId }}</div>
            </div>
            <button
              type="button"
              @click="copyWechat"
              class="px-4 py-2 rounded-xl bg-emerald-500 text-white text-xs font-extrabold hover:opacity-95">
              {{ wxCopied ? '已复制 ✓' : '复制微信号' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Admin Announcement Popup Compatibility -->
    <AnnouncementModal
      v-if="activeAnnouncement"
      :announcement="activeAnnouncement"
      :visible="announcementVisible"
      @update:visible="announcementVisible = $event" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { productAPI } from '../api'
import { useAppStore } from '../stores/app'
import { usePageSeo } from '../composables/usePageSeo'
import AnnouncementModal from '../components/AnnouncementModal.vue'
import ResetCardNoticeBar from '../components/ResetCardNoticeBar.vue'
import { useAnnouncement, type HomeAnnouncement } from '../composables/useAnnouncement'
import { copyText } from '../utils/clipboard'
import {
  pickVivaCoreProducts,
  PRO_FALLBACK_PRICE,
  resolveAvailableStock,
  VIVA_WECHAT_ID,
} from '../utils/vivaCatalog'

const router = useRouter()
const route = useRoute()
const appStore = useAppStore()
const { shouldShow } = useAnnouncement()

usePageSeo({
  canonicalPath: () => route.path,
})

const loading = ref(true)
const products = ref<any[]>([])
const showProFallbackModal = ref(false)
const wxCopied = ref(false)
const wechatId = VIVA_WECHAT_ID

const activeAnnouncement = ref<HomeAnnouncement | null>(null)
const announcementVisible = ref(false)

const coreProducts = computed(() => pickVivaCoreProducts(products.value))
const plusProduct = computed(() => coreProducts.value.plusProduct)
const proProduct = computed(() => coreProducts.value.proProduct)

const formatCleanAmount = (raw: unknown, fallback: number): string => {
  const num = Number(raw)
  if (!Number.isFinite(num) || num <= 0) return String(fallback)
  return Number.isInteger(num) ? String(num) : num.toFixed(2)
}

const plusPriceDisplay = computed(() => formatCleanAmount(plusProduct.value?.price_amount, 129))
const plusStock = computed(() => resolveAvailableStock(plusProduct.value))

const effectiveProBaseNumber = computed(() => {
  const raw = Number(proProduct.value?.price_amount)
  // If backend still has 0.10 placeholder price, show 650 until admin updates price to >= 10
  if (!Number.isFinite(raw) || raw < 10) return PRO_FALLBACK_PRICE
  return raw
})

const proPriceDisplay = computed(() => formatCleanAmount(effectiveProBaseNumber.value, PRO_FALLBACK_PRICE))
const proStock = computed(() => resolveAvailableStock(proProduct.value))

const handleSelectPlus = () => {
  if (plusProduct.value?.slug) {
    router.push(`/products/${plusProduct.value.slug}`)
    return
  }
  router.push('/products')
}

const handleSelectPro = () => {
  if (proProduct.value?.slug) {
    router.push(`/products/${proProduct.value.slug}`)
    return
  }
  showProFallbackModal.value = true
}

const copyWechat = async () => {
  try {
    await copyText(wechatId)
    wxCopied.value = true
    setTimeout(() => {
      wxCopied.value = false
    }, 2000)
  } catch {
    // ignore
  }
}

onMounted(async () => {
  loading.value = true
  try {
    const [, prodRes] = await Promise.all([
      appStore.loadConfig(),
      productAPI.list({ page: 1, page_size: 30 }),
    ])
    products.value = prodRes?.data?.data || []
  } catch (err) {
    console.error('Failed to load Viva core products:', err)
  } finally {
    loading.value = false
  }

  const announcement = appStore.config?.announcement as HomeAnnouncement | undefined
  if (announcement && shouldShow(announcement)) {
    activeAnnouncement.value = announcement
    announcementVisible.value = true
  }
})
</script>
