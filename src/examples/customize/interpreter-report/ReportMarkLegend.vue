<script setup>
// === Legend ของเส้นเกณฑ์ (markLine) ใต้หัวข้อกราฟ ===
defineProps({
  marks: { type: Array, required: true },
})

const lineColor = (tone) => (tone === 'neutral' ? '#94a3b8' : `var(--load-${tone}-solid)`)
const textColor = (tone) => (tone === 'neutral' ? 'var(--bs-secondary-color)' : `var(--load-${tone}-text)`)
</script>

<template>
  <ul class="d-flex flex-wrap gap-3 list-unstyled mb-2" aria-label="เส้นเกณฑ์ในกราฟ">
    <li
      v-for="mark in marks"
      :key="mark.label"
      class="d-inline-flex align-items-center gap-1 fw-semibold"
      :style="{ color: textColor(mark.tone), fontSize: '0.66rem' }"
    >
      <span
        class="d-inline-block"
        :style="{ width: '0.9rem', borderTop: `2px ${mark.tone === 'neutral' ? 'dashed' : 'solid'} ${lineColor(mark.tone)}` }"
        aria-hidden="true"
      ></span>
      {{ mark.label }}
    </li>
  </ul>
</template>
