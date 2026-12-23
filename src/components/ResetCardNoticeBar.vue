<template>
  <div v-if="activeNotice" class="w-full">
    <div
      class="rounded-2xl border px-4 py-3 sm:px-5 sm:py-3.5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 shadow-xs"
      :class="themeStyle.container">
      <div class="flex items-start sm:items-center gap-2.5 min-w-0">
        <span
          class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold shrink-0 mt-0.5 sm:mt-0 border"
          :class="themeStyle.badge">
          <span
            v-if="themeStyle.pulse"
            class="w-1.5 h-1.5 rounded-full animate-pulse"
            :class="themeStyle.dot"></span>
          <span>{{ themeStyle.label }}</span>
        </span>
        <p class="text-xs sm:text-sm font-semibold theme-text-primary leading-relaxed break-words">
          {{ activeNotice.title }}
        </p>
      </div>

      <div class="flex items-center justify-between sm:justify-end gap-2.5 shrink-0 pl-0 sm:pl-2">
        <span
          v-if="formattedExpectedDate"
          class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border whitespace-nowrap"
          :class="themeStyle.dateBadge">
          <span>📅</span>
          <span>{{ formattedExpectedDate }}</span>
        </span>
        <span v-if="formattedUpdatedAt" class="text-[11px] font-medium theme-text-muted tabular-nums whitespace-nowrap">
          {{ formattedUpdatedAt }} 更新
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '../stores/app'

type NoticeStatus = 'upcoming' | 'active' | 'info' | 'ended'

interface ResetCardNoticeConfig {
  enabled: boolean
  status: NoticeStatus
  title: string
  expected_date: string
  updated_at: string
}

const appStore = useAppStore()

const activeNotice = computed<ResetCardNoticeConfig | null>(() => {
  const raw = appStore.config?.gpt_reset_card_notice
  if (!raw || typeof raw !== 'object') return null
  if (raw.enabled !== true) return null
  const title = String(raw.title || '').trim()
  if (!title) return null
  const rawStatus = String(raw.status || 'info').trim().toLowerCase()
  const status: NoticeStatus =
    rawStatus === 'upcoming' || rawStatus === 'active' || rawStatus === 'info' || rawStatus === 'ended'
      ? rawStatus
      : 'info'
  return {
    enabled: true,
    status,
    title,
    expected_date: String(raw.expected_date || '').trim(),
    updated_at: String(raw.updated_at || '').trim(),
  }
})

const formattedExpectedDate = computed(() => {
  const raw = activeNotice.value?.expected_date || ''
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw)
  if (!match) return ''
  const dateText = `${Number(match[2])}月${Number(match[3])}日`
  return activeNotice.value?.status === 'active' ? `${dateText} 发放` : `预计 ${dateText}`
})

const formattedUpdatedAt = computed(() => {
  const iso = activeNotice.value?.updated_at
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
})

const themeStyle = computed(() => {
  switch (activeNotice.value?.status) {
    case 'active':
      return {
        label: '重置卡发放中',
        pulse: true,
        dot: 'bg-emerald-500',
        container: 'border-emerald-500/40 bg-emerald-500/10',
        badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
        dateBadge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
      }
    case 'upcoming':
      return {
        label: '重置卡预告',
        pulse: true,
        dot: 'bg-amber-500',
        container: 'border-amber-500/40 bg-amber-500/10',
        badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35',
        dateBadge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
      }
    case 'ended':
      return {
        label: '本轮已结束',
        pulse: false,
        dot: 'bg-zinc-400',
        container: 'theme-border theme-panel',
        badge: 'bg-zinc-500/15 text-zinc-600 dark:text-zinc-300 border-zinc-500/30',
        dateBadge: 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-300 border-zinc-500/25',
      }
    default:
      return {
        label: '官方动态',
        pulse: false,
        dot: 'bg-violet-500',
        container: 'border-violet-500/40 bg-violet-500/10',
        badge: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/35',
        dateBadge: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30',
      }
  }
})
</script>
