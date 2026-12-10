<script setup>
import { computed } from 'vue'
import { categories, componentRegistry, frameworks } from '../../data/componentRegistry'
import { customizeCategoryId } from '../../data/libraryAccess'
import { signedIn } from '../../data/librarySession'
import { galleryLocation } from '../../router/galleryLocation'

const props = defineProps({
  framework: { type: String, required: true },
  category: { type: String, required: true },
  search: { type: String, required: true },
  galleryActive: { type: Boolean, required: true },
  activeCategoryId: { type: String, default: '' },
  mobile: Boolean,
  collapsed: Boolean,
})

defineEmits(['navigate', 'close', 'toggle-collapse'])

const customizeCategory = categories.find(item => item.id === customizeCategoryId)
const standardCategories = categories.filter(item => item !== customizeCategory)

const customizeCount = computed(
  () => componentRegistry.value.filter(entry => entry.category === customizeCategoryId).length,
)

const categoryCounts = computed(() => {
  const available = props.framework === 'all'
    ? componentRegistry.value
    : componentRegistry.value.filter(entry => entry.framework === props.framework)

  return Object.fromEntries(
    standardCategories.map(({ id }) => [id, available.filter(entry => entry.category === id).length]),
  )
})
</script>

<template>
  <div class="sidebar-content" :class="{ 'is-collapsed': collapsed && !mobile }">
    <div class="sidebar-top">
      <RouterLink
        class="brand"
        :to="galleryLocation()"
        :title="collapsed && !mobile ? 'Ready Components' : undefined"
        @click="$emit('navigate')"
      >
        <img src="/favicon.png" width="36" height="36" alt="">
        <span class="sidebar-text">Ready Components</span>
      </RouterLink>
      <button v-if="mobile" type="button" class="icon-button" aria-label="Close navigation" @click="$emit('close')">
        <i class="pi pi-times" aria-hidden="true"></i>
      </button>
      <button
        v-else
        type="button"
        class="icon-button sidebar-collapse-toggle"
        :aria-label="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
        :aria-expanded="!collapsed"
        :title="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
        @click="$emit('toggle-collapse')"
      >
        <i class="pi" :class="collapsed ? 'pi-angle-double-right' : 'pi-angle-double-left'" aria-hidden="true"></i>
      </button>
    </div>

    <nav class="sidebar-section" aria-label="Library">
      <p class="sidebar-label">Library</p>
      <RouterLink
        class="sidebar-link"
        :class="{ 'is-active': galleryActive && framework === 'all' && !category }"
        :aria-current="galleryActive && framework === 'all' && !category ? 'page' : undefined"
        :aria-label="collapsed && !mobile ? 'All Components' : undefined"
        :title="collapsed && !mobile ? 'All Components' : undefined"
        :to="galleryLocation()"
        @click="$emit('navigate')"
      >
        <i class="pi pi-th-large" aria-hidden="true"></i>
        <span class="sidebar-text">All Components</span>
        <span class="sidebar-count" aria-hidden="true">{{ componentRegistry.length }}</span>
      </RouterLink>
      <RouterLink
        v-for="item in frameworks"
        :key="item.id"
        class="sidebar-link"
        :class="{ 'is-active': galleryActive && framework === item.id }"
        :aria-current="galleryActive && framework === item.id ? 'page' : undefined"
        :aria-label="collapsed && !mobile ? item.name : undefined"
        :title="collapsed && !mobile ? item.name : undefined"
        :to="galleryLocation({ framework: item.id })"
        @click="$emit('navigate')"
      >
        <i class="pi" :class="item.icon" aria-hidden="true"></i>
        <span class="sidebar-text">{{ item.name }}</span>
      </RouterLink>
      <RouterLink
        v-if="signedIn"
        class="sidebar-link"
        :class="{ 'is-active': (galleryActive && category === customizeCategory.id) || (!galleryActive && activeCategoryId === customizeCategory.id) }"
        :aria-current="(galleryActive && category === customizeCategory.id) || (!galleryActive && activeCategoryId === customizeCategory.id) ? 'page' : undefined"
        :aria-label="collapsed && !mobile ? customizeCategory.name : undefined"
        :title="collapsed && !mobile ? customizeCategory.name : undefined"
        :to="galleryLocation({ category: customizeCategory.id })"
        @click="$emit('navigate')"
      >
        <i class="pi" :class="customizeCategory.icon" aria-hidden="true"></i>
        <span class="sidebar-text">{{ customizeCategory.name }}</span>
        <span class="sidebar-count" aria-hidden="true">{{ customizeCount }}</span>
      </RouterLink>
    </nav>

    <nav class="sidebar-section" aria-label="Categories">
      <p class="sidebar-label">Categories</p>
      <RouterLink
        v-for="item in standardCategories"
        :key="item.id"
        class="sidebar-link"
        :class="{ 'is-active': (galleryActive && category === item.id) || (!galleryActive && activeCategoryId === item.id) }"
        :aria-current="(galleryActive && category === item.id) || (!galleryActive && activeCategoryId === item.id) ? 'page' : undefined"
        :aria-label="collapsed && !mobile ? item.name : undefined"
        :title="collapsed && !mobile ? item.name : undefined"
        :to="galleryLocation({ framework, category: category === item.id ? '' : item.id, search })"
        @click="$emit('navigate')"
      >
        <i class="pi" :class="item.icon" aria-hidden="true"></i>
        <span class="sidebar-text">{{ item.name }}</span>
        <span class="sidebar-count" aria-hidden="true">{{ categoryCounts[item.id] }}</span>
      </RouterLink>
    </nav>

    <nav class="sidebar-section sidebar-docs" aria-label="Framework documentation">
      <p class="sidebar-label">Documentation</p>
      <a
        v-for="item in frameworks"
        :key="item.id"
        class="sidebar-link"
        :aria-label="collapsed && !mobile ? `${item.name} docs` : undefined"
        :title="collapsed && !mobile ? `${item.name} docs` : undefined"
        :href="item.url"
        target="_blank"
        rel="noopener noreferrer"
      >
        <i class="pi pi-book" aria-hidden="true"></i>
        <span class="sidebar-text">{{ item.name }} docs</span>
        <i class="pi pi-arrow-up-right sidebar-external" aria-hidden="true"></i>
      </a>
    </nav>
  </div>
</template>
