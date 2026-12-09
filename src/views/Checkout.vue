<template>
  <div class="min-h-screen theme-page pt-24 pb-16">
    <div class="container mx-auto max-w-6xl px-4 sm:px-6">
      <div class="mb-7">
        <h1 class="mb-1.5 text-2xl sm:text-3xl font-bold tracking-tight theme-text-primary">{{ t('checkout.title') }}</h1>
        <p class="text-sm theme-text-muted">{{ t('checkout.subtitle') }}</p>
      </div>

      <CheckoutSteps
        class="mb-8"
        current-step="checkout"
        :step-keys="isBuyNowMode ? ['checkout', 'payment'] : ['cart', 'checkout', 'payment']"
      />

      <EmptyState
        v-if="cartItems.length === 0"
        icon="cart"
        :title="t('checkout.empty')"
        :action-label="t('checkout.emptyAction')"
        action-to="/products"
      />

      <div v-else class="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div class="space-y-6 lg:col-span-2">
          <div class="rounded-2xl border theme-panel p-6">
            <h2 class="mb-4 text-lg font-bold theme-text-primary">{{ t('checkout.itemsTitle') }}</h2>
            <div class="space-y-4">
              <div
                v-for="item in cartItems"
                :key="cartItemKey(item)"
                class="rounded-xl border p-4"
                :class="itemStockExceeded(item)
                  ? 'border-amber-200 bg-amber-50/60 dark:border-amber-700 dark:bg-amber-950/20'
                  : 'border-gray-100 bg-gray-50 dark:border-white/10 dark:bg-black/20'"
              >
                <div class="flex min-w-0 items-start gap-3">
                  <div class="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm dark:border-white/10 dark:bg-black/30 sm:h-20 sm:w-20">
                    <SmartImage
                      :src="checkoutItemImage(item)"
                      :alt="getLocalizedText(item.title)"
                      img-class="h-full w-full object-cover"
                    />
                  </div>
                  <div class="min-w-0">
                    <router-link
                      :to="`/products/${item.slug}`"
                      class="line-clamp-2 font-semibold theme-link"
                    >
                      {{ getLocalizedText(item.title) }}
                    </router-link>
                    <div class="mt-1 text-xs theme-text-muted">{{ t('checkout.quantityLabel') }}：{{ item.quantity }}</div>
                    <div v-if="itemSkuDisplay(item)" class="mt-1 text-xs theme-text-muted">{{ t('checkout.skuLabel') }}：{{ itemSkuDisplay(item) }}</div>
                    <div
                      v-if="itemStockHint(item)"
                      class="mt-1 text-xs"
                      :class="itemStockExceeded(item)
                        ? 'text-amber-600 dark:text-amber-300'
                        : 'theme-text-muted'"
                    >
                      {{ itemStockHint(item) }}
                    </div>
                    <div class="mt-2 flex flex-wrap items-baseline gap-3">
                      <span
                        class="inline-flex items-baseline whitespace-nowrap"
                        :class="checkoutItemHasPriceDiscount(item) ? 'text-rose-600 dark:text-rose-300' : 'theme-text-primary'"
                      >
                        <span class="text-xl font-black leading-none">{{ checkoutItemPriceParts(item).integer }}</span>
                        <span class="text-xs font-semibold">{{ checkoutItemPriceParts(item).decimal }}</span>
                        <span class="ml-1 text-xs font-semibold">{{ checkoutItemCurrency }}</span>
                        <span v-if="checkoutItemHasPriceDiscount(item)" class="ml-1.5 text-xs font-normal">
                          {{ t('checkout.discountedPriceLabel') }}
                        </span>
                      </span>
                      <span
                        v-if="checkoutItemHasPriceDiscount(item)"
                        class="inline-flex items-baseline whitespace-nowrap text-xs text-gray-400 dark:text-gray-500"
                      >
                        <span>{{ checkoutItemOriginalPriceParts(item).integer }}</span>
                        <span>{{ checkoutItemOriginalPriceParts(item).decimal }}</span>
                        <span class="ml-1">{{ checkoutItemCurrency }}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <CheckoutManualForm
            :manual-form-products="manualFormProducts"
            v-model="manualFormData"
            :submit-attempted="submitAttempted"
            :get-manual-field-label="getManualFieldLabel"
            :get-manual-field-placeholder="getManualFieldPlaceholder"
            :manual-field-error="manualFieldError"
          />

          <div
            v-if="!userAuthStore.isAuthenticated"
            class="space-y-4 rounded-2xl border theme-panel p-5 sm:p-6"
          >
            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-2.5">
                <span class="flex h-6 w-6 items-center justify-center rounded-full theme-surface-soft text-xs font-semibold theme-text-primary">1</span>
                <h2 class="text-base font-semibold theme-text-primary">{{ t('checkout.guestPurchase') }}</h2>
              </div>
              <router-link
                to="/auth/login"
                class="text-xs font-medium theme-link"
              >
                {{ t('checkout.memberPurchase') }} →
              </router-link>
            </div>

            <div v-if="checkoutMode === 'guest'" class="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div class="space-y-1.5">
                <label for="guest-checkout-email" class="block text-sm font-bold theme-text-primary">
                  {{ t('checkout.guestEmailLabel') }}
                </label>
                <input
                  id="guest-checkout-email"
                  v-model="guestEmail"
                  type="email"
                  autocomplete="email"
                  class="w-full form-input-lg"
                  :placeholder="t('checkout.guestEmailPlaceholder')"
                />
                <p class="text-xs leading-relaxed theme-text-muted">
                  {{ t('checkout.guestEmailHint') }}
                </p>
              </div>
              <div class="space-y-1.5">
                <label for="guest-checkout-password" class="block text-sm font-bold theme-text-primary">
                  {{ t('checkout.guestPasswordLabel') }}
                </label>
                <input
                  id="guest-checkout-password"
                  v-model="guestPassword"
                  type="password"
                  autocomplete="new-password"
                  class="w-full form-input-lg"
                  :placeholder="t('checkout.guestPasswordPlaceholder')"
                />
                <p class="text-xs leading-relaxed theme-text-muted">
                  {{ t(savedGuestDrawEmail && guestEmail.trim().toLowerCase() === savedGuestDrawEmail && !guestPassword.trim()
                    ? 'checkout.couponDraw.restoreGuest'
                    : 'checkout.guestPasswordHint') }}
                </p>
              </div>
            </div>

            <div v-if="checkoutMode === 'guest' && guestCaptchaEnabled" class="space-y-2">
              <p class="text-xs font-semibold uppercase tracking-[0.14em] theme-text-muted">{{ t('auth.common.captchaLabel') }}</p>
              <ImageCaptcha
                v-if="captchaProvider === 'image'"
                ref="guestImageCaptchaRef"
                v-model="guestCaptchaPayload"
                :disabled="submitting"
                @config-stale="handleGuestCaptchaConfigStale"
              />
              <TurnstileCaptcha
                v-else-if="captchaProvider === 'turnstile'"
                ref="guestTurnstileRef"
                v-model="guestTurnstileToken"
                :site-key="guestTurnstileSiteKey"
              />
            </div>

            <div v-if="checkoutMode === 'guest'" class="mb-3 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-900">
              <p class="font-semibold">{{ t('checkout.guestInstructions.title') }}</p>
              <ul class="mt-2 space-y-1 list-disc pl-5">
                <li>{{ t('checkout.guestInstructions.email') }}</li>
                <li>{{ t('checkout.guestInstructions.password') }}</li>
              </ul>
            </div>
            <p v-if="checkoutMode === 'guest' && guestEmail && !guestEmailValid" class="text-xs text-red-500">
              {{ t('error.email_invalid') }}
            </p>
          </div>

          <div class="rounded-2xl border theme-panel p-5 sm:p-6">
            <div class="flex items-center justify-between">
              <button
                ref="couponInputToggle"
                type="button"
                :aria-expanded="showCouponInput"
                @click="showCouponInput = !showCouponInput"
                class="inline-flex items-center gap-2 text-sm font-medium theme-text-secondary hover:theme-text-primary transition-colors"
              >
                <span>{{ t('checkout.couponTitle') }}</span>
                <span class="text-xs theme-text-muted">{{ t(showCouponInput ? 'checkout.couponCollapse' : 'checkout.couponExpand') }}</span>
              </button>
              <span v-if="normalizedCouponCode" class="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {{ normalizedCouponCode }}
              </span>
            </div>
            <div v-if="showCouponInput" class="mt-4">
              <input
                v-model="couponCode"
                type="text"
                class="w-full form-input-lg"
                :disabled="drawingCoupon || submitting"
                :placeholder="t('checkout.couponPlaceholder')"
              />
            </div>

            <div v-if="canShowCouponDraw || currentDrawClaim || drawingCoupon" class="mt-4">
              <div v-if="currentDrawClaim" class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-800/60 dark:bg-emerald-950/30">
                <div class="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200" role="status">
                  <TicketIcon class="size-5 shrink-0" aria-hidden="true" />
                  {{ activeDrawToken
                    ? (confirmedDrawDiscount ? t('checkout.couponDraw.applied', { amount: confirmedDrawDiscount }) : t('checkout.couponDraw.applying'))
                    : t('checkout.couponDraw.reserved', { amount: formatPrice(currentDrawClaim.amount, previewCurrency) }) }}
                </div>
                <button
                  type="button"
                  :disabled="drawingCoupon || submitting"
                  class="min-h-9 rounded-lg px-2 text-sm font-medium text-emerald-800 underline-offset-4 hover:underline disabled:opacity-50 dark:text-emerald-200"
                  @click="selectDrawnCoupon(!activeDrawToken)"
                >
                  {{ t(activeDrawToken ? 'checkout.couponDraw.remove' : 'checkout.couponDraw.apply') }}
                </button>
              </div>
              <button
                v-else
                type="button"
                :disabled="drawingCoupon || submitting || previewLoading || couponRefreshing"
                :aria-busy="drawingCoupon"
                class="inline-flex min-h-11 items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 text-sm font-semibold text-amber-900 transition-colors hover:bg-amber-100 disabled:opacity-50 dark:border-amber-800/70 dark:bg-amber-950/45 dark:text-amber-200 dark:hover:bg-amber-950/75"
                @click="handleCouponDraw"
              >
                <TicketIcon class="size-5" aria-hidden="true" />
                {{ t(drawingCoupon ? 'checkout.couponDraw.drawing' : 'checkout.couponDraw.action') }}
              </button>
            </div>
            <p v-if="drawError" class="mt-3 text-xs text-amber-700 dark:text-amber-300" role="status">{{ drawError }}</p>
          </div>
        </div>

        <div class="h-fit rounded-2xl border theme-panel p-6 lg:sticky lg:top-24">
          <h2 class="mb-4 text-lg font-bold theme-text-primary">{{ t('checkout.submitTitle') }}</h2>
          <div class="mb-4 rounded-lg border theme-surface-soft p-3 text-xs theme-text-muted">
            {{ t('checkout.submitHint') }}
          </div>

          <div class="mb-4 space-y-3 text-sm theme-text-muted">
            <div class="flex items-center justify-between">
              <span>{{ t('cart.itemsCount') }}</span>
              <span class="font-mono theme-text-primary">{{ totalItems }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span>{{ t('checkout.previewOriginal') }}</span>
              <span class="font-mono theme-text-primary">{{ formatPrice(previewOriginal, previewCurrency) }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span>{{ t('checkout.previewCoupon') }}</span>
              <span
                class="font-mono"
                :class="hasPositiveAmount(previewCoupon) ? 'text-rose-600 dark:text-rose-300' : 'theme-text-primary'"
              >
                {{ formatDiscountPrice(previewCoupon, previewCurrency) }}
              </span>
            </div>
            <div class="flex items-center justify-between">
              <span>{{ t('checkout.previewPromotion') }}</span>
              <span
                class="font-mono"
                :class="hasPositiveAmount(previewPromotion) ? 'text-rose-600 dark:text-rose-300' : 'theme-text-primary'"
              >
                {{ formatDiscountPrice(previewPromotion, previewCurrency) }}
              </span>
            </div>
            <div class="flex items-center justify-between">
              <span>{{ t('checkout.previewWholesale') }}</span>
              <span
                class="font-mono"
                :class="hasPositiveAmount(previewWholesale) ? 'text-emerald-600 dark:text-emerald-300' : 'theme-text-primary'"
              >
                {{ formatDiscountPrice(previewWholesale, previewCurrency) }}
              </span>
            </div>
            <div v-if="Number(previewMemberDiscount) > 0" class="flex items-center justify-between">
              <span>{{ t('checkout.previewMemberDiscount') }}</span>
              <span class="font-mono text-amber-600 dark:text-amber-300">-{{ formatPrice(previewMemberDiscount, previewCurrency) }}</span>
            </div>
            <div class="flex items-center justify-between border-t theme-border pt-3 theme-text-primary">
              <span class="font-semibold">{{ t('checkout.previewTotal') }}</span>
              <span class="font-mono text-lg font-bold">{{ formatPrice(previewTotal, previewCurrency) }}</span>
            </div>
          </div>

          <div v-if="previewLoading || couponRefreshing" class="mb-3 text-xs theme-text-muted">
            {{ previewStatusText }}
          </div>
          <div
            v-if="checkoutAlert"
            class="mb-4 rounded-lg border p-3 text-sm"
            :class="pageAlertClass(checkoutAlert.level)"
          >
            {{ checkoutAlert.message }}
          </div>

          <!-- Payment Channel Selection -->
          <div class="mb-4 border-t theme-border pt-4">
            <h3 class="mb-3 text-sm font-bold theme-text-primary">{{ t('checkout.paymentMethod') }}</h3>

            <!-- Wallet Balance -->
            <div v-if="showBalanceOption" class="mb-3 rounded-lg border theme-surface-soft p-3">
              <div class="flex items-center justify-between">
                <div>
                  <div class="text-xs theme-text-muted">{{ t('payment.walletBalanceLabel') }}</div>
                  <div class="mt-0.5 text-sm font-semibold theme-text-primary">
                    {{ walletLoading ? t('common.loading') : formatPrice(walletBalance, previewCurrency) }}
                  </div>
                </div>
                <label class="inline-flex items-center gap-2 text-xs theme-text-secondary">
                  <input v-model="useBalance" type="checkbox" class="h-4 w-4 accent-primary" :disabled="walletOnlyPayment" />
                  <span>{{ t('payment.useBalance') }}</span>
                </label>
              </div>
              <div v-if="walletOnlyPayment" class="mt-2 text-xs text-amber-600 dark:text-amber-400">
                {{ t('payment.walletOnlyHint') }}
              </div>
              <div v-if="useBalance" class="mt-2 space-y-1 text-xs theme-text-muted">
                <div>{{ t('payment.walletDeductLabel') }}：{{ expectedWalletPaidDisplay }}</div>
                <div v-if="!walletOnlyPayment">{{ t('payment.onlinePayLabel') }}：{{ expectedOnlinePayDisplay }}</div>
                <div v-if="walletOnlyPayment && expectedOnlinePayCents > 0" class="text-amber-600 dark:text-amber-400">
                  {{ t('payment.walletInsufficientHint') }}
                </div>
              </div>
            </div>

            <!-- Channel Grid (hidden in wallet-only mode) -->
            <template v-if="!walletOnlyPayment">
              <div v-if="requiresOnlineChannel && paymentChannels.length > 0" class="grid grid-cols-2 gap-2">
                <button v-for="channel in paymentChannels" :key="channel.id"
                  type="button"
                  :disabled="isChannelDisabledForAmount(channel)"
                  :title="isChannelDisabledForAmount(channel) ? channelAmountLimitHint(channel) : ''"
                  @click="handleSelectChannel(channel)"
                  class="text-left border rounded-lg p-2.5 transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                  :class="selectedChannelId === channel.id && !isChannelDisabledForAmount(channel) ? 'theme-selected-surface' : 'theme-interactive-surface'">
                  <div class="flex items-center gap-2">
                    <img v-if="channel.icon" :src="getImageUrl(channel.icon)" loading="lazy" class="h-5 w-5 rounded object-contain shrink-0" />
                    <div class="text-sm theme-text-primary font-medium truncate">{{ channel.name }}</div>
                  </div>
                  <div class="mt-1 space-y-0.5 text-xs theme-text-muted">
                    <div>{{ t('payment.feeLabel') }}：{{ formatChannelFeeRate(channel) }}</div>
                    <div>{{ t('payment.fixedFeeLabel') }}：{{ formatChannelFixedFee(channel) }}</div>
                  </div>
                  <div v-if="isChannelDisabledForAmount(channel)" class="mt-1 text-xs text-amber-600">
                    {{ channelAmountLimitHint(channel) }}
                  </div>
                </button>
              </div>
              <div v-else-if="requiresOnlineChannel && paymentChannels.length === 0" class="text-xs theme-text-muted">
                {{ t('checkout.noPaymentChannels') }}
              </div>
            </template>
            <div v-if="!requiresOnlineChannel" class="text-xs text-emerald-600 dark:text-emerald-400">
              {{ t('checkout.walletCoversAll') }}
            </div>
          </div>

          <div
            v-if="canShowCouponDraw && !currentDrawClaim && !normalizedCouponCode"
            class="mb-3 rounded-xl border border-amber-200 bg-amber-50/80 p-3 dark:border-amber-800/70 dark:bg-amber-950/40"
          >
            <div class="flex items-start gap-2 text-xs font-medium text-amber-900 dark:text-amber-200">
              <TicketIcon class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{{ t('checkout.couponDraw.submitReminder') }}</span>
            </div>
            <button
              type="button"
              :disabled="drawingCoupon || submitting || previewLoading || couponRefreshing"
              :aria-busy="drawingCoupon"
              class="mt-2.5 inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-full border border-amber-300 bg-amber-100/90 px-3.5 text-xs font-semibold text-amber-950 transition-colors hover:bg-amber-200/80 disabled:opacity-50 dark:border-amber-700/80 dark:bg-amber-900/60 dark:text-amber-100 dark:hover:bg-amber-900/85"
              @click="handleCouponDraw"
            >
              <TicketIcon class="size-4" aria-hidden="true" />
              {{ t(drawingCoupon ? 'checkout.couponDraw.drawing' : 'checkout.couponDraw.action') }}
            </button>
          </div>

          <div
            class="mb-3 rounded-xl border px-3.5 py-2.5 text-xs font-medium flex items-center gap-2"
            :class="canSubmit
              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-300'
              : 'theme-surface-soft theme-text-secondary'"
          >
            <span
              class="h-1.5 w-1.5 rounded-full shrink-0"
              :class="canSubmit ? 'bg-emerald-500' : 'bg-[var(--ui-accent)]'"
            ></span>
            <span>{{ nextStepGuidance }}</span>
          </div>

          <button
            @click="handleSubmit"
            :disabled="!canSubmit"
            class="w-full rounded-full py-3.5 px-6 text-sm font-semibold theme-btn-primary transition-all disabled:cursor-not-allowed disabled:opacity-45 flex items-center justify-center gap-2"
          >
            <span>{{ submitting ? t('checkout.submitting') : t('checkout.submitButton') }}</span>
            <svg v-if="!submitting" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </button>
        </div>
      </div>
    </div>
    <Teleport to="body">
      <dialog
        ref="couponDrawDialog"
        aria-labelledby="coupon-draw-title"
        aria-describedby="coupon-draw-amount coupon-draw-detail"
        class="coupon-draw-dialog m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl border theme-border theme-panel-strong p-0 shadow-2xl"
        @close="couponInputToggle?.focus()"
        @click.self="couponDrawDialog?.close()"
      >
        <div class="px-6 py-7 text-center">
          <div class="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
            <TicketIcon class="size-7" aria-hidden="true" />
          </div>
          <h2 id="coupon-draw-title" class="text-lg font-semibold theme-text-primary">{{ t('checkout.couponDraw.result') }}</h2>
          <p id="coupon-draw-amount" class="mt-2 text-3xl font-bold tracking-tight text-emerald-700 dark:text-emerald-300">{{ confirmedDrawDiscount }}</p>
          <p id="coupon-draw-detail" class="mt-2 text-sm theme-text-muted">{{ t('checkout.couponDraw.resultHint') }}</p>
          <button type="button" autofocus class="theme-btn-primary mt-6 min-h-11 w-full rounded-full px-4 text-sm font-semibold" @click="couponDrawDialog?.close()">
            {{ t('checkout.couponDraw.continue') }}
          </button>
        </div>
      </dialog>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { TicketIcon } from '@heroicons/vue/24/outline'
import { useCartStore, type CartItem } from '../stores/cart'
import { useBuyNowStore } from '../stores/buyNow'
import { useAppStore } from '../stores/app'
import { useUserAuthStore } from '../stores/userAuth'
import { guestOrderAPI, userOrderAPI, walletAPI, type CaptchaPayload } from '../api'
import type { CouponDrawClaim } from '../api/order'
import { debounceAsync } from '../utils/debounce'
import { pageAlertClass, type PageAlert } from '../utils/alerts'
import { amountToCents, basisPointsToPercent, centsToAmount, parseInteger, rateToBasisPoints } from '../utils/money'
import { buildSkuDisplayText, normalizeSkuId } from '../utils/sku'
import { refreshCartStockSnapshots, cartItemPurchaseLimit as itemPurchaseLimit, cartItemPurchaseMin as itemPurchaseMin } from '../utils/cartStock'
import { getImageUrl } from '../utils/image'
import { getAffiliateCode, getAffiliateVisitorKey } from '../utils/affiliate'
import ImageCaptcha from '../components/captcha/ImageCaptcha.vue'
import TurnstileCaptcha from '../components/captcha/TurnstileCaptcha.vue'
import CheckoutManualForm from '../components/checkout/CheckoutManualForm.vue'
import EmptyState from '../components/EmptyState.vue'
import SmartImage from '../components/SmartImage.vue'
import CheckoutSteps from '../components/checkout/CheckoutSteps.vue'
import { useLocalized, useProductLabels } from '../composables/useProduct'
import { useCheckoutCouponDraw } from '../composables/useCheckoutCouponDraw'

const router = useRouter()
const route = useRoute()
const cartStore = useCartStore()
const buyNowStore = useBuyNowStore()
const appStore = useAppStore()
const userAuthStore = useUserAuthStore()
const { t } = useI18n()

const { getLocalizedText, siteCurrency, formatPrice } = useLocalized()
const { resolveWholesalePriceAmount } = useProductLabels()

const isBuyNowMode = computed(() => route.query.mode === 'buynow')
const cartItems = computed<CartItem[]>(() => {
  if (isBuyNowMode.value) {
    return buyNowStore.item ? [buyNowStore.item] : []
  }
  return cartStore.items
})
const totalItems = computed(() => cartItems.value.reduce((sum, item) => sum + item.quantity, 0))
const couponCode = ref('')
const showCouponInput = ref(false)
const normalizedCouponCode = computed(() => couponCode.value.trim())
const couponInputToggle = ref<HTMLButtonElement | null>(null)
const couponDrawDialog = ref<HTMLDialogElement | null>(null)
const { checkoutId, drawClaim, saveClaim, resetCheckoutId } = useCheckoutCouponDraw()
const drawingCoupon = ref(false)
const drawError = ref('')
const previewDrawContext = ref('')
const previewDrawToken = ref('')
let drawExpiryTimer: number | undefined
let checkoutUnmounted = false

const nextStepGuidance = computed(() => {
  if (isGuestCheckout.value) {
    if (!guestEmail.value.trim()) return '下一步：请填写接收卡密的邮箱'
    if (!guestEmailValid.value) return '请检查邮箱格式是否正确'
    if (!guestPassword.value.trim()) return '下一步：请设置查单密码（用于后续查单）'
  }
  if (!walletOnlyPayment.value && requiresOnlineChannel.value && !selectedChannelId.value) {
    return '下一步：请选择支付方式'
  }
  return '信息已就绪，点击下方按钮前往支付'
})
const submitting = ref(false)
const error = ref('')
const preview = ref<any>(null)
const previewLoading = ref(false)
const previewError = ref('')
const previewRequestId = ref(0)
const couponRefreshing = ref(false)
const syncingStock = ref(false)
const orderPaymentChannels = ref<any[]>([])
const orderPaymentChannelsRequestId = ref(0)

// Payment state
const selectedChannelId = ref<number | null>(null)
const useBalance = ref(false)
const walletLoading = ref(false)
const walletBalance = ref('0')

// Payment channels
const paymentChannels = computed(() => {
  const list = userAuthStore.isAuthenticated
    ? orderPaymentChannels.value
    : appStore.config?.payment_channels
  if (!Array.isArray(list)) return []
  let filtered = list.filter((channel: any) => {
    const providerType = String(channel?.provider_type || '').toLowerCase()
    const channelType = String(channel?.channel_type || '').toLowerCase()
    if (providerType === 'epay') {
      return ['wechat', 'wxpay', 'alipay', 'qqpay'].includes(channelType)
    }
    return true
  })
  // 按购物车中商品允许的支付渠道交集过滤
  const items = cartItems.value
  if (items.length > 0) {
    let intersectionArr: number[] | null = null
    for (const item of items) {
      const ids = item.paymentChannelIds
      if (!Array.isArray(ids) || ids.length === 0) continue
      const idSet = new Set(ids.map(Number))
      if (intersectionArr === null) {
        intersectionArr = [...idSet]
      } else {
        intersectionArr = intersectionArr.filter((id) => idSet.has(id))
      }
    }
    if (intersectionArr !== null && intersectionArr.length > 0) {
      const allowedSet = new Set(intersectionArr)
      filtered = filtered.filter((ch: any) => allowedSet.has(Number(ch?.id)))
    } else if (intersectionArr !== null) {
      filtered = []
    }
  }
  return filtered
})

const walletOnlyPayment = computed(() => !!appStore.config?.wallet_only_payment)
const showBalanceOption = computed(() => userAuthStore.isAuthenticated)
const expectedWalletPaidCents = computed(() => {
  if (!showBalanceOption.value || !useBalance.value) return 0
  const balance = amountToCents(walletBalance.value)
  const total = amountToCents(previewTotal.value)
  if (balance === null || total === null) return 0
  return Math.min(balance, total)
})
const expectedOnlinePayCents = computed(() => {
  const total = amountToCents(previewTotal.value)
  if (total === null) return 0
  return Math.max(total - expectedWalletPaidCents.value, 0)
})
const expectedWalletPaidDisplay = computed(() => formatPrice(centsToAmount(expectedWalletPaidCents.value), previewCurrency.value))
const expectedOnlinePayDisplay = computed(() => formatPrice(centsToAmount(expectedOnlinePayCents.value), previewCurrency.value))
const requiresOnlineChannel = computed(() => {
  if (!userAuthStore.isAuthenticated) return true
  if (!useBalance.value) return true
  return expectedOnlinePayCents.value > 0
})

const channelLimitMeta = (channel?: any) => {
  const minCents = amountToCents(String(channel?.min_amount ?? ''))
  const maxCents = amountToCents(String(channel?.max_amount ?? ''))
  return {
    minCents,
    maxCents,
    hasMin: minCents !== null && minCents > 0,
    hasMax: maxCents !== null && maxCents > 0,
    hideAmountOutRange: Boolean(channel?.hide_amount_out_range),
  }
}

const isChannelDisabledForAmount = (channel?: any) => {
  if (!requiresOnlineChannel.value) return false
  const targetAmount = expectedOnlinePayCents.value
  if (targetAmount <= 0) return false

  const meta = channelLimitMeta(channel)
  if (!meta.hasMin && !meta.hasMax) return false

  const lessThanMin = meta.hasMin && meta.minCents !== null && targetAmount < meta.minCents
  const greaterThanMax = meta.hasMax && meta.maxCents !== null && targetAmount > meta.maxCents
  if (!lessThanMin && !greaterThanMax) return false

  // 仅在“超出区间隐藏”未开启时，展示但置灰。
  return !meta.hideAmountOutRange
}

const channelAmountLimitHint = (channel?: any) => {
  const meta = channelLimitMeta(channel)
  if (meta.hasMin && meta.hasMax && meta.minCents !== null && meta.maxCents !== null) {
    return t('checkout.channelAmountLimitHint', {
      min: formatPrice(centsToAmount(meta.minCents), previewCurrency.value),
      max: formatPrice(centsToAmount(meta.maxCents), previewCurrency.value),
    })
  }
  if (meta.hasMin && meta.minCents !== null) {
    return t('checkout.channelAmountMinHint', {
      min: formatPrice(centsToAmount(meta.minCents), previewCurrency.value),
    })
  }
  if (meta.hasMax && meta.maxCents !== null) {
    return t('checkout.channelAmountMaxHint', {
      max: formatPrice(centsToAmount(meta.maxCents), previewCurrency.value),
    })
  }
  return ''
}

const handleSelectChannel = (channel?: any) => {
  if (!channel || isChannelDisabledForAmount(channel)) return
  selectedChannelId.value = Number(channel.id) || null
}

const selectedChannelAmountHint = computed(() => {
  const channel = paymentChannels.value.find((item: any) => Number(item?.id) === Number(selectedChannelId.value))
  if (!channel) return ''
  if (!isChannelDisabledForAmount(channel)) return ''
  return channelAmountLimitHint(channel)
})

const formatChannelFeeRate = (channel?: any) => {
  const bp = rateToBasisPoints(channel?.fee_rate)
  if (bp === null) return '0.00%'
  return `${basisPointsToPercent(bp)}%`
}

const formatChannelFixedFee = (channel?: any) => {
  const fixed = channel?.fixed_fee
  if (fixed === null || fixed === undefined || fixed === '' || Number(fixed) === 0) {
    return formatPrice('0.00', previewCurrency.value)
  }
  return formatPrice(String(fixed), previewCurrency.value)
}

const totalAmount = computed(() => {
  const totalCents = cartItems.value.reduce((sum, item) => {
    const amountCents = amountToCents(item.priceAmount)
    const qty = parseInteger(item.quantity)
    if (amountCents === null || qty === null) return sum
    return sum + amountCents * qty
  }, 0)
  return centsToAmount(totalCents)
})

const totalCurrency = computed(() => siteCurrency.value || 'CNY')

const previewCurrency = computed(() => preview.value?.currency || totalCurrency.value)
const previewOriginal = computed(() => preview.value?.original_amount ?? totalAmount.value)
const previewCoupon = computed(() => preview.value?.discount_amount ?? '0')
const previewPromotion = computed(() => preview.value?.promotion_discount_amount ?? '0')
const previewWholesale = computed(() => preview.value?.wholesale_discount_amount ?? '0')
const previewMemberDiscount = computed(() => preview.value?.member_discount_amount ?? '0')
const previewTotal = computed(() => preview.value?.total_amount ?? totalAmount.value)
const checkoutItemCurrency = computed(() => previewCurrency.value)

const previewItemsByKey = computed(() => {
  const map = new Map<string, any>()
  const items = Array.isArray(preview.value?.items) ? preview.value.items : []
  for (const item of items) {
    map.set(`${item.product_id}:${normalizeSkuId(item.sku_id)}`, item)
  }
  return map
})

const cartProductQuantities = computed(() => {
  const map = new Map<number, number>()
  for (const item of cartItems.value) {
    const productId = Number(item.productId || 0)
    const qty = parseInteger(item.quantity)
    if (!Number.isFinite(productId) || productId <= 0 || qty === null || qty <= 0) continue
    map.set(productId, (map.get(productId) || 0) + qty)
  }
  return map
})

const hasPositiveAmount = (amount: any) => {
  const cents = amountToCents(amount)
  return cents !== null && cents > 0
}

const formatDiscountPrice = (amount: any, currency?: any) => {
  return hasPositiveAmount(amount) ? `-${formatPrice(amount, currency)}` : formatPrice(amount, currency)
}

const checkoutMode = ref<'guest' | 'member'>('guest')
const guestEmail = ref('')
const guestPassword = ref('')
const guestCaptchaPayload = ref<CaptchaPayload>({})
const guestTurnstileToken = ref('')
const guestImageCaptchaRef = ref<InstanceType<typeof ImageCaptcha> | null>(null)
const guestTurnstileRef = ref<InstanceType<typeof TurnstileCaptcha> | null>(null)

interface ManualFormField {
  key: string
  type: string
  required: boolean
  label?: Record<string, string>
  placeholder?: Record<string, string>
  regex?: string
  min?: number
  max?: number
  max_len?: number
  options: string[]
}

interface ManualFormProduct {
  itemKey: string
  productId: number
  title: any
  fields: ManualFormField[]
  skuCount: number
}

const manualFieldTypes = new Set(['text', 'textarea', 'phone', 'email', 'number', 'select', 'radio', 'checkbox'])
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phonePattern = /^\+?[0-9\-()\s]{6,20}$/
const findLastUnescapedSlash = (value: string) => {
  for (let index = value.length - 1; index > 0; index -= 1) {
    if (value[index] !== '/') {
      continue
    }
    let backslashes = 0
    for (let cursor = index - 1; cursor >= 0 && value[cursor] === '\\'; cursor -= 1) {
      backslashes += 1
    }
    if (backslashes % 2 === 0) {
      return index
    }
  }
  return -1
}

const compileManualRegex = (rawRegex?: string) => {
  const text = String(rawRegex || '').trim()
  if (!text) {
    return null
  }

  if (text.startsWith('/')) {
    const lastSlashIndex = findLastUnescapedSlash(text)
    if (lastSlashIndex > 0) {
      const pattern = text.slice(1, lastSlashIndex)
      const flags = text.slice(lastSlashIndex + 1)
      if (/^[gimsuy]*$/.test(flags)) {
        try {
          return new RegExp(pattern, flags)
        } catch {
          return null
        }
      }
    }
  }

  try {
    return new RegExp(text)
  } catch {
    return null
  }
}


const manualFormData = ref<Record<string, Record<string, any>>>({})
const submitAttempted = ref(false)

const normalizeManualFormSchema = (rawSchema: any): ManualFormField[] => {
  const rawFields = Array.isArray(rawSchema?.fields) ? rawSchema.fields : []
  return rawFields
    .map((rawField: any) => {
      const key = String(rawField?.key || '').trim()
      const type = String(rawField?.type || '').trim()
      if (!key || !manualFieldTypes.has(type)) {
        return null
      }
      const options = Array.isArray(rawField?.options)
        ? rawField.options.map((item: any) => String(item || '').trim()).filter(Boolean)
        : []
      const minValue = Number(rawField?.min)
      const maxValue = Number(rawField?.max)
      const maxLenValue = Number(rawField?.max_len)
      return {
        key,
        type,
        required: Boolean(rawField?.required),
        label: rawField?.label || undefined,
        placeholder: rawField?.placeholder || undefined,
        regex: String(rawField?.regex || '').trim() || undefined,
        min: Number.isFinite(minValue) ? minValue : undefined,
        max: Number.isFinite(maxValue) ? maxValue : undefined,
        max_len: Number.isFinite(maxLenValue) ? maxLenValue : undefined,
        options: Array.from(new Set(options)),
      } as ManualFormField
    })
    .filter(Boolean) as ManualFormField[]
}

const manualFormProducts = computed<ManualFormProduct[]>(() => {
  const grouped = new Map<number, ManualFormProduct>()
  cartItems.value.forEach((item) => {
    if (item.fulfillmentType !== 'manual' && item.fulfillmentType !== 'upstream') {
      return
    }
    const fields = normalizeManualFormSchema(item.manualFormSchema)
    if (fields.length === 0) {
      return
    }
    const productId = Number(item.productId)
    if (!Number.isFinite(productId) || productId <= 0) {
      return
    }
    const normalizedProductId = Math.trunc(productId)
    const existing = grouped.get(normalizedProductId)
    if (existing) {
      existing.skuCount += 1
      return
    }
    grouped.set(normalizedProductId, {
      itemKey: String(normalizedProductId),
      productId: normalizedProductId,
      title: item.title,
      fields,
      skuCount: 1,
    })
  })
  return Array.from(grouped.values())
})

watch(manualFormProducts, (products) => {
  const nextData: Record<string, Record<string, any>> = {}
  products.forEach((product) => {
    const key = product.itemKey
    const current = manualFormData.value[key] || {}
    const formValues: Record<string, any> = {}
    product.fields.forEach((field) => {
      const currentValue = current[field.key]
      if (field.type === 'checkbox') {
        formValues[field.key] = Array.isArray(currentValue)
          ? currentValue.map((item: any) => String(item)).filter(Boolean)
          : []
      } else {
        formValues[field.key] = currentValue == null ? '' : String(currentValue)
      }
    })
    nextData[key] = formValues
  })
  manualFormData.value = nextData
}, { immediate: true, deep: true })

const resolveLocalizedText = (jsonData?: Record<string, string>, fallback = '') => {
  if (!jsonData) return fallback
  const locale = appStore.locale
  return jsonData[locale] || jsonData['zh-CN'] || jsonData['en-US'] || fallback
}

const getManualFieldLabel = (field: ManualFormField) => {
  return resolveLocalizedText(field.label, field.key)
}

const getManualFieldPlaceholder = (field: ManualFormField) => {
  return resolveLocalizedText(field.placeholder, '')
}

const manualFieldErrorKey = (itemKey: string, fieldKey: string) => `${itemKey}:${fieldKey}`



const manualFormValidation = computed(() => {
  const errors: Record<string, string> = {}
  let firstError = ''

  const setError = (itemKey: string, field: ManualFormField, message: string) => {
    const errorKey = manualFieldErrorKey(itemKey, field.key)
    if (!errors[errorKey]) {
      errors[errorKey] = message
      if (!firstError) {
        firstError = message
      }
    }
  }

  manualFormProducts.value.forEach((product) => {
    const values = manualFormData.value[product.itemKey] || {}
    product.fields.forEach((field) => {
      const fieldLabel = getManualFieldLabel(field)
      const rawValue = values[field.key]
      if (field.type === 'checkbox') {
        const list = Array.isArray(rawValue)
          ? rawValue.map((item: any) => String(item).trim()).filter(Boolean)
          : []
        if (field.required && list.length === 0) {
          setError(product.itemKey, field, t('checkout.manualFormFieldRequired', { name: fieldLabel }))
          return
        }
        if (list.length > 0 && field.options.length > 0 && list.some((item) => !field.options.includes(item))) {
          setError(product.itemKey, field, t('checkout.manualFormFieldOptionInvalid', { name: fieldLabel }))
        }
        return
      }

      const text = rawValue == null ? '' : String(rawValue).trim()
      if (field.required && !text) {
        setError(product.itemKey, field, t('checkout.manualFormFieldRequired', { name: fieldLabel }))
        return
      }
      if (!text) {
        return
      }

      if ((field.type === 'text' || field.type === 'textarea' || field.type === 'phone' || field.type === 'email') && field.max_len && text.length > field.max_len) {
        setError(product.itemKey, field, t('checkout.manualFormFieldMaxLength', { name: fieldLabel, max: field.max_len }))
        return
      }
      if ((field.type === 'phone' && !phonePattern.test(text)) || (field.type === 'email' && !emailPattern.test(text))) {
        setError(product.itemKey, field, t('checkout.manualFormFieldInvalid', { name: fieldLabel }))
        return
      }
      if (field.type === 'number') {
        const numberValue = Number(text)
        if (!Number.isFinite(numberValue)) {
          setError(product.itemKey, field, t('checkout.manualFormFieldNumberInvalid', { name: fieldLabel }))
          return
        }
        if ((field.min !== undefined && numberValue < field.min) || (field.max !== undefined && numberValue > field.max)) {
          setError(product.itemKey, field, t('checkout.manualFormFieldNumberRange', { name: fieldLabel }))
          return
        }
      }
      if ((field.type === 'select' || field.type === 'radio') && field.options.length > 0 && !field.options.includes(text)) {
        setError(product.itemKey, field, t('checkout.manualFormFieldOptionInvalid', { name: fieldLabel }))
        return
      }
      if (field.regex) {
        const regex = compileManualRegex(field.regex)
        if (!regex || !regex.test(text)) {
          setError(product.itemKey, field, t('checkout.manualFormFieldInvalid', { name: fieldLabel }))
        }
      }
    })
  })

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    firstError,
  }
})

const manualFieldError = (itemKey: string, fieldKey: string) => {
  return manualFormValidation.value.errors[manualFieldErrorKey(itemKey, fieldKey)] || ''
}

const buildManualFormDataPayload = () => {
  const payload: Record<string, any> = {}
  manualFormProducts.value.forEach((product) => {
    const values = manualFormData.value[product.itemKey] || {}
    const row: Record<string, any> = {}
    product.fields.forEach((field) => {
      const rawValue = values[field.key]
      if (field.type === 'checkbox') {
        const list = Array.isArray(rawValue)
          ? rawValue.map((item: any) => String(item).trim()).filter(Boolean)
          : []
        if (list.length > 0) {
          row[field.key] = list
        }
        return
      }
      const text = rawValue == null ? '' : String(rawValue).trim()
      if (text) {
        row[field.key] = text
      }
    })
    payload[product.itemKey] = row
  })
  return payload
}

const manualFormFingerprint = computed(() => JSON.stringify(manualFormData.value))

const isGuestCheckout = computed(() => !userAuthStore.isAuthenticated && checkoutMode.value === 'guest')
const guestEmailValid = computed(() => {
  if (!isGuestCheckout.value) return true
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.value.trim())
})

