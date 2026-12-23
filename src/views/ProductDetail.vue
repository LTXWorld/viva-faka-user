<template>
  <div class="min-h-screen theme-page pt-24 pb-36 lg:pb-16 px-4 sm:px-6">
    <div class="max-w-3xl mx-auto space-y-5">
      <!-- Back to Home Choice -->
      <router-link
        to="/"
        class="inline-flex items-center gap-1.5 text-xs font-bold theme-text-muted hover:theme-text-primary transition-colors">
        <span>← 返回重新选择 (ChatGPT Plus / Pro)</span>
      </router-link>

      <!-- GPT Reset Card Dynamic Notice Bar -->
      <ResetCardNoticeBar />

      <!-- Loading State -->
      <div v-if="loading" class="rounded-3xl border theme-border theme-panel p-6 sm:p-8 space-y-5 animate-pulse">
        <div class="h-6 w-36 rounded-full theme-skeleton"></div>
        <div class="h-9 w-2/3 rounded-xl theme-skeleton"></div>
        <div class="h-24 w-full rounded-2xl theme-skeleton"></div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="h-12 rounded-xl theme-skeleton"></div>
          <div class="h-12 rounded-xl theme-skeleton"></div>
        </div>
      </div>

      <!-- Not Found -->
      <div v-else-if="!product" class="rounded-3xl border theme-border theme-panel p-10 text-center space-y-4">
        <p class="text-base font-bold theme-text-primary">未找到该商品或已下架</p>
        <router-link
          to="/"
          class="inline-flex px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-xs font-extrabold">
          返回首页选择商品
        </router-link>
      </div>

      <!-- ONE-PAGE DIRECT CHECKOUT CARD -->
      <div
        v-else
        ref="checkoutCardRef"
        class="rounded-3xl border-2 theme-panel p-5 sm:p-8 space-y-6 shadow-lg"
        :class="isPro ? 'border-fuchsia-500/60' : 'border-emerald-500/60'">
        <!-- 1. Product Header -->
        <div
          ref="stepHeaderRef"
          class="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b theme-border pb-5">
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center gap-2">
              <span
                class="px-3 py-0.5 rounded-full text-white text-xs font-extrabold bg-gradient-to-r"
                :class="accentGradientClass">
                {{ isPro ? '👑 算力天花板 · 尊享旗舰' : '🔥 主力爆款 · 原号直充' }}
              </span>
              <span
                class="text-xs font-bold"
                :class="availableStock > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'">
                {{ availableStock > 0 ? `● 现货秒发 (余 ${availableStock} 张)` : '● 自助库存暂空 (可加微信人工充)' }}
              </span>
            </div>
            <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight theme-text-primary">
              {{ productTitle }}
            </h1>
            <div
              v-if="productShortDesc"
              ref="stepDescRef"
              class="rounded-xl px-2.5 py-1.5 -mx-2.5 transition-all duration-300 border"
              :class="
                activeGuideStepId === 'desc'
                  ? 'cat-guide-spotlight border-amber-400/80 bg-amber-500/10 dark:bg-amber-500/15'
                  : 'border-transparent'
              ">
              <div
                v-if="activeGuideStepId === 'desc'"
                class="mb-1 inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] font-extrabold text-amber-700 dark:text-amber-300">
                <span>🐾</span>
                <span>小猫划重点 · 注意卡密有效期</span>
              </div>
              <p class="text-xs sm:text-sm theme-text-secondary whitespace-pre-line leading-relaxed">
                {{ productShortDesc }}
              </p>
            </div>
          </div>

          <div class="sm:text-right shrink-0">
            <div class="text-3xl font-extrabold tabular-nums" :class="accentTextClass">
              {{ displayUnitPriceText }}
            </div>
            <div class="text-xs theme-text-muted">直充自己账号 · 质保一个月 · 自动秒发</div>
          </div>
        </div>

        <!-- Core Plan Highlights Banner on Product Page -->
        <div
          v-if="isPro"
          class="p-4 rounded-2xl border border-fuchsia-500/35 bg-fuchsia-500/5 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div class="flex items-start gap-2">
            <span class="text-fuchsia-500 font-extrabold">✓</span>
            <span><strong>海量用量 & 超大 Token</strong>：相比 Plus 调用额度倍增、超长上下文不断流</span>
          </div>
          <div class="flex items-start gap-2">
            <span class="text-fuchsia-500 font-extrabold">✓</span>
            <span><strong>独占 Pro 满血算力</strong>：解锁最高档深度推理模式与新能力优先体验</span>
          </div>
          <div class="flex items-start gap-2">
            <span class="text-fuchsia-500 font-extrabold">✓</span>
            <span><strong>直充自己账号 · 质保一个月</strong>：原号独享不丢记录，30 天稳定售后</span>
          </div>
        </div>
        <div
          v-else
          class="p-4 rounded-2xl border border-emerald-500/35 bg-emerald-500/5 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div class="flex items-start gap-2">
            <span class="text-emerald-500 font-extrabold">✓</span>
            <span><strong>直充自己账号</strong>：原号独享无损充值，完整保留历史对话与记忆</span>
          </div>
          <div class="flex items-start gap-2">
            <span class="text-emerald-500 font-extrabold">✓</span>
            <span><strong>GPT 最新模型与能力</strong>：畅享最新旗舰推理、Codex 编程、联网与高级语音</span>
          </div>
          <div class="flex items-start gap-2">
            <span class="text-emerald-500 font-extrabold">✓</span>
            <span><strong>质保一个月</strong>：完整 30 天订阅质保，24 小时自动发卡秒核销</span>
          </div>
        </div>

        <!-- 2. Important Product Instructions / Warranty Rules (if configured in admin) -->
        <div
          v-if="sanitizedContentHtml"
          ref="stepNoticeRef"
          class="p-4 rounded-2xl border bg-orange-500/5 space-y-1.5 text-xs transition-all duration-300"
          :class="
            activeGuideStepId === 'notice'
              ? 'cat-guide-spotlight border-orange-500 bg-orange-500/10'
              : 'border-orange-500/30'
          ">
          <div class="font-extrabold text-orange-600 dark:text-orange-400 flex flex-wrap items-center justify-between gap-2">
            <span>📌 充值与质保须知（下单前请确认）</span>
            <span
              v-if="activeGuideStepId === 'notice'"
              class="inline-flex items-center gap-1 rounded-full bg-orange-500/20 px-2 py-0.5 text-[11px] font-extrabold text-orange-700 dark:text-orange-300">
              🐾 下单前必看这里
            </span>
          </div>
          <div
            class="prose prose-sm max-w-none dark:prose-invert theme-text-secondary leading-relaxed text-xs"
            v-html="sanitizedContentHtml"></div>
        </div>

        <!-- Multi-SKU Selector (Only shown if product has more than 1 active SKU) -->
        <div v-if="activeSkus.length > 1" class="space-y-2">
          <div class="text-xs font-bold theme-text-primary">选择规格</div>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="sku in activeSkus"
              :key="sku.id"
              type="button"
              @click="selectedSkuId = Number(sku.id)"
              class="px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors"
              :class="
                Number(selectedSkuId) === Number(sku.id)
                  ? 'border-violet-500 bg-violet-500/15 text-violet-600 dark:text-violet-300'
                  : 'theme-border theme-surface-soft theme-text-secondary'
              ">
              {{ formatSkuLabel(sku) }} · ¥{{ sku.price_amount }}
            </button>
          </div>
        </div>

        <!-- Wholesale Tier Pills (When available and not overriding price) -->
        <div v-if="wholesaleTiers.length > 0 && !useCustomPrice" class="flex flex-wrap items-center gap-2 text-xs">
          <span class="font-bold theme-text-muted">多买优惠：</span>
          <span
            v-for="tier in wholesaleTiers"
            :key="tier.min_quantity"
            class="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 font-semibold">
            满 {{ tier.min_quantity }} 张 · ¥{{ tier.unit_price }}/张
          </span>
        </div>

        <!-- 4. PLUS ONLY: Custom Higher Unit Price for Invoice Reimbursement -->
        <div
          v-if="!isPro"
          class="p-4 rounded-2xl border border-amber-500/45 bg-amber-500/5 space-y-3">
          <div class="flex items-start sm:items-center justify-between gap-3 text-xs">
            <div class="space-y-0.5">
              <div class="font-extrabold text-amber-600 dark:text-amber-400">
                🧾 需要自定义更高购买金额用于报销开票？（如设为 ¥140）
              </div>
              <p class="theme-text-muted">
                开启后可自行设定单张购买价（不得低于当前售价 ¥{{ baseSkuPriceNumber.toFixed(2) }}），付款即按设定金额扣款。
              </p>
            </div>
            <label class="inline-flex items-center gap-1.5 cursor-pointer shrink-0 font-extrabold theme-text-primary select-none">
              <input
                v-model="useCustomPrice"
                type="checkbox"
                class="accent-amber-500 w-4 h-4 rounded" />
              <span>自定义金额</span>
            </label>
          </div>

          <div
            v-if="useCustomPrice"
            class="pt-2.5 border-t border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div class="flex items-center gap-2">
              <label for="viva-custom-unit-price" class="font-bold theme-text-primary">设定单张售价 (¥)：</label>
              <input
                id="viva-custom-unit-price"
                v-model="customPriceRaw"
                type="number"
                :min="baseSkuPriceNumber"
                max="10000"
                step="0.01"
                class="w-32 px-3 py-1.5 rounded-xl border border-amber-500 theme-panel font-mono font-extrabold text-sm theme-text-primary focus:outline-none" />
              <span class="theme-text-muted">最低 ¥{{ baseSkuPriceNumber.toFixed(2) }}</span>
            </div>
            <span v-if="customPriceInvalidReason" class="text-rose-500 font-bold">
              ⚠️ {{ customPriceInvalidReason }}
            </span>
          </div>
        </div>

        <!-- 5. Buyer Identity (Guest Email + Query Password OR Member Banner) -->
        <div v-if="memberOnlyBlocked" class="p-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 flex items-center justify-between gap-3 text-xs">
          <span class="font-bold theme-text-primary">该商品需登录会员账号后购买</span>
          <router-link
            :to="`/auth/login?redirect=${encodeURIComponent(route.fullPath)}`"
            class="px-4 py-2 rounded-xl bg-violet-600 text-white font-extrabold">
            前往登录
          </router-link>
        </div>

        <div v-else-if="userAuthStore.isAuthenticated" class="p-3.5 rounded-2xl border theme-border theme-surface-soft flex items-center justify-between gap-2 text-xs">
          <span class="font-semibold theme-text-primary">
            ✓ 已使用会员账号登录，支付后卡密将自动归档至「我的订单」
          </span>
          <label v-if="walletBalanceCents > 0" class="inline-flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400 cursor-pointer">
            <input v-model="useBalance" type="checkbox" class="accent-emerald-500" />
            <span>使用余额抵扣 (可用 {{ formatPrice(walletBalance, previewCurrency) }})</span>
          </label>
        </div>

        <div
          v-else
          ref="stepIdentityRef"
          class="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl px-3 py-2.5 -mx-3 transition-all duration-300 border"
          :class="
            activeGuideStepId === 'identity'
              ? 'cat-guide-spotlight border-emerald-500/75 bg-emerald-500/5 dark:bg-emerald-500/10'
              : 'border-transparent'
          ">
          <div class="space-y-1.5">
            <label for="viva-guest-email" class="text-xs font-bold theme-text-primary flex items-center justify-between">
              <span>接收邮箱 <span class="text-rose-500">*</span></span>
              <span class="text-emerald-600 dark:text-emerald-400">免注册直购</span>
            </label>
            <input
              id="viva-guest-email"
              ref="guestEmailInputRef"
              v-model="guestEmail"
              type="email"
              autocomplete="email"
              placeholder="输入常用邮箱（接收卡密备份与查单）"
              @focus="onGuestIdentityFocus"
              class="w-full px-3.5 py-2.5 rounded-xl border theme-border theme-surface-soft text-xs sm:text-sm theme-text-primary focus:outline-none focus:border-fuchsia-500" />
          </div>

          <div class="space-y-1.5">
            <label for="viva-guest-pwd" class="text-xs font-bold theme-text-primary flex items-center justify-between">
              <span>设置查单密码 <span class="text-rose-500">*</span></span>
              <span class="theme-text-muted">凭此随时找回卡密</span>
            </label>
            <input
              id="viva-guest-pwd"
              ref="guestPasswordInputRef"
              v-model="guestPassword"
              type="text"
              autocomplete="off"
              placeholder="设置一个简单的查单密码（建议 6 位以上）"
              @focus="onGuestIdentityFocus"
              class="w-full px-3.5 py-2.5 rounded-xl border theme-border theme-surface-soft text-xs sm:text-sm font-mono theme-text-primary focus:outline-none focus:border-fuchsia-500" />
          </div>
        </div>

        <!-- 6. Quantity & Live Checkout Coupon Draw (Retaining current timing!) -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <!-- Quantity -->
          <div class="p-3.5 rounded-2xl border theme-border theme-surface-soft flex items-center justify-between">
            <div>
              <span class="text-xs font-bold theme-text-primary">购买张数</span>
              <span v-if="maxQtyLimit < 99" class="text-[11px] theme-text-muted ml-1.5">(单次最多 {{ maxQtyLimit }} 张)</span>
            </div>
            <div class="flex items-center gap-2.5">
              <button
                type="button"
                @click="changeQuantity(-1)"
                :disabled="quantity <= minQtyLimit"
                class="w-8 h-8 rounded-lg border theme-border theme-panel hover:border-fuchsia-500 font-extrabold text-xs disabled:opacity-40">
                -
              </button>
              <span class="w-8 text-center font-mono font-extrabold text-sm tabular-nums theme-text-primary">
                {{ quantity }}
              </span>
              <button
                type="button"
                @click="changeQuantity(1)"
                :disabled="quantity >= maxQtyLimit"
                class="w-8 h-8 rounded-lg border theme-border theme-panel hover:border-fuchsia-500 font-extrabold text-xs disabled:opacity-40">
                +
              </button>
            </div>
          </div>

          <!-- Coupon Draw / Promo Code Box -->
          <div class="p-3.5 rounded-2xl border border-dashed border-fuchsia-500/50 bg-fuchsia-500/5 flex flex-col justify-center gap-1.5">
            <template v-if="useCustomPrice">
              <div class="text-xs font-bold text-amber-600 dark:text-amber-400">
                🧾 已开启自定义金额（暂停叠加优惠券，确保实付额一致）
              </div>
            </template>

            <template v-else-if="currentDrawClaim">
              <div class="flex items-center justify-between gap-2 text-xs">
                <span class="font-extrabold text-emerald-600 dark:text-emerald-400">
                  🎉 {{ activeDrawToken ? `已抵扣抽奖券 -${confirmedDrawDiscount || formatPrice(currentDrawClaim.amount, previewCurrency)}` : `已抽中立减 ${formatPrice(currentDrawClaim.amount, previewCurrency)}` }}
                </span>
                <button
                  type="button"
                  @click="selectDrawnCoupon(!activeDrawToken)"
                  class="px-2.5 py-1 rounded-lg bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300 font-bold hover:bg-fuchsia-500/25 shrink-0">
                  {{ activeDrawToken ? '取消抵扣' : '立即使用' }}
                </button>
              </div>
            </template>

            <template v-else-if="canShowCouponDraw">
              <div class="flex items-center justify-between gap-2 text-xs">
                <span class="font-extrabold text-fuchsia-600 dark:text-fuchsia-400">🎰 本单专属随机立减</span>
                <button
                  type="button"
                  :disabled="drawingCoupon"
                  @click="handleCouponDraw"
                  class="px-3 py-1.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-orange-500 text-white font-extrabold hover:opacity-95 disabled:opacity-50 shrink-0 shadow-xs">
                  {{ drawingCoupon ? '开奖中...' : '点此抽立减券' }}
                </button>
              </div>
            </template>

            <template v-else>
              <div class="flex items-center justify-between gap-2 text-xs">
                <span class="font-bold text-fuchsia-600 dark:text-fuchsia-400">
                  {{ !userAuthStore.isAuthenticated && (!guestEmailValid || !guestPassword.trim()) ? '🎰 填好邮箱密码即可抽本单立减券' : '🎁 优惠码抵扣' }}
                </span>
                <button
                  type="button"
                  @click="showManualCouponInput = !showManualCouponInput"
                  class="text-xs underline font-semibold theme-text-secondary hover:theme-text-primary shrink-0">
                  {{ showManualCouponInput ? '收起' : '输入优惠码' }}
                </button>
              </div>
            </template>

            <div v-if="showManualCouponInput && !useCustomPrice" class="pt-1 flex items-center gap-2">
              <input
                v-model="couponCode"
                type="text"
                placeholder="输入优惠券码自动抵扣"
                class="flex-1 px-2.5 py-1.5 rounded-lg border theme-border theme-panel text-xs font-mono theme-text-primary focus:outline-none focus:border-fuchsia-500" />
            </div>
            <p v-if="drawError" class="text-xs text-rose-500 font-semibold">{{ drawError }}</p>
          </div>
        </div>

        <!-- 7. Payment Channel Selector -->
        <div v-if="requiresOnlineChannel" class="space-y-2">
          <div class="text-xs font-bold theme-text-primary">选择支付方式</div>
          <div v-if="paymentChannels.length > 0" class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs sm:text-sm">
            <button
              v-for="ch in paymentChannels"
              :key="ch.id"
              type="button"
              :disabled="isChannelDisabledForAmount(ch)"
              @click="handleSelectChannel(ch)"
              class="p-3 rounded-2xl border-2 font-extrabold flex items-center justify-center gap-2 transition-all disabled:opacity-40"
              :class="channelButtonClass(ch)">
              <span>{{ channelIcon(ch) }}</span>
              <span class="truncate">{{ ch.name }}</span>
            </button>
          </div>
          <div v-else class="p-3 rounded-xl border theme-border theme-surface-soft text-xs theme-text-muted">
            {{ userAuthStore.isAuthenticated && previewLoading ? '正在加载可用支付通道...' : '暂无匹配的在线支付通道，请联系站长微信处理' }}
          </div>
        </div>

        <!-- Guest Captcha (Only rendered if enabled in site config for guest_create_order) -->
        <div v-if="guestCaptchaEnabled" class="p-4 rounded-2xl border theme-border theme-surface-soft space-y-2">
          <div class="text-xs font-bold theme-text-primary">安全人机验证</div>
          <ImageCaptcha
            v-if="captchaProvider === 'image'"
            ref="guestImageCaptchaRef"
            v-model="guestCaptchaPayload"
            :disabled="submitting" />
          <TurnstileCaptcha
            v-else-if="captchaProvider === 'turnstile' && turnstileSiteKey"
            ref="guestTurnstileRef"
            v-model="guestTurnstileToken"
            :site-key="turnstileSiteKey" />
        </div>

        <!-- Invoice Transparency Tip -->
        <div class="px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs theme-text-secondary leading-relaxed">
          🧾 <strong class="text-amber-600 dark:text-amber-400">关于开发票：</strong>支付成功后的交付页会提醒您准备好
          <strong>8% 额外税金、发票抬头、纳税人识别号</strong> 并提供站长微信（<code class="font-mono">{{ wechatId }}</code>）直接私发电子发票。
        </div>

        <!-- Error Alert -->
        <div
          v-if="error || previewError"
          role="alert"
          class="p-3.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-xs font-bold text-rose-600 dark:text-rose-400">
          {{ error || previewError }}
        </div>

        <!-- 8. Total & Pay CTA -->
        <div
          ref="stepPayRef"
          class="pt-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl p-3 -mx-3 transition-all duration-300"
          :class="
            activeGuideStepId === 'pay'
              ? 'cat-guide-spotlight border-t-transparent bg-emerald-500/5 dark:bg-emerald-500/10 ring-2 ring-emerald-500/60'
              : 'theme-border'
          ">
          <div>
            <div class="text-xs theme-text-muted flex items-center gap-2">
              <span>应付总额</span>
              <span v-if="previewLoading" class="text-[11px] text-fuchsia-500">计算中...</span>
              <span v-else-if="discountSummaryText" class="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                {{ discountSummaryText }}
              </span>
            </div>
            <div class="text-3xl font-extrabold tabular-nums theme-text-primary">
              {{ payableTotalDisplay }}
            </div>
          </div>

          <button
            type="button"
            :disabled="submitting || availableStock <= 0 || Boolean(customPriceInvalidReason) || memberOnlyBlocked"
            @click="handleSubmitOrder"
            class="px-8 py-3.5 rounded-2xl bg-gradient-to-r text-white font-extrabold text-sm shadow-lg hover:opacity-95 transition-all disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            :class="[
              accentGradientClass,
              activeGuideStepId === 'pay' ? 'scale-[1.03] ring-4 ring-emerald-400/35' : '',
            ]">
            <span v-if="availableStock <= 0">自助库存已售罄（请加微信 {{ wechatId }}）</span>
            <span v-else-if="submitting">正在创建订单并拉起支付...</span>
            <span v-else>立即扫码支付 →</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Animated Cat Desktop Pet Purchase Guide -->
    <PurchaseCatGuide
      v-if="!loading && product && availableStock > 0 && !memberOnlyBlocked"
      v-model="catGuideIndex"
      v-model:minimized="catGuideMinimized"
      :steps="catGuideSteps"
      :accent-theme="isPro ? 'fuchsia' : 'emerald'"
      :card-element="checkoutCardRef"
    />

    <!-- Coupon Draw Result Celebration Dialog -->
    <Teleport to="body">
      <dialog
        ref="couponDrawDialog"
        aria-labelledby="viva-draw-title"
        class="m-auto w-[min(92vw,24rem)] rounded-3xl border-2 border-fuchsia-500/50 theme-panel p-6 theme-text-primary shadow-2xl backdrop:bg-black/60"
        @click.self="couponDrawDialog?.close()">
        <div class="text-center space-y-2">
          <div class="text-xs font-extrabold text-fuchsia-500 uppercase tracking-wider">LUCKY COUPON</div>
          <h2 id="viva-draw-title" class="text-lg font-extrabold">🎉 恭喜抽中本单立减券！</h2>
          <p class="text-3xl font-extrabold text-emerald-500 tabular-nums py-1">
            -{{ confirmedDrawDiscount }}
          </p>
          <p class="text-xs theme-text-muted">已自动为您抵扣至当前订单应付金额</p>
          <button
            type="button"
            autofocus
            @click="couponDrawDialog?.close()"
            class="mt-4 w-full py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-orange-500 text-white text-xs font-extrabold">
            太棒了，继续支付
          </button>
        </div>
      </dialog>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import DOMPurify from 'dompurify'
