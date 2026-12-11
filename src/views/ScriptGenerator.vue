<script setup>
import { ref, computed } from 'vue'
import AppIcon from '../components/AppIcon.vue'

// ═══════════ 输入状态 ═══════════

const jarName = ref('paper-26.3.jar')
const memoryGB = ref(8)
const javaVersion = ref(25)
const gcMode = ref('g1')
const useNogui = ref(true)
const copiedType = ref('')

const javaVersions = [
  { value: 25, label: 'Java 25（Paper 26.x 推荐）' },
  { value: 21, label: 'Java 21 LTS（Paper 1.21.x）' },
  { value: 17, label: 'Java 17 LTS（旧版服务端）' }
]

const gcModes = [
  {
    value: 'g1',
    label: 'G1GC（Aikar 参数）',
    desc: '最经过实战验证的 GC 方案，Aikar 参数专为 Minecraft 内存分配模式优化。推荐大多数服务器使用。'
  },
  {
    value: 'zgc',
    label: 'ZGC（分代模式）',
    desc: '更低停顿，适合 12GB+ 大内存服务器。Java 21+ 支持分代模式，Java 23+ 为默认。吞吐略低于 G1GC 但延迟更稳定。'
  },
  {
    value: 'shenandoah',
    label: 'Shenandoah',
    desc: '低停顿收集器，Red Hat 主导开发。与 ZGC 目标类似但实现不同。部分 JDK 发行版可能不包含。'
  }
]

const gcIcons = { g1: 'gauge', zgc: 'rocket', shenandoah: 'sparkles' }

// ═══════════ GC 模式标签 ═══════════

const gcLabel = computed(() => {
  const mode = gcModes.find(m => m.value === gcMode.value)
  return mode ? mode.label : gcMode.value
})

// ═══════════ 参数生成 ═══════════

const memoryFlags = computed(() => [
  `-Xms${memoryGB.value}G`,
  `-Xmx${memoryGB.value}G`
])

const commonFlags = computed(() => [
  '-XX:+AlwaysPreTouch',
  '-XX:+DisableExplicitGC'
])

const gcFlags = computed(() => {
  const f = []
  const large = memoryGB.value >= 12

  if (gcMode.value === 'g1') {
    f.push('-XX:+UseG1GC')
    f.push('-XX:+ParallelRefProcEnabled')
    f.push('-XX:MaxGCPauseMillis=200')
    f.push('-XX:+UnlockExperimentalVMOptions')
    f.push(`-XX:G1NewSizePercent=${large ? 40 : 30}`)
    f.push(`-XX:G1MaxNewSizePercent=${large ? 50 : 40}`)
    f.push(`-XX:G1HeapRegionSize=${large ? '16M' : '8M'}`)
    f.push(`-XX:G1ReservePercent=${large ? 15 : 20}`)
    f.push('-XX:G1HeapWastePercent=5')
    f.push('-XX:G1MixedGCCountTarget=4')
    f.push('-XX:InitiatingHeapOccupancyPercent=15')
    f.push('-XX:G1MixedGCLiveThresholdPercent=90')
    f.push('-XX:G1RSetUpdatingPauseTimePercent=5')
    f.push('-XX:SurvivorRatio=32')
    f.push('-XX:+PerfDisableSharedMem')
    f.push('-XX:MaxTenuringThreshold=1')
    f.push('-Dusing.aikars.flags=https://mcflags.emc.gs')
    f.push('-Daikars.new.flags=true')
  } else if (gcMode.value === 'zgc') {
    f.push('-XX:+UseZGC')
    if (javaVersion.value >= 21 && javaVersion.value <= 22) {
      f.push('-XX:+ZGenerational')
    }
    f.push('-XX:+UnlockExperimentalVMOptions')
    // SoftMaxHeapSize：ZGC 会尽量保持堆在此值以下，超过则提前触发 GC
    // 设为 Xmx 的 75-80% 可以让 ZGC 更早开始回收，减少到达硬上限时的停顿
    f.push(`-XX:SoftMaxHeapSize=${Math.round(memoryGB.value * 0.75)}G`)
    // 分配突增容忍度：值越大越能容忍短暂的分配暴增而不触发 GC
    f.push('-XX:ZAllocationSpikeTolerance=2.0')
    // 并发 GC 线程数：留空则 JVM 自动调优（默认 = CPU 核数的 25%）
    // f.push('-XX:ConcGCThreads=2')
  } else if (gcMode.value === 'shenandoah') {
    f.push('-XX:+UseShenandoahGC')
    f.push('-XX:+UnlockExperimentalVMOptions')
    // 自适应策略：根据实际分配速率动态调整 GC 频率
    f.push('-XX:ShenandoahGCHeuristics=adaptive')
    // 保底 GC 间隔：即使没有内存压力也会定期触发（毫秒），防止长时间不 GC
    f.push('-XX:ShenandoahGuaranteedGCInterval=300000')
    // 内存归还延迟：Shenandoah 会将闲置内存归还给操作系统（毫秒）
    f.push('-XX:ShenandoahUncommitDelay=300000')
  }

  return f
})

