<!--
  Илюстрации за кориците (чист SVG – без картинки, лек и остър на всеки екран).
  art: 'atlas' | 'ledger' | 'guitar' | 'dawn' | 'fisher' | друго → обща корица в цвета на книгата.
  Долната ~третина е под заглавието на корицата, затова главното е в горните 2/3.
-->
<template>
  <svg
    class="book-art"
    viewBox="0 0 300 400"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <filter :id="id('blur8')" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" /></filter>
      <filter :id="id('blur3')" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" /></filter>
      <filter :id="id('blur20')" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="20" /></filter>
      <radialGradient :id="id('vignette')" cx="0.5" cy="0.45" r="0.75">
        <stop offset="0.6" stop-color="#000" stop-opacity="0" />
        <stop offset="1" stop-color="#000" stop-opacity="0.55" />
      </radialGradient>
    </defs>

    <!-- ================= АТЛАСЪТ НА ЗНАНИЕТО ================= -->
    <template v-if="kind === 'atlas'">
      <defs>
        <radialGradient :id="id('bg')" cx="0.5" cy="0.2" r="0.95">
          <stop offset="0" stop-color="#4f4bd0" />
          <stop offset="0.5" stop-color="#2a237f" />
          <stop offset="1" stop-color="#0c0b2e" />
        </radialGradient>
        <radialGradient :id="id('globe')" cx="0.38" cy="0.32" r="0.8">
          <stop offset="0" stop-color="#6f8cff" />
          <stop offset="0.6" stop-color="#3a4fd6" />
          <stop offset="1" stop-color="#1f2b8f" />
        </radialGradient>
        <radialGradient :id="id('sun')" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="#ffd98f" stop-opacity="0.7" />
          <stop offset="1" stop-color="#ffd98f" stop-opacity="0" />
        </radialGradient>
        <clipPath :id="id('globeClip')"><circle cx="146" cy="160" r="64" /></clipPath>
      </defs>
      <rect width="300" height="400" :fill="url('bg')" />
      <g fill="#fff">
        <circle v-for="(s, i) in stars" :key="i" :cx="s[0]" :cy="s[1]" :r="s[2]" :opacity="s[3]" />
      </g>
      <!-- съзвездие -->
      <g stroke="#cfd6ff" stroke-opacity="0.55" stroke-width="0.9" fill="none">
        <polyline points="198,44 221,58 243,48 257,69 236,88" />
      </g>
      <g fill="#fff"><circle cx="198" cy="44" r="1.8" /><circle cx="221" cy="58" r="2" /><circle cx="243" cy="48" r="1.8" /><circle cx="257" cy="69" r="1.8" /><circle cx="236" cy="88" r="2" /></g>
      <!-- орбити зад глобуса -->
      <g fill="none" stroke-width="1.6">
        <path d="M37 160 A110 30 0 0 1 255 160" stroke="#f5c06b" stroke-opacity="0.55" transform="rotate(-12 146 160)" />
        <path d="M48 160 A100 24 0 0 1 244 160" stroke="#5fe0b0" stroke-opacity="0.45" transform="rotate(16 146 160)" />
      </g>
      <!-- глобус -->
      <circle cx="146" cy="160" r="74" fill="#6f8cff" opacity="0.25" :filter="url('blur8')" />
      <circle cx="146" cy="160" r="64" :fill="url('globe')" />
      <g :clip-path="url('globeClip')" fill="none" stroke="#c9d6ff" stroke-opacity="0.45" stroke-width="1">
        <ellipse cx="146" cy="160" rx="64" ry="64" />
        <ellipse cx="146" cy="160" rx="44" ry="64" />
        <ellipse cx="146" cy="160" rx="20" ry="64" />
        <line x1="146" y1="96" x2="146" y2="224" />
        <line x1="82" y1="160" x2="210" y2="160" />
        <ellipse cx="146" cy="128" rx="55" ry="6" />
        <ellipse cx="146" cy="192" rx="55" ry="6" />
        <path d="M100 140 C 116 126, 128 150, 146 138 S 176 128, 190 142" stroke="#f5c06b" stroke-opacity="0.55" stroke-width="1.4" />
      </g>
      <circle cx="146" cy="160" r="64" fill="none" stroke="#c9d6ff" stroke-opacity="0.55" stroke-width="1.2" />
      <!-- орбити пред глобуса -->
      <g fill="none" stroke-width="1.6">
        <path d="M37 160 A110 30 0 0 0 255 160" stroke="#f5c06b" stroke-opacity="0.9" transform="rotate(-12 146 160)" />
        <path d="M48 160 A100 24 0 0 0 244 160" stroke="#5fe0b0" stroke-opacity="0.7" transform="rotate(16 146 160)" />
      </g>
      <circle cx="246" cy="120" r="15" :fill="url('sun')" />
      <circle cx="246" cy="120" r="6" fill="#ffd98f" />
      <circle cx="59" cy="115" r="3.4" fill="#5fe0b0" />
      <!-- символи -->
      <g fill="#e4e8ff" fill-opacity="0.5" font-family="Georgia, serif" font-style="italic">
        <text x="30" y="88" font-size="16">π</text>
        <text x="222" y="126" font-size="14">Σ</text>
        <text x="52" y="250" font-size="13">H₂O</text>
        <text x="240" y="250" font-size="12">E=mc²</text>
      </g>
    </template>

    <!-- ================= ТЕФТЕРЪТ ================= -->
    <template v-else-if="kind === 'ledger'">
      <defs>
        <radialGradient :id="id('bg')" cx="0.45" cy="0.35" r="0.85">
          <stop offset="0" stop-color="#2a8a6c" />
          <stop offset="0.55" stop-color="#145240" />
          <stop offset="1" stop-color="#06211a" />
        </radialGradient>
        <radialGradient :id="id('lamp')" cx="0.6" cy="0.3" r="0.5">
          <stop offset="0" stop-color="#ffd98f" stop-opacity="0.5" />
          <stop offset="1" stop-color="#ffd98f" stop-opacity="0" />
        </radialGradient>
        <linearGradient :id="id('pageL')" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#f3e7c9" />
          <stop offset="0.85" stop-color="#fbf5e6" />
          <stop offset="1" stop-color="#d9c9a0" />
        </linearGradient>
        <linearGradient :id="id('pageR')" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#d9c9a0" />
          <stop offset="0.15" stop-color="#fbf5e6" />
          <stop offset="1" stop-color="#efe2c0" />
        </linearGradient>
        <radialGradient :id="id('coin')" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stop-color="#fff3cf" />
          <stop offset="0.5" stop-color="#f5c06b" />
          <stop offset="1" stop-color="#a86a0c" />
        </radialGradient>
      </defs>
      <rect width="300" height="400" :fill="url('bg')" />
      <!-- кожена текстура -->
      <g fill="#000" opacity="0.06">
        <circle v-for="(s, i) in stars" :key="'g' + i" :cx="s[0]" :cy="s[1]" :r="s[2] * 3" />
      </g>
      <rect width="300" height="400" :fill="url('lamp')" />
      <!-- златна рамка с ъгли -->
      <g fill="none" stroke="#e9b85c" stroke-opacity="0.75">
        <rect x="16" y="16" width="268" height="368" rx="6" stroke-width="1.4" />
        <rect x="22" y="22" width="256" height="356" rx="4" stroke-width="0.6" stroke-opacity="0.5" />
        <g v-for="c in corners" :key="'c' + c.join()" :transform="`translate(${c[0]} ${c[1]}) scale(${c[2]} ${c[3]})`" stroke-width="1.2">
          <path d="M0 22 V6 a6 6 0 0 1 6 -6 H22" />
          <circle cx="9" cy="9" r="3" fill="#e9b85c" fill-opacity="0.8" stroke="none" />
          <path d="M14 4 q6 4 2 10 q-6 4 -10 -2" stroke-opacity="0.6" />
        </g>
      </g>
      <!-- отворен тефтер -->
      <g transform="translate(150 172) scale(1.14) translate(-150 -172) rotate(-7 150 170)">
        <ellipse cx="150" cy="252" rx="104" ry="12" fill="#000" opacity="0.35" :filter="url('blur8')" />
        <path d="M150 112 C 120 102, 82 100, 52 108 L52 242 C 82 234, 120 236, 150 248 Z" :fill="url('pageL')" />
        <path d="M150 112 C 180 102, 218 100, 248 108 L248 242 C 218 234, 180 236, 150 248 Z" :fill="url('pageR')" />
        <path d="M150 112 V248" stroke="#b9a274" stroke-width="1.5" />
        <!-- редове -->
        <g stroke="#6aa090" stroke-opacity="0.45" stroke-width="0.7">
          <path v-for="i in 9" :key="'l' + i" :d="`M60 ${118 + i * 12} C 90 ${112 + i * 12}, 120 ${113 + i * 12}, 144 ${121 + i * 12}`" fill="none" />
        </g>
        <path d="M74 112 V236" stroke="#e07a6a" stroke-opacity="0.45" stroke-width="0.8" />
        <g fill="#2f3b55" fill-opacity="0.7" font-family="Georgia, serif" font-size="9.5" font-style="italic">
          <text x="80" y="140">+120</text>
          <text x="80" y="164">−45</text>
          <text x="80" y="188">+300</text>
          <text x="80" y="214" font-weight="700" fill="#1f7a5a">= 375</text>
        </g>
        <!-- графика нагоре -->
        <g fill="none" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="162,222 178,208 192,214 206,186 220,194 236,156" stroke="#1f9b78" stroke-width="7" opacity="0.18" />
          <polyline points="162,222 178,208 192,214 206,186 220,194 236,156" stroke="#1f9b78" stroke-width="3" />
        </g>
        <polygon points="236,152 226,158 236,164" fill="#1f9b78" transform="rotate(-62 236 158)" />
        <g fill="#1f9b78">
          <circle cx="178" cy="208" r="2.6" /><circle cx="206" cy="186" r="2.6" />
        </g>
        <g fill="#2f6b58" fill-opacity="0.55">
          <rect x="164" y="128" width="30" height="4" rx="2" />
          <rect x="164" y="138" width="46" height="4" rx="2" />
          <rect x="164" y="148" width="22" height="4" rx="2" />
        </g>
        <!-- лентичка -->
        <path d="M200 104 L200 292 L207 282 L214 292 L214 104 Z" fill="#d9483b" />
        <path d="M200 104 L200 292" stroke="#ff8a7a" stroke-opacity="0.5" />
      </g>
      <!-- монети -->
      <g transform="translate(-4 -18)">
        <ellipse cx="232" cy="326" rx="40" ry="10" fill="#000" opacity="0.35" :filter="url('blur3')" />
        <g v-for="k in 4" :key="'k' + k">
          <ellipse cx="232" :cy="322 - k * 8" rx="30" ry="9" fill="#a86a0c" />
          <ellipse cx="232" :cy="318 - k * 8" rx="30" ry="9" fill="#e0a23a" />
          <ellipse cx="232" :cy="318 - k * 8" rx="30" ry="9" fill="none" stroke="#8a5605" stroke-opacity="0.5" stroke-dasharray="1.2 2.4" />
        </g>
        <circle cx="236" cy="252" r="30" :fill="url('coin')" />
        <circle cx="236" cy="252" r="30" fill="none" stroke="#8a5605" stroke-opacity="0.6" stroke-dasharray="1.4 2.2" stroke-width="2" />
        <circle cx="236" cy="252" r="22" fill="none" stroke="#8a5605" stroke-opacity="0.45" stroke-width="1.3" />
        <text x="236" y="262" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="27" fill="#7a4a03">€</text>
        <path d="M222 236 a18 18 0 0 1 14 -6" stroke="#fff" stroke-opacity="0.6" stroke-width="2" fill="none" stroke-linecap="round" />
      </g>
      <g fill="#ffe2a0">
        <path :d="sparkle(58, 64, 7)" opacity="0.85" />
        <path :d="sparkle(270, 150, 5)" opacity="0.7" />
        <path :d="sparkle(46, 270, 4)" opacity="0.5" />
      </g>
      <rect width="300" height="400" :fill="url('vignette')" />
    </template>

    <!-- ================= КИТАРИСТА ================= -->
    <template v-else-if="kind === 'guitar'">
      <defs>
        <linearGradient :id="id('bg')" x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0" stop-color="#140b3d" />
          <stop offset="0.5" stop-color="#4a1a72" />
          <stop offset="1" stop-color="#12061d" />
        </linearGradient>
        <radialGradient :id="id('moon')" cx="0.38" cy="0.34" r="0.75">
          <stop offset="0" stop-color="#fff4fa" />
          <stop offset="0.7" stop-color="#f7c2e2" />
          <stop offset="1" stop-color="#e48fc4" />
        </radialGradient>
        <linearGradient :id="id('top')" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ffd59a" />
          <stop offset="0.55" stop-color="#e7944a" />
          <stop offset="1" stop-color="#9c4a17" />
        </linearGradient>
        <radialGradient :id="id('sheen')" cx="0.35" cy="0.3" r="0.6">
          <stop offset="0" stop-color="#fff" stop-opacity="0.35" />
          <stop offset="1" stop-color="#fff" stop-opacity="0" />
        </radialGradient>
        <linearGradient :id="id('neck')" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#2a140a" />
          <stop offset="0.5" stop-color="#4a2614" />
          <stop offset="1" stop-color="#2a140a" />
        </linearGradient>
        <radialGradient :id="id('peg')" cx="0.35" cy="0.35" r="0.8">
          <stop offset="0" stop-color="#fff1c8" />
          <stop offset="1" stop-color="#c98a24" />
        </radialGradient>
        <clipPath :id="id('body')"><path :d="guitarBody" /></clipPath>
      </defs>
      <rect width="300" height="400" :fill="url('bg')" />
      <g :filter="url('blur20')" opacity="0.6">
        <ellipse cx="70" cy="120" rx="70" ry="40" fill="#ff6fa3" opacity="0.35" />
        <ellipse cx="240" cy="230" rx="70" ry="50" fill="#6c7bff" opacity="0.35" />
      </g>
      <g fill="#fff">
        <circle v-for="(s, i) in stars" :key="i" :cx="s[0]" :cy="s[1]" :r="s[2]" :opacity="s[3]" />
        <path v-for="(p, i) in sparkles" :key="'sp' + i" :d="sparkle(p[0], p[1], p[2])" :opacity="p[3]" />
      </g>
      <!-- луна -->
      <circle cx="236" cy="72" r="58" fill="#f7c2e2" opacity="0.12" :filter="url('blur8')" />
      <circle cx="236" cy="72" r="32" :fill="url('moon')" />
      <g fill="#d878b2" opacity="0.35">
        <circle cx="226" cy="66" r="5" /><circle cx="246" cy="82" r="3.5" /><circle cx="240" cy="60" r="2.2" />
      </g>
      <!-- падаща звезда -->
      <path d="M22 54 L86 30" stroke="#fff" stroke-opacity="0.4" stroke-width="1.5" stroke-linecap="round" />
      <circle cx="88" cy="29" r="2.4" fill="#fff" />
      <!-- звукови вълни и ноти -->
      <g fill="none" stroke="#f7c6ff" stroke-linecap="round">
        <path d="M168 170 q40 -50 96 -60" stroke-opacity="0.35" stroke-width="1.4" />
        <path d="M172 186 q50 -40 110 -36" stroke-opacity="0.25" stroke-width="1.2" />
      </g>
      <g fill="#ffe1fb" fill-opacity="0.85" font-family="Georgia, serif">
        <text x="196" y="140" font-size="22">♪</text>
        <text x="262" y="176" font-size="15">♫</text>
        <text x="44" y="226" font-size="16">♩</text>
      </g>

      <!-- китара: 6 струни, 6 ключа (3 + 3) -->
      <g transform="translate(132 150) rotate(-26) scale(0.74) translate(-150 -186)">
        <!-- сянка -->
        <path :d="guitarBody" fill="#000" opacity="0.35" transform="translate(6 8)" :filter="url('blur8')" />
        <!-- глава -->
        <path d="M137 22 Q150 12 163 22 L161 66 H139 Z" fill="#1e0e07" />
        <path d="M139 26 Q150 18 161 26" fill="none" stroke="#5a3420" stroke-width="1.2" />
        <!-- 6 ключа: колчета на главата + перки отстрани -->
        <g v-for="(y, i) in [30, 42, 54]" :key="'pl' + i">
          <rect x="124" :y="y - 1.2" width="16" height="2.4" fill="#b58322" />
          <ellipse cx="124" :cy="y" rx="6" ry="4" :fill="url('peg')" />
          <circle cx="144" :cy="y" r="2.6" fill="#e8c27a" />
          <rect x="160" :y="y - 1.2" width="16" height="2.4" fill="#b58322" />
          <ellipse cx="176" :cy="y" rx="6" ry="4" :fill="url('peg')" />
          <circle cx="156" :cy="y" r="2.6" fill="#e8c27a" />
        </g>
        <!-- гриф -->
        <path d="M140 66 H160 L158.5 216 H141.5 Z" :fill="url('neck')" />
        <rect x="139" y="64" width="22" height="3.5" rx="1" fill="#f3e7c9" />
        <g stroke="#d9c6a0" stroke-width="1.1">
          <line v-for="(y, i) in frets" :key="'f' + i" x1="140.5" :y1="y" x2="159.5" :y2="y" />
        </g>
        <g fill="#f3e7c9" opacity="0.85">
          <circle v-for="(y, i) in inlays" :key="'d' + i" cx="150" :cy="y" r="1.8" />
          <circle cx="146" :cy="inlay12" r="1.6" /><circle cx="154" :cy="inlay12" r="1.6" />
        </g>
        <!-- тяло -->
        <path :d="guitarBody" :fill="url('top')" />
        <g :clip-path="url('body')" fill="none" stroke="#8a4214" stroke-opacity="0.18">
          <path v-for="i in 7" :key="'w' + i" :d="`M${76 + i * 22} 180 C ${70 + i * 22} 250, ${88 + i * 22} 300, ${74 + i * 22} 360`" stroke-width="2" />
        </g>
        <path :d="guitarBody" :fill="url('sheen')" />
        <path :d="guitarBody" fill="none" stroke="#fff1d6" stroke-width="2.4" stroke-opacity="0.9" />
        <path :d="guitarBody" fill="none" stroke="#5a2a0c" stroke-width="0.8" stroke-opacity="0.6" />
        <!-- гриф над тялото -->
        <path d="M141.5 196 H158.5 L158 224 H142 Z" :fill="url('neck')" />
        <line x1="141.6" y1="210" x2="158.4" y2="210" stroke="#d9c6a0" stroke-width="1.1" />
        <!-- розетка и отвор -->
        <circle cx="150" cy="242" r="25" fill="none" stroke="#3a1a0a" stroke-width="2.2" />
        <circle cx="150" cy="242" r="22" fill="none" stroke="#f3e7c9" stroke-width="2.4" stroke-dasharray="2 2.2" />
        <circle cx="150" cy="242" r="19.5" fill="none" stroke="#3a1a0a" stroke-width="1.2" />
        <circle cx="150" cy="242" r="17" fill="#1a0b04" />
        <!-- предпазна пластина -->
        <path d="M166 252 C 182 246, 194 256, 190 272 C 186 286, 170 286, 164 276 C 172 270, 172 260, 166 252 Z" fill="#3a1a0a" opacity="0.55" />
        <!-- магаре с 6 щифта -->
        <rect x="124" y="304" width="52" height="11" rx="4" fill="#2a1208" />
        <rect x="133" y="302" width="34" height="2.6" rx="1" fill="#f3e7c9" />
        <g fill="#f3e7c9">
          <circle v-for="(x, i) in pins" :key="'p' + i" :cx="x" cy="310" r="1.7" />
        </g>
        <!-- 6 струни -->
        <g stroke="#fff6e6" stroke-linecap="round">
          <line
            v-for="(s, i) in strings"
            :key="'s' + i"
            :x1="s.nut"
            y1="66"
            :x2="s.bridge"
            y2="310"
            :stroke-width="s.w"
            stroke-opacity="0.85"
          />
          <!-- от горния праг до колчетата -->
          <line v-for="(s, i) in strings" :key="'sh' + i" :x1="s.nut" y1="66" :x2="s.post" :y2="s.postY" :stroke-width="s.w * 0.8" stroke-opacity="0.6" />
        </g>
      </g>
      <rect width="300" height="400" :fill="url('vignette')" />
    </template>

    <!-- ================= ЧЕТИРИ СУТРИНТА ================= -->
    <template v-else-if="kind === 'dawn'">
      <defs>
        <linearGradient :id="id('bg')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#1a1a1f" />
          <stop offset="0.55" stop-color="#1c1b20" />
          <stop offset="0.82" stop-color="#352220" />
          <stop offset="1" stop-color="#6a3420" />
        </linearGradient>
        <linearGradient :id="id('beam')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffffff" stop-opacity="0.09" />
          <stop offset="1" stop-color="#ffffff" stop-opacity="0.02" />
        </linearGradient>
      </defs>
      <rect width="300" height="400" :fill="url('bg')" />
      <!-- прожектори -->
      <polygon points="112,0 132,0 74,300 58,300" :fill="url('beam')" />
      <polygon points="178,0 196,0 250,300 232,300" :fill="url('beam')" />
      <!-- часовник 4:00 -->
      <g transform="translate(150 142)">
        <circle r="61" fill="#16171b" stroke="#e8e2d6" stroke-width="2.4" />
        <g stroke="#e8e2d6" stroke-linecap="round" stroke-width="1.6" stroke-opacity="0.85">
          <line v-for="h in 12" :key="'t' + h" x1="0" y1="-53" x2="0" y2="-45" :transform="`rotate(${h * 30})`" />
        </g>
        <line x1="0" y1="4" x2="0" y2="-48" stroke="#e8e2d6" stroke-width="2.6" stroke-linecap="round" />
        <line x1="0" y1="0" x2="0" y2="-31" stroke="#ff7a45" stroke-width="4" stroke-linecap="round" transform="rotate(120)" />
        <circle r="5" fill="#ff7a45" />
        <text y="37" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="9.5" letter-spacing="2.5" fill="#e8e2d6" fill-opacity="0.6">04:00</text>
      </g>
      <!-- силует на града -->
      <path
        d="M0 400 V318 h20 v-22 h16 v30 h18 v-46 h22 v38 h14 v-18 h20 v34 h12 v-58 h10 v-8 h8 v8 h10 v58 h16 v-28 h22 v20 h14 v-40 h20 v46 h18 v-20 h20 v32 h20 V400 z"
        fill="#0d0d11"
      />
      <g fill="#ffb36b">
        <rect x="62" y="288" width="4" height="5" opacity="0.8" />
        <rect x="160" y="278" width="4" height="5" opacity="0.7" />
        <rect x="228" y="300" width="4" height="5" opacity="0.6" />
        <rect x="28" y="306" width="4" height="5" opacity="0.5" />
        <rect x="118" y="312" width="4" height="5" opacity="0.55" />
      </g>
    </template>

    <!-- ================= РИБАРЯ – ЦАРЯТ НА ТИХА ВОДА ================= -->
    <template v-else-if="kind === 'fisher'">
      <defs>
        <linearGradient :id="id('sky')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#061923" />
          <stop offset="0.6" stop-color="#0f4258" />
          <stop offset="1" stop-color="#e59a62" />
        </linearGradient>
        <linearGradient :id="id('water')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#16566c" />
          <stop offset="0.45" stop-color="#0b2a3a" />
          <stop offset="1" stop-color="#030e14" />
        </linearGradient>
        <radialGradient :id="id('moon')" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stop-color="#fff8e8" />
          <stop offset="1" stop-color="#ffd59a" />
        </radialGradient>
        <linearGradient :id="id('fish')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#d4f3f7" />
          <stop offset="0.5" stop-color="#5fb3c4" />
          <stop offset="1" stop-color="#215f74" />
        </linearGradient>
        <linearGradient :id="id('ray')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#bfe9ef" stop-opacity="0.22" />
          <stop offset="1" stop-color="#bfe9ef" stop-opacity="0" />
        </linearGradient>
        <clipPath :id="id('fishClip')"><path d="M-62 0 c18 -28 68 -30 92 -4 l32 -22 -9 26 9 26 -32 -22 c-24 26 -74 24 -92 -4z" /></clipPath>
      </defs>
      <rect width="300" height="160" :fill="url('sky')" />
      <g fill="#fff">
        <circle v-for="(s, i) in stars.slice(0, 20)" :key="i" :cx="s[0]" :cy="s[1] * 0.3" :r="s[2] * 0.8" :opacity="s[3]" />
      </g>
      <circle cx="220" cy="92" r="46" fill="#ffd59a" opacity="0.16" :filter="url('blur8')" />
      <circle cx="220" cy="92" r="24" :fill="url('moon')" />
      <!-- хълмове -->
      <path d="M0 150 C 30 128, 60 132, 92 140 S 150 126, 182 138 S 250 128, 300 140 V160 H0 Z" fill="#0d3445" />
      <path d="M0 156 C 40 146, 70 150, 100 146 S 170 144, 200 150 S 270 146, 300 152 V160 H0 Z" fill="#082230" />
      <!-- вода -->
      <rect y="158" width="300" height="242" :fill="url('water')" />
      <!-- лунна пътека -->
      <g fill="#ffe2b0">
        <rect v-for="i in 7" :key="'r' + i" :x="220 - 22 + i * 2" :y="164 + i * 7" :width="44 - i * 4" height="1.8" rx="0.9" :opacity="0.7 - i * 0.08" />
      </g>
      <!-- лъчи под водата -->
      <g :fill="url('ray')">
        <polygon points="120,160 150,160 210,400 150,400" />
        <polygon points="196,160 214,160 270,400 236,400" />
      </g>
      <!-- лодка и рибар -->
      <g fill="#04121a">
        <path d="M54 157 h76 l-10 12 h-56 z" />
        <path d="M86 157 c0 -10 3 -17 9 -17 s9 7 9 17 z" />
        <circle cx="95" cy="133" r="6" />
        <path d="M82 129 h26 l-5 -7 h-16 z" />
      </g>
      <path d="M100 146 Q 142 94 180 90" fill="none" stroke="#04121a" stroke-width="2.2" stroke-linecap="round" />
      <path d="M180 90 L 180 226" stroke="#e9f6f8" stroke-opacity="0.6" stroke-width="0.8" />
      <circle cx="180" cy="161" r="2.6" fill="#ff6f5a" />
      <g fill="none" stroke="#bfe9ef" stroke-opacity="0.4">
        <ellipse cx="180" cy="162" rx="10" ry="2.5" />
        <ellipse cx="180" cy="162" rx="22" ry="5" stroke-opacity="0.2" />
      </g>
      <!-- Царят на Тиха вода -->
      <g transform="translate(180 244)">
        <ellipse rx="70" ry="30" fill="#5fe0d0" opacity="0.18" :filter="url('blur8')" />
        <path d="M-62 0 c18 -28 68 -30 92 -4 l32 -22 -9 26 9 26 -32 -22 c-24 26 -74 24 -92 -4z" :fill="url('fish')" />
        <g :clip-path="url('fishClip')" fill="none" stroke="#215f74" stroke-opacity="0.35" stroke-width="1">
          <path v-for="i in 6" :key="'sc' + i" :d="`M${-40 + i * 10} -20 q6 20 0 40`" />
        </g>
        <path d="M-18 -16 c-6 -14 8 -20 18 -14" fill="#5fb3c4" opacity="0.9" />
        <path d="M-12 14 c4 10 14 10 18 2" fill="#5fb3c4" opacity="0.9" />
        <circle cx="-44" cy="-4" r="3.4" fill="#04121a" />
        <circle cx="-45" cy="-5" r="1.1" fill="#fff" />
        <path d="M-60 2 q4 3 8 1" stroke="#04121a" stroke-width="1.2" fill="none" stroke-linecap="round" />
        <!-- корона -->
        <path d="M-38 -26 l4 -15 7 9 6 -13 6 13 7 -9 4 15 z" fill="#f5c06b" stroke="#b9780f" stroke-width="0.8" />
        <circle cx="-21" cy="-40" r="2" fill="#ff8fa8" />
        <circle cx="-31" cy="-33" r="1.4" fill="#8ff0d0" />
        <circle cx="-11" cy="-33" r="1.4" fill="#8ff0d0" />
      </g>
      <!-- мехурчета -->
      <g fill="none" stroke="#bfe9ef" stroke-opacity="0.55">
        <circle cx="114" cy="232" r="2.6" /><circle cx="120" cy="214" r="1.8" /><circle cx="112" cy="198" r="1.2" />
      </g>
      <!-- тръстика и светулки -->
      <g stroke="#04121a" stroke-width="2.4" stroke-linecap="round" fill="none">
        <path d="M20 210 Q 24 160 18 128" /><path d="M32 214 Q 30 170 40 140" /><path d="M10 216 Q 6 180 2 160" />
      </g>
      <g fill="#04121a">
        <ellipse cx="18" cy="134" rx="3" ry="10" />
        <ellipse cx="39" cy="146" rx="3" ry="9" transform="rotate(14 39 146)" />
      </g>
      <g fill="#ffe98a">
        <circle cx="52" cy="120" r="1.6" opacity="0.9" /><circle cx="64" cy="104" r="1.2" opacity="0.7" /><circle cx="30" cy="100" r="1.3" opacity="0.6" />
      </g>
      <rect width="300" height="400" :fill="url('vignette')" />
    </template>

    <!-- ================= ОБЩА КОРИЦА ================= -->
    <template v-else>
      <defs>
        <linearGradient :id="id('bg')" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" :stop-color="accent" />
          <stop offset="1" stop-color="#0c0d22" />
        </linearGradient>
      </defs>
      <rect width="300" height="400" :fill="url('bg')" />
      <g fill="#fff">
        <circle v-for="(s, i) in stars" :key="i" :cx="s[0]" :cy="s[1]" :r="s[2]" :opacity="s[3]" />
      </g>
      <!-- разклоняващи се пътища (изборите) -->
      <g fill="none" stroke="#fff" stroke-linecap="round">
        <path d="M150 300 V226 M150 226 C 150 200, 104 196, 100 166 M150 226 C 150 200, 196 196, 200 166 M100 166 C 98 140, 72 132, 70 108 M100 166 C 102 140, 128 132, 130 108 M200 166 C 202 140, 228 132, 230 108" stroke-opacity="0.18" stroke-width="10" />
        <path d="M150 300 V226 M150 226 C 150 200, 104 196, 100 166 M150 226 C 150 200, 196 196, 200 166 M100 166 C 98 140, 72 132, 70 108 M100 166 C 102 140, 128 132, 130 108 M200 166 C 202 140, 228 132, 230 108" stroke-opacity="0.6" stroke-width="2" />
      </g>
      <g fill="#fff">
        <circle cx="150" cy="226" r="5" /><circle cx="100" cy="166" r="4.5" /><circle cx="200" cy="166" r="4.5" />
        <circle cx="70" cy="108" r="4" opacity="0.8" /><circle cx="130" cy="108" r="4" opacity="0.8" /><circle cx="230" cy="108" r="4" opacity="0.8" />
      </g>
      <path :d="sparkle(130, 108, 12)" fill="#ffe2a0" />
      <rect width="300" height="400" :fill="url('vignette')" />
    </template>
  </svg>
