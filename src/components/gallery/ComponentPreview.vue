<script setup>
defineProps({
  example: { type: Object, required: true },
  previewProps: { type: Object, default: () => ({}) },
})
</script>

<template>
  <div class="preview-stage" role="group" :aria-label="`${example.name} live preview`">
    <component :is="example.previewComponent" v-bind="previewProps" />
  </div>
</template>
