<template>
  <Teleport to="body">
    <div
      v-if="steps.length > 0"
      class="cat-guide-root pointer-events-none fixed inset-0 z-40"
      aria-live="polite"
    >
      <!-- Expanded Desktop Pet (Floating beside card on desktop, docked card at bottom on narrow screens) -->
      <Transition name="cat-pop">
        <div
          v-if="!minimized && currentStep"
          ref="petWrapperRef"
          :style="wrapperStyle"
          class="pointer-events-auto"
          :class="[
            isFloatingDesktop
              ? 'fixed top-0 left-0 will-change-transform'
              : 'fixed inset-x-3 bottom-3 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[340px]',
            isFloatingDesktop && !isDragging ? 'cat-pos-transition' : '',
          ]"
        >
          <!-- DESKTOP FLOATING LAYOUT: Speech Bubble + Cute Interactive Cat -->
          <div
            v-if="isFloatingDesktop"
            class="relative flex flex-col items-end gap-2.5 w-[232px]"
          >
            <!-- Speech Bubble -->
            <div
              class="relative w-full rounded-2xl border-2 p-3.5 shadow-xl backdrop-blur-md transition-colors duration-300"
              :class="bubbleSurfaceClass"
            >
              <!-- Left pointer arrow toward the checkout card -->
              <span
                v-if="!hasCustomDragPos"
                class="cat-card-pointer absolute -left-[9px] top-6 h-4 w-4 rotate-45 border-b-2 border-l-2"
                :class="bubblePointerClass"
                aria-hidden="true"
              />

              <!-- Header row: step badge + minimize -->
              <div class="flex items-center justify-between gap-2 mb-1.5">
                <span
                  class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold tracking-tight"
                  :class="badgeClass"
                >
                  <span>🐾</span>
                  <span>{{ currentStep.badge || `第 ${safeIndex + 1}/${steps.length} 步` }}</span>
                </span>

                <div class="flex items-center gap-1">
                  <button
                    v-if="hasCustomDragPos"
                    type="button"
                    title="让小猫回到指引位置"
                    @click="resetDragPosition"
                    class="px-1.5 py-0.5 rounded-md text-[10px] font-bold theme-text-muted hover:theme-text-primary hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    归位
                  </button>
                  <button
                    type="button"
                    title="让小猫去角落打盹"
                    aria-label="收起小猫指引"
                    @click="minimize"
                    class="p-1 rounded-lg theme-text-muted hover:theme-text-primary hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.4">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Title -->
              <div class="text-[13px] font-extrabold theme-text-primary leading-snug mb-1">
                {{ currentStep.title }}
              </div>

              <!-- Message -->
              <p class="text-xs theme-text-secondary leading-relaxed">
                {{ currentStep.message }}
              </p>

              <!-- Optional subtle tip -->
              <p
                v-if="currentStep.subTip"
                class="mt-1.5 text-[11px] font-semibold leading-snug"
                :class="subTipClass"
              >
                {{ currentStep.subTip }}
              </p>

              <!-- Progress dots + Action buttons -->
              <div class="mt-3 pt-2.5 border-t theme-border flex items-center justify-between gap-1.5">
                <div class="flex items-center gap-1 shrink-0" role="tablist" aria-label="购买指引步骤">
                  <button
                    v-for="(step, idx) in steps"
                    :key="step.id"
                    type="button"
                    :title="step.title"
                    :aria-label="`第 ${idx + 1} 步：${step.title}`"
                    :aria-selected="idx === safeIndex"
                    @click="goToStep(idx)"
                    class="h-1.5 rounded-full transition-all duration-300 cursor-pointer"
                    :class="
                      idx === safeIndex
                        ? ['w-4', dotActiveClass]
                        : idx < safeIndex
                          ? 'w-1.5 bg-amber-400/70 hover:bg-amber-400'
                          : 'w-1.5 bg-black/15 dark:bg-white/20 hover:bg-black/30 dark:hover:bg-white/35'
                    "
                  />
                </div>

                <div class="flex items-center gap-1 shrink-0">
                  <button
                    v-if="safeIndex > 0"
                    type="button"
                    @click="prevStep"
                    class="px-1.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap theme-text-muted hover:theme-text-primary hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    上一步
                  </button>
                  <button
                    type="button"
                    @click="handlePrimaryAction"
                    class="px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold whitespace-nowrap text-white shadow-sm hover:opacity-95 active:scale-95 transition-all cursor-pointer bg-gradient-to-r"
                    :class="ctaGradientClass"
                  >
                    {{ primaryButtonLabel }}
                  </button>
                </div>
              </div>

              <!-- Speech tail pointing down to the cat -->
              <span
                class="absolute -bottom-[8px] right-10 h-3.5 w-3.5 rotate-45 border-r-2 border-b-2"
                :class="bubblePointerClass"
                aria-hidden="true"
              />
            </div>

            <!-- Interactive Cat Avatar (Draggable + Pettable!) -->
            <div
              class="relative select-none pr-3"
              :class="isDragging ? 'cursor-grabbing' : 'cursor-grab'"
              @pointerdown="onCatPointerDown"
            >
              <!-- Petting / Meow floating reactions -->
              <div class="pointer-events-none absolute -top-5 right-4 z-10 flex gap-1">
                <span
                  v-for="particle in particles"
                  :key="particle.id"
                  class="cat-particle text-xs font-extrabold drop-shadow-xs"
                  :style="{ '--dx': `${particle.dx}px` }"
                >
                  {{ particle.text }}
                </span>
              </div>

              <!-- Cat SVG Container -->
              <div
                class="cat-avatar-stage relative w-[92px] h-[86px] transition-transform duration-200 hover:scale-105"
                :class="{
                  'cat-is-hopping': isHopping,
                  'cat-is-petted': isPetted,
                  'cat-is-dragging': isDragging,
                }"
                role="button"
                tabindex="0"
                title="摸摸小猫喵~（也可以拖拽移动）"
                aria-label="指引小猫，点击互动"
                @keydown.enter.prevent="triggerPetReaction"
                @keydown.space.prevent="triggerPetReaction"
              >
                <!-- Soft Ground Shadow -->
                <div
                  class="cat-ground-shadow absolute bottom-0.5 left-1/2 -translate-x-1/2 w-14 h-2.5 rounded-full bg-black/15 dark:bg-black/45 blur-[2px]"
                />

                <!-- Handcrafted Animated SVG Cat -->
                <svg
                  viewBox="0 0 120 112"
                  class="w-full h-full overflow-visible drop-shadow-[0_6px_12px_rgba(245,158,11,0.22)]"
                  aria-hidden="true"
                >
                  <!-- Animated Tail (behind body) -->
                  <g class="cat-tail-group">
                    <path
                      d="M84 82 C104 79, 112 61, 103 48 C99 42, 93 45, 95 51 C99 60, 93 70, 81 73"
                      fill="#FDBA74"
                      stroke="#9A3412"
                      stroke-width="2.6"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <!-- Tail tip stripe -->
                    <path
                      d="M103 48 C105 51, 104 55, 101 58"
                      fill="none"
                      stroke="#EA580C"
                      stroke-width="3.2"
                      stroke-linecap="round"
                    />
                  </g>

                  <!-- Breathing Body Group -->
                  <g class="cat-body-group">
                    <!-- Main chubby body -->
                    <ellipse
                      cx="60"
                      cy="78"
                      rx="28"
                      ry="23"
                      fill="#FFF7ED"
                      stroke="#9A3412"
                      stroke-width="2.6"
                    />
                    <!-- Soft ginger back patch -->
                    <path
                      d="M71 58 C84 62, 88 76, 82 88 C75 84, 72 72, 71 58 Z"
                      fill="#FDBA74"
                    />
                    <!-- Cute belly highlight -->
                    <ellipse cx="56" cy="83" rx="14" ry="11" fill="#FFFFFF" opacity="0.85" />

                    <!-- Little Neck Bell Collar -->
                    <path
                      d="M40 61 Q60 69 80 61"
                      fill="none"
                      :stroke="collarColor"
                      stroke-width="4.5"
                      stroke-linecap="round"
                    />
                    <circle
                      cx="60"
                      cy="67"
                      r="5.2"
                      fill="#FACC15"
                      stroke="#9A3412"
                      stroke-width="2"
                    />
                    <circle cx="60" cy="68" r="1.3" fill="#9A3412" />

                    <!-- Head Group -->
                    <g class="cat-head-group" :class="`cat-mood-${effectiveMood}`">
                      <!-- Left Ear -->
                      <g class="cat-ear-left">
                        <path
                          d="M36 37 L28 14 L50 26 Z"
                          fill="#FDBA74"
                          stroke="#9A3412"
                          stroke-width="2.6"
                          stroke-linejoin="round"
                        />
                        <path d="M36 33 L32 19 L45 27 Z" fill="#FDA4AF" />
                      </g>

                      <!-- Right Ear -->
                      <g class="cat-ear-right">
                        <path
                          d="M84 37 L92 14 L70 26 Z"
                          fill="#FFF7ED"
                          stroke="#9A3412"
                          stroke-width="2.6"
                          stroke-linejoin="round"
                        />
                        <path d="M84 33 L88 19 L75 27 Z" fill="#FDA4AF" />
                      </g>

                      <!-- Head Shape -->
                      <ellipse
                        cx="60"
                        cy="44"
                        rx="29"
                        ry="23"
                        fill="#FFF7ED"
                        stroke="#9A3412"
                        stroke-width="2.6"
                      />

                      <!-- Ginger forehead calico patch & tabby stripes -->
                      <path
                        d="M35 33 C42 21, 59 19, 68 23 C63 32, 48 36, 35 33 Z"
                        fill="#FDBA74"
                      />
                      <path
                        d="M55 22 L56 29 M61 21 L61 29 M67 23 L65 29"
                        stroke="#EA580C"
                        stroke-width="2.2"
                        stroke-linecap="round"
                      />

                      <!-- Rosy Cheeks -->
                      <ellipse cx="40" cy="49" rx="5" ry="3" fill="#FDA4AF" opacity="0.65" />
                      <ellipse cx="80" cy="49" rx="5" ry="3" fill="#FDA4AF" opacity="0.65" />

                      <!-- Whiskers -->
                      <g stroke="#9A3412" stroke-width="1.6" stroke-linecap="round" opacity="0.65">
                        <line x1="25" y1="45" x2="35" y2="46" />
                        <line x1="24" y1="50" x2="35" y2="50" />
                        <line x1="95" y1="45" x2="85" y2="46" />
                        <line x1="96" y1="50" x2="85" y2="50" />
                      </g>

                      <!-- EYES BY MOOD -->
                      <g v-if="effectiveMood === 'cheer' || isPetted">
                        <!-- Happy ^ ^ Eyes -->
                        <path
                          d="M42 44 Q47 38 52 44"
                          fill="none"
                          stroke="#3B2F2F"
                          stroke-width="2.8"
                          stroke-linecap="round"
                        />
                        <path
                          d="M68 44 Q73 38 78 44"
                          fill="none"
                          stroke="#3B2F2F"
                          stroke-width="2.8"
                          stroke-linecap="round"
                        />
                      </g>
                      <g v-else class="cat-eyes-blink">
                        <!-- Expressive Big Shiny Eyes (looking slightly left toward card!) -->
                        <circle cx="47" cy="43" r="4.6" fill="#2D2222" />
                        <circle cx="73" cy="43" r="4.6" fill="#2D2222" />
                        <!-- Sparkle Catchlights -->
                        <circle cx="45.3" cy="41.2" r="1.7" fill="#FFFFFF" />
                        <circle cx="48.5" cy="44.8" r="0.9" fill="#FFFFFF" />
                        <circle cx="71.3" cy="41.2" r="1.7" fill="#FFFFFF" />
                        <circle cx="74.5" cy="44.8" r="0.9" fill="#FFFFFF" />
                      </g>

                      <!-- Reading Glasses Overlay for 'reading' mood (Step 2 Notice) -->
                      <g v-if="effectiveMood === 'reading' && !isPetted">
                        <circle
                          cx="47"
                          cy="43"
                          r="7.4"
                          fill="rgba(255,255,255,0.22)"
                          stroke="#D97706"
                          stroke-width="2"
                        />
                        <circle
                          cx="73"
                          cy="43"
                          r="7.4"
                          fill="rgba(255,255,255,0.22)"
                          stroke="#D97706"
                          stroke-width="2"
                        />
                        <line x1="54.4" y1="43" x2="65.6" y2="43" stroke="#D97706" stroke-width="2" />
                      </g>

                      <!-- Cute Pink Nose & ω Mouth -->
                      <polygon points="57.5,48 62.5,48 60,51" fill="#FB7185" />
                      <path
                        d="M54 53 Q57 56.5 60 52.5 Q63 56.5 66 53"
                        fill="none"
                        stroke="#9A3412"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />

                      <!-- Alert '!' badge for Step 1 -->
                      <g v-if="effectiveMood === 'alert' && !isPetted" class="cat-badge-float">
                        <circle cx="96" cy="20" r="9.5" fill="#F59E0B" stroke="#FFFFFF" stroke-width="2" />
                        <text
                          x="96"
                          y="24.5"
                          text-anchor="middle"
                          font-size="13"
                          font-weight="900"
                          fill="#FFFFFF"
                        >
                          !
                        </text>
                      </g>

                      <!-- Sparkle stars for 'cheer' mood (Step 4) -->
                      <g v-if="effectiveMood === 'cheer'" class="cat-sparkle-float">
                        <path
                          d="M21 20 L23 25 L28 27 L23 29 L21 34 L19 29 L14 27 L19 25 Z"
                          fill="#FACC15"
                        />
                        <path
                          d="M99 24 L100.5 27.5 L104 29 L100.5 30.5 L99 34 L97.5 30.5 L94 29 L97.5 27.5 Z"
                          fill="#34D399"
                        />
                      </g>
                    </g>

                    <!-- Front Paws (animate per mood!) -->
                    <!-- Left Paw (points toward the checkout card in alert/typing, waves in cheer!) -->
                    <g
                      class="cat-paw-left"
                      :class="{
                        'cat-paw-pointing': effectiveMood === 'alert' || effectiveMood === 'typing',
                        'cat-paw-cheering': effectiveMood === 'cheer' || isPetted,
                      }"
                    >
                      <ellipse
                        cx="37"
                        cy="82"
                        rx="7.5"
                        ry="6"
                        fill="#FFF7ED"
                        stroke="#9A3412"
                        stroke-width="2.4"
                      />
                      <circle cx="35.5" cy="82.5" r="2.2" fill="#FDA4AF" />
                    </g>

                    <!-- Right Paw -->
                    <g
                      class="cat-paw-right"
                      :class="{ 'cat-paw-cheering-right': effectiveMood === 'cheer' || isPetted }"
                    >
                      <ellipse
                        cx="79"
                        cy="89"
                        rx="7.5"
                        ry="6"
                        fill="#FFF7ED"
                        stroke="#9A3412"
                        stroke-width="2.4"
                      />
                      <circle cx="79" cy="89.5" r="2.2" fill="#FDA4AF" />
                    </g>

                    <!-- Little Bottom Feet -->
                    <ellipse
                      cx="47"
                      cy="99"
                      rx="7.5"
                      ry="5"
                      fill="#FFF7ED"
                      stroke="#9A3412"
                      stroke-width="2.4"
                    />
                    <ellipse
                      cx="70"
                      cy="99"
                      rx="7.5"
                      ry="5"
                      fill="#FDBA74"
                      stroke="#9A3412"
                      stroke-width="2.4"
                    />
                  </g>
                </svg>
              </div>
            </div>
          </div>

          <!-- MOBILE / COMPACT DOCKED LAYOUT -->
          <div
            v-else
            class="rounded-2xl border-2 p-3 shadow-2xl backdrop-blur-md flex items-center gap-3"
            :class="bubbleSurfaceClass"
          >
            <!-- Compact Animated Cat Head + Paws -->
            <button
              type="button"
              @click="triggerPetReaction"
              aria-label="指引小猫，点击互动"
              class="relative shrink-0 w-14 h-14 flex items-center justify-center cursor-pointer"
              :class="{ 'cat-is-hopping': isHopping, 'cat-is-petted': isPetted }"
            >
              <span
                v-for="particle in particles"
                :key="particle.id"
                class="cat-particle pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 text-[11px] font-extrabold"
                :style="{ '--dx': `${particle.dx}px` }"
              >
                {{ particle.text }}
              </span>
              <svg viewBox="0 0 120 112" class="w-14 h-14 overflow-visible" aria-hidden="true">
                <g class="cat-body-group">
                  <ellipse cx="60" cy="78" rx="28" ry="22" fill="#FFF7ED" stroke="#9A3412" stroke-width="3" />
                  <path d="M40 61 Q60 69 80 61" fill="none" :stroke="collarColor" stroke-width="5" stroke-linecap="round" />
                  <circle cx="60" cy="67" r="5.5" fill="#FACC15" stroke="#9A3412" stroke-width="2" />
                  <g class="cat-head-group">
                    <path d="M36 37 L28 14 L50 26 Z" fill="#FDBA74" stroke="#9A3412" stroke-width="3" stroke-linejoin="round" />
                    <path d="M84 37 L92 14 L70 26 Z" fill="#FFF7ED" stroke="#9A3412" stroke-width="3" stroke-linejoin="round" />
                    <ellipse cx="60" cy="44" rx="29" ry="23" fill="#FFF7ED" stroke="#9A3412" stroke-width="3" />
                    <path d="M35 33 C42 21, 59 19, 68 23 C63 32, 48 36, 35 33 Z" fill="#FDBA74" />
                    <ellipse cx="40" cy="49" rx="5" ry="3" fill="#FDA4AF" opacity="0.65" />
                    <ellipse cx="80" cy="49" rx="5" ry="3" fill="#FDA4AF" opacity="0.65" />
                    <g v-if="effectiveMood === 'cheer' || isPetted">
                      <path d="M42 44 Q47 38 52 44" fill="none" stroke="#3B2F2F" stroke-width="3" stroke-linecap="round" />
                      <path d="M68 44 Q73 38 78 44" fill="none" stroke="#3B2F2F" stroke-width="3" stroke-linecap="round" />
                    </g>
                    <g v-else class="cat-eyes-blink">
                      <circle cx="47" cy="43" r="4.8" fill="#2D2222" />
                      <circle cx="73" cy="43" r="4.8" fill="#2D2222" />
                      <circle cx="45.5" cy="41.2" r="1.8" fill="#FFFFFF" />
                      <circle cx="71.5" cy="41.2" r="1.8" fill="#FFFFFF" />
                    </g>
                    <polygon points="57.5,48 62.5,48 60,51" fill="#FB7185" />
                    <path d="M54 53 Q57 56.5 60 52.5 Q63 56.5 66 53" fill="none" stroke="#9A3412" stroke-width="2.2" stroke-linecap="round" />
                  </g>
                </g>
              </svg>
            </button>

            <!-- Compact Text + Controls -->
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between gap-2 mb-0.5">
                <span
                  class="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full"
                  :class="badgeClass"
                >
                  🐾 {{ currentStep.badge || `${safeIndex + 1}/${steps.length}` }} · {{ currentStep.title }}
                </span>
                <button
                  type="button"
                  aria-label="收起小猫指引"
                  @click="minimize"
                  class="p-1 -mr-1 rounded-lg theme-text-muted hover:theme-text-primary cursor-pointer"
                >
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.4">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <p class="text-xs theme-text-secondary leading-snug">
                {{ currentStep.message }}
              </p>
              <div class="mt-2 flex items-center justify-between gap-2">
                <div class="flex items-center gap-1">
                  <button
                    v-for="(step, idx) in steps"
                    :key="step.id"
                    type="button"
                    :aria-label="`第 ${idx + 1} 步`"
                    @click="goToStep(idx)"
                    class="h-1.5 rounded-full transition-all cursor-pointer"
                    :class="idx === safeIndex ? ['w-4', dotActiveClass] : 'w-1.5 bg-black/15 dark:bg-white/20'"
                  />
                </div>
                <div class="flex items-center gap-1.5">
                  <button
                    v-if="safeIndex > 0"
                    type="button"
                    @click="prevStep"
                    class="px-2 py-1 rounded-lg text-[11px] font-bold theme-text-muted cursor-pointer"
                  >
                    上一步
                  </button>
                  <button
                    type="button"
                    @click="handlePrimaryAction"
                    class="px-3 py-1 rounded-xl text-[11px] font-extrabold text-white bg-gradient-to-r shadow-xs cursor-pointer"
                    :class="ctaGradientClass"
                  >
                    {{ primaryButtonLabel }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <!-- Minimized Corner Sleeping Cat Wake-Up Pill -->
      <Transition name="cat-pop">
        <button
          v-if="minimized"
          type="button"
          @click="restore"
          title="唤醒小猫购买指引"
          aria-label="唤醒小猫购买指引"
          class="pointer-events-auto cat-minimized-dock fixed right-4 md:right-6 flex items-center gap-2 pl-2.5 pr-3.5 py-2 rounded-full border-2 shadow-lg backdrop-blur-md hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          :class="bubbleSurfaceClass"
        >
          <span class="relative w-8 h-8 flex items-center justify-center">
            <svg viewBox="0 0 100 90" class="w-8 h-8 overflow-visible" aria-hidden="true">
              <path d="M24 34 L18 14 L38 24 Z" fill="#FDBA74" stroke="#9A3412" stroke-width="3.2" stroke-linejoin="round" />
              <path d="M76 34 L82 14 L62 24 Z" fill="#FFF7ED" stroke="#9A3412" stroke-width="3.2" stroke-linejoin="round" />
              <ellipse cx="50" cy="48" rx="30" ry="24" fill="#FFF7ED" stroke="#9A3412" stroke-width="3.2" />
              <path d="M24 36 C32 24, 49 23, 58 27 C52 36, 37 39, 24 36 Z" fill="#FDBA74" />
              <!-- Sleeping closed eyes -->
              <path d="M33 48 Q38 52 43 48" fill="none" stroke="#3B2F2F" stroke-width="3" stroke-linecap="round" />
              <path d="M57 48 Q62 52 67 48" fill="none" stroke="#3B2F2F" stroke-width="3" stroke-linecap="round" />
              <ellipse cx="30" cy="54" rx="4.5" ry="2.6" fill="#FDA4AF" opacity="0.7" />
              <ellipse cx="70" cy="54" rx="4.5" ry="2.6" fill="#FDA4AF" opacity="0.7" />
              <polygon points="47.5,52 52.5,52 50,55" fill="#FB7185" />
            </svg>
            <span class="cat-zzz absolute -top-2 -right-1 text-[10px] font-black text-amber-500">zZ</span>
          </span>
          <span class="text-xs font-extrabold theme-text-primary whitespace-nowrap">{{ minimizedLabel }}</span>
        </button>
      </Transition>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

export type CatMood = 'alert' | 'reading' | 'typing' | 'cheer'

export interface CatGuideStep {
  id: string
  badge?: string
  title: string
  message: string
  subTip?: string
  actionLabel?: string
  mood: CatMood
  getTarget: () => HTMLElement | null
  onAction?: () => boolean | void
}

const props = withDefaults(
  defineProps<{
    steps: CatGuideStep[]
    modelValue: number
    minimized?: boolean
    accentTheme?: 'emerald' | 'fuchsia' | 'violet'
    cardElement?: HTMLElement | null
    minimizedLabel?: string
  }>(),
  {
    minimized: false,
    accentTheme: 'emerald',
    cardElement: null,
    minimizedLabel: '购买指引喵',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: number]
  'update:minimized': [value: boolean]
}>()

const petWrapperRef = ref<HTMLElement | null>(null)
const viewportWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1280)
const viewportHeight = ref(typeof window !== 'undefined' ? window.innerHeight : 800)

