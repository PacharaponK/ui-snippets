<script setup>
import {
  customizeLocale,
  customizeTheme,
  setCustomizeLocale,
  setCustomizeTheme,
  SUPPORTED_LOCALES,
  SUPPORTED_THEMES,
} from '../../examples/customize/shared/customizeLocale'

defineProps({
  compact: { type: Boolean, default: false },
})
</script>

<template>
  <div class="preview-mode-bar d-inline-flex flex-wrap align-items-center gap-2" :class="{ 'is-compact': compact }">
    <div class="preview-mode-group" role="group" aria-label="ธีมของ Component">
      <button
        v-for="item in SUPPORTED_THEMES"
        :key="item.id"
        type="button"
        class="preview-mode-btn"
        :aria-pressed="customizeTheme === item.id"
        :title="`แสดง Component แบบ ${item.label} mode`"
        @click="setCustomizeTheme(item.id)"
      >
        <i class="bi" :class="item.icon" aria-hidden="true"></i>
        <span>{{ item.label }}</span>
      </button>
    </div>

    <div class="preview-mode-group" role="group" aria-label="ภาษาของ Component">
      <button
        v-for="lang in SUPPORTED_LOCALES"
        :key="lang.id"
        type="button"
        class="preview-mode-btn"
        :aria-pressed="customizeLocale === lang.id"
        :title="`แสดง Component เป็นภาษา ${lang.label}`"
        @click="setCustomizeLocale(lang.id)"
      >
        <span>{{ lang.label }}</span>
      </button>
    </div>
  </div>
</template>
