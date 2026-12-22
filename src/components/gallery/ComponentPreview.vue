<script setup>
import { computed } from 'vue'
import { customizeCategoryId } from '../../data/libraryAccess'
import { customizeLocale, isCustomizeDark } from '../../examples/customize/shared/customizeLocale'

const props = defineProps({
  example: { type: Object, required: true },
  previewProps: { type: Object, default: () => ({}) },
})

const isCustomize = computed(() => props.example?.category === customizeCategoryId)
const darkActive = computed(() => isCustomize.value && isCustomizeDark.value)
const mergedPreviewProps = computed(() => ({
  ...(props.example?.defaultPreviewProps || {}),
  ...props.previewProps,
}))
</script>

<template>
  <div
    class="preview-stage"
    :class="{ 'customize-dark': darkActive }"
    :data-bs-theme="isCustomize ? (darkActive ? 'dark' : 'light') : undefined"
    :lang="isCustomize ? customizeLocale : undefined"
    role="group"
    :aria-label="`${example.name} live preview`"
  >
    <component :is="example.previewComponent" v-bind="mergedPreviewProps" />
  </div>
</template>
