/**
 * Vue Application Entry Point
 */

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import './style.css'

// Create Vue app
const app = createApp(App)

// Use Pinia for state management
const pinia = createPinia()
app.use(pinia)

// Mount app
app.mount('#app')

// Log app startup
console.log('Antidetect Browser initialized')