// Floating coordinates on desktop (top-left of wrapper)
const floatX = ref(0)
const floatY = ref(120)

// Dragging state (desktop pet feel)
const isDragging = ref(false)
const hasCustomDragPos = ref(false)
let dragStartPointerX = 0
let dragStartPointerY = 0
let dragStartFloatX = 0
let dragStartFloatY = 0
let dragMovedDistance = 0

// Expressive micro-interaction state
const isHopping = ref(false)
const isPetted = ref(false)
let hopTimer: number | undefined
let petTimer: number | undefined
let rafId: number | undefined
let particleSeq = 0
const particles = ref<Array<{ id: number; text: string; dx: number }>>([])

const safeIndex = computed(() => {
  if (!props.steps.length) return 0
  return Math.max(0, Math.min(props.modelValue, props.steps.length - 1))
})

const currentStep = computed(() => props.steps[safeIndex.value] || null)
const effectiveMood = computed<CatMood>(() => currentStep.value?.mood || 'alert')

const primaryButtonLabel = computed(() => {
  if (currentStep.value?.actionLabel) return currentStep.value.actionLabel
  if (safeIndex.value >= props.steps.length - 1) return '我知道啦 ✓'
  return '下一步 →'
})

// Use floating side-by-side mode only when desktop viewport leaves room next to checkout card
const isFloatingDesktop = computed(() => {
  if (viewportWidth.value < 1080) return false
  if (!props.cardElement) return viewportWidth.value >= 1220
  const rect = props.cardElement.getBoundingClientRect()
  const rightSpace = viewportWidth.value - rect.right
  return rightSpace >= 246
})

