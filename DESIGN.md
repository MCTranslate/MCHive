# MCHive DESIGN.md

> 给 coding agent 的设计规格。改 MCHive 界面之前，先读本文件，再读
> `src/styles/main.css`。`main.css` 已于 2026-12-29 完成 CSS 收敛：
> v4–v8 的历史覆盖层已删除，只留现行编辑风下最终生效的规则。
> 不要重新引入琥珀 Hive Console、莫奈色晕、液态玻璃、渐变字、
> 指针光晕或流光效果。
> 框架注记（2026-12-29）：站点已从 Vue SPA 重构为 Astro 静态站
> （托管在 GitHub Pages，页面样式在 `src/styles/pages/`，按页加载）。
> 本规格的 token、版式和负向约束不变。

## 1. Visual Theme & Atmosphere

- 定位：Minecraft 插件与核心知识库。先保证查得到、读得下去、判断得准。
  特效不是目的。
- 气质：冷调纸面、绿黑墨、深松绿主色、无衬线粗标题、发丝线、留白。
  蜂蜜色只作极小点缀（品牌标记内线、eyebrow 短线、引用边线）。整体接近工具书，
  不做 SaaS 落地页或游戏官网的样子。
- 密度：索引页可以密，详情页必须疏。层级靠字号、字重、间距和线，
  不靠堆卡片、徽章、渐变和阴影。
- 颜色比例约 60-30-10：60% 冷调纸底，30% 绿黑文字与线，
  10% 以内深松绿强调，蜂蜜色远低于 1%。付费/免费等语义色只在需要判断时出现。
- 负向约束（配色）：不要暖奶油底、陶土/鸢尾暖色、衬线标题——
  这三件套凑齐就是别家品牌的脸。标题靠无衬线粗字重和紧字距立层级。
- 焦点：每屏一个主焦点。首页是搜索与入口，索引页是筛选与列表，
  详情页是标题、付费声明和正文。

### 负向约束

- 不要 Google Material、液态玻璃、重莫奈色晕、蓝紫赛博渐变、霓虹发光。
- 不要渐变标题、指针光晕、按钮流光、背景漂移、图标旋转跳动。
- 不要为凑画面加装饰徽章、双边框、重投影，也不要堆大圆角胶囊。
- 不要单字 logo，不要把品牌名做成花哨字标。
- 不要隐藏付费状态。付费、免费增值、未知必须在列表和详情顶部明确声明。

## 2. Color Palette & Roles

现行 token 以 `src/styles/main.css` 顶部收敛后的 token 块为准。

### Light

| Token | Value | Role |
| --- | --- | --- |
| `--bg-primary` | `#f5f8f5` | 页面冷调纸底 |
| `--bg-secondary` | `#fcfefc` | 页脚、浮层、次级纸面 |
| `--bg-card` | `#fdfefd` | 卡片纸面 |
| `--surface` | `#edf3ee` | 表头、代码内联、弱填充 |
| `--surface-hover` | `#e2ece4` | 弱填充 hover |
| `--bg-tertiary` | `#e3ede5` | 更深一档填充 |
| `--text-primary` | `#16241d` | 标题、关键文字（绿黑墨） |
| `--text-secondary` | `#33473c` | 正文 |
| `--text-muted` | `#4f6457` | 元信息、说明小字 |
| `--accent` | `#175c46` | 唯一主强调（深松绿）：链接、焦点、选中、主按钮 |
| `--accent-hover` | `#114a39` | 强调 hover |
| `--accent-strong` | `#0e3f30` | 强调文字 |
| `--accent-2` | `#3f6252` | 次要语义点缀（石板灰绿），不与主强调冲突 |
| `--blush` | `#8a5a10` | 蜂蜜色极小点缀：eyebrow 短线、引用边线、步骤序号 |
| `--border` | `#c9d8cc` | 发丝线 |
| `--border-strong` | `#93ab99` | 强线、控件描边 |

### Dark

