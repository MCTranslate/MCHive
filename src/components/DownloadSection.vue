<script setup>
import { ref } from 'vue'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  downloads: {
    type: Array,
    default: () => []
  },
  pluginId: String,
  pluginName: String
})

const downloading = ref(null)

function handleDownload(item, index) {
  downloading.value = index
  setTimeout(function() {
    downloading.value = null
  }, 1500)
}

function downloadHref(path) {
  return import.meta.env.BASE_URL + String(path || '').replace(/^\/+/, '')
}

function downloadName(item) {
  return item.name || String(item.path || '').split('/').pop() || 'download'
}
</script>

<template>
  <footer class="download-section" v-if="downloads && downloads.length > 0">
    <div class="download-head">
      <div>
        <span class="eyebrow">Downloads</span>
        <h3 class="download-title">可用文件</h3>
      </div>
      <span class="download-count"><AppIcon name="folder" :size="14" />{{ downloads.length }} 个文件</span>
    </div>
    <div class="download-list">
      <div
        v-for="(item, index) in downloads"
        :key="index"
        class="download-item"
      >
        <div class="download-info">
          <span class="icon-tile download-icon"><AppIcon name="file" :size="20" /></span>
          <div class="download-text">
            <span class="download-name">{{ item.name }}</span>
            <span class="download-desc" v-if="item.description">{{ item.description }}</span>
            <span class="download-path" v-if="item.path">{{ item.path }}</span>
          </div>
        </div>
        <a
          class="btn btn-tonal download-btn"
          :class="{ loading: downloading === index }"
          :href="downloadHref(item.path)"
          :download="downloadName(item)"
          @click="handleDownload(item, index)"
        >
          <AppIcon v-if="downloading !== index" name="download" :size="15" />
          <AppIcon v-else name="refresh" :size="15" class="spin" />
          <span>{{ downloading === index ? '下载中…' : '下载' }}</span>
        </a>
      </div>
    </div>

    <div class="download-tip">
      <AppIcon name="info" :size="17" class="tip-icon" />
      <p>下载后请将文件放入插件对应目录（通常是 <code>plugins/{{ pluginName }}/</code> 或 <code>plugins/{{ pluginId }}/</code>），然后重启服务器即可生效。</p>
    </div>
  </footer>

  <footer class="download-section empty" v-else>
    <div class="empty-download">
      <span class="icon-tile download-icon is-empty"><AppIcon name="folder" :size="20" /></span>
      <div>
        <p>暂无可下载文件</p>
        <span class="note">可在上方的 Lang / Config 标签页中直接复制内容使用</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.download-section{margin-top:48px;padding-top:30px;border-top:1px solid var(--md-outline-variant);max-width:var(--measure-plugin);min-width:0;color:var(--md-on-surface)}
.download-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:18px}
.download-section .eyebrow{color:var(--md-primary);font-size:12px;font-weight:600;letter-spacing:.14em}
.download-section .eyebrow::before{background:var(--md-primary)}
.download-title{margin:6px 0 0;font-size:21px;font-weight:600;color:var(--md-on-surface)}
.download-count{display:inline-flex;align-items:center;gap:7px;flex:none;padding:6px 12px;border:1px solid var(--md-outline-variant);border-radius:var(--md-shape-sm);background:var(--md-surface-container-lowest);color:var(--md-on-surface-variant);font-size:12px;font-weight:600}
.download-count .app-icon{color:var(--md-primary)}
.download-list{display:flex;flex-direction:column;gap:12px}
/* 文件行：elevated 卡 */
.download-item{display:flex;align-items:center;justify-content:space-between;gap:16px;min-width:0;padding:16px 18px;background:var(--md-surface-container-low);border-radius:var(--md-shape-lg);box-shadow:var(--md-elevation-1);transition:transform .25s var(--md-motion-emphasized),box-shadow .25s var(--md-motion-emphasized)}
.download-item:hover{transform:translateY(-2px);box-shadow:var(--md-elevation-2)}
.download-info{display:flex;align-items:center;gap:14px;min-width:0}
.download-section .download-icon{display:grid;place-items:center;flex:none;width:44px;height:44px;border-radius:var(--md-shape-md);background:var(--md-primary-container);color:var(--md-on-primary-container)}
.download-section .download-icon.is-empty{background:var(--md-surface-container-high);color:var(--md-on-surface-variant)}
.download-text{display:flex;flex-direction:column;gap:2px;min-width:0}
.download-name{font-size:14.5px;font-weight:650;color:var(--md-on-surface);overflow-wrap:anywhere}
.download-desc{font-size:12.5px;color:var(--md-on-surface-variant);line-height:1.6;overflow-wrap:anywhere}
.download-path{font:11px var(--font-mono);color:var(--md-primary);overflow-wrap:anywhere}
/* 下载按钮：tonal */
.download-btn{flex:none;background:var(--md-secondary-container);color:var(--md-on-secondary-container);border-color:transparent;box-shadow:none}
.download-btn:hover{box-shadow:var(--md-elevation-1)}
.download-btn.loading{opacity:.65;pointer-events:none}
.spin{animation:spin .9s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
/* 提示 callout：secondary tonal 容器 */
.download-tip{display:flex;gap:12px;align-items:flex-start;margin-top:16px;padding:16px 18px;background:var(--md-secondary-container);color:var(--md-on-secondary-container);border-radius:var(--md-shape-md);font-size:12.5px;line-height:1.8}
.tip-icon{flex:none;margin-top:2px;color:var(--md-on-secondary-container)}
.download-tip p{margin:0;min-width:0;overflow-wrap:anywhere}
.download-tip code{padding:2px 8px;border-radius:var(--md-shape-xs);background:var(--md-surface-container-lowest);color:var(--md-primary);font:11.5px var(--font-mono);overflow-wrap:anywhere}
.empty-download{display:flex;align-items:center;gap:15px;padding:20px 22px;color:var(--md-on-surface-variant);background:var(--md-surface-container-low);border:1px dashed var(--md-outline);border-radius:var(--md-shape-lg)}
.empty-download p{margin:0 0 3px;font-size:14.5px;font-weight:650;color:var(--md-on-surface)}
.empty-download .note{font-size:12.5px}
@media(max-width:560px){
 .download-item{align-items:flex-start;flex-direction:column}
 .download-btn{width:100%}
 .download-head{align-items:flex-start;flex-direction:column}
}
@media(prefers-reduced-motion:reduce){
 .download-item{transition:none}
 .download-item:hover{transform:none}
 .spin{animation:none}
}
</style>