const wrapperStyle = computed(() => {
  if (!isFloatingDesktop.value) return {}
  return {
    transform: `translate3d(${Math.round(floatX.value)}px, ${Math.round(floatY.value)}px, 0)`,
  }
})

// Theme styles aligned with Plus (emerald), Pro (fuchsia), or Delivery (violet)
const collarColor = computed(() => {
  if (props.accentTheme === 'fuchsia') return '#D946EF'
  if (props.accentTheme === 'violet') return '#7C3AED'
  return '#10B981'
})

const bubbleSurfaceClass = computed(() => {
  if (props.accentTheme === 'fuchsia') {
    return 'bg-white/95 dark:bg-zinc-900/95 border-fuchsia-400/60 dark:border-fuchsia-500/50'
  }
  if (props.accentTheme === 'violet') {
    return 'bg-white/95 dark:bg-zinc-900/95 border-violet-400/70 dark:border-violet-500/55'
  }
  return 'bg-white/95 dark:bg-zinc-900/95 border-amber-400/75 dark:border-amber-500/55'
})

const bubblePointerClass = computed(() => {
  if (props.accentTheme === 'fuchsia') {
    return 'bg-white dark:bg-zinc-900 border-fuchsia-400/60 dark:border-fuchsia-500/50'
  }
  if (props.accentTheme === 'violet') {
    return 'bg-white dark:bg-zinc-900 border-violet-400/70 dark:border-violet-500/55'
  }
  return 'bg-white dark:bg-zinc-900 border-amber-400/75 dark:border-amber-500/55'
})

