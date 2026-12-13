<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue';
import type { StatusResponse } from '@starter/contracts';
import { getStatus } from './api/client';
const status = ref<StatusResponse | null>(null);
const loading = ref(false);
const error = ref('');
let controller: AbortController | undefined;
async function refresh() {
  controller?.abort();
  const current = new AbortController();
  controller = current;
  loading.value = true; error.value = ''; status.value = null;
  try { status.value = await getStatus(current.signal); }
  catch (cause) { if (!current.signal.aborted) error.value = cause instanceof Error ? cause.message : 'Unable to reach the API'; }
  finally { if (controller === current) loading.value = false; }
}
onMounted(refresh);
onBeforeUnmount(() => controller?.abort());
</script>

<template>
  <v-app><v-main><v-container class="starter-shell">
    <header class="mb-12">
      <div class="eyebrow">YOUR NEXT PROJECT</div>
      <h1>Fullstack Starter</h1>
      <p class="intro">A clean foundation. Build something of your own.</p>
    </header>
    <v-row>
      <v-col cols="12" md="7"><v-card class="pa-7">
        <div class="d-flex justify-space-between align-center flex-wrap ga-3 mb-6">
          <h2>Application connection</h2>
          <v-chip :color="status ? 'success' : error ? 'error' : 'secondary'">
            {{ loading ? 'Checking…' : status ? 'Connected' : 'Unavailable' }}
          </v-chip>
        </div>
        <div aria-live="polite">
          <p v-if="loading">Checking the API and database…</p>
          <v-alert v-else-if="error" type="error" variant="tonal" :icon="false">{{ error }}. Check that PostgreSQL and the API are running.</v-alert>
          <dl v-else-if="status" class="status-grid">
            <dt>Service</dt><dd>{{ status.service }}</dd>
            <dt>REST contract</dt><dd>v{{ status.apiVersion }}</dd>
            <dt>PostgreSQL</dt><dd>{{ status.database }}</dd>
          </dl>
        </div>
        <v-btn class="mt-7" color="primary" :loading="loading" @click="refresh">Refresh connection</v-btn>
      </v-card></v-col>
      <v-col cols="12" md="5"><v-card class="pa-7">
        <h2 class="mb-4">Ready to extend</h2>
        <p>Vue 3 and Vuetify for the interface. NestJS and TypeORM for your API and data.</p>
        <p class="mt-6 text-body-2">Start with a feature module and its migration. See the README for setup commands and API documentation.</p>
      </v-card></v-col>
    </v-row>
    <footer class="mt-10 text-body-2">Your application starts here.</footer>
  </v-container></v-main></v-app>
</template>

<style>
html { font-family: ui-sans-serif, system-ui, sans-serif; color: #0f172a; }
.starter-shell { max-width: 1080px; padding-top: 80px; padding-bottom: 48px; }
.eyebrow { color: #0f766e; font-size: 12px; font-weight: 700; letter-spacing: .15em; margin-bottom: 14px; }
h1 { font-size: clamp(2.5rem, 6vw, 4rem); letter-spacing: -.05em; line-height: 1.1; }
h2 { font-size: 1.2rem; }
.intro { font-size: 1.15rem; margin-top: 18px; color: #475569; }
.status-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.status-grid dt, footer { color: #64748b; }
.status-grid dd { font-weight: 600; overflow-wrap: anywhere; }
@media (max-width: 600px) { .starter-shell { padding-top: 40px; } }
</style>