</template>

<script setup>
import { computed, useId } from 'vue'

const props = defineProps({
  art: { type: String, default: '' },
  slug: { type: String, default: '' },
  accent: { type: String, default: '#5b6cff' }
})

const BY_SLUG = { scischool: 'atlas', tefter: 'ledger', kitarista: 'guitar', '04am': 'dawn', ribarya: 'fisher' }
const kind = computed(() => props.art || BY_SLUG[props.slug] || 'generic')

// Уникални id-та за градиентите – на една страница има по няколко корици
const uid = useId()
const id = (name) => `${uid}-${name}`
const url = (name) => `url(#${id(name)})`

// Детерминирани "случайни" звезди
function seeded(seed) {
  return () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
}
const stars = (() => {
  const rnd = seeded(7)
  return Array.from({ length: 46 }, () => [
    Math.round(rnd() * 300),
    Math.round(rnd() * 400),
    +(rnd() * 1.1 + 0.3).toFixed(2),
    +(rnd() * 0.6 + 0.25).toFixed(2)
  ])
})()

// Четирилъчеви искри: [x, y, размер, прозрачност]
const sparkles = [
  [34, 30, 5, 0.9],
  [274, 120, 4, 0.7],
  [118, 52, 3.5, 0.6],
  [60, 300, 3, 0.5]
]
const sparkle = (x, y, r) =>
  `M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z`