const badgeClass = computed(() => {
  if (props.accentTheme === 'fuchsia') {
    return 'bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300'
  }
  if (props.accentTheme === 'violet') {
    return 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
  }
  return 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
})

const subTipClass = computed(() => {
  if (props.accentTheme === 'fuchsia') return 'text-fuchsia-600 dark:text-fuchsia-400'
  if (props.accentTheme === 'violet') return 'text-violet-600 dark:text-violet-400'
  return 'text-emerald-600 dark:text-emerald-400'
})

const dotActiveClass = computed(() => {
  if (props.accentTheme === 'fuchsia') return 'bg-fuchsia-500'
  if (props.accentTheme === 'violet') return 'bg-violet-500'
  return 'bg-emerald-500'
})

const ctaGradientClass = computed(() => {
  if (props.accentTheme === 'fuchsia') return 'from-violet-600 via-fuchsia-600 to-orange-500'
  if (props.accentTheme === 'violet') return 'from-violet-600 to-fuchsia-600'
  return 'from-emerald-500 to-cyan-500'
})

const spawnParticles = (texts: string[]) => {
  const added = texts.map((text, idx) => ({
    id: ++particleSeq,
    text,
    dx: (idx - (texts.length - 1) / 2) * 18 + (Math.random() * 8 - 4),
  }))
  particles.value = [...particles.value, ...added]
  window.setTimeout(() => {
    const ids = new Set(added.map((p) => p.id))
    particles.value = particles.value.filter((p) => !ids.has(p.id))
  }, 950)
}

