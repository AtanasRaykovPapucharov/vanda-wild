<template>
  <q-page class="landing">
    <!-- ============ HERO ============ -->
    <section ref="heroEl" class="hero page-container">
      <div class="hero__copy">
        <div class="section-kicker rise" style="--d: 0ms">
          <q-icon name="sym_r_auto_stories" size="18px" />{{ $t('hero.kicker') }}
        </div>
        <h1 class="hero__title">
          <span class="rise" style="--d: 80ms">{{ $t('hero.title1') }}</span>
          <span class="rise font-accent hero__accent" style="--d: 180ms">{{ $t('hero.title2') }}</span>
          <span class="rise font-accent hero__accent" style="--d: 280ms">{{ $t('hero.title3') }}</span>
        </h1>
        <p class="hero__lead rise" style="--d: 400ms">
          {{ $t('hero.lead') }}
          <br />
          <strong class="text-body-color">{{ FREE_TIER ? $t('free.heroStrong') : $t('hero.freeBook') }}</strong>
        </p>
        <!-- на широк екран: по средата между текста и книгите, долният ръб = долният ръб на най-ниската книга -->
        <div class="hero__ctas rise" :class="{ 'is-pinned': ctaTop !== null }" :style="{ '--d': '500ms', top: ctaTop !== null ? `${ctaTop}px` : undefined }">
          <q-btn
            unelevated
            rounded
            no-caps
            size="lg"
            class="btn-gold"
            icon-right="sym_r_arrow_forward"
            :label="auth.isLoggedIn ? $t('hero.ctaLibrary') : FREE_TIER ? $t('free.cta') : $t('hero.ctaStart')"
            :to="auth.isLoggedIn ? '/library' : FREE_TIER ? '/#books' : { path: '/auth', query: { mode: 'register' } }"
          />
        </div>
      </div>

      <div class="hero__stage rise" style="--d: 250ms">
        <div class="hero__halo" />
        <!-- кориците са линкове към описанието им по-долу -->
        <div class="fan" :class="`fan--${fanBooks.length}`">
          <a
            v-for="(b, i) in fanBooks"
            :key="b.slug"
            :href="`#book-${b.slug}`"
            class="fan__item"
            :style="{ '--i': i, '--n': fanBooks.length }"
            :aria-label="b.title"
            @click.prevent="goToBook(b.slug)"
          >
            <div v-tilt="10" class="fan__tilt">
              <BookCover :book="b" />
            </div>
          </a>
        </div>
      </div>
    </section>

    <!-- ============ GAME BOOK STUDIO (реклама) – засега само admin я вижда, вместо блока с числата ============ -->
    <section v-if="auth.isAdmin" class="page-container">
      <StudioPromo />
    </section>

    <!-- ============ STATS ============ -->
    <section v-else class="page-container">
      <div class="stats glass">
        <component
          :is="s.to ? 'router-link' : 'div'"
          v-for="(s, i) in stats"
          :key="s.label"
          v-reveal="i"
          v-bind="s.to ? { to: s.to } : {}"
          class="stats__item"
          :class="{ 'stats__item--link': s.to }"
        >
          <div class="stats__value font-display">
            <q-icon v-if="s.icon" :name="s.icon" class="stats__icon" />{{ s.value }}
          </div>
          <div class="text-muted">{{ s.label }}</div>
          <div v-if="s.authLinks" class="stats__auth">
            <router-link to="/auth">{{ $t('nav.login') }}</router-link>
            <span aria-hidden="true">·</span>
            <router-link :to="{ path: '/auth', query: { mode: 'register' } }">{{ $t('nav.register') }}</router-link>
          </div>
        </component>
      </div>
    </section>

    <!-- ============ BOOKS ============ -->
    <section id="books" class="section page-container">
      <div v-reveal class="section-head">
        <div class="section-kicker">{{ $t('nav.books') }}</div>
        <h2 class="section-title">{{ $t('books.title') }}</h2>
        <p class="section-lead">{{ $t('books.lead') }}</p>
      </div>

      <div class="showcase">
        <!-- ВРЕМЕННО (DIRECT_BOOK_LINKS): картата води директно към сайта на книгата във Vercel -->
        <component
          :is="b.soon ? 'div' : directLink(b) ? 'a' : 'router-link'"
          v-for="(b, i) in showcaseBooks"
          :key="b.slug"
          :id="`book-${b.slug}`"
          v-reveal="i"
          class="showcase__card glass"
          :class="{ 'hover-lift': !b.soon, 'is-highlighted': highlighted === b.slug, 'is-soon': b.soon }"
          :style="{ '--c': b.accent_color }"
          v-bind="cardLink(b)"
        >
          <div v-tilt="8" class="showcase__cover">
            <BookCover :book="b" />
          </div>
          <div class="showcase__body">
            <div class="row q-gutter-xs q-mb-sm">
              <span v-if="b.soon" class="tag tag--soon">
                <q-icon name="sym_r_schedule" size="14px" />
                {{ $t('books.soon') }}
              </span>
              <span v-if="b.exclusive" class="tag tag--exclusive">
                <q-icon :name="b.earlyUntil ? 'sym_r_bolt' : 'sym_r_key'" size="14px" />
                {{ b.earlyUntil ? $t('perks.tagEarly') : $t('perks.badgeSecret') }}
              </span>
              <span v-for="tag in b.tags" :key="tag" class="tag">{{ tag }}</span>
            </div>
            <q-btn
              v-if="!b.soon"
              flat
              round
              dense
              size="sm"
              icon="sym_r_share"
              class="showcase__share"
              :aria-label="$t('share.label')"
              @click.stop.prevent="share(b)"
            >
              <q-tooltip>{{ $t('share.label') }}</q-tooltip>
            </q-btn>
            <h3 class="showcase__title">{{ b.title }}</h3>
            <div v-if="b.subtitle" class="font-accent showcase__subtitle">{{ b.subtitle }}</div>
            <p class="text-muted q-mt-sm q-mb-md">{{ b.description }}</p>
            <span class="showcase__go">
              <template v-if="b.soon">
                <q-icon name="sym_r_schedule" />
                {{ $t('books.soonBtn') }}
              </template>
              <template v-else-if="directLink(b)">
                {{ $t('books.startNow') }}
                <q-icon name="sym_r_open_in_new" />
              </template>
              <template v-else>
                {{ auth.isLoggedIn ? $t('books.play') : $t('nav.startFree') }}
                <q-icon name="sym_r_arrow_forward" />
              </template>
            </span>
          </div>
        </component>
      </div>
    </section>

    <!-- ============ HOW ============ -->
    <section id="how" class="section page-container">
      <div v-reveal class="section-head text-center items-center">
        <div class="section-kicker">{{ $t('nav.how') }}</div>
        <h2 class="section-title">{{ $t('how.title') }}</h2>
        <p class="section-lead">{{ $t('how.lead') }}</p>
      </div>

      <BranchPath class="q-mt-lg" />

      <div class="steps">
        <div v-for="(s, i) in steps" :key="i" v-reveal="i + 1" class="step">
          <div class="step__num font-display">{{ i + 1 }}</div>
          <div class="step__title">{{ s.title }}</div>
          <div class="text-muted">{{ s.text }}</div>
        </div>
      </div>
    </section>

    <!-- ============ FEATURES (bento) ============ -->
    <section class="section page-container">
      <div v-reveal class="section-head">
        <h2 class="section-title">{{ $t('features.title') }}</h2>
      </div>
      <div class="bento">
        <div
          v-for="(f, i) in features"
          :key="f.key"
          v-reveal="i"
          class="bento__tile glass hover-lift"
          :class="`bento__tile--${i}`"
          :style="{ '--c': f.color }"
        >
          <div class="bento__icon"><q-icon :name="f.icon" size="26px" /></div>
          <div class="bento__title">{{ $t(`features.${f.key}T`) }}</div>
          <div class="text-muted">{{ $t(`features.${f.key}D`) }}</div>
          <div v-if="i === 0" class="bento__deco" aria-hidden="true">
            <span v-for="n in 3" :key="n" class="bento__choice">{{ ['A', 'B', 'C'][n - 1] }}</span>
          </div>
          <div v-if="i === 1" class="bento__dice" aria-hidden="true">
            <span class="die"><i /><i /><i /><i /></span>
            <span class="die die--b"><i /><i /></span>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ PRICING ============ -->
    <section id="pricing" class="section page-container">
      <!-- плановете са скрити → само бонусите (със своето заглавие) -->
      <template v-if="SHOW_PLANS">
        <div v-reveal class="section-head text-center items-center">
          <div class="section-kicker">{{ $t('pricing.kicker') }}</div>
          <h2 class="section-title">{{ FREE_TIER ? $t('pricing.titleFree') : $t('pricing.title') }}</h2>
          <p class="section-lead">{{ FREE_TIER ? $t('pricing.leadFree') : $t('pricing.lead') }}</p>
        </div>
        <PlanGrid />
      </template>
      <!-- плановете са скрити, но admin ги вижда – с акцент върху Game Book Studio -->
      <StudioPlanGrid v-else class="q-mb-xl" />
      <PerksSection />
    </section>

    <!-- ============ FAQ ============ -->
    <section id="faq" class="section page-container">
      <FaqSection />
    </section>

    <!-- ============ BUGS ============ -->
    <section id="bugs" class="section page-container">
      <BugReportSection v-reveal />
    </section>

    <!-- ============ CTA ============ -->
    <section v-if="!auth.isLoggedIn" class="section page-container">
      <div v-reveal class="cta glass">
        <div>
          <h2 class="section-title q-mt-none">{{ $t('cta.title') }}</h2>
          <p class="section-lead q-mb-lg">{{ FREE_TIER ? $t('free.ctaLead') : $t('cta.lead') }}</p>
          <q-btn
            unelevated
            rounded
            no-caps
            size="lg"
            class="btn-gold"
            icon-right="sym_r_arrow_forward"
            :label="FREE_TIER ? $t('free.cta') : $t('hero.ctaStart')"
            :to="FREE_TIER ? '/#books' : { path: '/auth', query: { mode: 'register' } }"
          />
        </div>
        <div class="cta__books" aria-hidden="true">
          <BookCover v-for="b in books.items.slice(0, 4)" :key="b.slug" :book="b" class="cta__book" />
        </div>
      </div>
    </section>
  </q-page>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth.js'