| Token | Value | Role |
| --- | --- | --- |
| `--bg-primary` | `#0f1713` | 深绿黑底 |
| `--bg-secondary` | `#131e17` | 次级面 |
| `--bg-card` | `#16211b` | 卡片面 |
| `--surface` | `#1a2820` | 弱填充 |
| `--text-primary` | `#e7f0e9` | 标题与关键文字 |
| `--text-secondary` | `#c6d6cb` | 正文 |
| `--text-muted` | `#a9bdae` | 元信息 |
| `--accent` | `#7fc7a8` | 主强调提亮版（松绿） |
| `--accent-strong` | `#9ad8bc` | 强调文字 |
| `--border` | `rgba(231,240,233,.20)` | 发丝线 |
| `--border-strong` | `rgba(231,240,233,.36)` | 强线 |

### Pricing semantic colors

| State | Light bg | Dark bg | Text |
| --- | --- | --- | --- |
| Paid | `#8e2434` | `#a62b3f` | `#ffffff` |
| Freemium | `#8f5510` | `#9c5f14` | `#ffffff` |
| Unknown | `#4d5a55` | `#5d6d66` | `#ffffff` |

- 付费徽章文字必须用 `--pricing-*-text`，不要借 `--button-text`；
  深色下两者含义不同，借用会把白字变成深字。
- 正文与小字对比度至少 4.5:1，大标题至少 3:1。新增颜色先算对比度，
  不要凭感觉判断能不能看清。

## 3. Typography Rules

- 标题字体：与正文同一无衬线栈（`--font-display` = `--font-sans`），
  靠 700 字重 + `-0.02em` 紧字距立层级，不用衬线。
- 正文字体：英文/数字用自托管 Mona Sans Variable（OFL 1.1，
  `@fontsource-variable/mona-sans` 锁版本，只取 wght 轴 latin 子集
  约 40KB，`src/styles/fonts.css`）；中文 fallback 系统无衬线
  `PingFang SC`, `Hiragino Sans GB`, `Microsoft YaHei`, `Noto Sans SC`。
  Mona 的 wdth/opsz 全轴 latin 约 100KB，不上。
- 等宽字体：Maple Mono Variable 拉丁版（OFL 1.1，
  `@fontsource-variable/maple-mono` 锁版本，latin 子集约 51KB），
  fallback JetBrains Mono / Cascadia Code / SFMono / Consolas。
  只用于代码、版本号、路径、插件名和少量数据标签；CN 整包不自托管。
- 字体都 `font-display: swap` + unicode-range 只覆盖拉丁，
  中文排版不受 swap 影响。
- 同屏字体家族不超过 2 个正文家族；等宽只作功能字体。

| Role | Size | Line height | Weight |
| --- | ---: | ---: | ---: |
| Caption | 12px | 1.6 | 500–600 |
| Small | 13px | 1.65 | 400–600 |
| Body | 16px | 1.8 | 400 |
| Body large | 16.5px | 1.85 | 400 |
| H4 | 17px | 1.5 | 600 |
| H3 | 20px | 1.45 | 600 |
| H2 | 25px | 1.4 | 600 |
| H1 | 31px | 1.32 | 600 |

- 页面主标题可用 `clamp(32px, 4.4vw, 44px)`，不要再新增档位。
- 中文正文行高 1.8 左右；长文单行约 35–45 个汉字。
- 标题字距 `-0.01em`；eyebrow 可用 `.24em`，正文不要拉字距。
- 数字用 tabular-nums，避免列表和统计跳动。
- 字号只用 token 阶梯：badge 11 / caption 12 / small 13 / ui 14 /
  body-ui 15 / body 16 / lead 18 / h4 17 / h3 20 / h2 25 / h1 31 /
  display clamp(32,4.4vw,44) / display-sm clamp(26,3.8vw,36)。
  页面 CSS 不再写裸 px 字号。

## 4. Layout Principles

- 页面最大宽度 `--page-width: 1080px`。
- 指南正文 `--measure-guide: 42rem`；插件详情 `--measure-plugin: 44rem`；
  通用 prose 约 38rem。
