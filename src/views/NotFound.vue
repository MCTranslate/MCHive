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
        <button class="btn btn-secondary btn-tonal" type="button" @click="router.push('/tutorials')">
          <AppIcon name="book-open" :size="16" />浏览教程
        </button>
        <button class="btn btn-secondary btn-tonal" type="button" @click="router.push('/plugins')">
          <AppIcon name="puzzle" :size="16" />插件中心
        </button>
      </div>
    </div>
  </main>
</template>

<style scoped>
.not-found {
  width: min(var(--page-width), calc(100% - 2 * var(--gutter))); margin: auto;
  min-height: 66vh; display: grid; place-items: center;
  padding: 64px 24px var(--page-bottom);
  border-radius: var(--md-shape-xl);
  background: var(--md-surface-container-low);
  color: var(--md-on-surface);
}
.not-found-card {
  display: flex; flex-direction: column; align-items: center;
  max-width: 640px; width: 100%; padding: 24px;
  text-align: center;
}
.mark-row {
  display: grid; place-items: center; margin-bottom: 28px; padding: 22px;
  border-radius: var(--md-shape-full);
  background: var(--md-primary-container);
}
.not-found .eyebrow { color: var(--md-primary); font-size: 12px; font-weight: 600; letter-spacing: .14em; }
.not-found .eyebrow::before { background: var(--md-primary); }
.error-glyph {
  margin: 18px 0 0;
  font-size: clamp(104px, 17vw, 176px); line-height: 1; font-weight: 500; letter-spacing: -.02em;
  color: var(--md-primary);
}
.not-found h1 {
  margin: 24px 0 0;
  font-size: clamp(25px, 4vw, 36px); line-height: 1.35; font-weight: 500;
  color: var(--md-on-surface);
}
.error-copy { max-width: 470px; margin: 16px 0 0; color: var(--md-on-surface-variant); font-size: 14.5px; line-height: 1.9; }
.error-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 34px; }
.error-actions .btn { min-height: 44px; padding-inline: 24px; }
.error-actions .btn-tonal { background: var(--md-secondary-container); color: var(--md-on-secondary-container); border-color: transparent; box-shadow: none; }
.error-actions .btn-tonal:hover { box-shadow: var(--md-elevation-1); }

@media (max-width: 700px) {
  .not-found { width: calc(100% - 2 * var(--gutter-mobile)); min-height: 60vh; padding: 44px 16px 60px; border-radius: var(--md-shape-lg); }
  .not-found-card { padding: 16px 8px; }
  .error-actions { width: 100%; flex-direction: column; }
  .error-actions .btn { width: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  .error-actions .btn { transition: none; }
}
</style>
