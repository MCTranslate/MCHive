<script setup>
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import BrandMark from '../components/BrandMark.vue'

const router = useRouter()
</script>

<template>
  <main class="not-found">
    <div class="honeycomb" aria-hidden="true">
      <span v-for="n in 18" :key="n" class="hex-cell hex-clip" :class="{ lit: n === 5 || n === 11 }"></span>
    </div>

    <div class="not-found-card">
      <div class="mark-row">
        <BrandMark :size="64" />
        <span class="mark-hex hex-clip"><AppIcon name="hexagon" :size="20" /></span>
      </div>
      <span class="eyebrow">PAGE NOT FOUND / 404</span>
      <p class="error-glyph" aria-hidden="true">4<span class="glyph-hex hex-clip"><AppIcon name="hive" :size="52" :stroke-width="1.4" /></span>4</p>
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
  width: min(var(--page-width), calc(100% - 48px)); margin: auto;
  min-height: 62vh; display: grid; place-items: center;
  padding: 56px 0 72px;
}

/* 蜂巢背景 */
.honeycomb {
  position: absolute; inset: 0; display: flex; flex-wrap: wrap;
  align-content: flex-start; gap: 10px; padding: 12px;
  opacity: .5; pointer-events: none;
  mask-image: radial-gradient(ellipse 72% 72% at 50% 46%, transparent 30%, #000 88%);
  -webkit-mask-image: radial-gradient(ellipse 72% 72% at 50% 46%, transparent 30%, #000 88%);
}
.hex-cell { width: 72px; height: 80px; background: var(--bg-tertiary); border: 0; }
.hex-cell.lit { background: var(--accent-dim); }

.not-found-card {
  position: relative; z-index: 1;
  display: flex; flex-direction: column; align-items: center;
  max-width: 640px; width: 100%; padding: 48px 44px 44px;
  border: 1.5px solid var(--text-primary); border-radius: var(--radius-lg);
  background:
    linear-gradient(var(--surface-accent) 1px, transparent 1px),
    linear-gradient(90deg, var(--surface-accent) 1px, transparent 1px),
    var(--bg-card);
  background-size: 26px 26px, 26px 26px, auto;
  box-shadow: var(--shadow-hard);
  text-align: center;
}
.mark-row { position: relative; margin-bottom: 22px; }
.mark-hex {
  position: absolute; right: -20px; bottom: -10px;
  display: grid; place-items: center; width: 38px; height: 43px;
  background: var(--accent); color: var(--button-text);
}
.error-glyph {
  display: flex; align-items: center; gap: clamp(6px, 2vw, 14px);
  margin: 18px 0 0;
  font: 800 clamp(72px, 13vw, 128px)/1 var(--font-mono);
  letter-spacing: -.04em; color: var(--text-primary);
}
.glyph-hex {
  display: grid; place-items: center;
  width: clamp(62px, 11vw, 104px); height: clamp(70px, 12.4vw, 118px);
  background: var(--accent); color: var(--button-text);
}
.not-found h1 { margin: 24px 0 0; font-size: clamp(24px, 4vw, 36px); line-height: 1.3; font-weight: 800; }
.error-copy { max-width: 480px; margin: 14px 0 0; color: var(--text-muted); font-size: 14.5px; line-height: 1.8; }
.error-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 30px; }
.error-actions .btn { min-height: 44px; padding-inline: 20px; }

@media (max-width: 700px) {
  .not-found { width: calc(100% - 32px); min-height: 58vh; padding: 36px 0 52px; }
  .not-found-card { padding: 36px 22px 34px; }
  .hex-cell { width: 52px; height: 58px; }
  .error-actions { width: 100%; flex-direction: column; }
  .error-actions .btn { width: 100%; }
}
</style>