const captchaConfig = computed(() => appStore.config?.captcha || null)
const captchaProvider = computed(() => String(captchaConfig.value?.provider || 'none'))
const guestCaptchaEnabled = computed(() => {
  if (!isGuestCheckout.value) return false
  return !!captchaConfig.value?.scenes?.guest_create_order && captchaProvider.value !== 'none'
})
const guestTurnstileSiteKey = computed(() => String(captchaConfig.value?.turnstile?.site_key || ''))

const getGuestCaptchaPayload = (): CaptchaPayload | undefined => {
  if (!guestCaptchaEnabled.value) return undefined
  if (captchaProvider.value === 'image') {
    return {
      captcha_id: guestCaptchaPayload.value.captcha_id || '',
      captcha_code: guestCaptchaPayload.value.captcha_code || '',
    }
  }
  if (captchaProvider.value === 'turnstile') {
    return {
      turnstile_token: guestTurnstileToken.value,
    }
  }
  return undefined
}

const handleGuestCaptchaConfigStale = async () => {
  await appStore.loadConfig(true)
  guestCaptchaPayload.value = {}
  guestTurnstileToken.value = ''
}

const canSubmit = computed(() => {
  if (syncingStock.value) return false
  if (submitting.value || drawingCoupon.value || couponRefreshing.value) return false
  if (cartItems.value.length === 0) return false
  if (!manualFormValidation.value.valid) return false
  if (cartItems.value.some((item) => itemStockExceeded(item))) return false
  if (cartItems.value.some((item) => itemMinNotMet(item))) return false
  if (walletOnlyPayment.value && expectedOnlinePayCents.value > 0) return false
  if (!walletOnlyPayment.value && requiresOnlineChannel.value && !selectedChannelId.value) return false
  if (requiresOnlineChannel.value && selectedChannelAmountHint.value) return false
  if (userAuthStore.isAuthenticated) return true
  if (checkoutMode.value !== 'guest') return false
  if (!guestEmail.value.trim() || !guestPassword.value.trim() || !guestEmailValid.value) return false
  if (!guestCaptchaEnabled.value) return true
  if (captchaProvider.value === 'image') {
    return Boolean(guestCaptchaPayload.value.captcha_id && guestCaptchaPayload.value.captcha_code)
  }
  if (captchaProvider.value === 'turnstile') {
    return Boolean(guestTurnstileToken.value)
  }
  return false
})