// Ъглите на рамката на Тефтера: [x, y, scaleX, scaleY]
const corners = [
  [26, 26, 1, 1],
  [274, 26, -1, 1],
  [26, 374, 1, -1],
  [274, 374, -1, -1]
]

// ---------- китарата ----------
const guitarBody =
  'M150 188 C 120 188, 100 196, 100 220 C 100 238, 112 246, 112 254 C 112 264, 86 272, 86 304 C 86 336, 116 352, 150 352 C 184 352, 214 336, 214 304 C 214 272, 188 264, 188 254 C 188 246, 200 238, 200 220 C 200 196, 180 188, 150 188 Z'

// прагчетата се сгъстяват към тялото (както при истинска китара)
const frets = (() => {
  const out = []
  let y = 67.5
  let step = 15.5
  for (let i = 0; i < 9; i++) {
    y += step
    out.push(+y.toFixed(1))
    step *= 0.944
  }
  return out
})()
const between = (a, b) => +((a + b) / 2).toFixed(1)
const inlays = [between(frets[1], frets[2]), between(frets[3], frets[4]), between(frets[5], frets[6]), between(frets[7], frets[8])]
const inlay12 = 204

// 6 струни: от горния праг до магарето, дебелите отляво; горе отиват до колчетата (3 вляво, 3 вдясно)
const strings = [0, 1, 2, 3, 4, 5].map((i) => ({
  nut: +(142.5 + i * 3).toFixed(1),
  bridge: +(135 + i * 6).toFixed(1),
  w: +(1.5 - i * 0.17).toFixed(2),
  post: i < 3 ? 144 : 156,
  postY: [54, 42, 30, 30, 42, 54][i]
}))
const pins = [0, 1, 2, 3, 4, 5].map((i) => 135 + i * 6)
</script>

<style scoped>
.book-art {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