import { useBooksStore } from '@/stores/books.js'
import { usePrice } from '@/composables/usePrice.js'
import { DIRECT_BOOK_LINKS, FREE_TIER, PAYMENTS_ENABLED, SHOW_PLANS, PLANS_PATH } from '@/config/app.js'
import BookCover from '@/components/BookCover.vue'
import { useShare } from '@/composables/useShare.js'
import PlanGrid from '@/components/PlanGrid.vue'
import StudioPromo from '@/components/StudioPromo.vue'
import StudioPlanGrid from '@/components/StudioPlanGrid.vue'
import PerksSection from '@/components/PerksSection.vue'
import BugReportSection from '@/components/BugReportSection.vue'
import BranchPath from '@/components/BranchPath.vue'
import FaqSection from '@/components/FaqSection.vue'

const { t } = useI18n()
const auth = useAuthStore()
const books = useBooksStore()

onMounted(() => books.load())

// ---------- бутонът „Играй безплатно“ в началото ----------
// Долният му ръб е 10px над долния ръб на най-ниската книга вдясно (само на широк екран).
const heroEl = ref(null)
const ctaTop = ref(null)
let heroObserver = null

function placeCta() {
  const hero = heroEl.value
  if (!hero || window.innerWidth < 1024) {
    ctaTop.value = null
    return
  }
  const copy = hero.querySelector('.hero__copy')
  const lead = hero.querySelector('.hero__lead')
  const btn = hero.querySelector('.hero__ctas')
  const items = [...hero.querySelectorAll('.fan__item')]
  if (!copy || !btn || !items.length) return
  const lowest = Math.max(...items.map((el) => el.getBoundingClientRect().bottom))
  // 10px над долния ръб на най-ниската книга
  const top = lowest - copy.getBoundingClientRect().top - btn.offsetHeight - 10
  // ако няма място под текста – оставаме си под него
  const leadBottom = lead.getBoundingClientRect().bottom - copy.getBoundingClientRect().top
  ctaTop.value = top >= leadBottom + 10 ? Math.round(top) : null
}

