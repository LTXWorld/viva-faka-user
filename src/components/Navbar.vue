<template>
  <nav class="fixed top-0 left-0 right-0 z-50 border-b theme-border theme-panel-soft backdrop-blur-md">
    <div class="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
      <!-- Brand -->
      <router-link to="/" class="flex items-center gap-2.5 shrink-0 group">
        <div
          class="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 via-violet-500 to-fuchsia-500 text-white flex items-center justify-center font-extrabold text-sm shadow-md shadow-fuchsia-500/20 group-hover:scale-105 transition-transform">
          V
        </div>
        <span class="font-extrabold text-base tracking-tight theme-text-primary">{{ brandSiteName }}</span>
      </router-link>

      <!-- Minimal High-Frequency Actions -->
      <div class="flex items-center gap-2 sm:gap-2.5">
        <router-link
          :to="userAuthStore.isAuthenticated ? '/me?tab=orders' : '/guest/orders'"
          class="px-3 py-1.5 rounded-xl border theme-border theme-panel hover:border-violet-500/60 transition-colors text-xs font-bold theme-text-primary flex items-center gap-1.5">
          <span>🔍</span>
          <span>查单</span>
        </router-link>

        <a
          v-if="directRedeemUrl"
          :href="directRedeemUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="px-3 py-1.5 rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/30 hover:bg-violet-500/25 transition-colors text-xs font-bold flex items-center gap-1">
          <span>⚡</span>
          <span>卡密核销</span>
        </a>
        <router-link
          v-else
          to="/redeem"
          class="px-3 py-1.5 rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/30 hover:bg-violet-500/25 transition-colors text-xs font-bold flex items-center gap-1">
          <span>⚡</span>
          <span>卡密核销</span>
        </router-link>

        <router-link
          v-if="!userAuthStore.isAuthenticated"
          to="/auth/login"
          class="hidden sm:inline-flex px-2.5 py-1.5 rounded-xl text-xs font-semibold theme-text-muted hover:theme-text-primary transition-colors">
          登录
        </router-link>
        <template v-else>
          <router-link
            to="/me"
            class="px-2.5 py-1.5 rounded-xl text-xs font-semibold theme-text-secondary hover:theme-text-primary transition-colors">
            我的
          </router-link>
          <button
            type="button"
            @click="userAuthStore.logout()"
            class="hidden sm:inline-flex px-2 py-1.5 rounded-xl text-xs font-medium text-rose-500 hover:bg-rose-500/10 transition-colors">
            退出
          </button>
        </template>

        <!-- Light/Dark Switcher -->
        <button
          type="button"
          @click="toggleTheme"
          :aria-label="theme === 'dark' ? '切换浅色模式' : '切换深色模式'"
          class="p-2 rounded-xl border theme-border theme-panel hover:border-fuchsia-500/50 theme-text-secondary transition-colors">
          <SunIcon v-if="theme === 'dark'" class="w-4 h-4 text-amber-400" />
          <MoonIcon v-else class="w-4 h-4 text-violet-500" />
        </button>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { SunIcon, MoonIcon } from '@heroicons/vue/24/outline'
import { useAppStore } from '../stores/app'
import { useUserAuthStore } from '../stores/userAuth'
import { getDirectCardRedeemURL } from '../utils/cardRedeem'

const appStore = useAppStore()
const userAuthStore = useUserAuthStore()

const directRedeemUrl = computed(() => getDirectCardRedeemURL(appStore.config?.card_redeem_rules))

const brandSiteName = computed(() => {
  const siteName = appStore.config?.brand?.site_name
  return typeof siteName === 'string' && siteName.trim() ? siteName.trim() : 'Viva小铺'
})

const theme = ref<'light' | 'dark'>('light')

const syncThemeState = () => {
  const isDark = document.documentElement.classList.contains('dark')
  theme.value = isDark ? 'dark' : 'light'
}

const toggleTheme = () => {
  const next = theme.value === 'dark' ? 'light' : 'dark'
  theme.value = next
  document.documentElement.classList.toggle('dark', next === 'dark')
  try {
    localStorage.setItem('theme', next)
  } catch {
    // ignore storage errors
  }
}

onMounted(() => {
  try {
    const saved = localStorage.getItem('theme')
    if (saved === 'dark' || saved === 'light') {
      document.documentElement.classList.toggle('dark', saved === 'dark')
    }
  } catch {
    // ignore
  }
  syncThemeState()
})
</script>