const triggerHopAnimation = () => {
  window.clearTimeout(hopTimer)
  isHopping.value = true
  hopTimer = window.setTimeout(() => {
    isHopping.value = false
  }, 560)
}

const triggerPetReaction = () => {
  window.clearTimeout(petTimer)
  isPetted.value = true
  const meows = ['喵~ ♥', '加油喵!', '呼噜噜~', '✨ 喵!']
  const pick = meows[Math.floor(Math.random() * meows.length)] ?? '喵~ ♥'
  spawnParticles([pick, '♥'])
  petTimer = window.setTimeout(() => {
    isPetted.value = false
  }, 900)
}

const computeFloatingPosition = () => {
  if (!isFloatingDesktop.value || props.minimized || hasCustomDragPos.value) return
  const step = currentStep.value
  const target = step?.getTarget()
  const cardRect = props.cardElement?.getBoundingClientRect()

  const petWidth = 232
  const petHeight = petWrapperRef.value?.offsetHeight || 275

  // Position cleanly to the right of the checkout card without overlapping it
  let nextX = cardRect ? cardRect.right + 14 : viewportWidth.value - petWidth - 16
  nextX = Math.max(12, Math.min(nextX, viewportWidth.value - petWidth - 8))

  let nextY = 120
  if (target) {
    const targetRect = target.getBoundingClientRect()
    // Align the speech bubble's top/pointer near the top-middle of the target element
    const desiredY = targetRect.top + Math.min(targetRect.height * 0.25, 48) - 24
    const minTop = 84
    const maxTop = Math.max(minTop, viewportHeight.value - petHeight - 20)
    nextY = Math.max(minTop, Math.min(desiredY, maxTop))
  }

  floatX.value = nextX
  floatY.value = nextY
}

