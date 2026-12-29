import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m, useReducedMotion } from 'motion/react'
import NumberFlow from '@number-flow/react'
import { iconPaths } from '../../lib/icons'
import { DUR, EASE_OUT, SPRING } from '../../scripts/motion'

/**
 * JVM 启动脚本生成器（React 岛）。
 *
 * Hydration 选择 client:visible（在 script-generator.astro 里声明）：
 * 页头与默认脚本由服务端渲染，先给人看；表单在首屏下半部甚至折叠线以下，
 * 等它进入视口再 hydrate 不耽误操作，也不用为页头文字付 JS 成本。
 * 无 JS 时初始状态（Java 25 / 8 GB / G1GC / paper-26.3.jar / --nogui）
 * 的脚本与参数说明照常可见、可手动选中复制，只是改参数与一键复制不可用。
 *
 * 参数、flag 拼装与文案与迁移前的内联脚本逐项一致，不要在这里另起一套。
 */

type GcMode = 'g1' | 'zgc' | 'shenandoah'
type ScriptKind = 'bat' | 'sh'

interface GeneratorState {
  jar: string
  memory: number
  java: number
  gc: GcMode
  nogui: boolean
}

const JAVA_VERSIONS = [
  { value: 25, label: 'Java 25（Paper 26.x 推荐）' },
  { value: 21, label: 'Java 21 LTS（Paper 1.21.x）' },
  { value: 17, label: 'Java 17 LTS（旧版服务端）' },
]

const GC_MODES: { value: GcMode; label: string; icon: string; desc: string }[] = [
  { value: 'g1', label: 'G1GC（Aikar 参数）', icon: 'gauge', desc: 'Aikar 参数针对 Minecraft 的内存分配模式调整过，大多数服务器可以用这一套。' },
  { value: 'zgc', label: 'ZGC（分代模式）', icon: 'rocket', desc: '停顿更低，适合 12GB 以上内存的服务器。Java 21+ 支持分代模式，Java 23+ 默认启用。吞吐略低于 G1GC，延迟更稳定。' },
  { value: 'shenandoah', label: 'Shenandoah', icon: 'sparkles', desc: '低停顿收集器，由 Red Hat 主导开发，目标与 ZGC 类似，实现不同。部分 JDK 发行版可能不包含它。' },
]

const GC_LABELS: Record<GcMode, string> = {
  g1: 'G1GC（Aikar 参数）',
  zgc: 'ZGC（分代模式）',
  shenandoah: 'Shenandoah',
}