import { guestOrderAPI, productAPI, userOrderAPI, walletAPI, type CaptchaPayload } from '../api'
import type { CouponDrawClaim } from '../api/order'
import { useAppStore } from '../stores/app'
import { useUserAuthStore } from '../stores/userAuth'
import { useLocalized } from '../composables/useProduct'
import { usePageSeo } from '../composables/usePageSeo'
import { useCheckoutCouponDraw } from '../composables/useCheckoutCouponDraw'
import { debounceAsync } from '../utils/debounce'
import { amountToCents, centsToAmount } from '../utils/money'
import { buildSkuDisplayText, normalizeSkuId } from '../utils/sku'
import { getAffiliateCode, getAffiliateVisitorKey } from '../utils/affiliate'
import ImageCaptcha from '../components/captcha/ImageCaptcha.vue'
import TurnstileCaptcha from '../components/captcha/TurnstileCaptcha.vue'
import ResetCardNoticeBar from '../components/ResetCardNoticeBar.vue'
import PurchaseCatGuide, { type CatGuideStep } from '../components/product/PurchaseCatGuide.vue'
import {
  isProProduct,
  resolveAvailableStock,
  VIVA_WECHAT_ID,
} from '../utils/vivaCatalog'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const userAuthStore = useUserAuthStore()
const { getLocalizedText, siteCurrency, formatPrice } = useLocalized()