const submitBlockedReason = computed(() => {
  if (syncingStock.value) return t('checkout.stockSyncing')
  if (cartItems.value.length === 0) return t('checkout.errors.emptyCart')
  if (!manualFormValidation.value.valid) {
    return manualFormValidation.value.firstError || t('checkout.errors.manualFormInvalid')
  }
  const stockBlockedItem = cartItems.value.find((item) => itemStockExceeded(item))
  if (stockBlockedItem) {
    return itemStockHint(stockBlockedItem) || t('cart.stockOut')
  }
  const minBlockedItem = cartItems.value.find((item) => itemMinNotMet(item))
  if (minBlockedItem) {
    return t('cart.minPurchaseNotMet', { count: itemPurchaseMin(minBlockedItem) })
  }
  if (walletOnlyPayment.value && expectedOnlinePayCents.value > 0) return t('payment.walletInsufficientHint')
  if (!walletOnlyPayment.value && requiresOnlineChannel.value && !selectedChannelId.value) return t('checkout.errors.selectPayment')
  if (requiresOnlineChannel.value && selectedChannelAmountHint.value) return selectedChannelAmountHint.value
  if (userAuthStore.isAuthenticated) return ''
  if (checkoutMode.value !== 'guest') return t('checkout.errors.loginOrGuest')
  if (!guestEmail.value.trim() || !guestPassword.value.trim()) return t('checkout.errors.missingGuest')
  if (!guestEmailValid.value) return t('error.email_invalid')
  if (guestCaptchaEnabled.value) {
    if (captchaProvider.value === 'image' && (!guestCaptchaPayload.value.captcha_id || !guestCaptchaPayload.value.captcha_code)) {
      return t('auth.common.captchaRequired')
    }
    if (captchaProvider.value === 'turnstile' && !guestTurnstileToken.value) {
      return t('auth.common.captchaRequired')
    }
  }
  return ''
})