function Icon({ name, size = 16, className = '' }: { name: string; size?: number; className?: string }) {
  return (
    <svg
      className={`app-icon ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      // 与 Icon.astro 相同：路径来自站内固定的 iconPaths，不是用户输入。
      dangerouslySetInnerHTML={{ __html: iconPaths[name] || iconPaths.hexagon }}
    />
  )
}

function flags(s: GeneratorState): string[] {
  const f = [`-Xms${s.memory}G`, `-Xmx${s.memory}G`, '-XX:+AlwaysPreTouch', '-XX:+DisableExplicitGC']
  const large = s.memory >= 12
  if (s.gc === 'g1') {
    f.push('-XX:+UseG1GC', '-XX:+ParallelRefProcEnabled', '-XX:MaxGCPauseMillis=200', '-XX:+UnlockExperimentalVMOptions',
      `-XX:G1NewSizePercent=${large ? 40 : 30}`, `-XX:G1MaxNewSizePercent=${large ? 50 : 40}`,
      `-XX:G1HeapRegionSize=${large ? '16M' : '8M'}`, `-XX:G1ReservePercent=${large ? 15 : 20}`,
      '-XX:G1HeapWastePercent=5', '-XX:G1MixedGCCountTarget=4', '-XX:InitiatingHeapOccupancyPercent=15',
      '-XX:G1MixedGCLiveThresholdPercent=90', '-XX:G1RSetUpdatingPauseTimePercent=5', '-XX:SurvivorRatio=32',
      '-XX:+PerfDisableSharedMem', '-XX:MaxTenuringThreshold=1',
      '-Dusing.aikars.flags=https://mcflags.emc.gs', '-Daikars.new.flags=true')
  } else if (s.gc === 'zgc') {
    f.push('-XX:+UseZGC')
    if (s.java >= 21 && s.java <= 22) f.push('-XX:+ZGenerational')
    f.push('-XX:+UnlockExperimentalVMOptions', `-XX:SoftMaxHeapSize=${Math.round(s.memory * 0.75)}G`, '-XX:ZAllocationSpikeTolerance=2.0')
  } else {
    f.push('-XX:+UseShenandoahGC', '-XX:+UnlockExperimentalVMOptions', '-XX:ShenandoahGCHeuristics=adaptive',
      '-XX:ShenandoahGuaranteedGCInterval=300000', '-XX:ShenandoahUncommitDelay=300000')
  }
  return f
}

function buildScripts(s: GeneratorState): Record<ScriptKind, string> {
  const all = flags(s)
  // 文件名带空格时加引号，否则脚本会被 shell/cmd 拆成两个参数；无空格时与旧版逐字一致。
  const jarArg = /\s/.test(s.jar) ? `-jar "${s.jar}"` : `-jar ${s.jar}`
  const bat = ['@echo off', 'title Minecraft Server', '',
    'rem ===== JVM 参数（由 MCHive 脚本生成器生成）=====',
    `rem Java ${s.java} | GC: ${GC_LABELS[s.gc]} | 内存: ${s.memory} GB`, '',
    'java ^', ...all.map((f) => `  ${f} ^`),
    ...(s.nogui ? [`  ${jarArg} ^`, '  --nogui'] : [`  ${jarArg}`]), '', 'pause'].join('\n')
  const sh = ['#!/bin/bash', 'cd "$(dirname "$0")"', '',
    '# ===== JVM 参数（由 MCHive 脚本生成器生成）=====',
    `# Java ${s.java} | GC: ${GC_LABELS[s.gc]} | 内存: ${s.memory} GB`, '',
    'java \\', ...all.map((f) => `  ${f} \\`),
    ...(s.nogui ? [`  ${jarArg} \\`, '  --nogui'] : [`  ${jarArg}`])].join('\n')
  return { bat, sh }
}

function explanations(s: GeneratorState): [string, string][] {
  const rows: [string, string][] = [
    [`-Xms${s.memory}G`, '初始堆内存。设为与 -Xmx 相同可避免运行时扩展'],
    [`-Xmx${s.memory}G`, '最大堆内存。超过此值会触发 OutOfMemoryError'],
    ['-XX:+AlwaysPreTouch', '启动时预先触碰所有内存页，避免运行时缺页中断造成卡顿'],
    ['-XX:+DisableExplicitGC', '禁止插件调用 System.gc() 触发 Full GC'],
  ]
  const large = s.memory >= 12
  if (s.gc === 'g1') {
    rows.push(
      ['-XX:+UseG1GC', '使用 G1 垃圾回收器（Garbage First）'],
      ['-XX:+ParallelRefProcEnabled', '并行处理引用，减少 Reference 处理时间'],
      ['-XX:MaxGCPauseMillis=200', 'GC 停顿目标 200 毫秒'],
      [`-XX:G1NewSizePercent=${large ? 40 : 30}`, `新生代最小占比（${large ? '大堆模式' : '标准模式'}）`],
      [`-XX:G1MaxNewSizePercent=${large ? 50 : 40}`, '新生代最大占比'],
      [`-XX:G1HeapRegionSize=${large ? '16M' : '8M'}`, `G1 区域大小（${large ? '大堆用 16M 减少区域数量' : '标准 8M'}）`],
      [`-XX:G1ReservePercent=${large ? 15 : 20}`, '预留堆空间，防止晋升失败（to-space exhaustion）'],
      ['-XX:G1MixedGCLiveThresholdPercent=90', '存活对象超过 90% 的区域不参与 Mixed GC'],
      ['-XX:InitiatingHeapOccupancyPercent=15', '堆占用达 15% 时启动并发标记'],
      ['-XX:MaxTenuringThreshold=1', '对象存活 1 次 GC 后晋升老年代（MC 对象要么很快死亡要么长期存活）'],
      ['-XX:+PerfDisableSharedMem', '禁用共享内存性能数据（避免磁盘 I/O 开销）'],
    )
  } else if (s.gc === 'zgc') {
    rows.push(['-XX:+UseZGC', '使用 ZGC 垃圾回收器（低停顿，着色指针）'])
    // 只在脚本真的带了这个 flag 时才说明它；Java 23+ 默认分代，见下方使用提示。
    if (s.java >= 21 && s.java <= 22) {
      rows.push(['-XX:+ZGenerational', '启用分代 ZGC（Java 21-22 需显式开启，Java 23+ 为默认）'])
    }
  } else {
    rows.push(['-XX:+UseShenandoahGC', '使用 Shenandoah 垃圾回收器（低停顿，Brooks 转发指针）'])
  }
  return rows
}

export default function ScriptGenerator() {
  const [jarInput, setJarInput] = useState('paper-26.3.jar')
  const [memory, setMemory] = useState(8)
  const [java, setJava] = useState(25)
  const [gc, setGc] = useState<GcMode>('g1')
  const [nogui, setNogui] = useState(true)
  const [copyState, setCopyState] = useState<{ kind: ScriptKind; ok: boolean } | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const timer = useRef<number | undefined>(undefined)
  const reduceMotion = useReducedMotion()

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const state: GeneratorState = { jar: jarInput.trim() || 'server.jar', memory, java, gc, nogui }
  const scripts = useMemo(() => buildScripts(state), [state.jar, memory, java, gc, nogui])
  const rows = useMemo(() => explanations(state), [memory, java, gc])
  const jarHasSpace = /\s/.test(jarInput.trim())

  async function copyScript(kind: ScriptKind) {
    const text = scripts[kind]
    const name = kind === 'bat' ? 'Windows 脚本 start.bat' : 'Linux 脚本 start.sh'
    let ok = false
    try {
      await navigator.clipboard.writeText(text)
      ok = true
    } catch {
      // clipboard API 不可用（非安全上下文等）时退回旧版的 textarea 方案，并检查返回值。
      const ta = document.createElement('textarea')
      ta.value = text
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try { ok = document.execCommand('copy') } catch { ok = false }
      ta.remove()
    }
    setCopyState({ kind, ok })
    // aria-live polite 播报，不移动焦点；失败时给出下一步。
    setAnnouncement(ok ? `${name} 已复制到剪贴板。` : `${name} 复制失败，请在脚本框里手动选中全文复制。`)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopyState(null), 2000)
  }

  const scriptBlock = (kind: ScriptKind, icon: string, title: string) => {
    const copied = copyState?.kind === kind && copyState.ok
    const failed = copyState?.kind === kind && !copyState.ok
    return (
      <div className="sg-script-block">
        <div className="sg-script-head">
          <span className="sg-dots" aria-hidden="true"><i /><i /><i /></span>
          <h3 className="sg-script-title"><Icon name={icon} size={15} />{title}</h3>
          <m.button
            type="button"
            className={`sg-copy-btn${copied ? ' copied' : ''}${failed ? ' failed' : ''}`}
            onClick={() => void copyScript(kind)}
            aria-label={`复制 ${title}`}
            whileTap={{ scale: 0.96 }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <m.span
                key={copied ? 'copied' : failed ? 'failed' : 'idle'}
                className="sg-copy-label"
                initial={{ opacity: 0, y: reduceMotion ? 0 : 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduceMotion ? 0 : -4 }}
                transition={{ duration: DUR.fast, ease: EASE_OUT }}
              >
                <Icon name={copied ? 'check' : 'copy'} size={13} />
                <span>{copied ? '已复制' : failed ? '复制失败' : '复制'}</span>
              </m.span>
            </AnimatePresence>
          </m.button>
        </div>
        <pre className="sg-code" tabIndex={0} aria-label={`${title} 内容，可横向滚动`}><code>{scripts[kind]}</code></pre>
      </div>
    )
  }

  return (
    <LazyMotion features={domAnimation} strict>
    <MotionConfig reducedMotion="user" transition={{ duration: DUR.base, ease: EASE_OUT }}>
    <div className="script-generator">
      <header className="sg-header">
        <div className="sg-header-main">
          <span className="sg-tile" aria-hidden="true"><Icon name="terminal" size={27} /></span>
          <div className="sg-header-text">
            <span className="eyebrow">Tool / JVM Startup Script</span>
            <h1>JVM 启动脚本生成器</h1>
            <p>按 Java 版本、内存大小和 GC 模式生成 Windows 与 Linux 启动脚本。参数按官方文档核对过。</p>
            <div className="sg-summary" aria-label="当前配置摘要">
              <span><Icon name="coffee" size={13} />Java {java}</span>
              <span><Icon name="database" size={13} />{memory} GB 内存</span>
              <span><Icon name="gauge" size={13} />{GC_LABELS[gc]}</span>
              <span><Icon name="file" size={13} />{state.jar}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="sg-layout">
        <section className="sg-form" aria-labelledby="sg-form-title">
          <h2 id="sg-form-title"><span className="icon-tile sg-h2-tile" aria-hidden="true"><Icon name="sliders" size={17} /></span>配置</h2>

          <div className="sg-field">
            <label htmlFor="sg-jar"><Icon name="file" size={14} />JAR 文件名</label>
            <input
              id="sg-jar"
              type="text"
              value={jarInput}
              placeholder="server.jar"
              spellCheck={false}
              autoComplete="off"
              aria-invalid={jarHasSpace || undefined}
              aria-describedby={jarHasSpace ? 'sg-jar-hint sg-jar-error' : 'sg-jar-hint'}
              onChange={(event) => setJarInput(event.target.value)}
            />
            <small id="sg-jar-hint">你下载的服务端 jar 文件名；留空时脚本里用 server.jar</small>
            {jarHasSpace && (
              <small id="sg-jar-error" className="sg-field-error" role="alert">
                文件名带空格，脚本里已自动加引号；把 jar 改成不带空格的名字更稳妥。
              </small>
            )}
          </div>

          <div className="sg-field">
            <label htmlFor="sg-mem"><Icon name="database" size={14} />内存分配</label>
            <div className="sg-mem-row">
              <input
                id="sg-mem"
                type="range"
                value={memory}
                min={2}
                max={32}
                step={1}
                aria-describedby="sg-mem-hint"
                aria-valuetext={`${memory} GB`}
                onChange={(event) => setMemory(Number(event.target.value))}
              />
              <output className="sg-mem-value" htmlFor="sg-mem">
                <NumberFlow
                  value={memory}
                  locales="zh-CN"
                  transformTiming={{ duration: DUR.slow * 1000, easing: `cubic-bezier(${EASE_OUT.join(',')})` }}
                  spinTiming={{ duration: DUR.slow * 1000, easing: `cubic-bezier(${EASE_OUT.join(',')})` }}
                  opacityTiming={{ duration: DUR.fast * 1000, easing: 'ease-out' }}
                />
                <small>GB</small>
              </output>
            </div>
            <div className="sg-mem-scale" aria-hidden="true"><span>2G</span><span>12G</span><span>32G</span></div>
            <small id="sg-mem-hint">建议：10 人以内 4-6 GB，10-30 人 8-12 GB，30+ 人 12-16 GB</small>
          </div>

          <div className="sg-field">
            <label htmlFor="sg-java"><Icon name="coffee" size={14} />Java 版本</label>
            <div className="sg-select-wrap">
              <select
                id="sg-java"
                value={java}
                aria-describedby="sg-java-hint"
                onChange={(event) => setJava(Number(event.target.value))}
              >
                {JAVA_VERSIONS.map((jv) => <option key={jv.value} value={jv.value}>{jv.label}</option>)}
              </select>
              <Icon name="chevron-down" size={16} className="sg-select-chevron" />
            </div>
            <small id="sg-java-hint">Paper 26.x 需要 Java 25+；1.21.x 需要 Java 21+</small>
          </div>

          <fieldset className="sg-field sg-gc-field">
            <legend className="sg-field-label"><Icon name="gauge" size={14} />GC 模式</legend>
            <div className="sg-gc-options">
              {GC_MODES.map((mode) => (
                <m.label
                  key={mode.value}
                  className={`sg-gc-option${gc === mode.value ? ' selected' : ''}`}
                  whileHover={reduceMotion ? undefined : { y: -1 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.99 }}
                >
                  <input
                    type="radio"
                    name="gc-mode"
                    value={mode.value}
                    checked={gc === mode.value}
                    onChange={() => setGc(mode.value)}
                  />
                  <span className="sg-gc-icon" aria-hidden="true"><Icon name={mode.icon} size={19} /></span>
                  <span className="sg-gc-text"><b>{mode.label}</b><small>{mode.desc}</small></span>
                  <m.span
                    key={String(gc === mode.value)}
                    className="sg-gc-check"
                    aria-hidden="true"
                    initial={{ scale: reduceMotion ? 1 : 0.7 }}
                    animate={{ scale: 1 }}
                    transition={SPRING}
                  >
                    <Icon name="check" size={13} />
                  </m.span>
                </m.label>
              ))}
            </div>
          </fieldset>

          <div className="sg-field sg-nogui">
            <label className="sg-checkbox">
              <input
                id="sg-nogui"
                type="checkbox"
                checked={nogui}
                aria-describedby="sg-nogui-hint"
                onChange={(event) => setNogui(event.target.checked)}
              />
              <span className="sg-check-box" aria-hidden="true"><Icon name="check" size={13} /></span>
              <span className="sg-checkbox-text">
                <b><Icon name="terminal" size={14} />添加 <code>--nogui</code> 参数</b>
                <small id="sg-nogui-hint">不启动图形界面，服务器或面板环境建议勾选。</small>
              </span>
            </label>
          </div>
        </section>

        <section className="sg-output" aria-labelledby="sg-output-title">
          <h2 id="sg-output-title" className="sr-only">生成的脚本</h2>
          {scriptBlock('bat', 'grid', 'Windows · start.bat')}
          {scriptBlock('sh', 'terminal', 'Linux · start.sh')}
          <p className="sr-only" role="status" aria-live="polite">{announcement}</p>
        </section>
      </div>

      <section className="sg-explanations" aria-labelledby="sg-explain-title">
        <h2 id="sg-explain-title"><span className="icon-tile sg-h2-tile" aria-hidden="true"><Icon name="book-open" size={17} /></span>参数说明</h2>
        <p>当前配置生成的参数及其作用。调整时对照这里改。</p>
        <div className="sg-flag-wrap">
          <table className="sg-flag-table">
            <caption className="sr-only">当前配置的参数说明</caption>
            <thead>
              <tr><th scope="col">参数</th><th scope="col">作用</th></tr>
            </thead>
            <tbody>
              {rows.map(([flag, desc], index) => (
                <m.tr
                  key={`${gc}-${flag}`}
                  className="sg-flag-row"
                  initial={{ opacity: 0, y: reduceMotion ? 0 : 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: DUR.base,
                    delay: Math.min(index, 8) * 0.04,
                    ease: EASE_OUT,
                  }}
                >
                  <th scope="row"><code className="sg-flag-name">{flag}</code></th>
                  <td className="sg-flag-desc">{desc}</td>
                </m.tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="sg-notes">
          <h3><Icon name="info" size={16} />使用提示</h3>
          <ul>
            <li><b>-Xms 与 -Xmx 设为相同值</b>可避免运行时堆扩展造成的卡顿</li>
            <li>改完参数后需要<b>重启服务器</b>才能生效（JVM 参数只在启动时读取）</li>
            <li>使用 ZGC 时，<b>Java 23+ 默认启用分代模式</b>，无需额外添加 <code>-XX:+ZGenerational</code></li>
            <li>Shenandoah 在 <b>Oracle JDK 中不可用</b>，需要使用 OpenJDK 或 Temurin 等发行版</li>
          </ul>
        </div>
      </section>
    </div>
    </MotionConfig>
    </LazyMotion>
  )
}