const loading = ref(true)
const product = ref<any>(null)
const selectedSkuId = ref<number>(0)
const quantity = ref(1)

// Plus custom higher price state
const useCustomPrice = ref(false)
const customPriceRaw = ref<string | number>('140')

// Guest credentials
const guestEmail = ref('')
const guestPassword = ref('')

// Coupon & Coupon Draw
const couponCode = ref('')
const showManualCouponInput = ref(false)
const normalizedCouponCode = computed(() => (useCustomPrice.value ? '' : couponCode.value.trim()))
const couponDrawDialog = ref<HTMLDialogElement | null>(null)
const { checkoutId, drawClaim, saveClaim, resetCheckoutId } = useCheckoutCouponDraw()
const drawingCoupon = ref(false)
const drawError = ref('')
const previewDrawContext = ref('')
const previewDrawToken = ref('')
let drawExpiryTimer: number | undefined
let viewUnmounted = false

// Preview & Payment state
const preview = ref<any>(null)
const previewLoading = ref(false)
const previewError = ref('')
const previewRequestId = ref(0)
const orderPaymentChannels = ref<any[]>([])
const orderPaymentChannelsReqId = ref(0)
const selectedChannelId = ref<number | null>(null)
const useBalance = ref(false)
const walletBalance = ref('0')