const allFlags = computed(() => [
  ...memoryFlags.value,
  ...commonFlags.value,
  ...gcFlags.value
])

// ═══════════ 脚本生成 ═══════════

const jarArg = computed(() => `-jar ${jarName.value || 'server.jar'}`)
const noguiArg = computed(() => useNogui.value ? ' --nogui' : '')

const batScript = computed(() => {
  const lines = [
    '@echo off',
    'title Minecraft Server',
    '',
    `rem ===== JVM 参数（由 MCHive 脚本生成器生成）=====`,
    `rem Java ${javaVersion.value} | GC: ${gcLabel.value} | 内存: ${memoryGB.value} GB`,
    '',
    'java ^',
    ...allFlags.value.map(f => `  ${f} ^`),
    ...(useNogui.value
      ? [`  ${jarArg.value} ^`, '  --nogui']
      : [`  ${jarArg.value}`]),
    '',
    'pause'
  ]
  return lines.join('\n')
})

const shScript = computed(() => {
  const lines = [
    '#!/bin/bash',
    'cd "$(dirname "$0")"',
    '',
    `# ===== JVM 参数（由 MCHive 脚本生成器生成）=====`,
    `# Java ${javaVersion.value} | GC: ${gcLabel.value} | 内存: ${memoryGB.value} GB`,
    '',
    'java \\',
    ...allFlags.value.map(f => `  ${f} \\`),
    ...(useNogui.value
      ? [`  ${jarArg.value} \\`, '  --nogui']
      : [`  ${jarArg.value}`])
  ]
  return lines.join('\n')
})

// ═══════════ 复制功能 ═══════════

async function copyScript(type) {
  const text = type === 'bat' ? batScript.value : shScript.value
  try {
    await navigator.clipboard.writeText(text)
  } catch (err) {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  }
  copiedType.value = type
  setTimeout(() => { copiedType.value = '' }, 1500)
}

// ═══════════ 参数说明数据 ═══════════