const previewStatusText = computed(() => couponRefreshing.value
  ? t('checkout.couponRefreshing')
  : t('checkout.previewLoading'))

const checkoutAlert = computed<PageAlert | null>(() => {
  if (error.value) {
    return { level: 'error' as const, message: error.value }
  }
  if (previewError.value) {
    return { level: 'error' as const, message: previewError.value }
  }
  if (!canSubmit.value && submitBlockedReason.value) {
    return { level: 'warning' as const, message: submitBlockedReason.value }
  }
  return null
})

const buildItemsPayload = () => cartItems.value.map(item => ({
  product_id: item.productId,
  sku_id: normalizeSkuId(item.skuId) || undefined,
  quantity: item.quantity,
  fulfillment_type: item.fulfillmentType || undefined,
}))

const drawBuyer = computed(() => {
  if (userAuthStore.isAuthenticated) return `member:${userAuthStore.user?.id ?? ''}`
  if (!isGuestCheckout.value || !guestEmailValid.value || !guestPassword.value.trim()) return ''
  return `guest:${guestEmail.value.trim().toLowerCase()}`
})
const drawCart = computed(() => cartItems.value.map(item => `${item.productId}:${normalizeSkuId(item.skuId)}:${item.quantity}`).sort().join(';'))
const couponDrawContext = computed(() => drawBuyer.value && drawCart.value ? JSON.stringify([drawBuyer.value, drawCart.value]) : '')
const savedGuestDrawEmail = computed(() => {
  const claim = drawClaim.value
  if (!isGuestCheckout.value || claim?.cart !== drawCart.value || !claim.buyer.startsWith('guest:')) return ''
  return claim.buyer.slice('guest:'.length)
})
const currentDrawClaim = computed(() => {
  const claim = drawClaim.value
  return claim?.buyer === drawBuyer.value && claim.cart === drawCart.value ? claim : null
})
const activeDrawToken = computed(() => currentDrawClaim.value?.selected && !normalizedCouponCode.value ? currentDrawClaim.value.token : '')
const confirmedDrawDiscount = computed(() => {
  if (!activeDrawToken.value || previewDrawToken.value !== activeDrawToken.value || !hasPositiveAmount(previewCoupon.value)) return ''
  return formatPrice(previewCoupon.value, previewCurrency.value)
})
const canShowCouponDraw = computed(() => Boolean(
  checkoutId.value && couponDrawContext.value && previewDrawContext.value === couponDrawContext.value && preview.value?.coupon_draw_available,
))

