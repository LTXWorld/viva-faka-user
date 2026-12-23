<template>
  <div class="space-y-5">
    <!-- 1. Reimbursement Invoice Reminder (Simple +8% Tax & Direct WeChat Contact) -->
    <section
      data-cat-target="invoice"
      class="rounded-3xl border-2 theme-panel p-5 sm:p-6 space-y-4 shadow-xs transition-all duration-300"
      :class="
        highlightInvoice
          ? 'border-amber-500 ring-4 ring-amber-500/20 shadow-md'
          : 'border-amber-500/60'
      ">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="space-y-0.5">
          <div class="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-600 dark:text-amber-400">
            <span>🧾 报销服务提醒</span>
          </div>
          <h3 class="font-extrabold text-sm sm:text-base theme-text-primary">本单是否需要开具发票？</h3>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            @click="wantInvoice = true"
            class="px-4 py-2 rounded-xl text-xs font-extrabold transition-all"
            :class="
              wantInvoice === true
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-xs'
                : 'border border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20'
            ">
            需要开发票
          </button>
          <button
            type="button"
            @click="wantInvoice = false"
            class="px-3.5 py-2 rounded-xl border theme-border theme-surface-soft text-xs font-semibold theme-text-muted hover:theme-text-primary transition-colors">
            暂不需要
          </button>
        </div>
      </div>

      <div v-if="wantInvoice === true" class="pt-3.5 border-t theme-border space-y-3.5">
        <div class="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2.5 text-xs">
          <div class="font-extrabold text-amber-600 dark:text-amber-400 text-sm">
            请准备好以下内容，添加站长微信直接发给我即可开票：
          </div>
          <ul class="space-y-1.5 theme-text-primary leading-relaxed">
            <li>
              • <strong>8% 额外税金</strong>：本单实付
              <span class="font-mono font-bold">¥{{ formattedPaidAmount }}</span>，需补税金
              <strong class="font-mono text-amber-600 dark:text-amber-400 text-sm">¥{{ formattedTaxAmount }}</strong>
            </li>
            <li>• <strong>发票抬头</strong>（公司全称或个人姓名）</li>
            <li>• <strong>纳税人识别号</strong>（企业报销必填）</li>
          </ul>
        </div>

        <div class="p-3.5 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div class="space-y-0.5">
            <div class="theme-text-secondary">添加站长微信发送以上信息（开好直接微信发您电子发票）：</div>
            <div class="font-extrabold text-base text-emerald-600 dark:text-emerald-400 font-mono">
              {{ wechatId }}
            </div>
          </div>
          <button
            type="button"
            @click="handleCopyWechat"
            class="px-4 py-2 rounded-xl bg-emerald-500 text-white font-extrabold hover:opacity-95 shrink-0">
            {{ wxCopied ? '已复制微信号 ✓' : '复制微信号' }}
          </button>
        </div>
      </div>

      <p v-else-if="wantInvoice === false" class="text-xs theme-text-muted">
        已收起开票说明。后续如需补开发票，随时可通过顶部「查单」找回本订单联系站长微信办理。
      </p>
    </section>

    <!-- 2. HeroSMS Overseas Phone Verification Helper -->
    <section class="rounded-3xl border border-cyan-500/45 bg-cyan-500/5 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="space-y-1">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-xs font-extrabold text-cyan-600 dark:text-cyan-400">
            📱 进阶工具锦囊 · 缺国外手机号？
          </span>
          <span class="text-xs px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 font-semibold">
            第三方自助平台
          </span>
        </div>
        <p class="text-xs theme-text-secondary leading-relaxed">
          充完会员若想顺带注册体验 <strong class="theme-text-primary">Claude</strong> 或海外 AI 工具遇到短信验证，可前往 HeroSMS 自助接码（推荐优先选英国/荷兰号段，一般收不到码不扣费）。
        </p>
      </div>

      <a
        :href="herosmsUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-extrabold text-xs text-center hover:opacity-95 shadow-xs shrink-0">
        ↗ 前往 HeroSMS 接码
      </a>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { copyText } from '../utils/clipboard'
import { VIVA_HEROSMS_URL, VIVA_WECHAT_ID } from '../utils/vivaCatalog'

const props = defineProps<{
  paidAmount?: string | number
  orderNo?: string
  highlightInvoice?: boolean
}>()

const wechatId = VIVA_WECHAT_ID
const herosmsUrl = VIVA_HEROSMS_URL
const wantInvoice = ref<boolean | null>(null)
const wxCopied = ref(false)

const numericPaid = computed(() => {
  const n = Number(props.paidAmount ?? 0)
  return Number.isFinite(n) && n > 0 ? n : 0
})

const formattedPaidAmount = computed(() => numericPaid.value.toFixed(2))
const formattedTaxAmount = computed(() => (numericPaid.value * 0.08).toFixed(2))

const handleCopyWechat = async () => {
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
</script>
