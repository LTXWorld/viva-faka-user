<template>
  <div class="min-h-screen theme-page pt-24 pb-36 lg:pb-16">
    <div class="container mx-auto px-4">
      <div class="max-w-3xl mx-auto mb-5 flex items-center justify-between gap-4">
        <div>
          <h1 class="text-xl sm:text-2xl font-black theme-text-primary">{{ t('guestOrderDetail.title') }}</h1>
          <p class="theme-text-muted text-xs sm:text-sm">{{ t('guestOrderDetail.subtitle') }}</p>
        </div>
        <router-link to="/guest/orders"
          class="theme-link-muted text-xs sm:text-sm shrink-0 transition-colors">{{
            t('guestOrderDetail.backSearch') }}</router-link>
      </div>

      <div v-if="showAuthForm"
        class="theme-panel rounded-2xl p-6 mb-6">
        <h2 class="text-lg font-bold mb-2">{{ t('guestOrderDetail.authTitle') }}</h2>
        <p class="text-xs theme-text-muted mb-4">{{ t('guestOrderDetail.authHint') }}</p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input v-model="auth.email" type="email"
            class="form-input-lg"
            :placeholder="t('guestOrders.emailPlaceholder')" />
          <input v-model="auth.order_password" type="password"
            class="form-input-lg"
            :placeholder="t('guestOrders.passwordPlaceholder')" />
        </div>
        <div v-if="authError" class="text-red-400 text-sm mt-4 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
          {{ authError }}
        </div>
        <div class="mt-4 flex items-center gap-3">
          <button @click="handleAuthSubmit"
            class="px-4 py-2 rounded-lg theme-btn-primary font-bold text-sm">
            {{ t('guestOrderDetail.authSubmit') }}
          </button>
          <button type="button" @click="clearAuth"
            class="text-xs theme-link-muted underline decoration-gray-300 dark:decoration-white/20">
            {{ t('guestOrderDetail.authClear') }}
          </button>
        </div>
      </div>

      <div v-if="loading"
        class="h-40 theme-surface-muted border rounded-2xl animate-pulse">
      </div>

      <div v-else-if="!order && !showAuthForm"
        class="theme-panel rounded-2xl p-12 text-center">
        <p class="theme-text-muted">{{ t('guestOrderDetail.notFound') }}</p>
      </div>

      <div v-else-if="order" ref="deliveryContainerRef" class="max-w-3xl mx-auto space-y-5">
        <!-- Vibrant Celebration Header for Paid/Delivered Orders -->
        <div
          v-if="isOrderPaid"
          class="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center font-extrabold text-lg shrink-0">✓</div>
            <div>
              <h2 class="font-extrabold text-base sm:text-lg">{{ paidBannerTitle }}</h2>
              <div class="text-xs opacity-90 font-mono">
                订单号：{{ order.order_no }} · 实付 {{ formatMoney(order.total_amount, order.currency) }}
              </div>
            </div>
          </div>
          <router-link
            to="/"
            class="px-3.5 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-extrabold self-start sm:self-auto transition-colors">
            返回首页再买一张
          </router-link>
        </div>

        <!-- Pending / Canceled Status Header -->
        <div v-else class="theme-panel rounded-2xl p-6">
          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div class="text-xs uppercase tracking-wider theme-text-muted">{{ t('orders.orderNo') }}</div>
              <div class="text-sm font-semibold theme-text-primary mt-1">{{ order.order_no }}</div>
              <div class="text-xs theme-text-muted mt-2">{{ t('orderDetail.createdAtLabel') }}：{{ formatDate(order.created_at) }}</div>
            </div>
            <div class="flex flex-col items-start md:items-end gap-2">
              <div class="text-xs uppercase tracking-wider theme-text-muted">{{ t('orderDetail.amountTotal') }}</div>
              <div class="text-lg font-bold theme-text-primary">{{ formatMoney(order.total_amount,
                order.currency) }}</div>
            </div>
            <div class="flex items-center gap-3">
              <span class="theme-badge px-3 py-1 text-xs font-medium" :class="statusClass(order.status)">
                {{ statusLabel(order.status) }}
              </span>
              <router-link v-if="order.status === 'pending_payment'" :to="`/pay?guest=1&order_no=${order.order_no}`"
                class="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-extrabold text-sm">
                {{ t('orders.payNow') }}
              </router-link>
            </div>
          </div>
        </div>

        <!-- FIRST-SCREEN PRIORITY: Delivered Card Secrets (supports both parent & child fulfillments!) -->
        <div v-if="topCardDeliveries.length > 0" ref="primaryDeliveryRef" class="space-y-4">
          <template v-for="(entry, idx) in topCardDeliveries" :key="entry.key">
            <CardDelivery
              :payload="entry.fulfillment.payload"
              :line-count="entry.fulfillment.payload_line_count"
              :subtitle="entry.subtitle"
              :downloading="fulfillmentDownloading"
              :active-highlight="idx === 0 ? activeCardHighlight : ''"
              @download="handleDownloadFulfillment(entry.orderNo)"
              @copied="onCardCopied"
              @redeem-click="onRedeemClicked" />
            <div
              v-if="entry.instructions.length > 0"
              class="space-y-2.5">
              <div
                v-for="(block, bi) in entry.instructions"
                :key="`${entry.key}-inst-${bi}`"
                class="rounded-2xl border border-blue-200 bg-blue-50/50 dark:border-blue-900 dark:bg-blue-950/30 p-4">
                <div class="flex items-center gap-2 mb-2 text-xs sm:text-sm font-bold text-blue-700 dark:text-blue-300">
                  <span>📖 {{ t('orderDetail.instructionsTitle') }}</span>
                </div>
                <div class="prose prose-sm max-w-none dark:prose-invert theme-text-secondary break-words text-xs sm:text-sm" v-html="block.html"></div>
              </div>
            </div>
          </template>
        </div>

        <!-- Auto-polling waiting banner when payment succeeded and auto-fulfillment is still finalizing -->
        <section
          v-else-if="isFulfillingCards"
          class="rounded-3xl border-2 border-violet-500/60 theme-panel p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
          <div class="flex items-start gap-3">
            <div class="mt-0.5 h-5 w-5 rounded-full border-2 border-violet-500 border-t-transparent animate-spin shrink-0"></div>
            <div class="space-y-1">
              <h3 class="text-sm sm:text-base font-extrabold theme-text-primary">正在为您自动分配卡密，请稍候…</h3>
              <p class="text-xs theme-text-muted">
                通常 1~3 秒内自动出卡，本页面会自动刷新获取卡密，无需重复付款。
              </p>
            </div>
          </div>
          <button
            type="button"
            @click="loadOrder({ silent: true })"
            class="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-extrabold shrink-0 cursor-pointer">
            立即刷新
          </button>
        </section>

        <!-- FIRST-SCREEN PRIORITY: Post-Purchase Invoice (+8% Tax via WeChat) & HeroSMS Helper -->
        <div v-if="isOrderPaid" ref="postExtrasRef">
          <PostPurchaseExtras
            :paid-amount="order.total_amount"
            :order-no="order.order_no"
            :highlight-invoice="activeCatStepId === 'invoice'" />
        </div>

        <!-- Collapsible toggle for secondary order metadata when cards are already delivered at top -->
        <div v-if="canCollapseOrderMeta" class="pt-1">
          <button
            type="button"
            @click="showOrderMeta = !showOrderMeta"
            class="w-full py-3 px-4 rounded-2xl border theme-border theme-panel text-xs font-bold theme-text-secondary hover:theme-text-primary flex items-center justify-between transition-colors cursor-pointer">
            <span>📋 {{ showOrderMeta ? '收起完整订单与账单明细' : '查看完整订单与账单明细（金额 · 时间 · 商品信息）' }}</span>
            <span class="text-[11px] theme-text-muted">{{ showOrderMeta ? '收起 ▲' : '展开 ▼' }}</span>
          </button>
        </div>

        <template v-if="!canCollapseOrderMeta || showOrderMeta">

        <div class="theme-panel rounded-2xl p-6">
          <h2 class="text-lg font-bold mb-4">{{ t('orderDetail.amountTitle') }}</h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div class="theme-surface-soft border rounded-xl p-4">
              <div class="text-xs theme-text-muted">{{ t('orderDetail.amountOriginal') }}</div>
              <div class="theme-text-primary font-mono mt-1">{{ formatMoney(order.original_amount,
                order.currency) }}</div>
            </div>
            <div class="theme-surface-soft border rounded-xl p-4">
              <div class="text-xs theme-text-muted">{{ t('orderDetail.amountDiscount') }}</div>
              <div
                class="font-mono mt-1"
                :class="hasDiscountAmount(order.discount_amount) ? 'text-rose-600 dark:text-rose-300' : 'theme-text-primary'"
              >
                {{ formatDiscountMoney(order.discount_amount, order.currency) }}
              </div>
            </div>
            <div class="theme-surface-soft border rounded-xl p-4">
              <div class="text-xs theme-text-muted">{{ t('orderDetail.amountTotal') }}</div>
              <div class="theme-text-primary font-mono mt-1">{{ formatMoney(order.total_amount,
                order.currency) }}</div>
            </div>
            <div v-if="hasDiscountAmount(order.member_discount_amount)" class="border border-amber-200 bg-amber-50/50 dark:border-amber-800 dark:bg-amber-950/30 rounded-xl p-4">
              <div class="text-xs text-amber-700 dark:text-amber-400">{{ t('orderDetail.amountMemberDiscount') }}</div>
              <div class="text-amber-700 dark:text-amber-400 font-mono mt-1">{{ formatDiscountMoney(order.member_discount_amount,
                order.currency) }}</div>
            </div>
          </div>
        </div>

        <div v-if="showRefundRecordsCard" class="theme-panel rounded-2xl p-6">
          <h2 class="text-lg font-bold mb-4">{{ t('orderDetail.refundRecordsTitle') }}</h2>
          <div v-if="refundRecords.length > 0" class="overflow-x-auto rounded-xl border border-gray-200/70 dark:border-white/10">
            <table class="min-w-full divide-y divide-gray-200 text-left text-sm dark:divide-white/10">
              <thead class="bg-gray-50/80 text-xs uppercase tracking-wide text-gray-500 dark:bg-white/5 dark:text-gray-400">
                <tr>
                  <th class="px-4 py-3 font-semibold">{{ t('orderDetail.refundRecordTime') }}</th>
                  <th class="px-4 py-3 font-semibold">{{ t('orderDetail.refundRecordAmount') }}</th>
                  <th class="px-4 py-3 font-semibold">{{ t('orderDetail.refundRecordReason') }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-200 dark:divide-white/10">
                <tr
                  v-for="(record, idx) in refundRecords"
                  :key="`refund-record-row-${idx}`"
                >
                  <td class="px-4 py-3 text-xs theme-text-muted whitespace-nowrap">{{ formatDate(record.created_at) }}</td>
                  <td class="px-4 py-3 font-mono text-sm theme-text-primary whitespace-nowrap">{{ formatMoney(record.amount, record.currency || order.currency) }}</td>
                  <td class="px-4 py-3 text-xs theme-text-muted whitespace-pre-wrap break-words">{{ refundReasonText(record.remark) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="text-sm theme-text-muted">{{ t('orderDetail.refundRecordsEmpty') }}</div>
        </div>

        <div v-if="showTimeCard" class="theme-panel rounded-2xl p-6">
          <h2 class="text-lg font-bold mb-4">{{ t('orderDetail.timeTitle') }}</h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div class="theme-surface-soft border rounded-xl p-4">
              <div class="text-xs theme-text-muted">{{ t('orderDetail.createdAtLabel') }}</div>
              <div class="theme-text-primary mt-1">{{ formatDate(order.created_at) }}</div>
            </div>
            <div v-if="order.paid_at" class="theme-surface-soft border rounded-xl p-4">
              <div class="text-xs theme-text-muted">{{ t('orderDetail.paidAtLabel') }}</div>
              <div class="theme-text-primary mt-1">{{ formatDate(order.paid_at) }}</div>
            </div>
            <div v-if="order.expires_at" class="theme-surface-soft border rounded-xl p-4">
              <div class="text-xs theme-text-muted">{{ t('orderDetail.expiresAtLabel') }}</div>
              <div class="theme-text-primary mt-1">{{ formatDate(order.expires_at) }}</div>
            </div>
            <div v-if="order.canceled_at" class="theme-surface-soft border rounded-xl p-4">
              <div class="text-xs theme-text-muted">{{ t('orderDetail.canceledAtLabel') }}</div>
              <div class="theme-text-primary mt-1">{{ formatDate(order.canceled_at) }}</div>
            </div>
          </div>
        </div>

        <div class="theme-panel rounded-2xl p-6">
          <h2 class="text-lg font-bold mb-4">{{ t('orderDetail.itemsTitle') }}</h2>
          <div v-if="order.items && order.items.length > 0" class="space-y-4">
            <div v-for="(item, idx) in order.items" :key="idx"
              class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4 border-b border-gray-100 pb-3 dark:border-white/5">
              <div class="flex min-w-0 items-start gap-3">
                <div class="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm dark:border-white/10 dark:bg-black/30 sm:h-16 sm:w-16">
                  <img
                    v-if="orderItemImage(item)"
                    :src="orderItemImage(item)"
                    :alt="getLocalizedText(item.title)"
                    loading="lazy"
                    decoding="async"
                    class="h-full w-full object-cover"
                  />
                  <div v-else class="flex h-full w-full items-center justify-center text-gray-400 dark:text-gray-500">
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="1.5"
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                </div>
                <div class="min-w-0">
                  <div class="theme-text-primary font-medium">{{ getLocalizedText(item.title) }}</div>
                  <div class="text-xs theme-text-muted">{{ t('orderDetail.quantityLabel') }}：{{ item.quantity }}</div>
                  <div v-if="orderItemSkuText(item)" class="text-xs theme-text-muted mt-1">{{ t('orderDetail.itemSkuLabel') }}：{{ orderItemSkuText(item) }}</div>
                  <div class="text-xs theme-text-muted mt-1">
                    {{ t('orderDetail.itemFulfillmentLabel') }}：{{ fulfillmentTypeLabelText(item.fulfillment_type) }}
                  </div>
                  <div v-if="item.tags && item.tags.length" class="mt-2 flex flex-wrap gap-2">
                    <span v-for="(tag, index) in item.tags" :key="index"
                      class="px-2 py-0.5 text-[11px] rounded-full theme-surface-muted border theme-text-muted">
                      {{ tag }}
                    </span>
                  </div>
                  <div v-if="manualSubmissionRows(item.manual_form_submission, item.manual_form_schema_snapshot).length"
                    class="mt-3 rounded-xl border border-gray-200 bg-white p-3 text-xs text-gray-600 dark:border-white/10 dark:bg-black/30 dark:text-gray-300">
                    <div class="mb-2 font-semibold theme-text-secondary">{{ t('orderDetail.manualSubmissionTitle') }}</div>
                    <div v-for="row in manualSubmissionRows(item.manual_form_submission, item.manual_form_schema_snapshot)" :key="row.key" class="mb-1 last:mb-0">
                      <span class="theme-text-primary">{{ row.label }}</span>：{{ row.value }}
                    </div>
                  </div>
                </div>
              </div>
              <div class="shrink-0 pl-[4.25rem] sm:pl-0 text-left sm:text-right text-sm theme-text-muted space-y-1">
                <div>{{ t('orderDetail.unitPriceLabel') }}：{{ formatMoney(item.original_unit_price, order.currency) }}</div>
                <div>{{ t('orderDetail.totalPriceLabel') }}：{{ formatMoney(item.original_total_price, order.currency) }}</div>
                <div v-if="hasDiscountAmount(item.coupon_discount_amount)">
                  {{ t('orderDetail.couponDiscountLabel') }}：{{ formatDiscountMoney(item.coupon_discount_amount, order.currency)
                  }}
                </div>
                <div v-if="hasDiscountAmount(item.promotion_discount_amount)">
                  {{ t('orderDetail.promotionDiscountLabel') }}：{{ formatDiscountMoney(item.promotion_discount_amount,
                  order.currency) }}
                </div>
                <div v-if="hasDiscountAmount(item.member_discount_amount)">
                  {{ t('orderDetail.memberDiscountLabel') }}：{{ formatDiscountMoney(item.member_discount_amount, order.currency) }}
                </div>
                <div v-if="hasItemDiscount(item)" class="font-medium text-rose-600 dark:text-rose-300">
                  {{ t('orderDetail.itemDiscountTotalLabel') }}：{{ formatItemDiscountTotal(item, order.currency) }}
                </div>
                <div class="font-medium theme-text-primary">
                  {{ t('orderDetail.itemPaidAmountLabel') }}：{{ formatItemPaidAmount(item, order.currency) }}
                </div>
              </div>
            </div>
          </div>
          <div v-else class="text-sm theme-text-muted">{{ t('orderDetail.noItems') }}</div>
        </div>

        <div v-if="order.children && order.children.length > 0"
          class="theme-panel rounded-2xl p-6">
          <h2 class="text-lg font-bold mb-4">{{ t('orderDetail.childOrdersTitle') }}</h2>
          <div class="space-y-4">
            <div v-for="child in order.children" :key="child.id"
              class="theme-surface-soft border rounded-2xl p-4">
              <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div>
                  <div class="text-sm theme-text-muted">{{ t('orderDetail.childOrderNo') }}：{{ child.order_no }}</div>
                  <div class="text-xs theme-text-muted mt-1">{{ t('orderDetail.childOrderAmount') }}：{{
                    formatMoney(child.total_amount, child.currency || order.currency) }}</div>
                </div>
                <span class="theme-badge px-3 py-1 text-xs font-medium"
                  :class="statusClass(resolvedChildStatus(child))">
                  {{ statusLabel(resolvedChildStatus(child)) }}
                </span>
              </div>
              <div class="mt-4">
                <h3 class="text-sm font-semibold theme-text-primary mb-3">{{ t('orderDetail.childItemsTitle')
                  }}</h3>
                <div v-if="child.items && child.items.length" class="space-y-3">
                  <div v-for="(item, cidx) in child.items" :key="cidx"
                    class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4 border-b border-gray-100 pb-3 text-sm theme-text-muted dark:border-white/5">
                    <div class="flex min-w-0 items-start gap-3">
                      <div class="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm dark:border-white/10 dark:bg-black/30 sm:h-16 sm:w-16">
                        <img
                          v-if="orderItemImage(item)"
                          :src="orderItemImage(item)"
                          :alt="getLocalizedText(item.title)"
                          loading="lazy"
                          decoding="async"
                          class="h-full w-full object-cover"
                        />
                        <div v-else class="flex h-full w-full items-center justify-center text-gray-400 dark:text-gray-500">
                          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              stroke-width="1.5"
                              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                        </div>
                      </div>
                      <div class="min-w-0">
                        <div class="theme-text-primary font-medium">{{ getLocalizedText(item.title) }}</div>
                        <div class="text-xs theme-text-muted">{{ t('orderDetail.quantityLabel') }}：{{ item.quantity }}</div>
                        <div v-if="orderItemSkuText(item)" class="text-xs theme-text-muted mt-1">{{ t('orderDetail.itemSkuLabel') }}：{{ orderItemSkuText(item) }}</div>
                        <div class="text-xs theme-text-muted mt-1">
                          {{ t('orderDetail.itemFulfillmentLabel') }}：{{ fulfillmentTypeLabelText(item.fulfillment_type) }}
                        </div>
                        <div v-if="item.tags && item.tags.length" class="mt-2 flex flex-wrap gap-2">
                          <span v-for="(tag, index) in item.tags" :key="index"
                            class="px-2 py-0.5 text-[11px] rounded-full theme-surface-muted border theme-text-muted">
                            {{ tag }}
                          </span>
                        </div>
                        <div v-if="manualSubmissionRows(item.manual_form_submission, item.manual_form_schema_snapshot).length"
                          class="mt-3 rounded-xl border border-gray-200 bg-white p-3 text-xs text-gray-600 dark:border-white/10 dark:bg-black/30 dark:text-gray-300">
                          <div class="mb-2 font-semibold theme-text-secondary">{{ t('orderDetail.manualSubmissionTitle') }}</div>
                          <div v-for="row in manualSubmissionRows(item.manual_form_submission, item.manual_form_schema_snapshot)" :key="row.key" class="mb-1 last:mb-0">
                            <span class="theme-text-primary">{{ row.label }}</span>：{{ row.value }}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="shrink-0 pl-[4.25rem] sm:pl-0 text-left sm:text-right text-sm theme-text-muted space-y-1">
                      <div>{{ t('orderDetail.unitPriceLabel') }}：{{ formatMoney(item.original_unit_price, order.currency) }}
                      </div>
                      <div>{{ t('orderDetail.totalPriceLabel') }}：{{ formatMoney(item.original_total_price, order.currency) }}
                      </div>
                      <div v-if="hasDiscountAmount(item.coupon_discount_amount)">
                        {{ t('orderDetail.couponDiscountLabel') }}：{{ formatDiscountMoney(item.coupon_discount_amount,
                        order.currency) }}
                      </div>
                      <div v-if="hasDiscountAmount(item.promotion_discount_amount)">
                        {{ t('orderDetail.promotionDiscountLabel') }}：{{ formatDiscountMoney(item.promotion_discount_amount,
                        order.currency) }}
                      </div>
                      <div v-if="hasDiscountAmount(item.member_discount_amount)">
                        {{ t('orderDetail.memberDiscountLabel') }}：{{ formatDiscountMoney(item.member_discount_amount,
                        order.currency) }}
                      </div>
                      <div v-if="hasItemDiscount(item)" class="font-medium text-rose-600 dark:text-rose-300">
                        {{ t('orderDetail.itemDiscountTotalLabel') }}：{{ formatItemDiscountTotal(item, order.currency) }}
                      </div>
                      <div class="font-medium theme-text-primary">
                        {{ t('orderDetail.itemPaidAmountLabel') }}：{{ formatItemPaidAmount(item, order.currency) }}
                      </div>
                    </div>
                  </div>
                </div>
                <div v-else class="text-sm theme-text-muted">{{ t('orderDetail.noItems') }}</div>
              </div>
              <div class="mt-4">
                <div
                  v-if="isDeliveredCard(child.fulfillment)"
                  class="rounded-xl border border-violet-500/30 bg-violet-500/10 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                  <span class="font-bold text-violet-700 dark:text-violet-300">✓ 卡密已在页面顶部「第 1 步 · 提取卡密直充」展示</span>
                  <button
                    type="button"
                    @click="scrollToTopCard"
                    class="font-extrabold text-violet-600 dark:text-violet-300 underline shrink-0 cursor-pointer">
                    回到顶部查看 ↑
                  </button>
                </div>
                <template v-else>
                  <div class="flex items-center justify-between mb-3">
                    <h3 class="text-sm font-semibold theme-text-primary">{{
                      t('orderDetail.childFulfillmentTitle') }}</h3>
                    <div class="flex items-center gap-2">
                    <button v-if="child.fulfillment?.status === 'delivered'"
                      class="inline-flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors shadow-sm"
                      :class="fulfillmentCopied ? 'bg-emerald-600 text-white' : 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800'"
                      @click="handleCopyFulfillment(child.fulfillment)">
                      <svg v-if="!fulfillmentCopied" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
                      <svg v-else class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
                      {{ fulfillmentCopied ? t('orderDetail.fulfillmentCopied') : t('orderDetail.fulfillmentCopy') }}
                    </button>
                    </div>
                  </div>
                  <div v-if="child.fulfillment">
                    <div class="text-sm theme-text-muted">{{ t('orderDetail.fulfillmentType') }}：{{
                      fulfillmentTypeLabelText(child.fulfillment.type) }}</div>
                    <div class="text-sm theme-text-muted">{{ t('orderDetail.fulfillmentStatus') }}：{{
                      fulfillmentStatusLabelText(child.fulfillment.status) }}</div>
                    <div v-if="isFulfillmentTruncated(child.fulfillment)" class="mt-3">
                      <div class="flex items-center justify-between mb-2">
                        <span class="text-sm theme-text-muted">{{ t('orderDetail.fulfillmentTotalLines', { count: child.fulfillment.payload_line_count }) }}</span>
                        <button class="inline-flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 transition-colors shadow-sm disabled:opacity-50"
                          :disabled="fulfillmentDownloading"
                          @click="handleDownloadFulfillment(child.order_no || order.order_no)">
                          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3"/></svg>
                          {{ fulfillmentDownloading ? t('orderDetail.fulfillmentDownloading') : t('orderDetail.fulfillmentDownload') }}
                        </button>
                      </div>
                      <div class="mb-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">
                        {{ t('orderDetail.fulfillmentTruncatedHint') }}
                      </div>
                      <div class="theme-surface-soft border rounded-xl p-4 text-sm theme-text-secondary whitespace-pre-wrap break-all overflow-hidden max-h-48 overflow-y-auto">{{ child.fulfillment.payload }}</div>
                    </div>
                    <div v-else-if="fulfillmentDeliveryLines(child.fulfillment).length"
                      class="mt-3 theme-surface-soft border rounded-xl p-4 text-sm theme-text-secondary space-y-1 break-all overflow-hidden">
                      <div v-for="(line, index) in fulfillmentDeliveryLines(child.fulfillment)" :key="`child-fulfillment-${child.id}-${index}`">{{ line }}</div>
                    </div>
                    <div v-else-if="child.fulfillment.payload"
                      class="mt-3 theme-surface-soft border rounded-xl p-4 text-sm theme-text-secondary whitespace-pre-wrap break-all overflow-hidden">
                      {{ child.fulfillment.payload }}
                    </div>
                  </div>
                  <div v-else class="text-sm theme-text-muted">{{ t('orderDetail.childFulfillmentEmpty') }}</div>
                </template>
                <div v-if="child.fulfillment">
                  <div v-if="child.fulfillment.status === 'delivered' && instructionBlocks(child.items).length"
                    class="mt-4 space-y-3">
                    <div v-for="(block, bi) in instructionBlocks(child.items)" :key="`guest-child-inst-${child.id}-${bi}`"
                      class="rounded-xl border border-blue-200 bg-blue-50/50 dark:border-blue-900 dark:bg-blue-950/30 p-4">
                      <div class="flex items-center gap-2 mb-2 text-sm font-semibold text-blue-700 dark:text-blue-300">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                        {{ t('orderDetail.instructionsTitle') }}
                      </div>
                      <div class="prose prose-sm max-w-none dark:prose-invert theme-text-secondary break-words" v-html="block.html"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="order.fulfillment && !isDeliveredCard(order.fulfillment)"
          class="theme-panel rounded-2xl p-6">
          <template v-if="true">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-lg font-bold">{{ t('orderDetail.fulfillmentTitle') }}</h2>
              <div class="flex items-center gap-2">
                <button v-if="isFulfillmentTruncated(order.fulfillment)"
                  class="inline-flex items-center gap-1 text-sm font-medium px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 transition-colors shadow-sm disabled:opacity-50"
                  :disabled="fulfillmentDownloading"
                  @click="handleDownloadFulfillment(order.order_no)">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3"/></svg>
                  {{ fulfillmentDownloading ? t('orderDetail.fulfillmentDownloading') : t('orderDetail.fulfillmentDownload') }}
                </button>
                <button v-if="order.fulfillment.status === 'delivered' && !isFulfillmentTruncated(order.fulfillment)"
                  class="inline-flex items-center gap-1 text-sm font-medium px-4 py-2 rounded-lg transition-colors shadow-sm"
                  :class="fulfillmentCopied ? 'bg-emerald-600 text-white' : 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800'"
                  @click="handleCopyFulfillment(order.fulfillment)">
                  <svg v-if="!fulfillmentCopied" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
                  <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
                  {{ fulfillmentCopied ? t('orderDetail.fulfillmentCopied') : t('orderDetail.fulfillmentCopy') }}
                </button>
              </div>
            </div>
            <div class="text-sm theme-text-muted">{{ t('orderDetail.fulfillmentType') }}：{{
              fulfillmentTypeLabelText(order.fulfillment.type) }}</div>
            <div class="text-sm theme-text-muted">{{ t('orderDetail.fulfillmentStatus') }}：{{
              fulfillmentStatusLabelText(order.fulfillment.status) }}</div>
            <div v-if="isFulfillmentTruncated(order.fulfillment)" class="mt-4">
              <div class="text-sm theme-text-muted mb-2">{{ t('orderDetail.fulfillmentTotalLines', { count: order.fulfillment.payload_line_count }) }}</div>
              <div class="mb-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">
                {{ t('orderDetail.fulfillmentTruncatedHint') }}
              </div>
              <div class="theme-surface-soft border rounded-xl p-4 text-sm theme-text-secondary whitespace-pre-wrap break-all overflow-hidden max-h-64 overflow-y-auto">{{ order.fulfillment.payload }}</div>
            </div>
            <div v-else-if="fulfillmentDeliveryLines(order.fulfillment).length"
              class="mt-4 theme-surface-soft border rounded-xl p-4 text-sm theme-text-secondary space-y-1 break-all overflow-hidden">
              <div v-for="(line, index) in fulfillmentDeliveryLines(order.fulfillment)" :key="`fulfillment-${order.order_no || 'order'}-${index}`">{{ line }}</div>
            </div>
            <div v-else
              class="mt-4 theme-surface-soft border rounded-xl p-4 text-sm theme-text-secondary whitespace-pre-wrap break-all overflow-hidden">
              {{ order.fulfillment.payload }}
            </div>
          </template>
          <div v-if="order.fulfillment.status === 'delivered' && instructionBlocks(order.items).length"
            class="mt-4 space-y-3">
            <div v-for="(block, bi) in instructionBlocks(order.items)" :key="`guest-order-inst-${bi}`"
              class="rounded-xl border border-blue-200 bg-blue-50/50 dark:border-blue-900 dark:bg-blue-950/30 p-4">
              <div class="flex items-center gap-2 mb-2 text-sm font-semibold text-blue-700 dark:text-blue-300">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                {{ t('orderDetail.instructionsTitle') }}
              </div>
              <div class="prose prose-sm max-w-none dark:prose-invert theme-text-secondary break-words" v-html="block.html"></div>
            </div>
          </div>
        </div>
        </template>
      </div>
    </div>

    <!-- Animated Cat Desktop Pet Delivery Guide -->
    <PurchaseCatGuide
      v-if="!loading && order && topCardDeliveries.length > 0"
      v-model="catGuideIndex"
      v-model:minimized="catGuideMinimized"
      :steps="deliveryCatSteps"
      accent-theme="violet"
      minimized-label="提取卡密喵"
      :card-element="deliveryContainerRef"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import DOMPurify from 'dompurify'
import { guestOrderAPI } from '../api'
import { useAppStore } from '../stores/app'
import { useI18n } from 'vue-i18n'
import { orderStatusClass, orderStatusLabel } from '../utils/status'
import { fulfillmentStatusLabel, fulfillmentTypeLabel } from '../utils/fulfillment'
import { debounceAsync } from '../utils/debounce'
import { copyText } from '../utils/clipboard'
import { amountToCents, centsToAmount } from '../utils/money'
import { buildSkuDisplayTextFromSnapshot } from '../utils/sku'
import { getImageUrl } from '../utils/image'
import CardDelivery from '../components/CardDelivery.vue'
import PostPurchaseExtras from '../components/PostPurchaseExtras.vue'
import PurchaseCatGuide, { type CatGuideStep } from '../components/product/PurchaseCatGuide.vue'
import { isDeliveredCard } from '../utils/fulfillment'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const { t } = useI18n()

const loading = ref(true)
const order = ref<any>(null)
const authError = ref('')
const auth = ref({
  email: '',
  order_password: '',
})
const fulfillmentCopied = ref(false)
const fulfillmentDownloading = ref(false)
let fulfillmentCopiedTimer: ReturnType<typeof setTimeout> | null = null
let fulfillPollTimer: ReturnType<typeof setTimeout> | null = null
let catAdvanceTimer: ReturnType<typeof setTimeout> | null = null
let fulfillPollAttempts = 0

const deliveryContainerRef = ref<HTMLElement | null>(null)
const primaryDeliveryRef = ref<HTMLElement | null>(null)
const postExtrasRef = ref<HTMLElement | null>(null)
const showOrderMeta = ref(false)
const hasCopiedCard = ref(false)
const catGuideIndex = ref(0)
const catGuideMinimized = ref(false)

const isFulfillmentTruncated = (fulfillment: any) => {
  return fulfillment?.payload_line_count > 100
}

const handleDownloadFulfillment = async (orderNo: string) => {
  if (fulfillmentDownloading.value) return
  fulfillmentDownloading.value = true
  try {
    const res = await guestOrderAPI.downloadFulfillment(orderNo, {
      email: auth.value.email,
      order_password: auth.value.order_password,
    })
    const blob = new Blob([res.data], { type: 'text/plain; charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `fulfillment-${orderNo}.txt`
    a.click()
    URL.revokeObjectURL(url)
  } catch {} finally {
    fulfillmentDownloading.value = false
  }
}


const handleCopyFulfillment = async (fulfillment: any) => {
  const lines = fulfillmentDeliveryLines(fulfillment)
  const text = lines.length > 0 ? lines.join('\n') : (fulfillment?.payload || '')
  if (!text) return
  try {
    await copyText(text)
    fulfillmentCopied.value = true
    if (fulfillmentCopiedTimer) clearTimeout(fulfillmentCopiedTimer)
    fulfillmentCopiedTimer = setTimeout(() => { fulfillmentCopied.value = false }, 1500)
  } catch {}
}

const showTimeCard = computed(() => {
  if (!order.value) return false
  return Boolean(order.value.paid_at || order.value.expires_at || order.value.canceled_at)
})

const showRefundRecordsCard = computed(() => {
  const status = String(order.value?.status || '').trim()
  return status === 'refunded' || status === 'partially_refunded'
})

const refundRecords = computed(() => {
  const records = order.value?.refund_records
  if (!Array.isArray(records)) return []
  return records
})

const loadSavedAuth = () => {
  const saved = localStorage.getItem('guest_order_auth')
  const savedAuth = saved ? JSON.parse(saved) : {}
  auth.value = {
    email: savedAuth.email || '',
    order_password: savedAuth.order_password || '',
  }
}

const hasAuth = computed(() => Boolean(auth.value.email && auth.value.order_password))
const showAuthForm = computed(() => !hasAuth.value || authError.value !== '')

const isOrderPaid = computed(() =>
  ['paid', 'fulfilling', 'partially_delivered', 'delivered', 'completed'].includes(
    String(order.value?.status || ''),
  ),
)

const topCardDeliveries = computed(() => {
  const current = order.value
  if (!current) return []
  const list: Array<{
    key: string
    orderNo: string
    subtitle: string
    fulfillment: any
    instructions: Array<{ title: string; html: string }>
  }> = []

  if (current.fulfillment && isDeliveredCard(current.fulfillment)) {
    list.push({
      key: `parent-${current.order_no}`,
      orderNo: current.order_no,
      subtitle: '',
      fulfillment: current.fulfillment,
      instructions: instructionBlocks(current.items),
    })
  }

  const children = Array.isArray(current.children) ? current.children : []
  children.forEach((child: any, idx: number) => {
    if (child?.fulfillment && isDeliveredCard(child.fulfillment)) {
      const childTitle = getLocalizedText(child.items?.[0]?.title)
      list.push({
        key: `child-${child.id || child.order_no || idx}`,
        orderNo: child.order_no || current.order_no,
        subtitle: children.length > 1 && childTitle ? childTitle : '',
        fulfillment: child.fulfillment,
        instructions: instructionBlocks(child.items),
      })
    }
  })
  return list
})

const hasNonCardFulfillment = computed(() => {
  const current = order.value
  if (!current) return false
  if (current.fulfillment && !isDeliveredCard(current.fulfillment)) return true
  const children = Array.isArray(current.children) ? current.children : []
  return children.some((c: any) => c?.fulfillment && !isDeliveredCard(c.fulfillment))
})

const isFulfillingCards = computed(() => {
  const status = String(order.value?.status || '')
  return (status === 'paid' || status === 'fulfilling') && topCardDeliveries.value.length === 0 && !hasNonCardFulfillment.value
})

const paidBannerTitle = computed(() => {
  if (topCardDeliveries.value.length > 0) return '支付成功！您的卡密已自动发货'
  if (isFulfillingCards.value) return '支付成功！正在为您自动出卡…'
  return '支付成功！订单已确认'
})

const canCollapseOrderMeta = computed(() => {
  return topCardDeliveries.value.length > 0 && !showRefundRecordsCard.value && !hasNonCardFulfillment.value
})

const deliveryCatSteps = computed<CatGuideStep[]>(() => {
  const steps: CatGuideStep[] = [
    {
      id: 'copy',
      title: hasCopiedCard.value ? '卡密已经复制好啦 ✓' : '找到并复制你的卡密',
      message: hasCopiedCard.value
        ? '太棒啦，卡密已经复制到剪贴板了喵！下一步直接点彩色按钮去充值就行~'
        : '恭喜付款成功喵！你的卡密就在上方紫色卡片里，点「一键复制卡密」或直接看下一步一键直充~',
      subTip: hasCopiedCard.value ? '✨ 马上就能充到自己的账号啦' : '🔑 卡密已自动备份，随时可通过顶部「查单」找回',
      actionLabel: '下一步：去直充 →',
      mood: hasCopiedCard.value ? 'cheer' : 'alert',
      getTarget: () =>
        (primaryDeliveryRef.value?.querySelector('[data-cat-target="card-code"]') as HTMLElement | null) ||
        primaryDeliveryRef.value,
    },
    {
      id: 'redeem',
      title: '一键前往直充充值',
      message: '点这个彩色大按钮会自动帮你复制卡密并打开直充网址喵！进去粘贴卡密就能充到自己账号~',
      subTip: '⚡ 以后也能随时点顶部「⚡ 卡密核销」进入充值通道',
      actionLabel: isOrderPaid.value ? '下一步：开票 →' : '我知道啦 ✓',
      mood: 'cheer',
      getTarget: () =>
        (primaryDeliveryRef.value?.querySelector('[data-cat-target="card-redeem"]') as HTMLElement | null) ||
        primaryDeliveryRef.value,
    },
  ]

  if (isOrderPaid.value) {
    steps.push({
      id: 'invoice',
      title: '报销开票看这里（可选）',
      message: '如需报销开发票，点这里「需要开发票」就能看税金和站长微信喵~ 不需要开票就直接去充值吧！',
      actionLabel: '我知道啦 ✓',
      mood: 'reading',
      getTarget: () =>
        (postExtrasRef.value?.querySelector('[data-cat-target="invoice"]') as HTMLElement | null) ||
        postExtrasRef.value,
    })
  }

  return steps.map((item, idx) => ({
    ...item,
    badge: `第 ${idx + 1}/${steps.length} 步`,
  }))
})

const activeCatStepId = computed(() => {
  if (loading.value || !order.value || topCardDeliveries.value.length === 0 || catGuideMinimized.value) {
    return ''
  }
  const idx = Math.max(0, Math.min(catGuideIndex.value, deliveryCatSteps.value.length - 1))
  return deliveryCatSteps.value[idx]?.id || ''
})

const activeCardHighlight = computed<'copy' | 'redeem' | ''>(() => {
  if (activeCatStepId.value === 'copy') return 'copy'
  if (activeCatStepId.value === 'redeem') return 'redeem'
  return ''
})

const onCardCopied = () => {
  hasCopiedCard.value = true
  if (!catGuideMinimized.value && activeCatStepId.value === 'copy') {
    if (catAdvanceTimer) clearTimeout(catAdvanceTimer)
    catAdvanceTimer = setTimeout(() => {
      if (activeCatStepId.value === 'copy') {
        catGuideIndex.value = 1
      }
    }, 550)
  }
}

const onRedeemClicked = () => {
  hasCopiedCard.value = true
}

const scrollToTopCard = () => {
  primaryDeliveryRef.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

const clearFulfillPoll = () => {
  if (fulfillPollTimer) {
    clearTimeout(fulfillPollTimer)
    fulfillPollTimer = null
  }
}

const scheduleFulfillPollIfNeeded = () => {
  clearFulfillPoll()
  if (!isFulfillingCards.value || fulfillPollAttempts >= 15) return
  fulfillPollAttempts += 1
  fulfillPollTimer = setTimeout(() => {
    void loadOrder({ silent: true })
  }, 2000)
}

const loadOrder = async (options?: { silent?: boolean }) => {
  const silent = Boolean(options?.silent)
  if (!silent) {
    loading.value = true
  }
  try {
    if (!hasAuth.value) {
      order.value = null
      authError.value = t('guestOrderDetail.authRequired')
      clearFulfillPoll()
      return
    }
    const response = await guestOrderAPI.detail(String(route.params.order_no || '').trim(), {
      email: auth.value.email,
      order_password: auth.value.order_password,
    })
    order.value = response.data.data
    authError.value = ''
    if (topCardDeliveries.value.length > 0) {
      fulfillPollAttempts = 0
      clearFulfillPoll()
    } else {
      scheduleFulfillPollIfNeeded()
    }
  } catch (error) {
    if (!silent) {
      order.value = null
      authError.value = t('guestOrderDetail.authInvalid')
    }
    clearFulfillPoll()
  } finally {
    if (!silent) {
      loading.value = false
    }
  }
}

const debouncedLoadOrder = debounceAsync(loadOrder, 300)

const statusLabel = (status: string) => orderStatusLabel(t, status)

const fulfillmentTypeLabelText = (type: string) => fulfillmentTypeLabel(t, type, 'orderDetail')

const fulfillmentStatusLabelText = (status: string) => fulfillmentStatusLabel(t, status, 'orderDetail')

const statusClass = (status: string) => orderStatusClass(status)

const resolvedChildStatus = (child: any) => {
  const status = String(child?.status || '').trim()
  const refundedCents = amountToCents(child?.refunded_amount)
  if (refundedCents !== null && refundedCents > 0) {
    const totalCents = amountToCents(child?.total_amount)
    if (totalCents !== null && totalCents > 0 && refundedCents >= totalCents) {
      return 'refunded'
    }
    return 'partially_refunded'
  }
  if (order.value?.status === 'refunded' && status !== 'refunded') {
    return 'refunded'
  }
  return status
}

const formatDate = (raw?: string) => {
  if (!raw) return ''
  const date = new Date(raw)
  if (Number.isNaN(date.getTime())) return raw
  return date.toLocaleString()
}

const getLocalizedText = (jsonData: any) => {
  if (!jsonData) return ''
  const locale = appStore.locale
  return jsonData[locale] || jsonData['zh-CN'] || jsonData['en-US'] || ''
}

const sanitizeInstructionsHtml = (raw: string) => DOMPurify.sanitize(raw, {
  ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 's', 'code', 'pre', 'blockquote', 'ul', 'ol', 'li', 'a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span', 'div', 'img', 'hr'],
  ALLOWED_ATTR: ['href', 'target', 'rel', 'src', 'alt', 'title'],
  FORBID_ATTR: ['style', 'class', 'id'],
  ALLOW_DATA_ATTR: false,
  ALLOWED_URI_REGEXP: /^(?:https?:|mailto:|tel:|#|\/(?!\/))/i,
})

const instructionBlocks = (items: any): Array<{ title: string; html: string }> => {
  if (!Array.isArray(items)) return []
  const seen = new Set<string>()
  const blocks: Array<{ title: string; html: string }> = []
  for (const item of items) {
    const html = String(getLocalizedText(item?.instructions) || '').trim()
    if (!html) continue
    if (seen.has(html)) continue
    seen.add(html)
    blocks.push({ title: getLocalizedText(item?.title), html: sanitizeInstructionsHtml(html) })
  }
  return blocks
}

const refundReasonText = (remark?: string) => {
  const value = String(remark || '').trim()
  return value || t('orderDetail.refundRecordReasonEmpty')
}

const orderItemImage = (item: any) => {
  const snapshot = item?.sku_snapshot
  if (!snapshot || typeof snapshot !== 'object') return ''
  const rawImage = String(snapshot.image || '').trim()
  if (!rawImage) return ''
  return getImageUrl(rawImage)
}

const formatMoney = (amount?: string, currency?: string) => {
  if (amount === null || amount === undefined || amount === '') return '-'
  if (currency === null || currency === undefined || currency === '') {
    return String(amount)
  }
  return `${amount} ${currency}`
}

const formatDiscountMoney = (amount?: string, currency?: string) => {
  return hasDiscountAmount(amount) ? `-${formatMoney(amount, currency)}` : formatMoney(amount, currency)
}

const hasDiscountAmount = (amount?: string) => {
  if (amount === null || amount === undefined || amount === '') return false
  const valueCents = amountToCents(amount)
  return valueCents !== null && valueCents > 0
}

const positiveAmountCents = (amount?: string) => {
  const valueCents = amountToCents(amount)
  return valueCents !== null && valueCents > 0 ? valueCents : 0
}

const itemDiscountTotalCents = (item: any) => {
  return positiveAmountCents(item?.promotion_discount_amount)
    + positiveAmountCents(item?.member_discount_amount)
    + positiveAmountCents(item?.coupon_discount_amount)
}

const hasItemDiscount = (item: any) => itemDiscountTotalCents(item) > 0

const formatItemDiscountTotal = (item: any, currency?: string) => {
  return formatMoney(centsToAmount(itemDiscountTotalCents(item)), currency)
}

const itemPaidAmountCents = (item: any) => {
  const totalCents = amountToCents(item?.total_price)
  const paidCents = (totalCents !== null ? totalCents : 0) - positiveAmountCents(item?.coupon_discount_amount)
  return Math.max(0, paidCents)
}

const formatItemPaidAmount = (item: any, currency?: string) => {
  return formatMoney(centsToAmount(itemPaidAmountCents(item)), currency)
}

const formatManualValue = (value: unknown) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item)).join(', ')
  }
  if (value === null || value === undefined) {
    return '-'
  }
  if (typeof value === 'object') {
    try {
      return JSON.stringify(value)
    } catch {
      return String(value)
    }
  }
  return String(value)
}

interface ManualFormSnapshotField {
  key: string
  label?: Record<string, string> | string
}

const normalizeManualSnapshotFields = (schemaSnapshot: any): ManualFormSnapshotField[] => {
  if (!schemaSnapshot || typeof schemaSnapshot !== 'object') return []
  const rawFields = Array.isArray(schemaSnapshot.fields) ? schemaSnapshot.fields : []
  return rawFields
    .map((field: any) => {
      const key = String(field?.key || '').trim()
      if (!key) return null
      return {
        key,
        label: field?.label,
      } as ManualFormSnapshotField
    })
    .filter(Boolean) as ManualFormSnapshotField[]
}

const resolveManualFieldLabel = (field: ManualFormSnapshotField) => {
  if (typeof field.label === 'string' && field.label.trim()) return field.label.trim()
  if (field.label && typeof field.label === 'object') {
    const localized = getLocalizedText(field.label)
    if (localized) return localized
  }
  return field.key
}

const manualSubmissionRows = (submission: any, schemaSnapshot?: any) => {
  if (!submission || typeof submission !== 'object') return []
  const entries = Object.entries(submission).filter(([key]) => String(key).trim() !== '')
  if (entries.length === 0) return []

  const valueMap = new Map(entries.map(([key, value]) => [String(key), value] as const))
  const rows: Array<{ key: string; label: string; value: string }> = []

  normalizeManualSnapshotFields(schemaSnapshot).forEach((field) => {
    if (!valueMap.has(field.key)) return
    rows.push({
      key: field.key,
      label: resolveManualFieldLabel(field),
      value: formatManualValue(valueMap.get(field.key)),
    })
    valueMap.delete(field.key)
  })

  valueMap.forEach((value, key) => {
    rows.push({
      key,
      label: key,
      value: formatManualValue(value),
    })
  })

  return rows
}

const orderItemSkuText = (item: any) => {
  return buildSkuDisplayTextFromSnapshot(item?.sku_snapshot, {
    locale: appStore.locale,
    fallback: t('productDetail.skuFallback'),
  })
}

const fulfillmentDeliveryLines = (fulfillment: any) => {
  const deliveryData = fulfillment?.delivery_data || fulfillment?.logistics
  const lines: string[] = []
  if (deliveryData && typeof deliveryData === 'object') {
    const note = String(deliveryData.note || '').trim()
    if (note) {
      lines.push(note)
    }
    const entries = Array.isArray(deliveryData.entries) ? deliveryData.entries : []
    entries.forEach((entry: any) => {
      const key = String(entry?.key || '').trim()
      const value = String(entry?.value || '').trim()
      if (!key && !value) {
        return
      }
      if (!key) {
        lines.push(value)
      } else if (!value) {
        lines.push(key)
      } else {
        lines.push(`${key}: ${value}`)
      }
    })
  }
  return lines
}

onMounted(() => {
  if (!route.params.order_no) {
    router.push('/guest/orders')
    return
  }
  loadSavedAuth()
  loadOrder()
})

const persistAuth = () => {
  localStorage.setItem('guest_order_auth', JSON.stringify({
    email: auth.value.email,
    order_password: auth.value.order_password,
  }))
}

const handleAuthSubmit = async () => {
  authError.value = ''
  if (!hasAuth.value) {
    authError.value = t('guestOrderDetail.authRequired')
    return
  }
  persistAuth()
  await debouncedLoadOrder()
}

const clearAuth = () => {
  localStorage.removeItem('guest_order_auth')
  auth.value = { email: '', order_password: '' }
  order.value = null
  authError.value = t('guestOrderDetail.authRequired')
}

onUnmounted(() => {
  debouncedLoadOrder.cancel()
  clearFulfillPoll()
  if (fulfillmentCopiedTimer) clearTimeout(fulfillmentCopiedTimer)
  if (catAdvanceTimer) clearTimeout(catAdvanceTimer)
})
</script>

<style scoped>
.delivery-cat-spotlight {
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.28), 0 12px 28px -12px rgba(245, 158, 11, 0.42);
}
</style>
