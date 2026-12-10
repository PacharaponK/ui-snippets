<script setup>
import { ref } from 'vue'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Password from 'primevue/password'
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
  <section class="sign-in-panel shadow-sm" aria-labelledby="sign-in-title">
    <div class="sign-in-badge mb-3">
      <i class="bi bi-shield-lock" aria-hidden="true"></i>
      <span>Private Workspace</span>
    </div>
    <h1 id="sign-in-title">Sign in</h1>
    <p>Enter your ID and password to access Customize Components.</p>
    <form class="d-grid gap-3" @submit.prevent="submit">
      <div>
        <label class="form-label small fw-semibold" for="library-login-id">ID</label>
        <InputText
          id="library-login-id"
          v-model="id"
          type="text"
          autocomplete="username"
          maxlength="64"
          fluid
          required
          :disabled="pending"
        />
      </div>
      <div>
        <label class="form-label small fw-semibold" for="library-login-password">Password</label>
        <Password
          v-model="password"
          input-id="library-login-password"
          :feedback="false"
          toggle-mask
          fluid
          :input-props="{ autocomplete: 'current-password', maxlength: 64, required: true }"
          :disabled="pending"
        />
      </div>
      <Message v-if="error" severity="error" size="small" :closable="false">{{ error }}</Message>
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-1">
        <RouterLink class="text-button" :to="galleryLocation()">Continue as guest</RouterLink>
        <Button type="submit" :loading="pending" :label="pending ? 'Signing in…' : 'Sign in'" />
      </div>
    </form>
  </section>
</template>
