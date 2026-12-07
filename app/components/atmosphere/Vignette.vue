<template>
  <div
    class="vignette"
    aria-hidden="true"
  />
</template>

<style scoped>
.vignette {
  position: fixed;
  inset: 0;
  z-index: 50;
  pointer-events: none;
  background: radial-gradient(
    ellipse at center,
    transparent 64%,
    rgb(5 8 13 / 0.45) 100%
  );
}
</style>