onMounted(() => {
  heroObserver = new ResizeObserver(() => requestAnimationFrame(placeCta))
  heroObserver.observe(heroEl.value)
  window.addEventListener('resize', placeCta)
  document.fonts?.ready.then(placeCta)
  placeCta()
})
onBeforeUnmount(() => {
  heroObserver?.disconnect()
  window.removeEventListener('resize', placeCta)
})
watch(
  () => books.items.length,
  () => nextTick(() => requestAnimationFrame(placeCta))
)

const { money } = usePrice()

// ВРЕМЕННО: директен линк към книгата (докато хъбът не е пуснат с плащания и book-guard)
// Влезлите винаги минават през /play (профил + облачен прогрес); тайните книги нямат публичен адрес.
const directLink = (b) => (DIRECT_BOOK_LINKS && b.url && !auth.isLoggedIn ? b.url : null)
const cardLink = (b) => {
  if (b.soon) return {}
  const url = directLink(b)
  if (url) return { href: url, target: '_blank', rel: 'noopener' }
  if (b.exclusive && !auth.hasAllAccess) return { to: PLANS_PATH }
  return { to: auth.isLoggedIn ? `/play/${b.slug}` : { path: '/auth', query: { mode: 'register', redirect: `/play/${b.slug}` } } }
}