- 间距以 8px 为模数：4 / 8 / 12 / 16 / 24 / 32 / 48 / 64。
- 页面 gutter 24px，移动端 18px；区块间距桌面 96px，移动端 64px；
  网格间距 20px；卡片内边距桌面 24px，移动端 18px。
- 组间间距至少是组内间距的 2 倍。能用留白分开的，不要再加框线。
- 左对齐优先。居中只用于空状态、404、少量单焦点区块。
- 索引页：筛选与结果同屏可达，移动端筛选收进 sheet/FAB，
  不能挡住结果列表。
- 详情页：标题、元信息、付费声明、正文、下载/相关内容顺序固定；
  目录只是辅助，不能挤占正文宽度。

## 5. Elevation & Depth

- 分层主要靠纸面色差和 1px 发丝线。
- 卡片静止时无阴影或只有 `--shadow-card` 极淡一层；
  hover 可轻浮 2px 并使用 `--shadow-card-hover`。
- 浮层、菜单、对话框可用 `--shadow-lg`。不要硬偏移阴影，
  不要彩色投影，不要内高光玻璃边。
- 背景是纯纸面。不要色晕、网格、噪点、漂移伪元素。

## 6. Shapes

| Token | Value | Use |
| --- | ---: | --- |
| `--radius-xs` | 6px | 小标签、代码工具按钮 |
| `--radius-sm` | 8px | 按钮、输入框、表格、代码块 |
| `--radius` | 10px | 图标砖、普通容器 |
| `--radius-card` | 12px | 卡片 |
| `--radius-panel` | 12px | 面板、页头区块 |
| `--radius-lg` | 14px | 大容器、移动端 sheet 顶角 |
| `--radius-full` | 9999px | chips、tags、圆形按钮 |

- 圆角保持小且一致，不要堆 20–30px 的大圆角。
- `corner-shape: squircle` 只能渐进增强，不能改变布局尺寸；
  胶囊和圆形保持全圆。

## 7. Component Stylings

### Buttons

- 主按钮：深松绿实心，冷白文字，8px 圆角，最小高度 40px，
  内边距 `9px 20px`。hover 变松绿深色，不位移、不流光。
- 次按钮：透明底、强发丝描边、墨色文字。hover 只加深描边。
- 触控目标：桌面点击区至少 36px（--control-sm），控件 40px
  （--control）；coarse pointer 下统一补到 44px（--control-lg）。

### Chips / Tabs / Tags

- Chip：胶囊、透明底、发丝描边；选中态墨色实心。
- Tab：文字加 2px 底线，不做胶囊背景。
- Tag：透明底、发丝描边、弱文字；不要彩色填充堆叠。

### Cards / Rows

- 纸面底、1px 发丝线、12px 圆角、静止无阴影。
- hover 只改边框、轻浮和极淡阴影；不要光晕、渐变描边、图标旋转。
- 列表行信息顺序：名称、简介、元信息、状态。付费状态不能藏在末尾小字里。

### Inputs / Search

- 8px 圆角、发丝描边、纸面或弱填充底。
- focus 用 1.5px 松绿 outline 加 2px offset，不用发光阴影。
- 清除按钮等小图标也要有足够点击区和 aria-label。

### Markdown

- H2 下方 1px 发丝线；H3 不加装饰点。
- 链接松绿色、1px 下划线、offset 3px；hover 加深下划线颜色。
- 引用：左侧 2px 蜂蜜线，无衬线，透明底。
- 代码块跟随主题：浅色浅底 `#edf3ee` 深字，深色深底 `#131e17` 浅字；语法高亮用高对比双主题，悬停不变色。8px 圆角、无阴影。
- 表格用发丝线，表头弱填充，不要用斑马纹盖过正文。

### Pricing

- 列表徽章和详情顶部 banner 必须同时存在。
- Paid / Freemium / Unknown 用语义色实心徽章或浅底 banner，
  文案直接写状态，不用含糊的“高级版”“Pro”代替付费声明。

## 8. Motion（2026-12-29 动效库重写）

动效统一走 Motion + NumberFlow，参数只有一套 token，
CSS 变量（`src/styles/main.css`）与 JS 常量
（`src/scripts/motion.ts`）同步，改一处改两处：

