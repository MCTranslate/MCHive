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
      <div class="sg-header-main">
        <span class="sg-tile"><AppIcon name="terminal" :size="27" :stroke-width="1.7" /></span>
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
            <input id="sg-mem" type="range" v-model.number="memoryGB" min="2" max="32" step="1" :style="{ '--fill': ((memoryGB - 2) / 30 * 100) + '%' }" />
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
.script-generator{width:min(var(--page-width),calc(100% - 2 * var(--gutter)));margin:0 auto;padding:var(--page-top) 0 72px;min-width:0;color:var(--md-on-surface)}
.script-generator .eyebrow{color:var(--md-primary);font-size:12px;font-weight:600;letter-spacing:.14em}
.script-generator .eyebrow::before{background:var(--md-primary)}
.script-generator .icon-tile{display:grid;place-items:center;flex:none;border-radius:var(--md-shape-md);background:var(--md-primary-container);color:var(--md-on-primary-container)}
/* 页头：tonal 容器 + headline + assist chips 摘要 */
.sg-header{margin-bottom:24px;padding:32px;border-radius:var(--md-shape-xl);background:var(--md-surface-container-low)}
.sg-header-main{display:flex;gap:22px;align-items:flex-start;min-width:0}
.sg-tile{flex:none;width:60px;height:60px;display:grid;place-items:center;border-radius:var(--md-shape-lg);background:var(--md-primary);color:var(--md-on-primary)}
.sg-header-text{min-width:0}
.sg-header h1{margin:8px 0 8px;font-size:clamp(28px,3.8vw,36px);font-weight:500;line-height:1.25;color:var(--md-on-surface)}
.sg-header p{max-width:660px;margin:0;color:var(--md-on-surface-variant);font-size:var(--fs-body);line-height:1.8}
.sg-summary{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
.sg-summary span{display:inline-flex;align-items:center;gap:7px;max-width:100%;min-height:32px;padding:5px 14px;border:1px solid var(--md-outline-variant);border-radius:var(--md-shape-sm);background:var(--md-surface-container-lowest);color:var(--md-on-surface-variant);font-size:12.5px;font-weight:600;overflow-wrap:anywhere}
.sg-summary .app-icon{color:var(--md-primary)}
/* 布局：表单 elevated 面板 / 说明 outlined 面板 */
.sg-layout{display:grid;grid-template-columns:356px minmax(0,1fr);gap:20px;align-items:start}
.sg-h2-tile{width:36px;height:36px}
.sg-form{padding:24px;background:var(--md-surface-container-low);border-radius:var(--md-shape-lg);box-shadow:var(--md-elevation-1)}
.sg-form h2,.sg-explanations h2{display:flex;align-items:center;gap:12px;margin:0 0 22px;font-size:17px;font-weight:600;color:var(--md-on-surface)}
.sg-field{margin-bottom:24px}
.sg-field:last-child{margin-bottom:0}
.sg-field>label{display:flex;align-items:center;gap:7px;margin-bottom:9px;color:var(--md-on-surface);font-size:13px;font-weight:600;letter-spacing:.01em}
.sg-field>label .app-icon{color:var(--md-primary)}
.sg-field:focus-within>label{color:var(--md-primary)}
/* Material outlined text field：outline 描边，focus primary 2px */
.sg-field input[type="text"],.sg-field select{width:100%;min-height:52px;padding:13px 16px;border:1px solid var(--md-outline);border-radius:var(--md-shape-xs);background:transparent;color:var(--md-on-surface);font-size:14px;outline:none;transition:border-color .15s var(--md-motion-emphasized),box-shadow .15s var(--md-motion-emphasized)}
.sg-field input[type="text"]{font-family:var(--font-mono)}
.sg-field input[type="text"]::placeholder{color:var(--md-on-surface-variant)}
.sg-field input[type="text"]:hover,.sg-field select:hover{border-color:var(--md-on-surface)}
.sg-field input[type="text"]:focus,.sg-field select:focus{border-color:var(--md-primary);box-shadow:inset 0 0 0 1px var(--md-primary)}
.sg-field small{display:block;margin-top:7px;color:var(--md-on-surface-variant);font-size:11.5px;line-height:1.65}
.sg-select-wrap{position:relative}
.sg-select-wrap select{appearance:none;-webkit-appearance:none;padding-right:44px;cursor:pointer}
.sg-select-chevron{position:absolute;right:14px;top:50%;transform:translateY(-50%);color:var(--md-on-surface-variant);pointer-events:none}
/* Material slider：primary 激活轨道 + 拇指 */
.sg-mem-row{display:flex;align-items:center;gap:14px}
.sg-mem-row input[type="range"]{flex:1;min-width:0;height:4px;appearance:none;-webkit-appearance:none;border:0;border-radius:var(--md-shape-full);background:linear-gradient(90deg,var(--md-primary) var(--fill,20%),var(--md-surface-container-highest) var(--fill,20%));cursor:pointer}
.sg-mem-row input[type="range"]::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:20px;height:20px;border-radius:var(--md-shape-full);background:var(--md-primary);border:none;box-shadow:var(--md-elevation-1);cursor:grab}
.sg-mem-row input[type="range"]::-moz-range-thumb{width:20px;height:20px;border-radius:var(--md-shape-full);background:var(--md-primary);border:none;box-shadow:var(--md-elevation-1);cursor:grab}
.sg-mem-row input[type="range"]::-moz-range-progress{height:4px;border-radius:var(--md-shape-full);background:var(--md-primary)}
.sg-mem-row input[type="range"]:focus-visible{outline:2px solid var(--md-primary);outline-offset:6px}
.sg-mem-value{flex:none;min-width:72px;padding:7px 12px;text-align:center;background:var(--md-secondary-container);border-radius:var(--md-shape-full);font:700 16px var(--font-mono);color:var(--md-on-secondary-container)}
.sg-mem-value small{display:inline;margin:0 0 0 3px;font-size:10px;color:var(--md-on-secondary-container)}
.sg-mem-scale{display:flex;justify-content:space-between;margin-top:6px;font:600 10px var(--font-mono);color:var(--md-on-surface-variant)}
/* GC 单选卡：outlined，选中 secondary-container */
.sg-gc-options{display:flex;flex-direction:column;gap:10px}
.sg-gc-option{position:relative;display:flex;align-items:flex-start;gap:13px;padding:15px 16px;cursor:pointer;background:transparent;border:1px solid var(--md-outline-variant);border-radius:var(--md-shape-md);transition:border-color .15s var(--md-motion-emphasized),background-color .15s var(--md-motion-emphasized)}
.sg-gc-option:hover{border-color:var(--md-outline)}
.sg-gc-option.selected{border-color:var(--md-primary);background:var(--md-secondary-container);color:var(--md-on-secondary-container)}
.sg-gc-option input{position:absolute;opacity:0;pointer-events:none}
.sg-gc-option:focus-within{outline:2px solid var(--md-primary);outline-offset:2px}
.sg-gc-icon{flex:none;width:40px;height:40px;display:grid;place-items:center;border-radius:var(--md-shape-md);background:var(--md-surface-container-high);color:var(--md-on-surface-variant);transition:background-color .15s,color .15s}
.sg-gc-option.selected .sg-gc-icon{background:var(--md-primary);color:var(--md-on-primary)}
.sg-gc-text{flex:1;min-width:0}
.sg-gc-text b{display:block;color:var(--md-on-surface);font-size:13.5px}
.sg-gc-option.selected .sg-gc-text b{color:var(--md-on-secondary-container)}
.sg-gc-text small{display:block;margin-top:4px;color:var(--md-on-surface-variant);font-size:11.5px;line-height:1.65}
.sg-gc-option.selected .sg-gc-text small{color:var(--md-on-secondary-container)}
.sg-gc-check{flex:none;width:20px;height:20px;display:grid;place-items:center;border:2px solid var(--md-on-surface-variant);border-radius:var(--md-shape-full);color:transparent;transition:background-color .15s,border-color .15s,color .15s}
.sg-gc-option.selected .sg-gc-check{background:var(--md-primary);border-color:var(--md-primary);color:var(--md-on-primary)}
/* nogui：Material switch */
.sg-nogui{padding:16px;background:var(--md-surface-container);border-radius:var(--md-shape-md)}
.sg-checkbox{position:relative;display:flex;align-items:flex-start;gap:14px;cursor:pointer}
.sg-checkbox input{position:absolute;opacity:0;pointer-events:none}
.sg-checkbox:focus-within{outline:2px solid var(--md-primary);outline-offset:3px;border-radius:var(--md-shape-sm)}
.sg-check-box{position:relative;flex:none;width:52px;height:32px;margin-top:1px;border:2px solid var(--md-outline);border-radius:var(--md-shape-full);background:var(--md-surface-container-highest);color:transparent;transition:background-color .2s var(--md-motion-emphasized),border-color .2s var(--md-motion-emphasized)}
.sg-check-box::after{content:'';position:absolute;top:50%;left:6px;width:16px;height:16px;border-radius:var(--md-shape-full);background:var(--md-on-surface-variant);transform:translateY(-50%);transition:left .2s var(--md-motion-emphasized),width .2s var(--md-motion-emphasized),height .2s var(--md-motion-emphasized),background-color .2s}
.sg-check-box .app-icon{position:absolute;top:50%;right:9px;transform:translateY(-50%);opacity:0;transition:opacity .15s}
.sg-checkbox input:checked+.sg-check-box{background:var(--md-primary);border-color:var(--md-primary)}
.sg-checkbox input:checked+.sg-check-box::after{left:22px;width:24px;height:24px;background:var(--md-on-primary)}
.sg-checkbox input:checked+.sg-check-box .app-icon{opacity:1;color:var(--md-on-primary-container)}
.sg-checkbox-text{min-width:0}
.sg-checkbox-text b{display:flex;align-items:center;flex-wrap:wrap;gap:7px;color:var(--md-on-surface);font-size:13.5px}
.sg-checkbox-text b .app-icon{color:var(--md-primary)}
.sg-checkbox-text small{display:block;margin-top:4px}
.sg-checkbox code,.sg-notes code{padding:2px 8px;border-radius:var(--md-shape-xs);background:var(--md-inverse-surface,#322f35);color:var(--md-inverse-on-surface,#f5eff7);font:11.5px var(--font-mono)}
/* 输出：inverse-surface 深色容器，xl 圆角 */
.sg-output{display:flex;flex-direction:column;gap:18px;min-width:0}
.sg-script-block{overflow:hidden;min-width:0;background:var(--md-inverse-surface,#322f35);border-radius:var(--md-shape-xl);box-shadow:var(--md-elevation-2)}
.sg-script-head{display:flex;align-items:center;gap:12px;padding:12px 16px;background:color-mix(in srgb,var(--md-inverse-on-surface,#f5eff7) 8%,var(--md-inverse-surface,#322f35));border-bottom:1px solid color-mix(in srgb,var(--md-inverse-on-surface,#f5eff7) 16%,transparent)}
.sg-dots{display:inline-flex;gap:6px;flex:none}
.sg-dots i{width:10px;height:10px;border-radius:var(--md-shape-full);background:var(--md-inverse-primary,var(--md-primary-container))}
.sg-dots i:nth-child(2){background:var(--md-secondary-container)}
.sg-dots i:nth-child(3){background:var(--md-tertiary-container)}
.sg-script-title{display:inline-flex;align-items:center;gap:8px;min-width:0;color:var(--md-inverse-on-surface,#f5eff7);font:600 12px var(--font-mono);letter-spacing:.03em;overflow-wrap:anywhere}
/* 复制按钮：tonal，成功态 primary-container */
.sg-copy-btn{margin-left:auto;flex:none;display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:6px 16px;border:0;border-radius:var(--md-shape-full);background:var(--md-secondary-container);color:var(--md-on-secondary-container);font-size:12.5px;font-weight:650;cursor:pointer;transition:box-shadow .15s var(--md-motion-emphasized),background-color .15s,color .15s}
.sg-copy-btn:hover{box-shadow:var(--md-elevation-1)}
.sg-copy-btn:focus-visible{outline:2px solid var(--md-inverse-primary,var(--md-primary));outline-offset:2px}
.sg-copy-btn.copied{background:var(--md-primary-container);color:var(--md-on-primary-container)}
.sg-code{margin:0;padding:17px 19px;overflow-x:auto}
.sg-code code{font:12.5px/1.78 var(--font-mono);color:var(--md-inverse-on-surface,#f5eff7);white-space:pre}
/* 参数说明：outlined 面板 + 分隔行 */
.sg-explanations{margin-top:24px;padding:28px;background:var(--md-surface);border:1px solid var(--md-outline-variant);border-radius:var(--md-shape-lg)}
.sg-explanations>p{margin:-8px 0 18px;color:var(--md-on-surface-variant);font-size:13px;line-height:1.8}
.sg-flag-table{display:flex;flex-direction:column}
.sg-flag-row{display:grid;grid-template-columns:minmax(0,320px) minmax(0,1fr);gap:16px;align-items:center;padding:11px 8px;border-bottom:1px solid var(--md-outline-variant)}
.sg-flag-row:last-child{border-bottom:0}
.sg-flag-name{justify-self:start;padding:3px 9px;border-radius:var(--md-shape-xs);background:var(--md-surface-container-high);font:600 12px var(--font-mono);color:var(--md-primary);overflow-wrap:anywhere}
.sg-flag-desc{color:var(--md-on-surface-variant);font-size:12.5px;line-height:1.65}
.sg-notes{margin-top:22px;padding:18px 20px;background:var(--md-tertiary-container);color:var(--md-on-tertiary-container,var(--md-on-surface));border-radius:var(--md-shape-md)}
.sg-notes h3{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:14px;font-weight:700}
.sg-notes ul{margin:0;padding-left:20px;font-size:12.5px;line-height:1.95}
.sg-notes li::marker{color:var(--md-primary)}
@media(max-width:900px){.sg-layout{grid-template-columns:minmax(0,1fr)}}
@media(max-width:640px){
 .script-generator{width:calc(100% - 2 * var(--gutter-mobile));padding:22px 0 52px}
 .sg-header{padding:24px 20px;border-radius:var(--md-shape-lg)}
 .sg-header-main{flex-direction:column;gap:16px}
 .sg-form,.sg-explanations{padding:22px 18px}
 .sg-flag-row{grid-template-columns:minmax(0,1fr);gap:5px}
 .sg-dots{display:none}
}
@media(prefers-reduced-motion:reduce){
 .sg-field input[type="text"],.sg-field select,.sg-gc-option,.sg-gc-icon,.sg-gc-check,.sg-check-box,.sg-check-box::after,.sg-check-box .app-icon,.sg-copy-btn{transition:none}
}
</style>
