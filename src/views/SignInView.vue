<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { customizeCategoryId, isCustomizeRoute } from '../data/libraryAccess'
import { signIn } from '../data/librarySession'
import { galleryLocation } from '../router/galleryLocation'

const route = useRoute()
const router = useRouter()
const id = ref('')
const password = ref('')
const pending = ref(false)
const error = ref('')

async function submit() {
  pending.value = true
  error.value = ''
  try {
    await signIn(id.value.trim(), password.value)
    const redirect = route.query.next
    const target = typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
      ? router.resolve(redirect)
      : null
    await router.replace(target && isCustomizeRoute(target)
      ? target.fullPath
      : galleryLocation({ category: customizeCategoryId }))
  } catch (problem) {
    error.value = problem.message
  } finally {
    password.value = ''
    pending.value = false
  }
}
</script>

<template>
  <section class="sign-in-panel" aria-labelledby="sign-in-title">
    <h1 id="sign-in-title">Sign in</h1>
    <p>Enter your ID and password to sign in.</p>
    <form class="d-grid gap-3" @submit.prevent="submit">
      <div>
        <label class="form-label" for="library-login-id">ID</label>
        <input
          id="library-login-id"
          v-model="id"
          class="form-control"
          type="text"
          autocomplete="username"
          maxlength="64"
          required
          :disabled="pending"
        >
      </div>
      <div>
        <label class="form-label" for="library-login-password">Password</label>
        <input
          id="library-login-password"
          v-model="password"
          class="form-control"
          type="password"
          autocomplete="current-password"
          maxlength="64"
          required
          :disabled="pending"
        >
      </div>
      <p v-if="error" class="text-danger mb-0" role="alert"><span>{{ error }}</span></p>
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <RouterLink class="text-button" :to="galleryLocation()">Continue as guest</RouterLink>
        <button class="primary-action" type="submit" :disabled="pending">{{ pending ? 'Signing in…' : 'Sign in' }}</button>
      </div>
    </form>
  </section>
</template>