const buildOrderPayload = () => ({
  coupon_code: normalizedCouponCode.value || undefined,
  coupon_draw_token: activeDrawToken.value || undefined,
  checkout_id: checkoutId.value || undefined,
  affiliate_code: getAffiliateCode() || undefined,
  affiliate_visitor_key: getAffiliateVisitorKey() || undefined,
  items: buildItemsPayload(),
  manual_form_data: buildManualFormDataPayload(),
})

const selectDrawnCoupon = (selected: boolean) => {
  const claim = currentDrawClaim.value
  if (!claim) return
  if (selected) couponCode.value = ''
  drawError.value = ''
  saveClaim({ ...claim, selected })
}

const expireDrawClaim = (token: string) => {
  if (drawClaim.value?.token !== token) return
  if (currentDrawClaim.value) drawError.value = t('checkout.couponDraw.expired')
  couponDrawDialog.value?.close()
  saveClaim(null)
}

const isDrawUnavailableError = (error: unknown) => (error as { statusCode?: number } | null)?.statusCode === 410

const loadOrderPaymentChannels = async () => {
  if (!userAuthStore.isAuthenticated) {
    orderPaymentChannels.value = []
    return
  }
  if (!requiresOnlineChannel.value) {
    orderPaymentChannels.value = []
    return
  }
  if (cartItems.value.length === 0 || !preview.value) {
    orderPaymentChannels.value = []
    return
  }
  const requestId = ++orderPaymentChannelsRequestId.value
  try {
    const response = await userOrderAPI.getPaymentChannels({
      amount: centsToAmount(expectedOnlinePayCents.value),
      items: buildItemsPayload(),
    })
    if (requestId !== orderPaymentChannelsRequestId.value) return
    const channels = response.data.data
    orderPaymentChannels.value = Array.isArray(channels) ? channels : []
  } catch {
    if (requestId !== orderPaymentChannelsRequestId.value) return
    const fallback = preview.value?.payment_channels
    orderPaymentChannels.value = Array.isArray(fallback) ? fallback : []
  }
}

