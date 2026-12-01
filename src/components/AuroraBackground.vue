<!-- Фон: бавно движещи се цветни "облаци", звезди (само в тъмна тема) и лек шум. -->
<template>
  <div class="aurora" aria-hidden="true">
    <div class="aurora__blob aurora__blob--a" />
    <div class="aurora__blob aurora__blob--b" />
    <div class="aurora__blob aurora__blob--c" />
    <div class="aurora__stars" />
    <div class="aurora__grain" />
  </div>
</template>

<style lang="scss" scoped>
.aurora {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;

  &__blob {
    position: absolute;
    width: 52vmax;
    height: 52vmax;
    border-radius: 50%;
    filter: blur(90px);
    opacity: var(--aurora-opacity);
    transition: opacity 0.6s ease;
    will-change: transform;

    &--a {
      background: var(--aurora-a);
      top: -22vmax;
      right: -12vmax;
      animation: drift-a 26s ease-in-out infinite alternate;
    }
    &--b {
      background: var(--aurora-b);
      top: 30vh;
      left: -26vmax;
      width: 42vmax;
      height: 42vmax;
      opacity: calc(var(--aurora-opacity) * 0.65);
      animation: drift-b 32s ease-in-out infinite alternate;
    }
    &--c {
      background: var(--aurora-c);
      bottom: -30vmax;
      right: 10vw;
      width: 40vmax;
      height: 40vmax;
      opacity: calc(var(--aurora-opacity) * 0.55);
      animation: drift-c 38s ease-in-out infinite alternate;
    }
  }

  &__stars {
    position: absolute;
    inset: 0;
    opacity: var(--stars-opacity);
    transition: opacity 0.6s ease;
    background-image:
      radial-gradient(1px 1px at 12% 22%, rgba(255, 255, 255, 0.75) 50%, transparent 51%),
      radial-gradient(1px 1px at 72% 12%, rgba(255, 255, 255, 0.55) 50%, transparent 51%),
      radial-gradient(1.5px 1.5px at 38% 64%, rgba(255, 255, 255, 0.45) 50%, transparent 51%),
      radial-gradient(1px 1px at 86% 58%, rgba(255, 255, 255, 0.6) 50%, transparent 51%),
      radial-gradient(1px 1px at 55% 35%, rgba(255, 255, 255, 0.35) 50%, transparent 51%),
      radial-gradient(1.5px 1.5px at 22% 82%, rgba(255, 255, 255, 0.4) 50%, transparent 51%);
    background-size:
      320px 320px,
      280px 280px,
      360px 360px,
      300px 300px,
      240px 240px,
      380px 380px;
    animation: twinkle 7s ease-in-out infinite alternate;
  }

  // Фин шум – прави градиентите "печатни", без ленти
  &__grain {
    position: absolute;
    inset: -50%;
    opacity: var(--grain-opacity);
    background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
  }
}

@keyframes drift-a {
  to {
    transform: translate(-8vmax, 10vmax) scale(1.1);
  }
}
@keyframes drift-b {
  to {
    transform: translate(10vmax, -6vmax) scale(0.92);
  }
}
@keyframes drift-c {
  to {
    transform: translate(-10vmax, -8vmax) scale(1.08);
  }
}
@keyframes twinkle {
  from {
    opacity: calc(var(--stars-opacity) * 0.55);
  }
  to {
    opacity: var(--stars-opacity);
  }
}
</style>