// „Библиотеката“: активните книги + тези „Скоро“ (неактивни, само тук и в /library)
const showcaseBooks = computed(() => [...books.items, ...books.soonItems])

const fanBooks = computed(() => books.items.slice(0, 6))

const { share } = useShare()

// Споделен линк /b/<slug> → /#book-<slug>: превърти до книгата, щом каталогът се зареди
const sharedSlug = /^#book-([\w-]+)$/.exec(typeof window !== 'undefined' ? window.location.hash : '')?.[1]
if (sharedSlug) {
  let done = false
  watch(
    () => showcaseBooks.value.some((b) => b.slug === sharedSlug),
    (ok) => {
      if (!ok || done) return
      done = true
      nextTick(() => setTimeout(() => goToBook(sharedSlug), 350))
    },
    { immediate: true }
  )
}

// Клик върху корица горе → плавно до описанието ѝ и кратко „светване“
const highlighted = ref('')
let hlTimer = 0
function goToBook(slug) {
  const el = document.getElementById(`book-${slug}`)
  if (!el) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
  history.replaceState(history.state, '', `#book-${slug}`)
  clearTimeout(hlTimer)
  highlighted.value = ''
  requestAnimationFrame(() => (highlighted.value = slug))
  hlTimer = setTimeout(() => (highlighted.value = ''), 2200)
}

const stats = computed(() => [
  { value: books.items.length || 5, label: t('stats.books') },
  FREE_TIER ? { value: money(0), label: t('free.statFree'), authLinks: !auth.isLoggedIn } : { value: 1, label: t('stats.free') },
  // „Абонирай се“ → плановете (или „Бонуси – скоро“, докато плановете са скрити)
  { value: t('stats.support'), label: t('stats.supportSub'), to: PLANS_PATH, icon: SHOW_PLANS ? 'sym_r_favorite' : 'sym_r_redeem' }
])