const debouncedLoadOrderPaymentChannels = debounceAsync(loadOrderPaymentChannels, 250)

const syncCartStockSnapshots = async () => {
  if (isBuyNowMode.value) return
  if (syncingStock.value) return
  syncingStock.value = true
  try {
    await refreshCartStockSnapshots(cartStore)
  } finally {
    syncingStock.value = false
  }
}

const loadPreview = async () => {
  const requestId = ++previewRequestId.value
  const drawContext = couponDrawContext.value
  const drawToken = activeDrawToken.value
  if (syncingStock.value || !cartItems.value.length
    || (isGuestCheckout.value && !drawContext)
    || cartItems.value.some((item) => itemStockExceeded(item) || itemMinNotMet(item))) {
    preview.value = null
    previewDrawContext.value = ''
    previewDrawToken.value = ''
    orderPaymentChannels.value = []
    previewError.value = ''
    previewLoading.value = false
    couponRefreshing.value = false
    return
  }

  previewLoading.value = true
  previewError.value = ''

  try {
    const payload: any = buildOrderPayload()

    let response
    if (userAuthStore.isAuthenticated) {
      response = await userOrderAPI.preview(payload)
    } else {
      response = await guestOrderAPI.preview({
        ...payload,
        email: guestEmail.value.trim(),
        order_password: guestPassword.value,
      })
    }

    if (requestId !== previewRequestId.value) return
    preview.value = response.data.data
    previewDrawContext.value = drawContext
    previewDrawToken.value = drawToken
    if (userAuthStore.isAuthenticated) {
      debouncedLoadOrderPaymentChannels()
    } else {
      orderPaymentChannels.value = []
    }
  } catch (err: any) {
    if (requestId !== previewRequestId.value) return
    preview.value = null
    previewDrawContext.value = ''
    previewDrawToken.value = ''
    orderPaymentChannels.value = []
    if (drawToken && isDrawUnavailableError(err)) {
      expireDrawClaim(drawToken)
      return
    }
    previewError.value = err.message || t('checkout.previewFailed')
  } finally {
    if (requestId === previewRequestId.value) {
      previewLoading.value = false
      couponRefreshing.value = false
    }
  }
}