const flagExplanations = computed(() => {
  const base = [
    { flag: `-Xms${memoryGB.value}G`, desc: '初始堆内存。设为与 -Xmx 相同可避免运行时扩展' },
    { flag: `-Xmx${memoryGB.value}G`, desc: '最大堆内存。超过此值会触发 OutOfMemoryError' },
    { flag: '-XX:+AlwaysPreTouch', desc: '启动时预先触碰所有内存页，避免运行时缺页中断造成卡顿' },
    { flag: '-XX:+DisableExplicitGC', desc: '禁止插件调用 System.gc() 触发 Full GC' },
  ]

  if (gcMode.value === 'g1') {
    const large = memoryGB.value >= 12
    base.push(
      { flag: '-XX:+UseG1GC', desc: '使用 G1 垃圾回收器（Garbage First）' },
      { flag: '-XX:+ParallelRefProcEnabled', desc: '并行处理引用，减少 Reference 处理时间' },
      { flag: '-XX:MaxGCPauseMillis=200', desc: 'GC 停顿目标 200 毫秒' },
      { flag: `-XX:G1NewSizePercent=${large ? 40 : 30}`, desc: `新生代最小占比（${large ? '大堆模式' : '标准模式'}）` },
      { flag: `-XX:G1MaxNewSizePercent=${large ? 50 : 40}`, desc: `新生代最大占比` },
      { flag: `-XX:G1HeapRegionSize=${large ? '16M' : '8M'}`, desc: `G1 区域大小（${large ? '大堆用 16M 减少区域数量' : '标准 8M'}）` },
      { flag: `-XX:G1ReservePercent=${large ? 15 : 20}`, desc: '预留堆空间，防止晋升失败（to-space exhaustion）' },
      { flag: '-XX:G1MixedGCLiveThresholdPercent=90', desc: '存活对象超过 90% 的区域不参与 Mixed GC' },
      { flag: '-XX:InitiatingHeapOccupancyPercent=15', desc: '堆占用达 15% 时启动并发标记' },
      { flag: '-XX:MaxTenuringThreshold=1', desc: '对象存活 1 次 GC 后晋升老年代（MC 对象要么很快死亡要么长期存活）' },
      { flag: '-XX:+PerfDisableSharedMem', desc: '禁用共享内存性能数据（避免磁盘 I/O 开销）' },
    )
  } else if (gcMode.value === 'zgc') {
    base.push(
      { flag: '-XX:+UseZGC', desc: '使用 ZGC 垃圾回收器（低停顿，着色指针）' },
      { flag: '-XX:+ZGenerational', desc: '启用分代 ZGC（Java 21-22 需显式开启，Java 23+ 为默认）' },
    )
  } else if (gcMode.value === 'shenandoah') {
    base.push(
      { flag: '-XX:+UseShenandoahGC', desc: '使用 Shenandoah 垃圾回收器（低停顿，Brooks 转发指针）' },
    )
  }

  return base
})
</script>

