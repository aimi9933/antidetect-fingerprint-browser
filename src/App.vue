<script setup lang="ts">
import { onMounted } from 'vue'

// App title
const appName = 'Antidetect Browser'

onMounted(() => {
  console.log(`${appName} mounted`)
})
</script>

<template>
  <div class="app-container">
    <header class="app-header">
      <div class="header-left">
        <h1 class="app-title">{{ appName }}</h1>
      </div>
      <div class="header-right">
        <span class="status-indicator online"></span>
        <span class="status-text">Ready</span>
      </div>
    </header>
    
    <main class="app-main">
      <div class="welcome-message">
        <h2>Welcome to {{ appName }}</h2>
        <p>A powerful anti-detect fingerprint browser for multi-account management.</p>
        <div class="features">
          <div class="feature">
            <span class="feature-icon">🔒</span>
            <span class="feature-text">Fingerprint Spoofing</span>
          </div>
          <div class="feature">
            <span class="feature-icon">🌐</span>
            <span class="feature-text">Proxy Support</span>
          </div>
          <div class="feature">
            <span class="feature-icon">📂</span>
            <span class="feature-text">Account Isolation</span>
          </div>
          <div class="feature">
            <span class="feature-icon">⚙️</span>
            <span class="feature-text">Automation</span>
          </div>
        </div>
      </div>
    </main>
    
    <footer class="app-footer">
      <span>Version 1.0.0</span>
      <span class="separator">•</span>
      <span>Open Source</span>
    </footer>
  </div>
</template>

<style scoped>
.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  color: #e2e8f0;
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: rgba(15, 23, 42, 0.8);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
}

.app-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0;
  background: linear-gradient(90deg, #60a5fa, #a78bfa);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #64748b;
}

.status-indicator.online {
  background: #22c55e;
  box-shadow: 0 0 8px #22c55e;
}

.status-text {
  font-size: 0.875rem;
  color: #94a3b8;
}

.app-main {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 48px 24px;
}

.welcome-message {
  text-align: center;
  max-width: 600px;
}

.welcome-message h2 {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 16px;
  color: #f8fafc;
}

.welcome-message p {
  font-size: 1.125rem;
  color: #94a3b8;
  margin-bottom: 40px;
  line-height: 1.6;
}

.features {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

.feature {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  background: rgba(30, 41, 59, 0.5);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.05);
  transition: all 0.3s ease;
}

.feature:hover {
  background: rgba(30, 41, 59, 0.8);
  border-color: rgba(96, 165, 250, 0.3);
  transform: translateY(-2px);
}

.feature-icon {
  font-size: 1.5rem;
}

.feature-text {
  font-size: 0.95rem;
  font-weight: 500;
  color: #cbd5e1;
}

.app-footer {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  color: #64748b;
  font-size: 0.875rem;
}

.separator {
  margin: 0 8px;
}

@media (max-width: 640px) {
  .features {
    grid-template-columns: 1fr;
  }

  .welcome-message h2 {
    font-size: 1.75rem;
  }
}
</style>
