import { computed, ref } from 'vue'
import enMessages from './locales/en.json' with { type: 'json' }
import jaMessages from './locales/ja.json' with { type: 'json' }
import thMessages from './locales/th.json' with { type: 'json' }

/**
 * UI text for every Customize component, one JSON file per language.
 * Each file is grouped by namespace (the component / module file name), plus a
 * `common` namespace for labels shared across components (Cancel, Today, …).
 */
export const LOCALE_MESSAGES = { th: thMessages, en: enMessages, ja: jaMessages }

export const SUPPORTED_LOCALES = [
  { id: 'th', label: 'ไทย', shortLabel: 'TH', intl: 'th-TH' },
  { id: 'en', label: 'English', shortLabel: 'EN', intl: 'en-US' },
  { id: 'ja', label: '日本語', shortLabel: 'JA', intl: 'ja-JP' },
]

export const SUPPORTED_THEMES = [
  { id: 'light', label: 'Light', icon: 'bi-sun' },
  { id: 'dark', label: 'Dark', icon: 'bi-moon-stars' },
]

const THEME_STORAGE_KEY = 'ui-snippets:customize-theme'
const LOCALE_STORAGE_KEY = 'ui-snippets:customize-locale'
const VALID_LOCALES = new Set(['th', 'en', 'ja'])
const VALID_THEMES = new Set(['light', 'dark'])

function readStorage(key, validSet, fallback) {
  if (typeof window === 'undefined') return fallback
  try {
    const val = window.localStorage.getItem(key)
    return validSet.has(val) ? val : fallback
  } catch {
    return fallback
  }
}

export const customizeTheme = ref(readStorage(THEME_STORAGE_KEY, VALID_THEMES, 'light'))
export const customizeLocale = ref(readStorage(LOCALE_STORAGE_KEY, VALID_LOCALES, 'th'))
export const isCustomizeDark = computed(() => customizeTheme.value === 'dark')

export function setCustomizeTheme(next) {
  if (!VALID_THEMES.has(next)) return
  customizeTheme.value = next
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Ignore storage errors
    }
  }
}

export function setCustomizeLocale(next) {
  if (!VALID_LOCALES.has(next)) return
  customizeLocale.value = next
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next)
    } catch {
      // Ignore storage errors
    }
  }
}

/**
 * Picks localized value from `{ th, en, ja }` object for the active (or specified) locale.
 */
export function pickLocale(map, locale = customizeLocale.value) {
  if (map == null || typeof map !== 'object') return map
  return map[locale] ?? map.en ?? map.th ?? ''
}

/**
 * Formats a localized template string with `{param}` placeholders.
 */
export function formatMessage(template, params) {
  if (!template || !params) return template ?? ''
  return String(template).replace(/\{(\w+)\}/g, (_, key) => (
    Object.hasOwn(params, key) ? String(params[key]) : `{${key}}`
  ))
}

function lookupMessage(locale, namespace, key) {
  const bundle = LOCALE_MESSAGES[locale]
  if (!bundle) return undefined
  return bundle[namespace]?.[key] ?? bundle.common?.[key]
}

/**
 * Creates a `t(key, params)` helper for one namespace in `locales/*.json`.
 * Looks up `<namespace>.<key>` first, then `common.<key>`, then falls back to EN → TH.
 * Also accepts an inline `{ key: { th, en, ja } }` table for quick prototypes.
 */
export function createTranslator(namespace) {
  if (namespace && typeof namespace === 'object') {
    const messages = namespace
    return function t(key, params, locale = customizeLocale.value) {
      const entry = messages[key]
      if (!entry) return key
      const raw = typeof entry === 'string' ? entry : (entry[locale] ?? entry.en ?? entry.th ?? key)
      return params ? formatMessage(raw, params) : raw
    }
  }

  return function t(key, params, locale = customizeLocale.value) {
    const raw = lookupMessage(locale, namespace, key)
      ?? lookupMessage('en', namespace, key)
      ?? lookupMessage('th', namespace, key)
      ?? key
    return params ? formatMessage(raw, params) : raw
  }
}

/**
 * Returns PrimeVue Dialog / Drawer / Popover root class so teleported overlays
 * inherit the component dark theme without affecting the host website.
 */
export function overlayThemeClass() {
  return isCustomizeDark.value ? 'customize-dark' : ''
}