const steps = computed(() =>
  FREE_TIER
    ? [
        { title: t('free.s1t'), text: t('free.s1d') },
        { title: t('free.s2t'), text: t('free.s2d') },
        { title: t('free.s3t'), text: t('free.s3d') }
      ]
    : [
        { title: t('how.s1t'), text: t('how.s1d') },
        { title: t('how.s2t'), text: t('how.s2d') },
        { title: t('how.s3t'), text: t('how.s3d') }
      ]
)

const features = [
  { key: 'choices', icon: 'sym_r_alt_route', color: '#8c9cff' },
  { key: 'dice', icon: 'sym_r_casino', color: '#f5c06b' },
  { key: 'progress', icon: 'sym_r_cloud_done', color: '#5fe0b5' },
  { key: 'new', icon: 'sym_r_auto_awesome', color: '#ff8fa8' }
]
</script>

<style lang="scss" scoped>
.landing {
  overflow-x: clip;
}

// ---------------- HERO ----------------
.hero {
  min-height: min(calc(100svh - 90px), 860px);
  display: grid;
  grid-template-columns: 1.05fr 1fr;
  align-items: center;
  gap: 40px;
  padding-top: 48px;
  padding-bottom: 48px;

  @media (max-width: 1023px) {
    grid-template-columns: 1fr;
    padding-top: 32px;
  }

  &__title {
    margin: 18px 0 0;
    font-size: clamp(2.3rem, 5vw, 4.3rem);
    line-height: 1.04;
    font-weight: 700;

    span {
      display: block;
    }
  }

  &__accent {
    font-weight: 600;
    font-size: 1.08em;
    background: var(--accent-grad);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    padding-bottom: 0.06em;
  }

  &__lead {
    margin-top: 24px;
    font-size: clamp(1.05rem, 1.4vw, 1.22rem);
    line-height: 1.6;
    color: var(--muted);
    max-width: 560px;
  }

  &__copy {
    position: relative;
    align-self: stretch;
    display: flex;
    flex-direction: column;
    justify-content: center;

    // широк екран: текстът започва горе – малко под горния ръб на книгите вдясно
    @media (min-width: 1024px) {
      justify-content: flex-start;
      padding-top: 28px;
    }
  }

  &__ctas {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
    margin-top: 10px;

    // широк екран: позицията идва от placeCta(); right = -gap → центрирано между текста и книгите
    &.is-pinned {
      position: absolute;
      left: 0;
      right: -40px;
      margin-top: 0;
    }
  }

  &__trust {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 22px;
    list-style: none;
    padding: 0;
    margin: 28px 0 0;
    color: var(--muted);
    font-size: 0.9rem;

    li {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .q-icon {
      color: var(--mint);
      font-size: 18px;
    }
  }

  &__stage {
    position: relative;
  }

  &__halo {
    position: absolute;
    inset: 12% 8%;
    border-radius: 50%;
    background: radial-gradient(circle, color-mix(in srgb, var(--gold) 35%, transparent), transparent 65%);
    filter: blur(30px);
  }
}

// Кориците горе: 2 + 1 (3 книги), 2 × 2 (4) или 3 + 2 (5–6), разместени и леко завъртени.
// Всяка е линк към описанието си по-долу.
.fan {
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 220px));
  justify-content: center;
  gap: 26px 28px;
  padding: 10px 0 46px;
  perspective: 1400px;

  &__item {
    --rot: 0deg;
    --dy: 0px;
    display: block;
    position: relative;
    z-index: 1;
    border-radius: 16px;
    transform: rotate(var(--rot)) translateY(var(--dy));
    transition: transform 0.5s var(--ease-out);
    cursor: pointer;

    &:nth-child(1) {
      --rot: -4deg;
    }
    &:nth-child(2) {
      --rot: 3deg;
      --dy: 46px;
    }
    &:nth-child(3) {
      --rot: 2deg;
    }
    &:nth-child(4) {
      --rot: -3deg;
      --dy: 46px;
    }
    &:nth-child(5) {
      --rot: 2deg;
    }
    &:nth-child(6) {
      --rot: -2deg;
    }

    &:hover,
    &:focus-visible {
      z-index: 5;
      transform: rotate(0deg) translateY(calc(var(--dy) - 8px)) scale(1.04);
    }

    &:focus-visible {
      outline: 2px solid var(--gold);
      outline-offset: 6px;
    }
  }

  &__tilt {
    animation: float 7s ease-in-out infinite;
    animation-delay: calc(var(--i) * -1.6s);
  }

  // 5 или 6 книги: 3 горе, 2–3 долу (по-малки корици)
  &--5,
  &--6 {
    grid-template-columns: repeat(6, minmax(0, 1fr));
    max-width: 580px;
    margin: 0 auto;
    gap: 22px 18px;

    .fan__item {
      grid-column: span 2;

      &:nth-child(2) {
        --dy: 30px;
      }
      &:nth-child(4) {
        --dy: 0px;
      }
    }
  }

  &--5 .fan__item:nth-child(4) {
    grid-column: 2 / span 2;
  }

  // 3 книги: две горе, третата долу в средата
  &--3 {
    grid-template-columns: repeat(4, minmax(0, 110px));

    .fan__item {
      grid-column: span 2;

      &:nth-child(2) {
        --dy: 40px;
      }
      &:nth-child(3) {
        grid-column: 2 / span 2;
        --dy: -10px;
      }
    }
  }

  @media (max-width: 599px) {
    gap: 16px 14px;
    padding-bottom: 30px;

    &__item:nth-child(even) {
      --dy: 24px;
    }

    // на телефон: по 2 на ред, последната – в средата
    &--5,
    &--6 {
      .fan__item {
        grid-column: span 3;

        &:nth-child(2) {
          --dy: 24px;
        }
        &:nth-child(4) {
          --dy: 24px;
          grid-column: span 3;
        }
      }
    }

    &--5 .fan__item:nth-child(5) {
      grid-column: 2 / span 4;
      max-width: 50%;
      justify-self: center;
      width: 100%;
    }

    &--3 {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
}

// ---------------- STATS ----------------
.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  padding: 26px 10px;

  &__item {
    text-align: center;
    padding: 4px 12px;

    & + & {
      border-left: 1px solid var(--line);
    }
  }

  &__value {
    font-size: clamp(1.8rem, 4vw, 2.6rem);
    font-weight: 800;
    background: var(--accent-grad);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    line-height: 1.1;
  }

  // „Вход · Регистрация“ под „безплатна регистрация“
  &__auth {
    display: inline-flex;
    gap: 8px;
    margin-top: 6px;
    font-size: 0.88rem;
    font-weight: 700;

    a {
      color: var(--gold);
      text-decoration: none;

      &:hover,
      &:focus-visible {
        text-decoration: underline;
      }
    }

    span {
      color: var(--muted);
    }
  }

  // „Абонирай се“
  &__item--link {
    text-decoration: none;
    border-radius: var(--radius-sm);
    transition: background 0.3s ease;

    .stats__value {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-size: clamp(1.35rem, 2.8vw, 1.9rem);
      padding: 0.15em 0;
    }

    &:hover {
      background: var(--surface-hover);

      .stats__icon {
        transform: scale(1.25);
      }
    }
  }

  &__icon {
    color: var(--rose);
    font-size: 0.95em;
    transition: transform 0.35s var(--ease-out);
    animation: heartbeat 2.6s ease-in-out infinite;
  }

  // телефон: две числа горе, „Подкрепи ни“ на цял ред отдолу
  @media (max-width: 599px) {
    grid-template-columns: 1fr 1fr;
    padding: 16px 8px 10px;
    row-gap: 10px;

    &__item--link {
      grid-column: 1 / -1;
      border-left: 0 !important;
      border-top: 1px solid var(--line);
      border-radius: 0 0 var(--radius-sm) var(--radius-sm);
      padding-top: 12px;

      .stats__value {
        font-size: 1.35rem;
      }
    }
  }
}

