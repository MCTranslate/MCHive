<script setup>
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import BrandMark from '../components/BrandMark.vue'

const router = useRouter()
</script>

<template>
  <main class="not-found">
    <div class="not-found-card">
      <div class="mark-row">
        <BrandMark :size="60" />
      </div>
      <span class="eyebrow">PAGE NOT FOUND / 404</span>
      <p class="error-glyph" aria-hidden="true">404</p>
      <h1>这页还没有加入 MCHive。</h1>
      <p class="error-copy">地址可能已经改变，或你访问的内容还在整理中。返回知识库继续浏览。</p>
      <div class="error-actions">
        <button class="btn btn-primary" type="button" @click="router.push('/')">
          <AppIcon name="home" :size="16" />返回首页
        </button>
        <button class="btn btn-secondary" type="button" @click="router.push('/tutorials')">
          <AppIcon name="book-open" :size="16" />浏览教程
        </button>
        <button class="btn btn-secondary" type="button" @click="router.push('/plugins')">
          <AppIcon name="puzzle" :size="16" />插件中心
        </button>
      </div>
    </div>
  </main>
</template>

<style scoped>
.not-found {
  position: relative; overflow: hidden;
  width: min(var(--page-width), calc(100% - 2 * var(--gutter))); margin: auto;
  min-height: 66vh; display: grid; place-items: center;
  padding: 64px 0 var(--page-bottom);
  background:
    radial-gradient(34rem 22rem at 18% 12%, var(--accent-dim), transparent 65%),
    radial-gradient(30rem 20rem at 84% 20%, rgba(127,168,207,.16), transparent 65%),
    radial-gradient(28rem 20rem at 55% 96%, rgba(207,143,171,.15), transparent 65%);
  border-radius: 28px;
}

.not-found-card {
  position: relative; z-index: 1;
  display: flex; flex-direction: column; align-items: center;
  max-width: 640px; width: 100%; padding: 24px;
  text-align: center;
}
.mark-row { margin-bottom: 26px; opacity: .94; }
.error-glyph {
  margin: 22px 0 0;
  font-family: var(--font-display);
  font-size: clamp(104px, 17vw, 176px); line-height: 1; font-weight: 600; letter-spacing: .02em;
  background: linear-gradient(120deg, var(--accent), var(--sky) 52%, var(--blush));
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.not-found h1 {
  margin: 26px 0 0; font-family: var(--font-display);
  font-size: clamp(25px, 4vw, 36px); line-height: 1.35; font-weight: 600;
}
.error-copy { max-width: 470px; margin: 16px 0 0; color: var(--text-muted); font-size: 14.5px; line-height: 1.9; }
.error-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 34px; }
.error-actions .btn { min-height: 44px; padding-inline: 22px; }

@media (max-width: 700px) {
  .not-found { width: calc(100% - 2 * var(--gutter-mobile)); min-height: 60vh; padding: 44px 0 60px; border-radius: 22px; }
  .not-found-card { padding: 16px 8px; }
  .error-actions { width: 100%; flex-direction: column; }
  .error-actions .btn { width: 100%; }
}
</style>