const scheduleReposition = () => {
  if (rafId !== undefined) return
  rafId = window.requestAnimationFrame(() => {
    rafId = undefined
    viewportWidth.value = window.innerWidth
    viewportHeight.value = window.innerHeight
    computeFloatingPosition()
  })
}

const scrollTargetIntoView = (target: HTMLElement | null) => {
  if (!target) return
  const rect = target.getBoundingClientRect()
  const topSafe = 110
  const bottomSafe = isFloatingDesktop.value ? 100 : 185
  const inComfortZone = rect.top >= topSafe && rect.bottom <= viewportHeight.value - bottomSafe
  if (inComfortZone) return

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const targetCenterY = window.scrollY + rect.top - (viewportHeight.value - rect.height) / 2
  const clampedY = Math.max(0, targetCenterY - (isFloatingDesktop.value ? 0 : 40))
  window.scrollTo({
    top: clampedY,
    behavior: reducedMotion ? 'auto' : 'smooth',
  })
}

const goToStep = (index: number, options?: { scroll?: boolean; hop?: boolean }) => {
  const clamped = Math.max(0, Math.min(index, props.steps.length - 1))
  hasCustomDragPos.value = false
  emit('update:modelValue', clamped)
  if (options?.hop !== false) {
    triggerHopAnimation()
  }
  nextTick(() => {
    const target = props.steps[clamped]?.getTarget() || null
    if (options?.scroll !== false) {
      scrollTargetIntoView(target)
    }
    computeFloatingPosition()
  })
}

const prevStep = () => {
  if (safeIndex.value > 0) {
    goToStep(safeIndex.value - 1)
  }
}