// Captcha
const guestCaptchaPayload = ref<CaptchaPayload>({})
const guestTurnstileToken = ref('')
const guestImageCaptchaRef = ref<InstanceType<typeof ImageCaptcha> | null>(null)
const guestTurnstileRef = ref<InstanceType<typeof TurnstileCaptcha> | null>(null)

// Submission helpers
const submitting = ref(false)
const error = ref('')
const wechatId = VIVA_WECHAT_ID

// Animated Cat Desktop Pet Guide refs & state
const checkoutCardRef = ref<HTMLElement | null>(null)
const stepHeaderRef = ref<HTMLElement | null>(null)
const stepDescRef = ref<HTMLElement | null>(null)
const stepNoticeRef = ref<HTMLElement | null>(null)
const stepIdentityRef = ref<HTMLElement | null>(null)
const stepPayRef = ref<HTMLElement | null>(null)
const guestEmailInputRef = ref<HTMLInputElement | null>(null)
const guestPasswordInputRef = ref<HTMLInputElement | null>(null)

const catGuideIndex = ref(0)
const catGuideMinimized = ref(false)

const isPro = computed(() => isProProduct(product.value))
const accentGradientClass = computed(() =>
  isPro.value ? 'from-violet-600 via-fuchsia-600 to-orange-500' : 'from-emerald-500 to-cyan-500',
)
const accentTextClass = computed(() =>
  isPro.value ? 'text-fuchsia-600 dark:text-fuchsia-400' : 'text-emerald-600 dark:text-emerald-400',
)

const productTitle = computed(() => getLocalizedText(product.value?.title) || 'ChatGPT 通行证卡密')
const productShortDesc = computed(() => getLocalizedText(product.value?.description) || '')