| Token | 值 | 用途 |
| --- | --- | --- |
| `--dur-fast` | 150ms | 悬停、按下、退场 |
| `--dur-base` | 240ms | 卡片、菜单、折叠、筛选结果 |
| `--dur-slow` | 420ms | 页面级、主题色过渡 |
| `--dur-enter` | 480ms | reveal 入场 |
| `--dur-number` | 700ms | 首页统计数字滚动 |
| `--ease-out` | cubic-bezier(.22,1,.36,1) | 入场、展开 |
| `--ease-in-out` | cubic-bezier(.65,0,.35,1) | 状态切换、候选栏高度 |
| `--ease-spring-ish` | cubic-bezier(.34,1.56,.64,1) | 小元素弹性，慎用 |
| 弹簧（JS） | stiffness 380 / damping 32 | 弹窗、复制反馈、选中勾 |
| 交错 | 每项 50ms，最多错开 8–12 项 | reveal、筛选结果、tabs |

- 分工：原生脚本用 Motion 官方 mini 入口 `motion/mini` 的
  `animate()`（WAAPI 混合引擎，动态 import，实测 chunk
  8.8 kB raw / 3.7 kB gzip）。完整版 `motion` 的
  animate/inView/stagger 实测 82.5 kB raw / 31.5 kB gzip，
  进每页首屏明显膨胀，不用；inView 语义用
  IntersectionObserver、stagger 语义用 delay 阶梯实现。
  React 岛用 `motion/react` 的 LazyMotion + `m` +
  AnimatePresence + MotionConfig（岛本身意图/可见懒加载）。
  首页统计数字用原生 `number-flow`（可见时动态 import，
  不为四个数字引入 React 运行时）；脚本生成器内存数字用
  `@number-flow/react`。
- 只动画 transform / opacity。唯一例外是插件页候选栏高度
  （Motion 200ms ease-in-out，短于 220ms 切换锁定，不重叠）。
  入场位移 ≤12px，hover 上浮 2px，弹窗位移 ≤8px。
  不要背景漂移、流光、呼吸光晕、粒子、渐变字；
  gradient / backdrop-filter 保持 0。
- 筛选结果只在离散切换（分类/控件/视图/加载更多）时交错淡入；
  文本输入逐字触发时不做动画。加载更多只对新出现的行做动画。
- 主题切换保留 View Transition 圆形展开（560ms ease-out）：
  Motion mini 不能动画 `::view-transition-new(root)` 伪元素，
  这是唯一不走 Motion 的动画，时长/缓动仍用 token。
- `prefers-reduced-motion: reduce`：位移/缩放/数字滚动全关，
  只剩即时切换或淡入淡出；内容直接可见，不依赖动画。
  React 岛 MotionConfig reducedMotion="user"，
  NumberFlow respectMotionPreference 默认开。
- 无 CLS：入场只动 transform/opacity；统计数字预留最终位数
  宽度；弹窗/浮层 fixed 定位。Motion chunk 加载失败时
  所有动画落终态，内容不卡在透明状态。

## 9. Responsive Behavior

- 断点只有三档：700px 移动端、900px 平板、1020px 窄桌面。
  不要为单个组件新增断点。
- 移动端：gutter 18px，区块间距 64px，卡片内边距 18px，
  正文 15px / 1.82。
- 导航、筛选、目录在移动端必须可达且不遮挡正文；
  横向 chips/tabs 可以滚动，但不能造成整页横向溢出。
- 表格和代码块内部横向滚动，页面本身不横向滚动。

## 10. Do's and Don'ts

### Do

- 先删冗余，再加样式。能用留白解决的，不加线；能用字重解决的，不加颜色。
- 新颜色、新字号、新圆角先找 token；找不到先说明为什么需要新 token。
- 改一处组件时检查浅色、深色、移动端、reduced-motion 四种状态。
- 付费状态、版本、来源、更新时间这类判断信息放前面，写清楚。

### Don't