<template>
  <div class="script-generator">
    <!-- 头部 -->
    <header class="sg-header">
      <div class="header-grid" aria-hidden="true"></div>
      <div class="sg-header-main">
        <span class="sg-tile"><AppIcon name="terminal" :size="34" :stroke-width="1.7" /></span>
        <div class="sg-header-text">
          <span class="eyebrow">Tool / JVM Startup Script</span>
          <h1>JVM 启动脚本生成器</h1>
          <p>根据你的 Java 版本、内存大小和 GC 模式，自动生成 Windows 与 Linux 的优化启动脚本。所有参数均经官方文档核实。</p>
          <div class="sg-summary" aria-label="当前配置摘要">
            <span><AppIcon name="coffee" :size="13" />Java {{ javaVersion }}</span>
            <span><AppIcon name="database" :size="13" />{{ memoryGB }} GB 内存</span>
            <span><AppIcon :name="gcIcons[gcMode]" :size="13" />{{ gcLabel }}</span>
            <span><AppIcon name="file" :size="13" />{{ jarName || 'server.jar' }}</span>
          </div>
        </div>
      </div>
    </header>

    <div class="sg-layout">
      <!-- ═══ 配置面板 ═══ -->
      <section class="sg-form" aria-label="配置选项">
        <h2><span class="icon-tile sg-h2-tile"><AppIcon name="sliders" :size="17" /></span>配置</h2>

        <!-- JAR 文件名 -->
        <div class="sg-field">
          <label for="sg-jar"><AppIcon name="file" :size="14" />JAR 文件名</label>
          <input id="sg-jar" type="text" v-model="jarName" placeholder="server.jar" spellcheck="false" />
          <small>你下载的服务端 jar 文件名</small>
        </div>

        <!-- 内存 -->
        <div class="sg-field">
          <label for="sg-mem"><AppIcon name="database" :size="14" />内存分配</label>
          <div class="sg-mem-row">
            <input id="sg-mem" type="range" v-model.number="memoryGB" min="2" max="32" step="1" />
            <output class="sg-mem-value">{{ memoryGB }}<small>GB</small></output>
          </div>
          <div class="sg-mem-scale" aria-hidden="true"><span>2G</span><span>12G</span><span>32G</span></div>
          <small>建议：10 人以内 4-6 GB，10-30 人 8-12 GB，30+ 人 12-16 GB</small>
        </div>

        <!-- Java 版本 -->
        <div class="sg-field">
          <label for="sg-java"><AppIcon name="coffee" :size="14" />Java 版本</label>
          <div class="sg-select-wrap">
            <select id="sg-java" v-model.number="javaVersion">
              <option v-for="jv in javaVersions" :key="jv.value" :value="jv.value">{{ jv.label }}</option>
            </select>
            <AppIcon name="chevron-down" :size="16" class="sg-select-chevron" />
          </div>
          <small>Paper 26.x 需要 Java 25+；1.21.x 需要 Java 21+</small>
        </div>

        <!-- GC 模式 -->
        <div class="sg-field">
          <label><AppIcon name="gauge" :size="14" />GC 模式</label>
          <div class="sg-gc-options" role="radiogroup" aria-label="GC 模式">
            <label v-for="mode in gcModes" :key="mode.value" class="sg-gc-option" :class="{ selected: gcMode === mode.value }">
              <input type="radio" v-model="gcMode" :value="mode.value" name="gc-mode" />
              <span class="sg-gc-icon"><AppIcon :name="gcIcons[mode.value]" :size="19" /></span>
              <span class="sg-gc-text">
                <b>{{ mode.label }}</b>
                <small>{{ mode.desc }}</small>
              </span>
              <span class="sg-gc-check" aria-hidden="true"><AppIcon name="check" :size="13" /></span>
            </label>
          </div>
        </div>

        <!-- nogui -->
        <div class="sg-field sg-nogui">
          <label class="sg-checkbox">
            <input type="checkbox" v-model="useNogui" />
            <span class="sg-check-box" aria-hidden="true"><AppIcon name="check" :size="13" /></span>
            <span class="sg-checkbox-text">
              <b><AppIcon name="terminal" :size="14" />添加 <code>--nogui</code> 参数</b>
              <small>不启动图形界面，服务器 / 面板环境推荐勾选</small>
            </span>
          </label>
        </div>
      </section>

      <!-- ═══ 输出面板 ═══ -->
      <section class="sg-output" aria-label="生成的脚本">
        <!-- Windows -->
        <div class="sg-script-block">
          <div class="sg-script-head">
            <span class="sg-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="sg-script-title"><AppIcon name="grid" :size="15" />Windows · start.bat</span>
            <button class="sg-copy-btn" :class="{ copied: copiedType === 'bat' }" @click="copyScript('bat')" type="button">
              <AppIcon :name="copiedType === 'bat' ? 'check' : 'copy'" :size="13" />{{ copiedType === 'bat' ? '已复制' : '复制' }}
            </button>
          </div>
          <pre class="sg-code"><code>{{ batScript }}</code></pre>
        </div>

        <!-- Linux -->
        <div class="sg-script-block">
          <div class="sg-script-head">
            <span class="sg-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="sg-script-title"><AppIcon name="terminal" :size="15" />Linux · start.sh</span>
            <button class="sg-copy-btn" :class="{ copied: copiedType === 'sh' }" @click="copyScript('sh')" type="button">
              <AppIcon :name="copiedType === 'sh' ? 'check' : 'copy'" :size="13" />{{ copiedType === 'sh' ? '已复制' : '复制' }}
            </button>
          </div>
          <pre class="sg-code"><code>{{ shScript }}</code></pre>
        </div>
      </section>
    </div>

    <!-- ═══ 参数说明 ═══ -->
    <section class="sg-explanations" aria-label="参数说明">
      <h2><span class="icon-tile sg-h2-tile"><AppIcon name="book-open" :size="17" /></span>参数说明</h2>
      <p>下面列出当前配置生成的每个参数及其含义。了解它们的作用有助于你根据服务器实际情况微调。</p>

      <div class="sg-flag-table">
        <div v-for="item in flagExplanations" :key="item.flag" class="sg-flag-row">
          <code class="sg-flag-name">{{ item.flag }}</code>
          <span class="sg-flag-desc">{{ item.desc }}</span>
        </div>
      </div>

      <div class="sg-notes">
        <h3><AppIcon name="info" :size="16" />使用提示</h3>
        <ul>
          <li><b>-Xms 与 -Xmx 设为相同值</b>可避免运行时堆扩展造成的卡顿</li>
          <li>改完参数后需要<b>重启服务器</b>才能生效（JVM 参数只在启动时读取）</li>
          <li>使用 ZGC 时，<b>Java 23+ 默认启用分代模式</b>，无需额外添加 <code>-XX:+ZGenerational</code></li>
          <li>Shenandoah 在 <b>Oracle JDK 中不可用</b>，需要使用 OpenJDK 或 Temurin 等发行版</li>
        </ul>
      </div>
    </section>
  </div>