const debouncedLoadPreview = debounceAsync(loadPreview, 300)

const loadPreviewNow = async () => {
  debouncedLoadPreview.cancel()
  debouncedLoadOrderPaymentChannels.cancel()
  await loadPreview()
}

const handleCouponDraw = async () => {
  if (drawingCoupon.value || submitting.value || !canShowCouponDraw.value || currentDrawClaim.value) return
  const context = couponDrawContext.value
  const buyer = drawBuyer.value
  const cart = drawCart.value
  const id = checkoutId.value
  const payload = { checkout_id: id, items: buildItemsPayload(), manual_form_data: buildManualFormDataPayload() }
  drawingCoupon.value = true
  drawError.value = ''
  try {
    const response = userAuthStore.isAuthenticated
      ? await userOrderAPI.claimCouponDraw(payload)
      : await guestOrderAPI.claimCouponDraw({ ...payload, email: guestEmail.value.trim(), order_password: guestPassword.value })
    if (checkoutUnmounted || context !== couponDrawContext.value || id !== checkoutId.value) return

    const claim = response.data.data as CouponDrawClaim | undefined
    if (!claim?.token || !hasPositiveAmount(claim.amount) || !(Date.parse(claim.expires_at) > Date.now())) {
      drawError.value = t('checkout.couponDraw.failed')
      return
    }
    couponCode.value = ''
    showCouponInput.value = false
    saveClaim({ ...claim, buyer, cart, selected: true })
    await nextTick()
    await loadPreviewNow()
    if (previewDrawToken.value === claim.token && confirmedDrawDiscount.value) {
      couponDrawDialog.value?.showModal()
    }
  } catch (err) {
    if (checkoutUnmounted || context !== couponDrawContext.value || id !== checkoutId.value) return
    drawError.value = err instanceof Error ? err.message : t('checkout.couponDraw.failed')
    debouncedLoadPreview()
  } finally {
    drawingCoupon.value = false
  }
}

const clearSourceStore = () => {
  if (isBuyNowMode.value) {
    buyNowStore.clear()
  } else {
    cartStore.clear()
  }
}

const handleSubmit = async () => {
  submitAttempted.value = true
  error.value = ''
  previewError.value = ''
  if (!canSubmit.value) {
    error.value = submitBlockedReason.value || t('checkout.errors.submitFailed')
    return
  }

  submitting.value = true
  const drawToken = activeDrawToken.value
  try {
    await loadPreviewNow()
    if (drawToken && activeDrawToken.value !== drawToken) {
      error.value = t('checkout.couponDraw.expired')
      return
    }
    if (previewError.value) {
      error.value = previewError.value
      return
    }
    if (drawToken && !confirmedDrawDiscount.value) {
      error.value = t('checkout.couponDraw.failed')
      return
    }

    const payload = {
      ...buildOrderPayload(),
      channel_id: requiresOnlineChannel.value ? (selectedChannelId.value || undefined) : undefined,
      use_balance: useBalance.value,
    }

    let responseData: any

    if (userAuthStore.isAuthenticated) {
      const response = await userOrderAPI.createAndPay(payload)
      responseData = response.data.data
    } else {
      const response = await guestOrderAPI.createAndPay({
        ...payload,
        email: guestEmail.value.trim(),
        order_password: guestPassword.value,
        captcha_payload: getGuestCaptchaPayload(),
      })
      localStorage.setItem('guest_order_auth', JSON.stringify({
        email: guestEmail.value.trim(),
        order_password: guestPassword.value,
      }))
      responseData = response.data.data
    }

    if (!responseData?.order_no) {
      throw new Error(t('checkout.errors.submitFailed'))
    }

    resetCheckoutId()
    clearSourceStore()

    // Redirect to the existing Payment page which handles all payment display
    const query = userAuthStore.isAuthenticated
      ? `order_no=${encodeURIComponent(responseData.order_no)}`
      : `guest=1&order_no=${encodeURIComponent(responseData.order_no)}`
    router.push(`/pay?${query}`)
  } catch (err: any) {
    if (drawToken && isDrawUnavailableError(err)) expireDrawClaim(drawToken)
    error.value = err.message || t('checkout.errors.submitFailed')
    if (guestCaptchaEnabled.value && captchaProvider.value === 'image') {
      guestImageCaptchaRef.value?.refresh()
    }
    if (guestCaptchaEnabled.value && captchaProvider.value === 'turnstile') {
      guestTurnstileRef.value?.reset()
      guestTurnstileToken.value = ''
    }
  } finally {
    submitting.value = false
  }
}

watch(
  () => [cartItems.value, manualFormFingerprint.value, normalizedCouponCode.value, checkoutMode.value, guestEmail.value, guestPassword.value, userAuthStore.isAuthenticated, couponDrawContext.value, activeDrawToken.value],
  () => {
    previewRequestId.value += 1
    debouncedLoadPreview()
  },
  { deep: true }
)

watch(walletOnlyPayment, (v) => {
  if (v) useBalance.value = true
}, { immediate: true })

watch(normalizedCouponCode, (value, previous) => {
  if (value === previous) return
  const claim = currentDrawClaim.value
  if (value && claim?.selected) saveClaim({ ...claim, selected: false })
  couponRefreshing.value = true
  error.value = ''
  previewError.value = ''
})

watch(couponDrawContext, () => {
  drawError.value = ''
  couponDrawDialog.value?.close()
})

watch(activeDrawToken, () => {
  previewDrawToken.value = ''
  couponRefreshing.value = true
})