usePageSeo({
  title: () => productTitle.value,
  canonicalPath: () => route.path,
})

const sanitizedContentHtml = computed(() => {
  const raw = getLocalizedText(product.value?.content)
  if (!raw || !raw.trim()) return ''
  return DOMPurify.sanitize(raw)
})

const activeSkus = computed<any[]>(() => {
  const skus = product.value?.skus
  if (!Array.isArray(skus)) return []
  return skus.filter((s: any) => s && s.is_active !== false)
})

const currentSku = computed(() => {
  if (!activeSkus.value.length) return null
  return activeSkus.value.find((s) => Number(s.id) === Number(selectedSkuId.value)) || activeSkus.value[0]
})

const formatSkuLabel = (sku: any) => buildSkuDisplayText(sku?.spec_values) || sku?.sku_code || '默认规格'

const availableStock = computed(() => {
  if (!product.value) return 0
  if (product.value.is_sold_out) return 0
  const sku = currentSku.value
  const fulfillment = String(product.value.fulfillment_type || 'auto')
  if (sku && fulfillment === 'auto' && sku.auto_stock_available !== undefined) {
    return Math.max(0, Number(sku.auto_stock_available))
  }
  return resolveAvailableStock(product.value)
})

const minQtyLimit = computed(() => {
  const min = Number(product.value?.min_purchase_quantity || 1)
  return min > 0 ? min : 1
})

const maxQtyLimit = computed(() => {
  const configuredMax = Number(product.value?.max_purchase_quantity || 0)
  const stockCap = availableStock.value > 0 ? availableStock.value : 1
  if (configuredMax > 0) return Math.max(1, Math.min(configuredMax, stockCap))
  return Math.max(1, Math.min(20, stockCap))
})

const baseSkuPriceNumber = computed(() => {
  const raw = Number(currentSku.value?.price_amount ?? product.value?.price_amount ?? 0)
  return Number.isFinite(raw) && raw > 0 ? raw : 0
})

const wholesaleTiers = computed<Array<{ min_quantity: number; unit_price: string }>>(() => {
  const list = product.value?.wholesale_prices
  return Array.isArray(list) ? list : []
})

const customPriceInvalidReason = computed(() => {
  if (isPro.value || !useCustomPrice.value) return ''
  const str = String(customPriceRaw.value ?? '').trim()
  if (!str) return '请输入自定义单价'
  const val = Number(str)
  if (!Number.isFinite(val)) return '请输入有效金额数字'
  if (Math.round(val * 100) !== val * 100 && !/^\d+(\.\d{1,2})?$/.test(str)) {
    return '最多支持两位小数'
  }
  if (val < baseSkuPriceNumber.value) {
    return `不能低于当前售价 ¥${baseSkuPriceNumber.value.toFixed(2)}`
  }
  if (val > 10000) {
    return '单张金额不能超过 ¥10,000'
  }
  return ''
})

const resolvedCustomUnitPrice = computed(() => {
  if (isPro.value || !useCustomPrice.value || customPriceInvalidReason.value) return ''
  return Number(customPriceRaw.value).toFixed(2)
})

const previewCurrency = computed(() => String(preview.value?.currency || siteCurrency.value || 'CNY'))

const displayUnitPriceText = computed(() => {
  if (resolvedCustomUnitPrice.value) {
    return formatPrice(resolvedCustomUnitPrice.value, previewCurrency.value)
  }
  return formatPrice(String(baseSkuPriceNumber.value.toFixed(2)), previewCurrency.value)
})

const memberOnlyBlocked = computed(() => {
  const pt = String(product.value?.purchase_type || 'guest')
  return pt === 'member' && !userAuthStore.isAuthenticated
})

const guestEmailValid = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.value.trim()))

const guestCredentialsReady = computed(
  () => userAuthStore.isAuthenticated || (guestEmailValid.value && guestPassword.value.trim().length > 0),
)

const hasExpiryNoticeInDesc = computed(() => /过期|有效期|一个月/.test(productShortDesc.value))

const catGuideSteps = computed<CatGuideStep[]>(() => {
  const list: CatGuideStep[] = []

  // Step 1: Product description / expiry warning
  list.push({
    id: 'desc',
    title: hasExpiryNoticeInDesc.value ? '先看卡密有效期提醒！' : '先看商品核心说明',
    message: hasExpiryNoticeInDesc.value
      ? '卡密会在一个月内过期，过期不退哦！请先确认好下单后的使用时机再继续喵~'
      : '下单前先看一眼这里的商品说明和适用范围，确认没问题再往下走喵~',
    actionLabel: '看明白啦 →',
    mood: 'alert',
    getTarget: () => stepDescRef.value || stepHeaderRef.value,
  })

  // Step 2: Orange/Yellow warranty & recharge notice
  if (sanitizedContentHtml.value) {
    list.push({
      id: 'notice',
      title: '再看黄色充值与质保须知',
      message: '重点读一下这块须知喵！账号没过期要等变成 Free 再充，质保订阅不保封号，确认清楚最安心~',
      actionLabel: '已阅须知 →',
      mood: 'reading',
      getTarget: () => stepNoticeRef.value,
    })
  }

  // Step 3: Guest email & query password
  if (!userAuthStore.isAuthenticated && !memberOnlyBlocked.value) {
    const emailOk = guestEmailValid.value
    const pwdOk = guestPassword.value.trim().length > 0
    let identityMessage = '在这里填常用邮箱和查单密码喵~ 邮箱收卡密备份，查单密码用来随时找回卡密！'
    let identityTip = '🎁 填好邮箱和密码还能解锁「本单随机立减券」抽奖哦'
    let identityAction = '下一步 →'

    if (emailOk && !pwdOk) {
      identityMessage = '邮箱填好啦！再顺手设一个简单的查单密码（建议 6 位以上），方便随时找回卡密喵~'
      identityTip = '✨ 差一步就能解锁随机立减抽奖啦'
      identityAction = '去填密码'
    } else if (emailOk && pwdOk) {
      identityMessage = '太棒啦，邮箱和密码都填好啦喵！下方可以顺手抽张立减券，或者直接去扫码支付~'
      identityTip = '🎉 准备就绪，马上就能秒发卡密！'
      identityAction = '去扫码支付 →'
    }

    list.push({
      id: 'identity',
      title: '填写接收邮箱与查单密码',
      message: identityMessage,
      subTip: identityTip,
      actionLabel: identityAction,
      mood: emailOk && pwdOk ? 'cheer' : 'typing',
      getTarget: () => stepIdentityRef.value,
      onAction: () => {
        if (emailOk && !pwdOk && guestPasswordInputRef.value) {
          guestPasswordInputRef.value.focus()
          return true
        }
        return false
      },
    })
  }

  // Step 4: Final QR Payment CTA
  const payReady = guestCredentialsReady.value
  list.push({
    id: 'pay',
    title: '最后一步：立即扫码支付',
    message: payReady
      ? '万事俱备喵！点击「立即扫码支付」完成付款，卡密会自动秒发到交付页，还能一键直充~'
      : '最后点这里就能扫码下单啦！记得先补齐上面的接收邮箱和查单密码，付完款立刻自动发卡喵~',
    subTip: payReady ? '⚡ 24 小时自动发卡 · 付完即得' : '👆 还没填邮箱密码？点按钮我带你回去填',
    actionLabel: payReady ? '我知道啦 ✓' : '去填邮箱',
    mood: 'cheer',
    getTarget: () => stepPayRef.value,
    onAction: () => {
      if (!payReady) {
        const identityIdx = list.findIndex((s) => s.id === 'identity')
        if (identityIdx >= 0) {
          catGuideIndex.value = identityIdx
          nextTick(() => {
            if (!guestEmailValid.value) {
              guestEmailInputRef.value?.focus()
            } else {
              guestPasswordInputRef.value?.focus()
            }
          })
          return true
        }
      }
      return false
    },
  })

  return list.map((item, idx) => ({
    ...item,
    badge: `第 ${idx + 1}/${list.length} 步`,
  }))
})

