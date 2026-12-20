# izukijs.pages.dev

[Izuki JS](https://github.com/BUGJI/IzukiJS) 的介绍站：Astro 静态单页，中文在 `/`、英文在 `/en/`，部署目标为 Cloudflare Pages。

视觉身份是「Android 终端 / 运行时」：以应用图标的 Android 绿为唯一品牌主色，配墨绿黑底与暖白文字；琥珀色只用于警示（安全边界、能力被阻断、矩阵里的「部分」）。字体自托管 Inter Variable 与 JetBrains Mono Variable（`@fontsource-variable/*`，中文回落系统字体）。

## 开发

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # 输出到 dist/
npm run preview  # 本地预览构建产物
```

需要 Node >= 22.23.4（见 `package.json` 的 `engines`，`.node-version` 供 Cloudflare Pages 读取）。

## 项目结构

```
src/
  content.ts              全部中英文案、文档索引、外链常量
  lib/release.ts          构建期读取 GitHub Releases 最新版本，失败时回退到静态兜底
  components/Landing.astro  唯一页面组件（中英共用），含构建期语法着色与页内交互脚本
  components/HeroPhone.astro 首屏纯 CSS 循环演示手机（不依赖图片与 JS）
  components/demo/        交互演示区（DemoSection / ScriptDemo / McpDemo / PhoneShell / HomeScreen / DemoToolbar）
  scripts/demo/           演示状态机与客户端脚本：engine / timers / capabilities / scenario / script-demo / mcp-demo / index
  pages/index.astro       中文页 /
  pages/en/index.astro    英文页 /en/
  styles/global.css       全站样式（令牌、首屏演示、版式、示例代码、矩阵）
  styles/demo.css         #demo 交互演示区样式（模拟手机、控制后端、对话与 Trace）
  assets/icon.webp        来自主仓库 mipmap-xxxhdpi 的应用图标
public/
  favicon.webp  og.png  robots.txt  _headers
```

## 内容维护约定

- **版本号、安装包体积不写死**：`src/lib/release.ts` 在构建时请求 GitHub API `releases/latest`，把结果注入下载按钮和安装包列表；离线或 API 失败时回退到 `FALLBACK`（当前 `1.2.7`），此时页面不展示版本号与体积，避免展示可能过期的信息。升级版本后如希望离线兜底也保持最新，改 `FALLBACK.version` 即可。
- **文档只索引不复制**：`src/content.ts` 里的文档卡片直接外链 GitHub `main/docs/*.md`，避免与主仓库文档漂移。核心文档目前为简体中文，`docs.notice` 会在文档区明确提示。
- **文档区默认只展示核心文档**：`DocItem.core: true` 的 6 篇（使用与脚本 2 篇、控制与连接 2 篇、开发与维护 2 篇）直接可见，其余收进「展开其余 N 篇文档」按钮；新增或调整文档时记得标出 `core`。
- **首屏演示**：`HeroPhone.astro` 用纯 CSS 循环播放「待办列表 → 新建待办 → 输入 → 保存 → 新待办出现」，文案复用 `demo.script.ui`（中英文自动各自本地化），`prefers-reduced-motion` 下停在最终状态。循环统一延后 `--hero-loop-delay`（0.45s）起步，等手机滑入动画落定后再走第 0 步；新增 10s 循环动画时记得一起加这个延迟。页面不再使用任何 App 截图；如主仓库模拟界面有变，只需同步这里的标记与 `global.css` 的 `.hero-*` 样式。
- **手机端默认收起演示**：在 `≤640px` 且 JS 可用（`<head>` 内联脚本给 `<html>` 加 `.js`）时，`.hero-visual` 与 `.demo-section` 默认隐藏，只保留「查看界面演示」按钮和 `.demo-launcher` 标题占位；点击按钮分别切换对应面板的 `.is-mobile-open`、`aria-expanded` 与文案。`#demo` 在包住标题占位与演示区的外层 `.demo-block` 上，`#demo-script` / `#demo-mcp` 锚点放在它顶部；`Landing.astro` 底部脚本会在通过这三个哈希进入时自动展开演示，避免导航与锚点落空。无 JS 时 `.js` 不存在，全部内容保持可见。断点规则在 `global.css` / `demo.css` 的 `@media (max-width: 640px)` 里，按钮沿用 `data-mobile-toggle`、`aria-controls`、`aria-expanded` 约定。
- **手机端紧凑节奏与触控热区**：`≤640px` 时 `.section` 上下 padding 为 44px、`.section-head` 下边距 24px，首屏 / 交互演示 / 快速开始 / 用例 / 进阶能力 / 文档 / 页脚在各自 `@media (max-width: 640px)` 里收紧留白。进阶能力的 8 项特性在手机端改为 2 列紧凑发丝卡片，JS 可用时默认只露前 4 项（`Landing.astro` 的 `FEATURE_CORE_COUNT = 4`），其余由 `[data-features-toggle]` 展开；桌面端 8 项始终全部显示，无 JS 时也全部显示。所有手机端交互控件（顶栏按钮、Tab、复制、展开按钮、播放控制、进度条、后端开关等）的点击热区至少 44px：能直接改盒子的设 `min-height` / `min-width`；不便改视觉尺寸的行内链接、能力开关与工具明细 `<summary>` 用绝对定位的 `::after` 扩展热区，新增这类控件时记得同步留出行距，避免热区重叠。
- **进入动画**：首屏（Hero）用纯 CSS keyframes 在 `prefers-reduced-motion: no-preference` 下立即播放；首屏以下通过 `Landing.astro` `<head>` 内联脚本给 `<html>` 加 `has-reveal`（仅支持 `IntersectionObserver` 且未开启减弱动效时，3 秒未被页面脚本接管会自动移除），底部脚本观察 `[data-reveal]` 元素，进入视口时加 `.is-in` 触发一次，不重播。`data-reveal="head"` 表示区块标题组（kicker → h2 → 副标题依次浮现），其余元素上的 `--i` 是级联序号（步进 `--enter-step`）。新增区块要入场时只需加 `data-reveal`（列表项配 `style="--i:N"`）；不要再把 `data-reveal` 加到 `.feature` 这类会被 1px 发丝网格底色透出的单元上，`.features-grid` 是整体入场的。Tab 切换与「展开其余文档」的轻量淡入分别在 `global.css` / `demo.css` 的 `no-preference` 区间里。
- **`og.png`**：1200×630 专门分享图（墨绿黑点阵底 + 品牌绿标题 + 代码卡片），`Landing.astro` 中声明了 `og:image:width/height`。更换时保持 1200×630 并同步更新 `og:image:alt`。
- **能力矩阵与脚本示例**：控制模式矩阵内容来自主仓库 `docs/CONTROL_MODES.md`，该文档是唯一事实源；矩阵有变化时两边一起改。两者现在是「进阶能力」区块里的 Tab（`#scripts` / `#modes` 可直接打开对应面板并把 Tab 栏滚进视口），脚本示例的语法着色在构建期完成（`Landing.astro` 的 `highlightLine` / `renderCode`，零运行时依赖），复制按钮只复制当前可见示例。
- **页面结构**：首屏（价值主张 + 活体演示手机 + 下载入口）→ 交互演示 → 快速开始（四步 + 安装包 + 安全与使用边界提示条）→ 能做什么（三类入口）→ 进阶能力（能力清单发丝网格 + 脚本示例 / 控制模式矩阵 Tab）→ 文档索引（核心文档 + 展开全部）→ 页脚。
- **交互演示（`#demo`）**：中英文案在 `src/content.ts` 的 `demo` 字段，语言无关的步骤元数据与模拟手机状态在 `src/scripts/demo/scenario.ts`，能力解析在 `src/scripts/demo/capabilities.ts`（与 `CONTROL_MODES.md` 对齐，演示里使用预设输入优先级），MCP 工具名与默认开关以 `docs/MCP.md` 为准。步骤数量、代码高亮行号在构建期校验；调整步骤或代码行时请同步修改三处。演示区不单独占一行放模拟声明，Tab 栏右侧保留中性的「可交互模拟演示」徽标。脚本演示的 6 个控制后端开关默认全部开启并始终显示（不折叠）：桌面端悬浮在代码列右侧，窄屏排在手机与代码之后；用户逐个关闭后可看到同类后端接管，读屏或操控任一类全部关闭时步骤暂停并提示，重新开启后自动继续；全部能力都关闭后才显示「恢复全部开启」。`#demo-script` / `#demo-mcp` 可直接打开对应 Tab。
- **演示布局**：`ScriptDemo.astro` 的 DOM 顺序是 手机 → 代码 → 控制后端，与窄屏顺序一致；>1120px 时控制后端作为悬浮卡片叠在代码列右下角，向右、向下略微探出代码窗口边界，代码与滚动条在右侧预留避让空间；≤1120px 时控制后端横跨整行排在手机与代码下方（3 列），≤820px 时改为单列 手机 → 代码 → 控制后端，保证点播放第一眼看到手机，≤640px 时控制后端改 2 列。演示区不再有外层大壳，模拟演示徽标使用中性色而不是警示色。
- **演示播放行为**：服务端渲染第 0 步（无 JS 仍可读）；进入视口后首次自动播放会延后约 250ms（`AUTO_START_DELAY`，等演示外壳的入场动画先落定，等待期间滚出视口 / 切 Tab / 切到后台会作废并重新排队），之后离开视口 / 切到后台自动暂停；自动播放播完最后一步后停在末步（按钮变为重播），点重播才从头开始；`prefers-reduced-motion` 下不自动播放，仍可手动逐步与切换能力开关。能力开关变化从下一步生效，被阻断的当前步在满足条件后自动继续（若之前在自动播放则继续播放）。字幕按最长一条预留高度，切换步骤时工具栏与下方内容不跳动。

## 设计约定（改样式前先看）

- **颜色**：只用 `global.css: :root` 里的语义令牌。绿 = 品牌 / 可操作 / 正向；琥珀 `--warn*` = 警示 / 被阻断 / 安全提示；其余一律用中性表面与文字色。不要再引入蓝紫或青色。
- **表面与圆角**：三层表面（`--bg` / `--bg-elev-1` / `--bg-elev-2`）+ 代码底 `--bg-code`；圆角只用 `--radius`(16) / `--radius-sm`(10) / 胶囊，手机外壳等硬件形状除外。
- **字体**：`--font-sans`（Inter Variable + 系统中文字体）与 `--font-mono`（JetBrains Mono Variable）已在 `Landing.astro` 顶部引入；中文小字不要低于 13px，代码示例桌面 13.5px / 手机 12.5px。`.kicker` 使用 `//` 前缀与等宽字体。
- **按钮图标**：`.btn svg` 统一 `fill: none; stroke: currentColor`；新增按钮图标必须按描边风格绘制。
- **交互**：hover 只给真正可点击的元素；Tab 均带 `role="tablist"` / `aria-selected` 与方向键切换。
- **动效**：进入动画只用 `opacity` + `transform` 与 `global.css: :root` 里的动效令牌（`--ease-out` / `--ease-pop` / `--enter-step`），统一用 `animation … backwards` 而不是 `transition`，动画结束即交还自然样式（不残留 `transform`，不影响 hover 过渡与 sticky 定位）；一次只播一遍，滚回去不重播。所有入场与切换动画都包在 `prefers-reduced-motion: no-preference` 里，减弱动效时页面与无 JS 时完全一致。

## 部署到 Cloudflare Pages

方式一：Git 集成

- Build command：`npm run build`
- Build output directory：`dist`
- 环境变量：`NODE_VERSION=22`（或依赖 `.node-version`）

方式二：本地构建后直接上传

```bash
npm run build
npx wrangler pages deploy dist --project-name izukijs
```