- 不要把其他品牌 DESIGN.md 整份套到 MCHive。
- 不要在页面样式里继续硬编码一串新 hex、字号和圆角。
- 不要在 `main.css` 尾部再叠一层覆盖来修问题；直接改 token 或原规则。
  历史叠层已经清理，不要再加回来。
- 不要用阴影、渐变、玻璃拟态掩盖层级不清。

## 11. Agent Prompt Guide

改 MCHive 界面前，先用这段自检：

> 按 MCHive DESIGN.md 改：冷调纸底、绿黑墨字、深松绿主强调、蜂蜜极小点缀，
> 无衬线粗标题紧字距、发丝线分层、小圆角、留白优先。禁止 Material、液态玻璃、
> 暖奶油底、陶土/鸢尾暖色、衬线标题、
> 重莫奈色晕、渐变标题、光晕和流光。付费状态必须显式声明。
> 改完检查浅色/深色对比度、移动端触控区、横向溢出和 reduced-motion。

快速颜色参考：纸 `#f5f8f5`，墨 `#16241d`，松绿 `#175c46`，
线 `#c9d8cc`，蜂蜜 `#8a5a10`；深色底 `#0f1713`，深色字 `#e7f0e9`，深色松绿 `#7fc7a8`。

## 12. React 岛、动效库与无障碍（2026-12-29 重构）

- React 只用在状态复杂的交互岛：全局搜索弹窗（意图懒加载：
  hover/focus 预加载、点击/⌘K 才 mount，触发器 SSR 为搜索页
  链接，no-JS 可达）与脚本生成器（client:visible，SSR 输出
  默认脚本）。内容页、插件索引筛选、核心筛选保持 Astro 静态
  HTML + 原生 DOM，不为用 React 而用。首页统计不用 React 岛
  （见 §8 原生 number-flow 取舍）。
- 动效库用 Motion + NumberFlow + morphicons（均为 MIT）。
  morphicons（锁版本）只做状态图标弹簧变形：菜单 menu↔x、
  主题 monitor/sun/moon、代码复制 copy→check；dom 入口动态
  import、idle 预加载，`reducedMotion` 必须设 `"user"`
  （库默认 `"never"`），加载失败直接写终态 path。
  SmoothUI/ui-layouts 只单件借微交互思路（ButtonCopy 状态反馈、
  FloatInput 焦点打磨），按本站 token 重做，不引 Tailwind/shadcn。
  spectral.js 只许离线生成色板后写死 token，运行时不引入；
  fluentui-emoji 不进本站。不用
  Animate UI（需 shadcn/Radix 体系，本站没有，且
  MIT + Commons Clause）、React Bits / Magic UI（炫光/粒子/
  渐变与编辑风冲突，React Bits 同为 Commons Clause）、
  affectUI（React 19 组件且大件 Pro 付费）、dnd-kit
  （本站无拖拽）、GSAP（Motion 已覆盖，无强理由）、
  liquid-glass-react（用户已拒绝液态玻璃）。
- 键盘：弹窗焦点陷阱 + Esc + 焦点归还；tabs 方向键/Home/End；
  skip-link 到主内容；结果数变化 aria-live 播报完整短语。
- 插件页候选栏（2026-12-29 修复版判定，不要改）：向下
  travel >12 且面板吸顶（top ≤96）或 y >240 时收起，
  向上 travel <−90 展开，y <180 回顶展开，切换锁定 220ms；
  wheel/touch/pointerdown 记 mouse 模态、Tab 记 keyboard
  模态，只有键盘模态且焦点在面板内阻止收起，鼠标点选
  分类后 blur。验收：不选分类下滑收起、点分类下滑收起、
  快速小幅交替不抽搐、回顶展开。不要改回单靠
  :focus-visible 判断（自动化/部分浏览器点击后仍匹配，
  会永不收起）。高度动画机制可换（现为 Motion 200ms），
  判定参数不可动。
- 对比度：正文/小字双模式逐对计算 ≥4.5:1；accent-2 浅色
  已加深到 #526347（原 #6b7a5e 在纸面上只有约 4.3:1）。