const activeGuideStepId = computed(() => {
  if (loading.value || !product.value || availableStock.value <= 0 || memberOnlyBlocked.value || catGuideMinimized.value) {
    return ''
  }
  const idx = Math.max(0, Math.min(catGuideIndex.value, catGuideSteps.value.length - 1))
  return catGuideSteps.value[idx]?.id || ''
})

const onGuestIdentityFocus = () => {
  if (catGuideMinimized.value) return
  const identityIdx = catGuideSteps.value.findIndex((s) => s.id === 'identity')
  if (identityIdx >= 0 && catGuideIndex.value < identityIdx) {
    catGuideIndex.value = identityIdx
  }
}

// Captcha config
const captchaConfig = computed(() => appStore.config?.captcha || null)
const captchaProvider = computed(() => String(captchaConfig.value?.provider || 'none').toLowerCase())
const guestCaptchaEnabled = computed(() => {
  if (userAuthStore.isAuthenticated) return false
  if (captchaProvider.value === 'none') return false
  return Boolean(captchaConfig.value?.scenes?.guest_create_order)
})
const turnstileSiteKey = computed(() => String(captchaConfig.value?.turnstile?.site_key || ''))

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
      turnstile_token: guestTurnstileToken.value || '',
    }
  }
  return undefined
}

// Coupon Draw Context
const drawBuyer = computed(() => {
  if (userAuthStore.isAuthenticated) {
    return userAuthStore.user?.id ? `user:${userAuthStore.user.id}` : ''
  }
  if (!guestEmailValid.value || !guestPassword.value.trim()) return ''
  return `guest:${guestEmail.value.trim().toLowerCase()}`
})

const drawCart = computed(() => {
  if (!product.value) return ''
  const skuKey = normalizeSkuId(currentSku.value?.id)
  const priceTag = resolvedCustomUnitPrice.value || 'std'
  return `${product.value.id}:${skuKey}:${quantity.value}:${priceTag}`
})

const couponDrawContext = computed(() =>
  drawBuyer.value && drawCart.value ? JSON.stringify([drawBuyer.value, drawCart.value]) : '',
)

const currentDrawClaim = computed(() => {
  if (useCustomPrice.value) return null
  const claim = drawClaim.value
  return claim?.buyer === drawBuyer.value && claim.cart === drawCart.value ? claim : null
})

const activeDrawToken = computed(() =>
  !useCustomPrice.value && currentDrawClaim.value?.selected && !normalizedCouponCode.value
    ? currentDrawClaim.value.token
    : '',
)

const confirmedDrawDiscount = computed(() => {
  const disc = preview.value?.discount_amount
  if (!activeDrawToken.value || previewDrawToken.value !== activeDrawToken.value || !(Number(disc) > 0)) return ''
  return formatPrice(String(disc), previewCurrency.value)
})

const canShowCouponDraw = computed(() =>
  Boolean(
    !useCustomPrice.value &&
      checkoutId.value &&
      couponDrawContext.value &&
      previewDrawContext.value === couponDrawContext.value &&
      preview.value?.coupon_draw_available,
  ),
)

const buildItemsPayload = () => {
  if (!product.value) return []
  return [
    {
      product_id: Number(product.value.id),
      sku_id: normalizeSkuId(currentSku.value?.id) || undefined,
      quantity: quantity.value,
      fulfillment_type: String(product.value.fulfillment_type || 'auto'),
      custom_unit_price: resolvedCustomUnitPrice.value || undefined,
    },
  ]
}

const buildOrderPayload = () => ({
  coupon_code: normalizedCouponCode.value || undefined,
  coupon_draw_token: activeDrawToken.value || undefined,
  checkout_id: checkoutId.value || undefined,
  affiliate_code: getAffiliateCode() || undefined,
  affiliate_visitor_key: getAffiliateVisitorKey() || undefined,
  items: buildItemsPayload(),
})

// Wallet & Online Payment Math
const walletBalanceCents = computed(() => amountToCents(walletBalance.value) || 0)
const fallbackTotalCents = computed(() => {
  const unit = resolvedCustomUnitPrice.value ? Number(resolvedCustomUnitPrice.value) : baseSkuPriceNumber.value
  return Math.max(0, Math.round(unit * quantity.value * 100))
})
const previewTotalCents = computed(() => {
  if (preview.value?.total_amount !== undefined && preview.value?.total_amount !== null) {
    const c = amountToCents(String(preview.value.total_amount))
    if (c !== null) return c
  }
  return fallbackTotalCents.value
})

const expectedWalletPaidCents = computed(() => {
  if (!userAuthStore.isAuthenticated || !useBalance.value) return 0
  return Math.min(walletBalanceCents.value, previewTotalCents.value)
})

const expectedOnlinePayCents = computed(() => Math.max(0, previewTotalCents.value - expectedWalletPaidCents.value))

const requiresOnlineChannel = computed(() => {
  if (!userAuthStore.isAuthenticated) return true
  if (!useBalance.value) return true
  return expectedOnlinePayCents.value > 0
})

const payableTotalDisplay = computed(() => formatPrice(centsToAmount(expectedOnlinePayCents.value), previewCurrency.value))

const discountSummaryText = computed(() => {
  const d = Number(preview.value?.discount_amount || 0)
  const w = Number(preview.value?.wholesale_discount_amount || 0)
  const totalOff = d + w
  if (totalOff <= 0) return ''
  return `已优惠 ${formatPrice(totalOff.toFixed(2), previewCurrency.value)}`
})