@keyframes heartbeat {
  0%,
  70%,
  100% {
    transform: scale(1);
  }
  76% {
    transform: scale(1.18);
  }
  84% {
    transform: scale(1);
  }
  90% {
    transform: scale(1.12);
  }
}

.section-head {
  display: flex;
  flex-direction: column;
  margin-bottom: 36px;

  &.items-center .section-lead {
    margin-left: auto;
    margin-right: auto;
  }
}

// ---------------- BOOKS ----------------
.showcase {
  .is-soon {
    cursor: default;

    .showcase__cover {
      filter: grayscale(0.55) brightness(0.8);
    }

    .showcase__go {
      color: var(--muted);
    }
  }

  .tag--soon {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: #2a1a05;
    background: var(--gold-grad);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-weight: 800;
  }

  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 22px;

  @media (max-width: 899px) {
    grid-template-columns: 1fr;
  }

  &__card {
    display: grid;
    grid-template-columns: 42% 1fr;
    gap: 26px;
    align-items: center;
    padding: 22px;
    text-decoration: none;
    color: inherit;
    position: relative;
    overflow: hidden;

    // цветно сияние в цвета на книгата
    &::before {
      content: '';
      position: absolute;
      inset: auto -20% -60% auto;
      width: 70%;
      aspect-ratio: 1;
      border-radius: 50%;
      background: var(--c);
      filter: blur(70px);
      opacity: 0.18;
      transition: opacity 0.4s ease;
    }

    &:hover::before {
      opacity: 0.32;
    }

    &:hover .showcase__go {
      gap: 12px;
    }

    // отбелязва описанието, до което сме стигнали от корица горе
    scroll-margin-top: 110px;

    &.is-highlighted {
      animation: book-highlight 2.2s var(--ease-out);
    }

    @media (max-width: 479px) {
      grid-template-columns: 36% 1fr;
      gap: 16px;
      padding: 16px;
      align-items: start;

      .showcase__title {
        font-size: 1.1rem;
      }
    }
  }

  &__body {
    position: relative;
  }

  &__share {
    position: absolute;
    top: -4px;
    right: -6px;
    color: var(--muted);

    &:hover {
      color: var(--text);
    }
  }

  &__title {
    font-size: 1.35rem;
    line-height: 1.15;
    margin: 0;
  }

  &__subtitle {
    margin-top: 4px;
    font-size: 1.05rem;
    color: var(--gold);
  }

  &__go {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-weight: 700;
    color: var(--text);
    transition: gap 0.3s var(--ease-out);
  }
}

