<script setup>
defineProps({
  modelValue: { type: String, required: true },
  options: { type: Array, required: true },
  ariaLabel: { type: String, required: true },
  size: { type: String, default: 'md' },
})

const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div class="segmented-switcher" :class="`is-${size}`" role="group" :aria-label="ariaLabel">
    <button
      v-for="option in options"
      :key="option.id"
      type="button"
      class="segmented-tab"
      :class="{ 'is-active': modelValue === option.id }"
      :aria-pressed="modelValue === option.id"
      @click="emit('update:modelValue', option.id)"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<style scoped>
@import './tokens.css';

.segmented-switcher {
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border: 1px solid var(--sched-line);
  border-radius: 0.5rem;
  background: var(--sched-surface-alt);
}

.segmented-tab {
  min-width: 3.6rem;
  height: 1.75rem;
  padding: 0 0.65rem;
  border: 1px solid transparent;
  border-radius: 0.4rem;
  background: transparent;
  color: var(--sched-muted);
  font-size: 0.74rem;
  font-weight: 600;
  cursor: pointer;
}

.segmented-switcher.is-sm .segmented-tab {
  min-width: 4rem;
  height: 1.65rem;
  font-size: 0.72rem;
}

.segmented-tab.is-active {
  border-color: var(--sched-line);
  background: var(--sched-surface);
  color: var(--sched-accent);
  box-shadow: 0 1px 2px #0f172a0d;
  font-weight: 700;
}
</style>