// Payment Channels Filtering
const paymentChannels = computed(() => {
  const rawList = userAuthStore.isAuthenticated
    ? orderPaymentChannels.value
    : appStore.config?.payment_channels
  if (!Array.isArray(rawList)) return []

  let filtered = rawList.filter((ch: any) => {
    const providerType = String(ch?.provider_type || '').toLowerCase()
    const channelType = String(ch?.channel_type || '').toLowerCase()
    if (providerType === 'epay') {
      return ['wechat', 'wxpay', 'alipay', 'qqpay'].includes(channelType)
    }
    return true
  })

  const allowedIds = product.value?.payment_channel_ids
  if (Array.isArray(allowedIds) && allowedIds.length > 0) {
    const allowedSet = new Set(allowedIds.map(Number))
    filtered = filtered.filter((ch: any) => allowedSet.has(Number(ch?.id)))
  }
  return filtered
})

const isChannelDisabledForAmount = (channel?: any) => {
  if (!requiresOnlineChannel.value) return false
  const target = expectedOnlinePayCents.value
  if (target <= 0) return false
  const minCents = amountToCents(String(channel?.min_amount ?? ''))
  const maxCents = amountToCents(String(channel?.max_amount ?? ''))
  const lessMin = minCents !== null && minCents > 0 && target < minCents
  const overMax = maxCents !== null && maxCents > 0 && target > maxCents
  if (!lessMin && !overMax) return false
  return !channel?.hide_amount_out_range
}

const handleSelectChannel = (channel: any) => {
  if (!channel || isChannelDisabledForAmount(channel)) return
  selectedChannelId.value = Number(channel.id) || null
}

const channelIcon = (ch: any) => {
  const ct = String(ch?.channel_type || ch?.name || '').toLowerCase()
  if (ct.includes('ali') || ct.includes('支付宝')) return '💙'
  if (ct.includes('wx') || ct.includes('wechat') || ct.includes('微信')) return '💚'
  return '💳'
}

const channelButtonClass = (ch: any) => {
  const active = Number(selectedChannelId.value) === Number(ch?.id)
  const ct = String(ch?.channel_type || ch?.name || '').toLowerCase()
  if (active) {
    if (ct.includes('wx') || ct.includes('wechat') || ct.includes('微信')) {
      return 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
    }
    return 'border-sky-500 bg-sky-500/15 text-sky-600 dark:text-sky-300'
  }
  return 'theme-border theme-surface-soft theme-text-secondary hover:border-violet-500/50'
}

// Auto-pick first valid payment channel
watch(
  paymentChannels,
  (list) => {
    if (!list.length) {
      selectedChannelId.value = null
      return
    }
    const existing = list.find((c: any) => Number(c?.id) === Number(selectedChannelId.value))
    if (!existing || isChannelDisabledForAmount(existing)) {
      const firstValid = list.find((c: any) => !isChannelDisabledForAmount(c))
      selectedChannelId.value = firstValid ? Number(firstValid.id) : null
    }
  },
  { immediate: true, deep: true },
)

const selectDrawnCoupon = (selected: boolean) => {
  const claim = currentDrawClaim.value
  if (!claim) return
  if (selected) couponCode.value = ''
  drawError.value = ''
  saveClaim({ ...claim, selected })
}

const expireDrawClaim = (token: string) => {
  if (drawClaim.value?.token !== token) return
  if (currentDrawClaim.value) drawError.value = '抽奖立减券已过期，请重新抽取'
  couponDrawDialog.value?.close()
  saveClaim(null)
}

const loadMemberPaymentChannels = async () => {
  if (!userAuthStore.isAuthenticated || !requiresOnlineChannel.value || !product.value || !preview.value) {
    orderPaymentChannels.value = []
    return
  }
  const reqId = ++orderPaymentChannelsReqId.value
  try {
    const res = await userOrderAPI.getPaymentChannels({
      amount: centsToAmount(expectedOnlinePayCents.value),
      items: buildItemsPayload(),
    })
    if (reqId !== orderPaymentChannelsReqId.value) return
    orderPaymentChannels.value = Array.isArray(res.data?.data) ? res.data.data : []
  } catch {
    if (reqId !== orderPaymentChannelsReqId.value) return
    orderPaymentChannels.value = Array.isArray(preview.value?.payment_channels) ? preview.value.payment_channels : []
  }
}

const debouncedLoadChannels = debounceAsync(loadMemberPaymentChannels, 200)

const loadPreview = async () => {
  const reqId = ++previewRequestId.value
  const drawCtx = couponDrawContext.value
  const drawTok = activeDrawToken.value

  if (
    !product.value ||
    availableStock.value <= 0 ||
    Boolean(customPriceInvalidReason.value) ||
    (!userAuthStore.isAuthenticated && !drawCtx)
  ) {
    preview.value = null
    previewDrawContext.value = ''
    previewDrawToken.value = ''
    previewError.value = ''
    previewLoading.value = false
    return
  }

  previewLoading.value = true
  previewError.value = ''

  try {
    const payload = buildOrderPayload()
    const res = userAuthStore.isAuthenticated
      ? await userOrderAPI.preview(payload)
      : await guestOrderAPI.preview({
          ...payload,
          email: guestEmail.value.trim(),
          order_password: guestPassword.value,
        })
    if (reqId !== previewRequestId.value) return
    preview.value = res.data?.data
    previewDrawContext.value = drawCtx
    previewDrawToken.value = drawTok
    if (userAuthStore.isAuthenticated) {
      debouncedLoadChannels()
    }
  } catch (err: any) {
    if (reqId !== previewRequestId.value) return
    preview.value = null
    previewDrawContext.value = ''
    previewDrawToken.value = ''
    if (drawTok && err?.statusCode === 410) {
      expireDrawClaim(drawTok)
      return
    }
    previewError.value = err?.message || ''
  } finally {
    if (reqId === previewRequestId.value) {
      previewLoading.value = false
    }
  }
}

const debouncedLoadPreview = debounceAsync(loadPreview, 280)

const loadPreviewNow = async () => {
  debouncedLoadPreview.cancel()
  debouncedLoadChannels.cancel()
  await loadPreview()
}

const handleCouponDraw = async () => {
  if (drawingCoupon.value || submitting.value || !canShowCouponDraw.value || currentDrawClaim.value) return
  const ctx = couponDrawContext.value
  const buyer = drawBuyer.value
  const cart = drawCart.value
  const id = checkoutId.value
  const payload = { checkout_id: id, items: buildItemsPayload() }

  drawingCoupon.value = true
  drawError.value = ''
  try {
    const res = userAuthStore.isAuthenticated
      ? await userOrderAPI.claimCouponDraw(payload)
      : await guestOrderAPI.claimCouponDraw({
          ...payload,
          email: guestEmail.value.trim(),
          order_password: guestPassword.value,
        })
    if (viewUnmounted || ctx !== couponDrawContext.value || id !== checkoutId.value) return
    const claim = res.data?.data as CouponDrawClaim | undefined
    if (!claim?.token || !(Number(claim.amount) > 0) || !(Date.parse(claim.expires_at) > Date.now())) {
      drawError.value = '暂未抽中可用立减券，可直接下单'
      return
    }
    couponCode.value = ''
    showManualCouponInput.value = false
    saveClaim({ ...claim, buyer, cart, selected: true })
    await nextTick()
    await loadPreviewNow()
    if (previewDrawToken.value === claim.token && confirmedDrawDiscount.value) {
      couponDrawDialog.value?.showModal()
    }
  } catch (err: any) {
    if (viewUnmounted || ctx !== couponDrawContext.value || id !== checkoutId.value) return
    drawError.value = err?.message || '抽奖暂不可用，请直接下单'
    debouncedLoadPreview()
  } finally {
    drawingCoupon.value = false
  }
}