const handlePrimaryAction = () => {
  const step = currentStep.value
  if (!step) return
  // Custom handler returns true if it already handled navigation/focus
  const handled = step.onAction?.()
  if (handled === true) {
    triggerHopAnimation()
    return
  }
  if (safeIndex.value < props.steps.length - 1) {
    goToStep(safeIndex.value + 1)
  } else {
    spawnParticles(['冲鸭喵!', '✨'])
    minimize()
  }
}

const minimize = () => {
  emit('update:minimized', true)
}

const restore = () => {
  hasCustomDragPos.value = false
  emit('update:minimized', false)
  triggerHopAnimation()
  nextTick(() => {
    const target = currentStep.value?.getTarget() || null
    scrollTargetIntoView(target)
    computeFloatingPosition()
  })
}

const resetDragPosition = () => {
  hasCustomDragPos.value = false
  triggerHopAnimation()
  nextTick(computeFloatingPosition)
}

// Pointer dragging on desktop cat avatar
const onCatPointerDown = (e: PointerEvent) => {
  if (!isFloatingDesktop.value) return
  if (e.button !== 0) return
  dragStartPointerX = e.clientX
  dragStartPointerY = e.clientY
  dragStartFloatX = floatX.value
  dragStartFloatY = floatY.value
  dragMovedDistance = 0
  isDragging.value = true

  window.addEventListener('pointermove', onWindowPointerMove)
  window.addEventListener('pointerup', onWindowPointerUp)
}

const onWindowPointerMove = (e: PointerEvent) => {
  if (!isDragging.value) return
  const dx = e.clientX - dragStartPointerX
  const dy = e.clientY - dragStartPointerY
  dragMovedDistance = Math.hypot(dx, dy)
  if (dragMovedDistance > 5) {
    hasCustomDragPos.value = true
    const petWidth = 232
    const petHeight = petWrapperRef.value?.offsetHeight || 275
    floatX.value = Math.max(8, Math.min(dragStartFloatX + dx, viewportWidth.value - petWidth - 8))
    floatY.value = Math.max(72, Math.min(dragStartFloatY + dy, viewportHeight.value - petHeight - 8))
  }
}

const onWindowPointerUp = () => {
  window.removeEventListener('pointermove', onWindowPointerMove)
  window.removeEventListener('pointerup', onWindowPointerUp)
  const wasClick = dragMovedDistance <= 5
  isDragging.value = false
  if (wasClick) {
    triggerPetReaction()
  }
}

watch(
  () => [props.modelValue, props.minimized, props.steps.length, props.cardElement],
  () => {
    nextTick(computeFloatingPosition)
  },
  { immediate: true },
)

watch(
  () => props.modelValue,
  (nextIdx, prevIdx) => {
    if (prevIdx !== undefined && nextIdx !== prevIdx && !props.minimized) {
      hasCustomDragPos.value = false
      triggerHopAnimation()
      nextTick(() => {
        const clamped = Math.max(0, Math.min(nextIdx, props.steps.length - 1))
        scrollTargetIntoView(props.steps[clamped]?.getTarget() || null)
        computeFloatingPosition()
      })
    }
  },
)

let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  window.addEventListener('scroll', scheduleReposition, { passive: true })
  window.addEventListener('resize', scheduleReposition, { passive: true })
  if (typeof ResizeObserver !== 'undefined' && props.cardElement) {
    resizeObserver = new ResizeObserver(scheduleReposition)
    resizeObserver.observe(props.cardElement)
  }
  nextTick(computeFloatingPosition)
})

watch(
  () => props.cardElement,
  (el) => {
    resizeObserver?.disconnect()
    if (typeof ResizeObserver !== 'undefined' && el) {
      resizeObserver = new ResizeObserver(scheduleReposition)
      resizeObserver.observe(el)
    }
    nextTick(computeFloatingPosition)
  },
)

onUnmounted(() => {
  window.removeEventListener('scroll', scheduleReposition)
  window.removeEventListener('resize', scheduleReposition)
  window.removeEventListener('pointermove', onWindowPointerMove)
  window.removeEventListener('pointerup', onWindowPointerUp)
  resizeObserver?.disconnect()
  window.clearTimeout(hopTimer)
  window.clearTimeout(petTimer)
  if (rafId !== undefined) window.cancelAnimationFrame(rafId)
})
</script>

<style scoped>
.cat-pos-transition {
  transition: transform 520ms cubic-bezier(0.34, 1.4, 0.64, 1);
}