</template>

<style scoped>
.script-generator {
  width: min(var(--page-width), calc(100% - 48px));
  margin: 0 auto;
  padding: 28px 0 64px;
  min-width: 0;
}

/* ---------- 头部 ---------- */
.sg-header {
  position: relative; overflow: hidden;
  margin-bottom: 26px; padding: 30px;
  background: var(--hero-bg); color: var(--hero-text);
  border: 1.5px solid var(--text-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-hard);
}
.sg-header::before {
  content: ''; position: absolute; inset: 0 auto 0 0; width: 8px;
  background: repeating-linear-gradient(180deg, var(--accent) 0 16px, var(--accent-2) 16px 32px);
}
.header-grid {
  position: absolute; inset: 0; pointer-events: none;
  background:
    radial-gradient(circle at 1px 1px, var(--hero-grid) 1px, transparent 0) 0 0 / 24px 24px,
    linear-gradient(115deg, transparent 55%, rgba(245,158,11,.14) 100%);
  -webkit-mask-image: linear-gradient(100deg, transparent 40%, #000 100%);
  mask-image: linear-gradient(100deg, transparent 40%, #000 100%);
}
.sg-header-main { position: relative; display: flex; gap: 24px; align-items: flex-start; min-width: 0; }
.sg-tile {
  flex: none; width: 76px; height: 76px; display: grid; place-items: center;
  background: var(--accent); color: var(--button-text);
  border: 1.5px solid #000; border-radius: 18px;
  box-shadow: 3px 3px 0 rgba(0,0,0,.85);
}
.sg-header-text { min-width: 0; }
.sg-header .eyebrow { color: #fbbf24; }
.sg-header h1 {
  margin: 8px 0; font-size: clamp(26px, 3.8vw, 38px); font-weight: 800;
  line-height: 1.2; letter-spacing: -.02em; color: var(--hero-text);
}
.sg-header p { max-width: 680px; margin: 0; color: #d6cbb8; font-size: var(--fs-body); line-height: 1.75; }
.sg-summary { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; }
.sg-summary span {
  display: inline-flex; align-items: center; gap: 7px; max-width: 100%;
  padding: 6px 13px; border: 1.5px solid rgba(251,191,36,.45); border-radius: var(--radius-full);
  background: rgba(251,191,36,.1); color: #fde68a;
  font-size: 12px; font-weight: 700; overflow-wrap: anywhere;
}

/* ---------- 布局 ---------- */
.sg-layout { display: grid; grid-template-columns: 360px minmax(0, 1fr); gap: 24px; align-items: start; }
.sg-h2-tile { width: 36px; height: 36px; border-radius: 10px; border: 1.5px solid var(--text-primary); box-shadow: 2px 2px 0 var(--text-primary); }

/* ---------- 表单 ---------- */
.sg-form {
  padding: 24px;
  background: var(--bg-card);
  border: 1.5px solid var(--text-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-hard);
}
.sg-form h2, .sg-explanations h2 {
  display: flex; align-items: center; gap: 12px;
  margin: 0 0 20px; font-size: 17px; font-weight: 800; color: var(--text-primary);
}
.sg-field { margin-bottom: 22px; }
.sg-field:last-child { margin-bottom: 0; }
.sg-field > label {
  display: flex; align-items: center; gap: 7px;
  margin-bottom: 9px; color: var(--text-primary); font-size: 13px; font-weight: 750;
}
.sg-field > label .app-icon { color: var(--accent-strong); }
.sg-field input[type="text"], .sg-field select {
  width: 100%; min-height: 44px; padding: 10px 14px;
  border: 1.5px solid var(--border-strong); border-radius: var(--radius-sm);
  background: var(--bg-secondary); color: var(--text-primary);
  font-size: 13.5px; outline: none;
  transition: border-color .16s, box-shadow .16s;
}
.sg-field input[type="text"] { font-family: var(--font-mono); }
.sg-field input[type="text"]:focus, .sg-field select:focus {
  border-color: var(--text-primary); box-shadow: 3px 3px 0 var(--accent);
}
.sg-field small { display: block; margin-top: 7px; color: var(--text-muted); font-size: 11.5px; line-height: 1.6; }
.sg-select-wrap { position: relative; }
.sg-select-wrap select { appearance: none; -webkit-appearance: none; padding-right: 42px; cursor: pointer; }
.sg-select-chevron { position: absolute; right: 14px; top: 50%; transform: translateY(-50%); color: var(--text-muted); pointer-events: none; }

/* 内存滑块 */
.sg-mem-row { display: flex; align-items: center; gap: 14px; }
.sg-mem-row input[type="range"] {
  flex: 1; min-width: 0; height: 8px; appearance: none; -webkit-appearance: none;
  border: 1.5px solid var(--text-primary); border-radius: var(--radius-full);
  background: linear-gradient(90deg, var(--accent-2), var(--accent));
  cursor: pointer;
}
.sg-mem-row input[type="range"]::-webkit-slider-thumb {
  appearance: none; -webkit-appearance: none;
  width: 24px; height: 24px; border-radius: 8px;
  background: var(--bg-card); border: 2px solid var(--text-primary);
  box-shadow: 2px 2px 0 var(--text-primary); cursor: grab;
}
.sg-mem-row input[type="range"]::-moz-range-thumb {
  width: 20px; height: 20px; border-radius: 8px;
  background: var(--bg-card); border: 2px solid var(--text-primary);
  box-shadow: 2px 2px 0 var(--text-primary); cursor: grab;
}
.sg-mem-value {
  flex: none; min-width: 74px; padding: 7px 10px; text-align: center;
  background: var(--accent-dim); border: 1.5px solid var(--accent); border-radius: var(--radius-sm);
  font: 800 17px var(--font-mono); color: var(--accent-strong);
}
.sg-mem-value small { display: inline; margin: 0 0 0 3px; font-size: 10px; color: var(--accent-strong); }
.sg-mem-scale { display: flex; justify-content: space-between; margin-top: 6px; font: 700 10px var(--font-mono); color: var(--text-muted); }

/* GC 选项卡 */
.sg-gc-options { display: flex; flex-direction: column; gap: 10px; }
.sg-gc-option {
  position: relative; display: flex; align-items: flex-start; gap: 13px;
  padding: 15px; cursor: pointer;
  background: var(--bg-secondary);
  border: 1.5px solid var(--border-strong); border-radius: var(--radius);
  transition: all .16s var(--ease-standard);
}
.sg-gc-option:hover { border-color: var(--text-primary); transform: translate(-1px,-1px); box-shadow: 3px 3px 0 var(--border-strong); }
.sg-gc-option.selected {
  border-color: var(--text-primary); background: var(--accent-dim);
  box-shadow: 3px 3px 0 var(--accent);
}
.sg-gc-option input { position: absolute; opacity: 0; pointer-events: none; }
.sg-gc-option:focus-within { outline: 2px solid var(--accent); outline-offset: 2px; }
.sg-gc-icon {
  flex: none; width: 42px; height: 42px; display: grid; place-items: center;
  border: 1.5px solid var(--border-strong); border-radius: 12px;
  background: var(--bg-card); color: var(--text-muted);
  transition: all .16s;
}
.sg-gc-option.selected .sg-gc-icon {
  background: var(--accent); border-color: var(--text-primary); color: var(--button-text);
  box-shadow: 2px 2px 0 var(--text-primary);
}
.sg-gc-text { flex: 1; min-width: 0; }
.sg-gc-text b { display: block; color: var(--text-primary); font-size: 13.5px; }
.sg-gc-text small { display: block; margin-top: 4px; color: var(--text-muted); font-size: 11.5px; line-height: 1.65; }
.sg-gc-check {
  flex: none; width: 22px; height: 22px; display: grid; place-items: center;
  border: 1.5px solid var(--border-strong); border-radius: 50%;
  color: transparent; transition: all .16s;
}
.sg-gc-option.selected .sg-gc-check { background: var(--accent-2); border-color: var(--text-primary); color: #fff; }

/* nogui 开关卡 */
.sg-nogui {
  padding: 15px;
  background: var(--surface-accent);
  border: 1.5px dashed var(--border-strong); border-radius: var(--radius);
}
.sg-checkbox { display: flex; align-items: flex-start; gap: 12px; cursor: pointer; }
.sg-checkbox input { position: absolute; opacity: 0; pointer-events: none; }
.sg-checkbox:focus-within { outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 6px; }
.sg-check-box {
  flex: none; width: 24px; height: 24px; margin-top: 1px; display: grid; place-items: center;
  border: 1.5px solid var(--border-strong); border-radius: 7px;
  background: var(--bg-card); color: transparent; transition: all .16s;
}
.sg-checkbox input:checked + .sg-check-box {
  background: var(--accent); border-color: var(--text-primary); color: var(--button-text);
  box-shadow: 2px 2px 0 var(--text-primary);
}
.sg-checkbox-text { min-width: 0; }
.sg-checkbox-text b { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; color: var(--text-primary); font-size: 13.5px; }
.sg-checkbox-text b .app-icon { color: var(--accent-strong); }
.sg-checkbox-text small { display: block; margin-top: 4px; }
.sg-checkbox code, .sg-notes code {
  padding: 2px 7px; border: 1px solid var(--border); border-radius: 6px;
  background: var(--bg-tertiary); color: var(--accent-strong); font: 11.5px var(--font-mono);
}

/* ---------- 脚本输出（深色控制台） ---------- */
.sg-output { display: flex; flex-direction: column; gap: 18px; min-width: 0; }
.sg-script-block {
  overflow: hidden; min-width: 0;
  background: #1c1917;
  border: 1.5px solid var(--text-primary); border-radius: var(--radius);
  box-shadow: var(--shadow-hard);
}
.sg-script-head {
  display: flex; align-items: center; gap: 12px;
  padding: 11px 14px;
  background: #292219; border-bottom: 1px solid #37302a;
}
.sg-dots { display: inline-flex; gap: 6px; flex: none; }
.sg-dots i { width: 10px; height: 10px; border-radius: 3px; background: #52463a; }
.sg-dots i:first-child { background: var(--accent); }
.sg-dots i:nth-child(2) { background: var(--accent-2); }
.sg-script-title {
  display: inline-flex; align-items: center; gap: 8px; min-width: 0;
  color: #fde68a; font: 700 12px var(--font-mono); letter-spacing: .04em;
  overflow-wrap: anywhere;
}
.sg-copy-btn {
  margin-left: auto; flex: none;
  display: inline-flex; align-items: center; gap: 6px;
  min-height: 32px; padding: 5px 13px;
  border: 1.5px solid #52463a; border-radius: var(--radius-sm);
  background: transparent; color: #fbbf24;
  font-size: 12px; font-weight: 700; cursor: pointer;
  transition: all .15s;
}
.sg-copy-btn:hover { border-color: var(--accent); background: rgba(245,158,11,.14); }
.sg-copy-btn.copied { border-color: var(--accent-2); color: #a3e635; background: rgba(163,230,53,.12); }
.sg-code { margin: 0; padding: 16px 18px; overflow-x: auto; }
.sg-code code { font: 12.5px/1.75 var(--font-mono); color: #fde68a; white-space: pre; }

/* ---------- 参数说明 ---------- */
.sg-explanations {
  margin-top: 28px; padding: 26px;
  background: var(--bg-card);
  border: 1.5px solid var(--border-strong); border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
}
.sg-explanations > p { margin: -8px 0 20px; color: var(--text-muted); font-size: 13px; line-height: 1.75; }
.sg-flag-table { display: flex; flex-direction: column; gap: 8px; }
.sg-flag-row {
  display: grid; grid-template-columns: minmax(0, 320px) minmax(0, 1fr); gap: 16px; align-items: center;
  padding: 10px 14px;
  background: var(--bg-secondary);
  border: 1px solid var(--border); border-left: 4px solid var(--accent);
  border-radius: var(--radius-sm);
  transition: all .15s;
}
.sg-flag-row:hover { border-color: var(--border-strong); border-left-color: var(--accent); background: var(--surface-accent); }
.sg-flag-name { font: 700 12px var(--font-mono); color: var(--accent-strong); overflow-wrap: anywhere; }
.sg-flag-desc { color: var(--text-secondary); font-size: 12.5px; line-height: 1.65; }
.sg-notes {
  margin-top: 22px; padding: 18px 20px;
  background: var(--warning-dim);
  border: 1.5px solid var(--border-strong); border-left: 5px solid var(--warning);
  border-radius: var(--radius);
}
.sg-notes h3 { display: flex; align-items: center; gap: 8px; margin: 0 0 10px; font-size: 14px; font-weight: 750; color: var(--text-primary); }
.sg-notes h3 .app-icon { color: var(--warning); }
.sg-notes ul { margin: 0; padding-left: 20px; color: var(--text-secondary); font-size: 12.5px; line-height: 1.95; }
.sg-notes li::marker { color: var(--accent); font-weight: 700; }

@media (max-width: 900px) {
  .sg-layout { grid-template-columns: minmax(0, 1fr); }
  .sg-form { box-shadow: 3px 3px 0 var(--text-primary); }
}
@media (max-width: 640px) {
  .script-generator { width: calc(100% - 32px); padding: 18px 0 48px; }
  .sg-header { padding: 22px 18px 22px 24px; }
  .sg-header-main { flex-direction: column; gap: 18px; }
  .sg-tile { width: 62px; height: 62px; border-radius: 15px; }
  .sg-form, .sg-explanations { padding: 20px 18px; }
  .sg-flag-row { grid-template-columns: minmax(0, 1fr); gap: 5px; }
  .sg-dots { display: none; }
}
</style>