const changeQuantity = (delta: number) => {
  const next = quantity.value + delta
  quantity.value = Math.max(minQtyLimit.value, Math.min(maxQtyLimit.value, next))
}

const handleSubmitOrder = async () => {
  error.value = ''
  previewError.value = ''

  if (availableStock.value <= 0) {
    error.value = `当前自助库存已售罄，请添加站长微信 ${wechatId} 人工充值`
    return
  }
  if (customPriceInvalidReason.value) {
    error.value = customPriceInvalidReason.value
    return
  }
  if (!userAuthStore.isAuthenticated) {
    if (!guestEmail.value.trim() || !guestEmailValid.value) {
      error.value = '请填写正确的接收邮箱'
      return
    }
    if (!guestPassword.value.trim()) {
      error.value = '请设置查单密码（用于后续找回卡密）'
      return
    }
  }
  if (requiresOnlineChannel.value && !selectedChannelId.value) {
    error.value = '请选择一种支付方式'
    return
  }
  if (guestCaptchaEnabled.value) {
    if (captchaProvider.value === 'image' && !guestCaptchaPayload.value.captcha_code?.trim()) {
      error.value = '请输入图片验证码'
      return
    }
    if (captchaProvider.value === 'turnstile' && !guestTurnstileToken.value.trim()) {
      error.value = '请先完成人机安全验证'
      return
    }
  }

  submitting.value = true
  const drawTok = activeDrawToken.value
  try {
    await loadPreviewNow()
    if (drawTok && activeDrawToken.value !== drawTok) {
      error.value = '抽奖立减券已过期，请重新确认金额后再提交'
      return
    }
    if (previewError.value) {
      error.value = previewError.value
      return
    }

    const payload = {
      ...buildOrderPayload(),
      channel_id: requiresOnlineChannel.value ? selectedChannelId.value || undefined : undefined,
      use_balance: useBalance.value,
    }

    let responseData: any
    if (userAuthStore.isAuthenticated) {
      const res = await userOrderAPI.createAndPay(payload)
      responseData = res.data?.data
    } else {
      const res = await guestOrderAPI.createAndPay({
        ...payload,
        email: guestEmail.value.trim(),
        order_password: guestPassword.value,
        captcha_payload: getGuestCaptchaPayload(),
      })
      try {
        localStorage.setItem(
          'guest_order_auth',
          JSON.stringify({
            email: guestEmail.value.trim(),
            order_password: guestPassword.value,
          }),
        )
      } catch {
        // ignore storage quota errors
      }
      responseData = res.data?.data
    }

    if (!responseData?.order_no) {
      throw new Error('创建订单失败，请稍后重试')
    }

    resetCheckoutId()
    const query = userAuthStore.isAuthenticated
      ? `order_no=${encodeURIComponent(responseData.order_no)}`
      : `guest=1&order_no=${encodeURIComponent(responseData.order_no)}`
    router.push(`/pay?${query}`)
  } catch (err: any) {
    if (drawTok && err?.statusCode === 410) {
      expireDrawClaim(drawTok)
    }
    error.value = err?.message || '下单失败，请检查填写信息后重试'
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
  () => [
    selectedSkuId.value,
    quantity.value,
    useCustomPrice.value,
    resolvedCustomUnitPrice.value,
    normalizedCouponCode.value,
    guestEmail.value,
    guestPassword.value,
    userAuthStore.isAuthenticated,
    activeDrawToken.value,
  ],
  () => {
    error.value = ''
    debouncedLoadPreview()
  },
)

watch(
  () => drawClaim.value?.token,
  (token) => {
    window.clearTimeout(drawExpiryTimer)
    if (!token || !drawClaim.value) return
    drawExpiryTimer = window.setTimeout(
      () => expireDrawClaim(token),
      Math.max(0, Date.parse(drawClaim.value.expires_at) - Date.now()),
    )
  },
  { immediate: true },
)

const loadProductDetail = async () => {
  const slug = String(route.params.slug || '').trim()
  if (!slug) {
    product.value = null
    loading.value = false
    return
  }
  loading.value = true
  try {
    const [, res] = await Promise.all([appStore.loadConfig(), productAPI.detail(slug)])
    product.value = res.data?.data || null
    if (activeSkus.value.length > 0) {
      selectedSkuId.value = Number(activeSkus.value[0].id)
    }
    quantity.value = minQtyLimit.value
    const defaultCustom = Math.max(140, Math.ceil(baseSkuPriceNumber.value + 10))
    customPriceRaw.value = defaultCustom
  } catch (err) {
    console.error('Failed to load product detail:', err)
    product.value = null
  } finally {
    loading.value = false
  }
  debouncedLoadPreview()
}

const loadWallet = async () => {
  if (!userAuthStore.isAuthenticated) return
  try {
    const res = await walletAPI.account()
    walletBalance.value = String(res.data?.data?.balance || '0')
  } catch {
    walletBalance.value = '0'
  }
}

watch(
  () => route.params.slug,
  () => {
    catGuideIndex.value = 0
    loadProductDetail()
  },
)

onMounted(async () => {
  await Promise.all([loadProductDetail(), loadWallet()])
})

onUnmounted(() => {
  viewUnmounted = true
  previewRequestId.value += 1
  window.clearTimeout(drawExpiryTimer)
  debouncedLoadPreview.cancel()
  debouncedLoadChannels.cancel()
})
</script>

<style scoped>
.cat-guide-spotlight {
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.22), 0 10px 26px -12px rgba(245, 158, 11, 0.35);
  animation: cat-spotlight-pulse 2.2s ease-in-out infinite;
}

@keyframes cat-spotlight-pulse {
  0%, 100% {
    box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.2), 0 10px 26px -12px rgba(245, 158, 11, 0.3);
  }
  50% {
    box-shadow: 0 0 0 5px rgba(245, 158, 11, 0.34), 0 14px 32px -10px rgba(245, 158, 11, 0.45);
  }
}

@media (prefers-reduced-motion: reduce) {
  .cat-guide-spotlight {
    animation: none;
  }
}
</style>
