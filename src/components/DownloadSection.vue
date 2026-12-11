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
          class="btn btn-primary download-btn"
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
.download-section {
  margin-top: 44px; padding-top: 28px;
  border-top: 2px dashed var(--border-strong);
  max-width: var(--measure-plugin); min-width: 0;
}
.download-head {
  display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 18px;
}
.download-title { margin: 6px 0 0; font-size: 20px; font-weight: 800; color: var(--text-primary); }
.download-count {
  display: inline-flex; align-items: center; gap: 7px; flex: none;
  padding: 6px 13px; border: 1.5px solid var(--border-strong); border-radius: var(--radius-full);
  background: var(--bg-card); color: var(--text-secondary);
  font: 700 11.5px var(--font-mono);
}
.download-list { display: flex; flex-direction: column; gap: 12px; }
.download-item {
  display: flex; align-items: center; justify-content: space-between; gap: 16px; min-width: 0;
  padding: 16px 18px;
  background: var(--bg-card);
  border: 1.5px solid var(--border); border-radius: var(--radius);
  transition: all .18s var(--ease-standard);
}
.download-item:hover {
  border-color: var(--text-primary);
  box-shadow: 3px 3px 0 var(--accent);
  transform: translate(-1px,-1px);
}
.download-info { display: flex; align-items: center; gap: 14px; min-width: 0; }
.download-icon {
  width: 48px; height: 48px; border-radius: 13px;
  border: 1.5px solid var(--text-primary);
  box-shadow: 2px 2px 0 var(--text-primary);
}
.download-icon.is-empty { border-style: dashed; box-shadow: none; background: var(--bg-tertiary); color: var(--text-muted); }
.download-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.download-name { font-size: 14.5px; font-weight: 700; color: var(--text-primary); overflow-wrap: anywhere; }
.download-desc { font-size: 12.5px; color: var(--text-muted); line-height: 1.6; overflow-wrap: anywhere; }
.download-path { font: 11px var(--font-mono); color: var(--accent-strong); overflow-wrap: anywhere; }
.download-btn { flex: none; }
.download-btn.loading { opacity: .65; pointer-events: none; }
.spin { animation: spin .9s linear infinite; }
.download-tip {
  display: flex; gap: 12px; align-items: flex-start;
  margin-top: 16px; padding: 16px 18px;
  background: var(--info-dim);
  border: 1.5px solid var(--border-strong); border-left: 5px solid var(--info);
  border-radius: var(--radius);
  font-size: 12.5px; color: var(--text-secondary); line-height: 1.75;
}
.tip-icon { flex: none; margin-top: 2px; color: var(--info); }
.download-tip p { margin: 0; min-width: 0; overflow-wrap: anywhere; }
.download-tip code {
  padding: 2px 7px; border: 1px solid var(--border); border-radius: 6px;
  background: var(--bg-card); color: var(--accent-strong);
  font: 11.5px var(--font-mono); overflow-wrap: anywhere;
}
.empty-download {
  display: flex; align-items: center; gap: 16px;
  padding: 22px; color: var(--text-muted);
  background: var(--bg-card);
  border: 1.5px dashed var(--border-strong); border-radius: var(--radius);
}
.empty-download p { margin: 0 0 3px; font-size: 14.5px; font-weight: 700; color: var(--text-secondary); }
.empty-download .note { font-size: 12.5px; }
@media (max-width: 560px) {
  .download-item { align-items: flex-start; flex-direction: column; }
  .download-btn { width: 100%; }
  .download-head { align-items: flex-start; flex-direction: column; }
}
</style>