.tag {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--c, var(--indigo)) 18%, transparent);
  color: var(--text);
  text-transform: lowercase;

  &--exclusive {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: #fff;
    text-transform: none;
    background: linear-gradient(135deg, #b15cff, #ff6fa3);
  }
}

@keyframes book-highlight {
  0%,
  60% {
    border-color: color-mix(in srgb, var(--c) 85%, white 15%);
    box-shadow:
      0 0 0 3px color-mix(in srgb, var(--c) 55%, transparent),
      0 30px 60px -30px color-mix(in srgb, var(--c) 80%, transparent);
  }
  100% {
    box-shadow: none;
  }
}

// ---------------- HOW ----------------
.steps {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 22px;
  margin-top: 8px;

  @media (max-width: 767px) {
    grid-template-columns: 1fr;
  }
}

.step {
  padding: 8px 6px;

  &__num {
    width: 48px;
    height: 48px;
    display: grid;
    place-items: center;
    border-radius: 14px;
    background: var(--gold-grad);
    color: #24180a;
    font-size: 1.2rem;
    font-weight: 800;
    margin-bottom: 14px;
    box-shadow: 0 10px 24px -10px rgba(232, 163, 60, 0.7);
  }

  &__title {
    font-weight: 700;
    font-size: 1.15rem;
    margin-bottom: 4px;
  }
}