.cat-pop-enter-active {
  transition: opacity 280ms ease-out, transform 360ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
.cat-pop-leave-active {
  transition: opacity 200ms ease-in, transform 220ms ease-in;
}
.cat-pop-enter-from,
.cat-pop-leave-to {
  opacity: 0;
  transform: scale(0.88) translateY(10px);
}

/* Minimized sleeping cat sits above BackToTop on both mobile & desktop */
.cat-minimized-dock {
  bottom: calc(3.5rem + env(safe-area-inset-bottom, 0px) + 4.75rem);
}
@media (min-width: 1024px) {
  .cat-minimized-dock {
    bottom: 5rem;
  }
}

/* Continuous desktop-pet micro-animations */
.cat-body-group {
  transform-origin: 60px 95px;
  animation: cat-breathe 3.2s ease-in-out infinite;
}

.cat-tail-group {
  transform-origin: 82px 78px;
  animation: cat-tail-wag 2.1s ease-in-out infinite;
}

.cat-is-hopping .cat-tail-group,
.cat-is-petted .cat-tail-group {
  animation-duration: 0.45s;
}

.cat-ear-left {
  transform-origin: 40px 30px;
  animation: cat-ear-twitch 5.5s ease-in-out infinite;
}

.cat-ear-right {
  transform-origin: 80px 30px;
  animation: cat-ear-twitch-alt 6.4s ease-in-out infinite;
}

.cat-eyes-blink {
  transform-origin: 60px 43px;
  animation: cat-blink 4.6s ease-in-out infinite;
}

.cat-head-group.cat-mood-reading {
  transform-origin: 60px 52px;
  animation: cat-head-tilt 3.6s ease-in-out infinite;
}

.cat-paw-pointing {
  transform-origin: 42px 82px;
  animation: cat-paw-point 1.4s ease-in-out infinite;
}

.cat-paw-cheering {
  transform-origin: 42px 84px;
  animation: cat-paw-wave 0.7s ease-in-out infinite;
}

.cat-paw-cheering-right {
  transform-origin: 76px 88px;
  animation: cat-paw-wave-right 0.7s ease-in-out infinite;
}

.cat-badge-float {
  animation: cat-float-badge 1.8s ease-in-out infinite;
}

.cat-sparkle-float {
  animation: cat-sparkle 1.4s ease-in-out infinite;
}

.cat-is-hopping {
  animation: cat-hop 540ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.cat-is-hopping .cat-ground-shadow {
  animation: cat-shadow-hop 540ms ease-in-out;
}

.cat-is-petted {
  animation: cat-pet-bounce 480ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.cat-is-dragging {
  transform: scale(1.07) rotate(-4deg);
}

.cat-particle {
  color: #f59e0b;
  animation: cat-particle-rise 920ms ease-out forwards;
}

.cat-zzz {
  animation: cat-zzz-float 2.2s ease-in-out infinite;
}

@keyframes cat-breathe {
  0%, 100% { transform: scale(1, 1); }
  50% { transform: scale(1.02, 0.985) translateY(0.8px); }
}

@keyframes cat-tail-wag {
  0%, 100% { transform: rotate(-7deg); }
  50% { transform: rotate(12deg); }
}

@keyframes cat-ear-twitch {
  0%, 88%, 100% { transform: rotate(0deg); }
  92% { transform: rotate(-11deg); }
  96% { transform: rotate(4deg); }
}

@keyframes cat-ear-twitch-alt {
  0%, 90%, 100% { transform: rotate(0deg); }
  94% { transform: rotate(10deg); }
  97% { transform: rotate(-3deg); }
}

@keyframes cat-blink {
  0%, 44%, 48%, 94%, 98%, 100% { transform: scaleY(1); }
  46%, 96% { transform: scaleY(0.08); }
}

@keyframes cat-head-tilt {
  0%, 100% { transform: rotate(-2deg); }
  50% { transform: rotate(3.5deg); }
}

@keyframes cat-paw-point {
  0%, 100% { transform: translate(0, 0) rotate(0deg); }
  50% { transform: translate(-6px, -4px) rotate(14deg); }
}

@keyframes cat-paw-wave {
  0%, 100% { transform: translate(0, -4px) rotate(16deg); }
  50% { transform: translate(-3px, -11px) rotate(32deg); }
}

@keyframes cat-paw-wave-right {
  0%, 100% { transform: translate(0, -4px) rotate(-14deg); }
  50% { transform: translate(3px, -11px) rotate(-28deg); }
}

@keyframes cat-float-badge {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}

@keyframes cat-sparkle {
  0%, 100% { opacity: 0.65; transform: scale(0.92); }
  50% { opacity: 1; transform: scale(1.12); }
}

@keyframes cat-hop {
  0% { transform: translateY(0) scale(1, 1); }
  20% { transform: translateY(3px) scale(1.08, 0.9); }
  55% { transform: translateY(-20px) scale(0.94, 1.07); }
  82% { transform: translateY(2px) scale(1.05, 0.95); }
  100% { transform: translateY(0) scale(1, 1); }
}

@keyframes cat-shadow-hop {
  0%, 100% { transform: translateX(-50%) scale(1); opacity: 0.85; }
  55% { transform: translateX(-50%) scale(0.58); opacity: 0.35; }
}

@keyframes cat-pet-bounce {
  0% { transform: scale(1); }
  35% { transform: scale(1.12, 0.9); }
  70% { transform: scale(0.96, 1.06) translateY(-6px); }
  100% { transform: scale(1); }
}

@keyframes cat-particle-rise {
  0% {
    opacity: 0;
    transform: translate(0, 4px) scale(0.7);
  }
  25% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(var(--dx, 0px), -26px) scale(1.05);
  }
}

@keyframes cat-zzz-float {
  0%, 100% { opacity: 0.45; transform: translate(0, 0) scale(0.9); }
  50% { opacity: 1; transform: translate(2px, -4px) scale(1.1); }
}

@media (prefers-reduced-motion: reduce) {
  .cat-pos-transition,
  .cat-body-group,
  .cat-tail-group,
  .cat-ear-left,
  .cat-ear-right,
  .cat-eyes-blink,
  .cat-head-group,
  .cat-paw-pointing,
  .cat-paw-cheering,
  .cat-paw-cheering-right,
  .cat-badge-float,
  .cat-sparkle-float,
  .cat-is-hopping,
  .cat-is-petted,
  .cat-zzz {
    animation: none !important;
    transition: none !important;
  }
}
</style>
