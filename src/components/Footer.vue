<template>
  <footer class="border-t theme-border theme-panel-soft py-6 px-4 text-xs theme-text-muted">
    <div class="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
      <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2">
        <span class="font-bold theme-text-primary">{{ brandSiteName }}</span>
        <span>·</span>
        <span>&copy; {{ currentYear }}</span>
        <span>·</span>
        <button
          type="button"
          @click="handleCopyWechat"
          class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 font-semibold hover:bg-emerald-500/20 transition-colors">
          <span>客服/开票微信：{{ wechatId }}</span>
          <span class="text-[11px] underline">{{ copied ? '已复制' : '复制' }}</span>
        </button>
      </div>

      <div class="flex flex-wrap items-center justify-center gap-4 font-medium">
        <router-link to="/guest/orders" class="hover:text-violet-500 transition-colors">订单查询</router-link>
        <a
          v-if="directRedeemUrl"
          :href="directRedeemUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="hover:text-emerald-500 transition-colors">卡密核销</a>
        <router-link v-else to="/redeem" class="hover:text-emerald-500 transition-colors">卡密核销</router-link>
        <router-link v-if="!userAuthStore.isAuthenticated" to="/auth/login" class="hover:text-fuchsia-500 transition-colors">会员登录</router-link>
        <router-link to="/privacy" class="hover:theme-text-primary transition-colors">隐私政策</router-link>
        <router-link to="/terms" class="hover:theme-text-primary transition-colors">服务条款</router-link>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAppStore } from '../stores/app'
import { useUserAuthStore } from '../stores/userAuth'
import { copyText } from '../utils/clipboard'
import { getDirectCardRedeemURL } from '../utils/cardRedeem'
import { VIVA_WECHAT_ID } from '../utils/vivaCatalog'

const appStore = useAppStore()
const userAuthStore = useUserAuthStore()

const directRedeemUrl = computed(() => getDirectCardRedeemURL(appStore.config?.card_redeem_rules))

const wechatId = VIVA_WECHAT_ID
const copied = ref(false)
const currentYear = new Date().getFullYear()

const brandSiteName = computed(() => {
  const siteName = appStore.config?.brand?.site_name
  return typeof siteName === 'string' && siteName.trim() ? siteName.trim() : 'Viva小铺'
})

const handleCopyWechat = async () => {
  try {
    await copyText(wechatId)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    // ignore
  }
}
</script>