// ---------------- BENTO ----------------
.bento {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-auto-rows: minmax(180px, auto);
  gap: 18px;

  @media (max-width: 1023px) {
    grid-template-columns: repeat(2, 1fr);
  }
  @media (max-width: 599px) {
    grid-template-columns: 1fr;
  }

  &__tile {
    position: relative;
    overflow: hidden;
    padding: 26px;
    display: flex;
    flex-direction: column;
    gap: 6px;

    &--0 {
      grid-column: span 2;
      grid-row: span 2;
    }
    &--1 {
      grid-column: span 2;
    }

    @media (max-width: 599px) {
      &--0,
      &--1 {
        grid-column: auto;
        grid-row: auto;
      }
    }
  }

  &__icon {
    width: 52px;
    height: 52px;
    display: grid;
    place-items: center;
    border-radius: 16px;
    color: var(--c);
    background: color-mix(in srgb, var(--c) 16%, transparent);
    margin-bottom: 10px;
  }

  &__title {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: 1.12rem;
    letter-spacing: -0.02em;
  }

  // три "избора" в голямата плочка
  &__deco {
    margin-top: auto;
    padding-top: 26px;
    display: grid;
    gap: 10px;
  }

  &__choice {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    border-radius: 14px;
    border: 1px solid var(--line);
    background: var(--surface);
    font-weight: 700;
    color: var(--muted);
    transition:
      transform 0.4s var(--ease-out),
      border-color 0.3s;

    &::after {
      content: '';
      height: 8px;
      border-radius: 4px;
      background: var(--line-strong);
      flex: 1;
    }

    &:nth-child(2) {
      border-color: color-mix(in srgb, var(--c) 60%, transparent);
      color: var(--c);
      &::after {
        background: color-mix(in srgb, var(--c) 45%, transparent);
      }
    }
  }

  &__tile:hover &__choice:nth-child(2) {
    transform: translateX(8px);
  }

  &__dice {
    position: absolute;
    right: 22px;
    top: 22px;
    display: flex;
    gap: 10px;
  }
}

.die {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  background: var(--gold-grad);
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: 9px;
  gap: 8px;
  transform: rotate(-12deg);
  box-shadow: var(--shadow-md);
  transition: transform 0.6s var(--ease-out);

  i {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #24180a;
    place-self: center;
  }

  &--b {
    transform: rotate(14deg) translateY(10px);
    background: var(--surface-strong);
    border: 1px solid var(--line-strong);

    i {
      background: var(--text);
    }
    i:first-child {
      place-self: start;
    }
    i:last-child {
      place-self: end;
      grid-column: 2;
    }
  }
}

.bento__tile:hover .die {
  transform: rotate(200deg);
}
.bento__tile:hover .die--b {
  transform: rotate(-160deg) translateY(10px);
}

// ---------------- FAQ ----------------

// ---------------- CTA ----------------
.cta {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  align-items: center;
  gap: 30px;
  padding: clamp(28px, 5vw, 56px);
  overflow: hidden;
  position: relative;

  @media (max-width: 899px) {
    grid-template-columns: 1fr;
  }

  &__books {
    display: flex;
    justify-content: center;
    gap: 0;
  }

  &__book {
    width: 120px;
    flex: none;
    margin-left: -34px;
    transform: rotate(calc((var(--k, 0) - 1.5) * 6deg));
    transition: transform 0.4s var(--ease-out);

    &:first-child {
      margin-left: 0;
    }

    &:nth-child(1) {
      --k: 0;
    }
    &:nth-child(2) {
      --k: 1;
      transform: rotate(-3deg) translateY(-12px);
    }
    &:nth-child(3) {
      --k: 2;
      transform: rotate(3deg) translateY(-12px);
    }
    &:nth-child(4) {
      --k: 3;
    }
  }

  &:hover .cta__book {
    transform: rotate(0) translateY(-6px);
  }
}
</style>