watch(() => drawClaim.value?.token, (token) => {
  window.clearTimeout(drawExpiryTimer)
  if (!token || !drawClaim.value) return
  drawExpiryTimer = window.setTimeout(() => expireDrawClaim(token), Math.max(0, Date.parse(drawClaim.value.expires_at) - Date.now()))
}, { immediate: true })

watch(
  () => [userAuthStore.isAuthenticated, requiresOnlineChannel.value, expectedOnlinePayCents.value, preview.value?.total_amount],
  () => {
    debouncedLoadOrderPaymentChannels()
  }
)

watch(
  () => [paymentChannels.value, expectedOnlinePayCents.value, requiresOnlineChannel.value],
  () => {
    if (!selectedChannelId.value) return
    const selected = paymentChannels.value.find((item: any) => Number(item?.id) === Number(selectedChannelId.value))
    if (!selected || isChannelDisabledForAmount(selected)) {
      selectedChannelId.value = null
    }
  },
  { deep: true }
)

const loadWalletBalance = async () => {
  if (!userAuthStore.isAuthenticated) return
  walletLoading.value = true
  try {
    const response = await walletAPI.account()
    walletBalance.value = String(response.data.data?.balance || '0')
  } catch {
    walletBalance.value = '0'
  } finally {
    walletLoading.value = false
  }
}

onMounted(async () => {
  if (!guestEmail.value && savedGuestDrawEmail.value) guestEmail.value = savedGuestDrawEmail.value
  if (!appStore.config) {
    await appStore.loadConfig()
  }
  await syncCartStockSnapshots()
  debouncedLoadPreview()
  loadWalletBalance()
})

onUnmounted(() => {
  checkoutUnmounted = true
  previewRequestId.value += 1
  window.clearTimeout(drawExpiryTimer)
  debouncedLoadPreview.cancel()
  debouncedLoadOrderPaymentChannels.cancel()
})

const cartItemKey = (item: CartItem) => `${item.productId}:${normalizeSkuId(item.skuId)}`

const itemSkuDisplay = (item: CartItem) => buildSkuDisplayText({
  skuCode: item.skuCode,
  specValues: item.skuSpecValues,
  fallback: t('productDetail.skuFallback'),
  locale: appStore.locale,
})

const checkoutItemImage = (item: CartItem) => {
  const rawImage = String(item.image || '').trim()
  if (!rawImage) return ''
  return getImageUrl(rawImage)
}

const cartItemSubtotalCents = (item: CartItem) => {
  const amountCents = amountToCents(item.priceAmount)
  const qty = parseInteger(item.quantity)
  if (amountCents === null || qty === null) {
    return null
  }
  return amountCents * qty
}

const cartItemWholesaleSubtotalCents = (item: CartItem) => {
  const qty = parseInteger(item.quantity)
  if (qty === null || qty <= 0 || !Array.isArray(item.wholesalePrices)) {
    return null
  }
  const productId = Number(item.productId || 0)
  const matchQuantity = cartProductQuantities.value.get(productId) || qty
  const matchedPriceCents = amountToCents(resolveWholesalePriceAmount(item, item.priceAmount, matchQuantity))
  if (matchedPriceCents === null) return null
  return matchedPriceCents * qty
}

const checkoutItemPreview = (item: CartItem) => previewItemsByKey.value.get(cartItemKey(item))

const checkoutItemOriginalCents = (item: CartItem) => {
  const previewItem = checkoutItemPreview(item)
  const previewOriginalCents = amountToCents(previewItem?.original_total_price)
  if (previewOriginalCents !== null) return previewOriginalCents
  return cartItemSubtotalCents(item)
}

const checkoutItemPayableCents = (item: CartItem) => {
  const previewItem = checkoutItemPreview(item)
  const previewPayableCents = amountToCents(previewItem?.total_price)
  if (previewPayableCents !== null) {
    const couponDiscountCents = amountToCents(previewItem?.coupon_discount_amount) || 0
    return Math.max(0, previewPayableCents - couponDiscountCents)
  }
  const wholesaleSubtotal = cartItemWholesaleSubtotalCents(item)
  if (wholesaleSubtotal !== null) return wholesaleSubtotal
  return checkoutItemOriginalCents(item)
}

const pricePartsFromCents = (cents: number | null) => {
  if (cents === null) return { integer: '-', decimal: '' }
  const amount = centsToAmount(Math.max(0, cents))
  const [integer, decimal = ''] = amount.split('.')
  return {
    integer,
    decimal: decimal ? `.${decimal}` : '',
  }
}

const checkoutItemPriceParts = (item: CartItem) => pricePartsFromCents(checkoutItemPayableCents(item))

const checkoutItemOriginalPriceParts = (item: CartItem) => pricePartsFromCents(checkoutItemOriginalCents(item))

const checkoutItemHasPriceDiscount = (item: CartItem) => {
  const originalCents = checkoutItemOriginalCents(item)
  const payableCents = checkoutItemPayableCents(item)
  return originalCents !== null && payableCents !== null && originalCents > payableCents
}

const normalizeStockNumber = (value: unknown) => {
  const numberValue = Number(value)
  if (!Number.isFinite(numberValue)) return 0
  return Math.max(Math.floor(numberValue), 0)
}

const normalizeManualStockTotal = (value: unknown) => {
  const numberValue = Number(value)
  if (!Number.isFinite(numberValue)) return 0
  const integerValue = Math.floor(numberValue)
  if (integerValue === -1) return -1
  return Math.max(integerValue, 0)
}

const hasItemStockSnapshot = (item: CartItem) => Boolean(String(item.skuStockSnapshotAt || '').trim())

const shouldEnforceItemStock = (item: CartItem) => {
  if (item.fulfillmentType === 'auto') return true
  if (item.fulfillmentType === 'upstream') return true
  if (item.fulfillmentType !== 'manual') return false
  if (!hasItemStockSnapshot(item)) return false
  const total = normalizeManualStockTotal(item.skuManualStockTotal)
  if (total === -1) return false
  if (item.skuStockEnforced === true) return true
  if (item.skuStockEnforced === false) return false
  return true
}

const itemAvailableStock = (item: CartItem) => {
  if (!shouldEnforceItemStock(item)) return null
  if (item.fulfillmentType === 'upstream') {
    const upstreamStock = Number(item.skuUpstreamStock ?? 0)
    if (upstreamStock === -1) return null // 无限库存
    return Math.max(upstreamStock, 0)
  }
  if (item.fulfillmentType === 'auto') {
    return normalizeStockNumber(item.skuAutoStockAvailable)
  }
  const total = normalizeManualStockTotal(item.skuManualStockTotal)
  if (total === -1) return null
  return total
}

const itemMaxQuantity = (item: CartItem) => {
  const available = itemAvailableStock(item)
  const purchaseLimit = itemPurchaseLimit(item)
  if (available === null && purchaseLimit === null) return Number.MAX_SAFE_INTEGER
  if (available === null) return purchaseLimit || 0
  if (purchaseLimit === null) return Math.max(available, 0)
  return Math.max(Math.min(available, purchaseLimit), 0)
}

const itemStockExceeded = (item: CartItem) => {
  const qty = parseInteger(item.quantity)
  if (qty === null) return true
  return qty > itemMaxQuantity(item)
}

const itemMinNotMet = (item: CartItem) => {
  const qty = parseInteger(item.quantity)
  if (qty === null) return false
  return qty < itemPurchaseMin(item)
}

const itemStockHint = (item: CartItem) => {
  const available = itemAvailableStock(item)
  const purchaseLimit = itemPurchaseLimit(item)
  const maxQuantity = itemMaxQuantity(item)
  if (itemMinNotMet(item)) {
    return t('cart.minPurchaseNotMet', { count: itemPurchaseMin(item) })
  }
  if (available === null && purchaseLimit === null) return ''
  if (maxQuantity <= 0) return t('cart.stockOut')
  if (itemStockExceeded(item)) {
    if (purchaseLimit !== null && maxQuantity === purchaseLimit && (available === null || purchaseLimit < available)) {
      return t('cart.maxPurchaseExceeded', { count: purchaseLimit })
    }
    return t('cart.stockExceeded', { count: maxQuantity })
  }
  if (available === null) return ''
  if (available <= 0) return t('cart.stockOut')
  return t('cart.stockRemaining', { count: available })
}
</script>

<style scoped>
.coupon-draw-dialog::backdrop {
  background: rgb(0 0 0 / 50%);
  backdrop-filter: blur(4px);
}
</style>
