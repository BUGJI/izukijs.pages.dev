import type { DemoContent } from './scripts/demo/types';
import { MCP_STEPS, SCRIPT_STEPS } from './scripts/demo/scenario';

export type Lang = 'zh' | 'en';

export const LINKS = {
  repo: 'https://github.com/BUGJI/IzukiJS',
  issues: 'https://github.com/BUGJI/IzukiJS/issues',
  releases: 'https://github.com/BUGJI/IzukiJS/releases',
  docs: 'https://github.com/BUGJI/IzukiJS/tree/main/docs',
  docsBlob: 'https://github.com/BUGJI/IzukiJS/blob/main/docs',
  hid: 'https://github.com/BUGJI/IzukiJS_HID',
  qq: 'https://qm.qq.com/q/88YNoZnH5m',
  license: 'https://github.com/BUGJI/IzukiJS/blob/main/LICENSE',
  changelog: 'https://github.com/BUGJI/IzukiJS/blob/main/CHANGELOG.md',
  contributing: 'https://github.com/BUGJI/IzukiJS/blob/main/CONTRIBUTING.md',
} as const;

export type FeatureIcon =
  | 'layers'
  | 'code'
  | 'history'
  | 'folder'
  | 'eye'
  | 'screen'
  | 'bot'
  | 'bell';

export interface Feature {
  icon: FeatureIcon;
  title: string;
  text: string;
}

export type MatrixCell = 'yes' | 'no' | 'partial' | 'downgrade' | 'api30' | 'hidv2';

export interface MatrixRow {
  name: string;
  cells: [MatrixCell, MatrixCell, MatrixCell, MatrixCell, MatrixCell];
}

export interface DocItem {
  name: string;
  href: string;
  desc: string;
  /** 首屏默认展示的核心文档，其余收进「展开全部」 */
  core?: boolean;
}

export interface DocGroup {
  title: string;
  items: DocItem[];
}

export interface Content {
  htmlLang: string;
  meta: { title: string; description: string };
  langSwitch: { label: string; href: string; hreflang: string };
  brand: { name: string; tagline: string };
  nav: Array<{ href: string; label: string }>;
  navCta: string;
  hero: {
    eyebrow: string;
    /** 每一行由若干片段组成，hi 片段用品牌色高亮 */
    titleLines: Array<Array<{ text: string; hi?: boolean }>>;
    lead: string;
    download: string;
    universalName: string;
    universalNote: string;
    github: string;
    phoneLabel: string;
    backendsLabel: string;
  };
  useCases: {
    kicker: string;
    title: string;
    sub: string;
    items: Array<{
      icon: FeatureIcon;
      tag: string;
      title: string;
      text: string;
      bullets: string[];
      href: string;
      linkLabel: string;
    }>;
  };
  demo: DemoContent;
  advanced: {
    kicker: string;
    title: string;
    sub: string;
  };
  features: {
    items: Feature[];
    moreTitle: string;
    more: string[];
  };
  matrix: {
    kicker: string;
    title: string;
    sub: string;
    headers: [string, string, string, string, string];
    capabilityCol: string;
    rows: MatrixRow[];
    cellLabels: Record<MatrixCell, string>;
    notes: string[];
    link: string;
  };
  scripts: {
    kicker: string;
    title: string;
    sub: string;
    examples: Array<{ title: string; file: string; code: string }>;
    link: string;
    link2: string;
  };
  quickStart: {
    kicker: string;
    title: string;
    sub: string;
    facts: string[];
    steps: Array<{ title: string; text: string }>;
    downloadTitle: string;
    downloadSub: string;
    assets: Array<{ name: string; label: string; note: string; primary?: boolean }>;
    installNote: string;
  };
  docs: {
    kicker: string;
    title: string;
    sub: string;
    notice: string;
    groups: DocGroup[];
  };
  disclaimer: {
    title: string;
    paragraphs: string[];
  };
  footer: {
    tech: string;
    links: Array<{ href: string; label: string }>;
    license: string;
  };
}

const zh: Content = {
  htmlLang: 'zh-CN',
  meta: {
    title: 'Izuki JS — 用 JavaScript 自动化你的 Android 手机',
    description:
      '用 JavaScript 自动化 Android 手机：完成点击、输入、找图与 OCR，按需组合无障碍、Shizuku、无线调试、Root 或蓝牙 HID 控制后端，并支持 Auto.js 旧脚本兼容、AI Agent 脱困与 MCP 服务器。',
  },
  langSwitch: { label: 'English', href: '/en/', hreflang: 'en' },
  brand: { name: 'Izuki JS', tagline: 'Android 自动化脚本运行时' },
  nav: [
    { href: '#demo', label: '交互演示' },
    { href: '#start', label: '快速开始' },
    { href: '#use-cases', label: '能做什么' },
    { href: '#advanced', label: '进阶能力' },
    { href: '#docs', label: '文档' },
  ],
  navCta: '下载 APK',
  hero: {
    eyebrow: 'Android 9+ · GPL-3.0 开源 · Root 可选',
    titleLines: [
      [{ text: '用 ' }, { text: 'JavaScript', hi: true }, { text: '，' }],
      [{ text: '自动化你的 Android 手机' }],
    ],
    lead: '写脚本完成点击、输入、识字和重复操作。无障碍、Shizuku、无线调试、Root 与蓝牙 HID 按需组合，自动选择当前可用的控制方式。',
    download: '下载通用版 APK',
    universalName: 'izukijs-universal-release.apk',
    universalNote: '推荐，适配绝大多数设备',
    github: '在 GitHub 上查看',
    phoneLabel: '演示动画：脚本在待办应用中自动新建一条待办',
    backendsLabel: '5 种控制后端，按能力自动接管',
  },
  useCases: {
    kicker: '能做什么',
    title: '先看你属于哪一种',
    sub: '同一套运行时，解决三类常见问题。选一个最接近你的入口，不用先读完全部技术细节。',
    items: [
      {
        icon: 'layers',
        tag: '重复操作自动化',
        title: '把每天重复的点按交给脚本',
        text: '用 JavaScript 组合点击、输入、读屏和 OCR，完成签到、填表、巡检和日常任务。',
        bullets: ['无障碍 + Shizuku 混合控制', '持续录屏，一次授权反复截图'],
        href: '#demo',
        linkLabel: '看一遍脚本怎么跑',
      },
      {
        icon: 'history',
        tag: 'Auto.js 用户',
        title: '旧脚本不用推倒重写',
        text: '首行加 // @compat autojs6，继续用熟悉的 selector、UiObject 与 files 写法，再按需迁移。',
        bullets: ['兼容 AutoX / AutoJs6 / Auto.js v6', '不支持的阻断项会明确报错'],
        href: '#scripts',
        linkLabel: '查看兼容示例',
      },
      {
        icon: 'bot',
        tag: 'AI · 开发者',
        title: '让 AI 客户端真正操作手机',
        text: '内置 MCP 服务器，把截图、点击、OCR 和文本输入暴露给 Claude Desktop、Cursor、Cline 等客户端。',
        bullets: ['仅本机或局域网监听，支持令牌鉴权', '工具级开关，可限制为只读'],
        href: '#demo-mcp',
        linkLabel: '看 Agent × MCP 演示',
      },
    ],
  },
  demo: {
    kicker: '交互演示',
    title: '看它把一件小事完整做完',
    sub: '先看结果：脚本从待办应用里识别按钮、填写内容并保存。也可以拨一拨控制后端开关，看看关掉几个之后它还能不能继续。',
    tabs: { script: '脚本运行', mcp: 'Agent × MCP' },
    footnote: '能力矩阵、脚本 API 与 MCP 工具名以主仓库文档为准。',
    links: { modes: '控制模式文档', mcp: 'MCP 文档', scriptApi: '脚本 API' },
    noscript: '交互演示需要启用 JavaScript；启用后可切换步骤、拨动控制后端开关并查看代码与手机画面。',
    common: {
      tabsLabel: '演示类型',
      simBadge: '可交互模拟演示',
      stepLabel: '步骤',
      controlsLabel: '演示播放控制',
      controls: {
        prev: '上一步',
        next: '下一步',
        play: '播放演示',
        pause: '暂停演示',
        replay: '重播演示',
      },
      home: {
        date: '10月16日 星期五',
        apps: {
          todo: '待办',
          chat: '聊天',
          settings: '设置',
          camera: '相机',
          music: '音乐',
          weather: '天气',
        },
      },
    },
    script: {
      editorFile: 'demo-todo.js',
      editorTitle: '脚本演示 · 待办',
      phoneLabel: '模拟手机：待办应用演示',
      code: [
        '// @need app, ocr',
        '// 把「周五 15:00 项目评审」记进待办',
        'app.launch("com.example.todo");',
        'sleep(1200);',
        '',
        '// 读屏：OCR 找到「新建待办」并点击',
        'var fab = ocr.find("新建待办");',
        'if (fab) click(fab.x, fab.y);',
        '',
        '// 读屏 + 操控：找到输入框，点击并输入',
        'var field = ocr.find("要做什么？");',
        'if (field) click(field.x, field.y);',
        'input("周五 15:00 项目评审");',
        '',
        '// 读屏 + 操控：找到「保存」并点击',
        'var save = ocr.find("保存");',
        'if (save) click(save.x, save.y);',
      ],
      steps: [
        {
          title: '启动待办应用',
          desc: 'app.launch() 不依赖控制后端；手机从桌面切到待办列表。',
        },
        {
          title: '读屏：OCR 定位「新建待办」',
          desc: '截图后识别文字，只需要一个读屏后端；演示预设优先持续录屏，其次是能截图的无障碍。',
        },
        {
          title: '操控：点击「新建待办」',
          desc: '坐标点击交给操控后端；无障碍、Shizuku、无线调试、Root、蓝牙 HID 都能提供。',
        },
        {
          title: '读屏 + 操控：填写待办标题',
          desc: 'OCR 命中输入框后点击并逐字输入——读屏和操控各司其职，缺哪一类就停在哪一类。',
        },
        {
          title: '读屏 + 操控：保存并完成',
          desc: 'OCR 找到「保存」并点击，回到列表后新待办已出现；脚本只用了读屏和操控两类能力。',
        },
      ],
      blocked: {
        badge: '已暂停 · 缺少能力',
        readNone: {
          title: '没有可用的读屏后端',
          hint: '开启「持续录屏」「无障碍」（API 30+）或 Shizuku / 无线调试 / Root 之一后自动继续；蓝牙 HID 只能操控，不能读屏。',
        },
        operateNone: {
          title: '没有可用的操控后端',
          hint: '开启「无障碍」「Shizuku」「无线调试」「Root」或「蓝牙 HID」任一后自动继续；持续录屏只能读屏，不能操控。',
        },
      },
      caps: {
        title: '控制后端',
        hint: '全部开启。随便关掉几个试试：读屏、操控各留一个就能继续。',
        resetLabel: '恢复全部开启',
        linkLabel: '查看完整能力对照',
        backends: ['a11y', 'capture', 'shizuku', 'wireless', 'root', 'hid'],
        rows: {
          a11y: { name: '无障碍' },
          capture: { name: '持续录屏' },
          shizuku: { name: 'Shizuku' },
          wireless: { name: '无线调试' },
          root: { name: 'Root' },
          hid: { name: '蓝牙 HID' },
        },
        roles: { read: '读屏', operate: '操控' },
      },
      ui: {
        listTitle: '待办',
        listSub: '10月16日 星期五',
        chipAll: '全部',
        chipToday: '今天',
        itemMilk: '买牛奶',
        itemMilkTag: '今天',
        itemMail: '回复设计邮件',
        itemMailTag: '已完成',
        itemNewTag: '新',
        fab: '新建待办',
        editTitle: '新建待办',
        fieldLabel: '标题',
        placeholder: '要做什么？',
        save: '保存',
        hlOcr: 'OCR 命中',
        taskText: '周五 15:00 项目评审',
      },
    },
    mcp: {
      chatTitle: 'Agent 对话',
      chatSub: '模拟 AI 客户端（Claude Desktop / Cursor 等）',
      phoneLabel: '模拟手机：聊天应用演示',
      progress: {
        running: '正在执行 · 工具调用 {done} / {total}',
        done: '已完成 · 共 {total} 次工具调用',
        showDetails: '查看工具调用',
        hideDetails: '收起',
        pendingLabel: '调用中…',
      },
      steps: [
        {
          title: '用户对 Agent 下达任务',
          desc: '用一句自然语言说清目标；此时手机端还没有任何动作。',
          chat: { kind: 'user', text: '明早 9 点的评审会帮我确认一下，然后在工作群说我准时到。' },
        },
        {
          title: '启动聊天应用',
          desc: 'Agent 截屏确认当前界面，再按包名拉起聊天应用；手机从桌面进入聊天列表。',
          tools: [
            { name: 'screenshot', result: '主屏截图已返回' },
            { name: 'app', result: '已切到聊天列表' },
          ],
        },
        {
          title: '打开「项目评审群」',
          desc: '按文字定位群聊并点击，等界面切换稳定后返回。',
          tools: [{ name: 'click', result: '已打开项目评审群' }],
        },
        {
          title: '读取群消息',
          desc: 'OCR 识别群聊内容，确认评审时间和地点。',
          tools: [{ name: 'ocr', result: '明早 9:00 评审，3F 会议室' }],
        },
        {
          title: '输入回复',
          desc: '点击输入框，写入「明早 9 点评审，我准时到」，输入完成后收起软键盘。',
          tools: [
            { name: 'click', result: '输入框已聚焦' },
            { name: 'text', result: '已输入并收起键盘' },
          ],
        },
        {
          title: '发送并确认',
          desc: '点击发送，再确认刚发出的消息确实出现在群里。',
          tools: [
            { name: 'click', result: '消息已发出' },
            { name: 'wait', result: '已确认消息出现在群里' },
          ],
        },
        {
          title: 'Agent 汇总结果',
          desc: '所有工具调用已完成：先确认会议，再在群里回复。全程未使用 Shell 或运行脚本权限。',
          chat: {
            kind: 'agent',
            text: '已经确认：明早 9:00 评审会，地点 3F 会议室。也在项目评审群里回复了「明早 9 点评审，我准时到」。',
            badges: ['8 次工具调用', '未使用 Shell / 运行脚本'],
          },
        },
      ],
      ui: {
        chatsTitle: '聊天',
        chatsSearch: '搜索',
        groupName: '项目评审群',
        groupPreview: '王工：明早 9:00 评审，3F 会议室',
        groupTime: '09:12',
        groupBadge: '2',
        peerWang: '王工',
        peerWangPreview: '方案我先看一下，明天聊',
        peerWangTime: '昨天',
        family: '家人群',
        familyPreview: '周末回家吃饭吗？',
        familyTime: '昨天',
        files: '文件传输助手',
        filesPreview: '已收到 1 个文件',
        filesTime: '周一',
        chatHeader: '项目评审群',
        chatHeaderSub: '12 人',
        dayDivider: '今天 09:12',
        msg1Sender: '王工',
        msg1Text: '明早 9:00 评审，3F 会议室',
        msg2Sender: '李工',
        msg2Text: '收到，别忘了带电脑',
        inputPlaceholder: '发送消息…',
        sendLabel: '发送',
        typedText: '明早 9 点评审，我准时到',
        sentMeta: '已发送',
        hlOcr: 'OCR 命中',
        hlSent: '已发送',
        hlInput: '输入框聚焦',
      },
    },
  },
  advanced: {
    kicker: '进阶能力',
    title: '一个运行时，覆盖自动化完整链路',
    sub: '能力按需开启；脚本示例与控制模式对照放在下方，第一次使用可以先看「快速开始」。',
  },
  features: {
    items: [
      {
        icon: 'layers',
        title: '多控制后端，自动切换',
        text: '无障碍、Shizuku、无线调试、Root、蓝牙 HID 统一调度。读屏与操控分别解析，首选不可用时自动换下一个。',
      },
      {
        icon: 'code',
        title: '独立的 JavaScript 运行时',
        text: '每个脚本运行在隔离的 QuickJS 中；用 // @need 声明所需能力，再调用 app、ocr、images、http、ai 等接口。',
      },
      {
        icon: 'history',
        title: 'Auto.js 经典脚本兼容',
        text: '首行加 // @compat autojs6，即可沿用 selector、UiObject、files、storages 等经典写法；不支持的阻断项会明确报错。',
      },
      {
        icon: 'folder',
        title: '多文件项目与 ZIP 导入',
        text: '支持 projects/<id>/ 目录、require 相对路径、index.js、JSON 模块与 package.json main；脚本目录可在私有目录与共享存储间切换。',
      },
      {
        icon: 'eye',
        title: '视觉识别与 OCR',
        text: 'OpenCV 找图、找色与特征匹配；MLKit 本地中文 OCR，可回退在线 OCR；可选 ONNX 分类与 YOLO 目标检测。',
      },
      {
        icon: 'screen',
        title: '持续录屏与后台虚拟屏',
        text: '屏幕捕获一次授权常驻，反复供截图、找图与 OCR 使用；虚拟屏通过 Shizuku 在后台运行目标应用，主屏不受影响。',
      },
      {
        icon: 'bot',
        title: 'AI Agent 脱困与 MCP 服务器',
        text: '脚本卡住时交给 OpenAI 兼容模型观察并操作屏幕；MCP 服务器可把读屏与操控暴露给 Claude Desktop、Cursor、Cline 等客户端。',
      },
      {
        icon: 'bell',
        title: '通知、定时与远程控制',
        text: '支持 Webhook、Bark、Telegram、ntfy、钉钉、企微、飞书等推送渠道；Cron / 充电 / Wi-Fi / 解锁触发，以及设备主动外连的远程控制协议。',
      },
    ],
    moreTitle: '还有这些',
    more: [
      '布局分析器生成选择器代码',
      '可拖动调试悬浮窗与悬浮控制条',
      '快捷磁贴一键运行',
      '脚本标签、搜索与版本历史',
      '配置导出 / 导入（Keystore 加密）',
      '锁屏自主解锁（滑动 / PIN / 图案）',
      '录制管理',
      '音量键快速停止',
      '应用内更新',
    ],
  },
  matrix: {
    kicker: '控制模式',
    title: '统一能力模型，按需协商与降级',
    sub: '读界面与发指令各取所长：无障碍、Shizuku、无线调试、Root 与蓝牙 HID 都按能力协商，可全局或按能力指定优先级，自动选择当前真正可用的后端。',
    capabilityCol: '能力',
    headers: ['无障碍', 'Shizuku', '无线调试', 'Root', '蓝牙 HID'],
    rows: [
      { name: '手势 / 绝对坐标', cells: ['yes', 'yes', 'yes', 'yes', 'yes'] },
      { name: '复杂轨迹（曲线 / 多指 / 停顿）', cells: ['yes', 'downgrade', 'downgrade', 'downgrade', 'hidv2'] },
      { name: '键盘 / 文本', cells: ['partial', 'yes', 'yes', 'yes', 'yes'] },
      { name: '读控件树（脚本 selector.*）', cells: ['yes', 'no', 'no', 'no', 'no'] },
      { name: '截图', cells: ['api30', 'yes', 'yes', 'yes', 'no'] },
      { name: 'Shell', cells: ['no', 'yes', 'yes', 'yes', 'no'] },
      { name: '定向到虚拟屏 display', cells: ['no', 'yes', 'yes', 'yes', 'no'] },
    ],
    cellLabels: {
      yes: '支持',
      no: '不支持',
      partial: '部分',
      downgrade: '降级',
      api30: 'API 30+',
      hidv2: 'v2+ 固件',
    },
    notes: [
      '脚本侧「读控件树」只有无障碍后端支持；Shizuku / 无线调试 / Root 的 uiautomator dump 仅用于 AI Agent 与 MCP 的读屏兜底。',
      '后台虚拟屏与 Shizuku 特权解锁依赖 Shizuku；无线调试只提供 Shell 级能力，需要 Android 11+，Android 17+ 首次使用还需允许「本地网络」权限。',
      '权限按需保留：只为当前脚本开启必需的控制后端，其余能力可以关闭，减少不必要的权限暴露。',
    ],
    link: '查看完整控制模式文档',
  },
  scripts: {
    kicker: '脚本示例',
    title: '写 JavaScript，或者沿用你熟悉的 Auto.js 写法',
    sub: '每个脚本拥有独立的 QuickJS 运行时，失败降级不抛异常；旧脚本通常只需要在第一行声明兼容模式。',
    examples: [
      {
        title: '基础脚本',
        file: 'login.js',
        code: `// 打开应用 → 等待登录按钮 → 点击
app.launch("com.example.app");
sleep(1500);

var hit = ocr.find("登录");
if (hit) {
  click(hit.x, hit.y);
  log("已点击登录 @ " + hit.x + "," + hit.y);
}

// 读控件树点击
if (selector.existsById("com.example.app:id/confirm")) {
  selector.clickById("com.example.app:id/confirm");
}

// 卡住时交给 AI 脱困
if (ai.available()) {
  var screen = "关闭广告弹窗并回到首页。屏幕文字：" + ocr.recognize();
  ai.run(screen, {
    maxSteps: 6,
    onTool: function (name, args) {
      log("→ " + name + " " + args);
    }
  });
}`,
      },
      {
        title: 'Auto.js 经典脚本',
        file: 'legacy.js',
        code: `// @compat autojs6
// 首行声明兼容模式，旧脚本无需重写
toast("开始运行");

var btn = text("登录").findOne(3000);
if (btn) {
  btn.click();
  sleep(800);
}

setTimeout(function () {
  log("完成");
}, 500);`,
      },
    ],
    link: '查看脚本 API 文档',
    link2: '旧脚本迁移指南',
  },
  quickStart: {
    kicker: '快速开始',
    title: '四步跑起第一个脚本',
    sub: '从下载到运行不超过几分钟，所有高权限能力都由你按需开启。',
    facts: ['Android 9 及以上', '不 Root 也能开始', '权限按需开启，可随时关闭'],
    steps: [
      {
        title: '下载并安装',
        text: '直接安装通用版 APK 即可，无需区分设备架构；安装时若提示「未知来源」，需在系统设置中允许该来源。',
      },
      {
        title: '按需授权',
        text: '打开「运行 → 权限与能力」，按「读取 / 操作 / 附加能力」分组开启。推荐先用无障碍读控件树，再按需要启用 Shizuku / 无线调试 / Root / HID。',
      },
      {
        title: '新建并运行脚本',
        text: '在「脚本」页新建脚本，编辑器内直接编写、补全，并从光标处或开头运行；运行中可用音量键快速停止。',
      },
      {
        title: '解锁进阶能力',
        text: '需要无限截图时授权「屏幕捕获」；在「设置」页配置 MCP 服务器、远程控制、通知渠道与定时任务。',
      },
    ],
    downloadTitle: '选择安装包',
    downloadSub: '通用版适合绝大多数用户；想减小下载体积，也可按设备架构选择拆分包。',
    assets: [
      { name: 'izukijs-universal-release.apk', label: '通用版', note: '推荐，适配绝大多数设备', primary: true },
      { name: 'izukijs-arm64-v8a-release.apk', label: 'arm64-v8a', note: '绝大多数现代手机' },
      { name: 'izukijs-armeabi-v7a-release.apk', label: 'armeabi-v7a', note: '较老的 32 位设备' },
      { name: 'izukijs-x86_64-release.apk', label: 'x86_64', note: '模拟器 / x86 平板' },
    ],
    installNote: '安装包来自 GitHub Releases。自行构建 Release 前需按贡献指南配置正式签名。',
  },
  docs: {
    kicker: '文档',
    title: '文档都在 GitHub 维护',
    sub: '站点只做索引、不复制正文，避免出现两套版本。',
    notice: '核心文档目前以简体中文维护，文档链接会打开 GitHub 上的中文原文。',
    groups: [
      {
        title: '使用与脚本',
        items: [
          { name: 'SCRIPT_API.md', href: 'SCRIPT_API.md', desc: '脚本 API 速查：全局函数、输入、选择器、找图、OCR、AI 等', core: true },
          { name: 'LEGACY_COMPAT.md', href: 'LEGACY_COMPAT.md', desc: 'AutoX / AutoJs6 / Auto.js 旧脚本迁移与兼容模式诊断 CLI', core: true },
          { name: 'TOOLS.md', href: 'TOOLS.md', desc: '工具与权限说明：控制模式、持续录屏、调试悬浮窗、定时任务、日志' },
          { name: 'AGENT_OVERVIEW.md', href: 'AGENT_OVERVIEW.md', desc: '面向 AI Agent 的功能与开关总览' },
        ],
      },
      {
        title: '控制与连接',
        items: [
          { name: 'CONTROL_MODES.md', href: 'CONTROL_MODES.md', desc: '能力矩阵、授权风险、手势与按键限制、截图来源', core: true },
          { name: 'MCP.md', href: 'MCP.md', desc: '把设备能力暴露给外部 AI 客户端：启用、客户端配置与安全说明', core: true },
          { name: 'REMOTE_API.md', href: 'REMOTE_API.md', desc: '远程控制协议：设备主动外连、批量控制、配置与文件管理' },
          { name: 'REMOTE_SERVER.md', href: 'REMOTE_SERVER.md', desc: 'Node / TypeScript 控制器参考实现：部署、enroll、批量与 mDNS' },
          { name: 'BLE_HID_PROTOCOL.md', href: 'BLE_HID_PROTOCOL.md', desc: '蓝牙 HID 控制协议：GATT 服务、帧格式、坐标映射与连接流程' },
        ],
      },
      {
        title: '开发与维护',
        items: [
          { name: 'ARCHITECTURE.md', href: 'ARCHITECTURE.md', desc: '分层、包职责、脚本运行链路、数据与线程模型', core: true },
          { name: 'EXTENDING.md', href: 'EXTENDING.md', desc: '新增控制后端、脚本 API、MCP 工具、pipeline 识别 / 动作', core: true },
          { name: 'TESTING.md', href: 'TESTING.md', desc: '测试分层、现有覆盖、录制回放回归与设备矩阵' },
          { name: 'CONTRIBUTING.md', href: '../CONTRIBUTING.md', desc: '环境搭建、构建、测试、代码风格、提交与 PR' },
          { name: 'CHANGELOG.md', href: '../CHANGELOG.md', desc: '版本变更记录' },
        ],
      },
    ],
  },
  disclaimer: {
    title: '安全与使用边界',
    paragraphs: [
      'Izuki JS 是一个面向个人设备自动化与无障碍场景的实验性运行时。请仅在你拥有或明确获授权的设备上使用，并遵守当地法律法规及第三方应用的服务条款。',
      '只开启脚本真正需要的能力；蓝牙 HID 注入与 AI Agent 可能触及第三方应用的使用条款，请仅在你有权操作的设备与场景中使用。',
      '项目处于早期实验阶段，脚本 API 与各后端行为可能随时变更，不建议用于关键任务或生产环境。本项目按 GPL-3.0「按原样」提供，不保证稳定性与适用性，使用者需自行承担使用后果。',
    ],
  },
  footer: {
    tech: 'Kotlin 2.4.21 · Jetpack Compose · QuickJS · Shizuku · OpenCV · MLKit',
    links: [
      { href: 'https://github.com/BUGJI/IzukiJS', label: 'GitHub' },
      { href: 'https://github.com/BUGJI/IzukiJS/releases', label: 'Releases' },
      { href: 'https://github.com/BUGJI/IzukiJS/issues', label: '问题反馈' },
      { href: 'https://qm.qq.com/q/88YNoZnH5m', label: '交流群 1081037168' },
    ],
    license: '© 2026 BUGJI · GNU General Public License v3.0',
  },
};

const en: Content = {
  htmlLang: 'en',
  meta: {
    title: 'Izuki JS — Automate your Android phone with JavaScript',
    description:
      'Use JavaScript to automate Android tasks — taps, typing, image matching and OCR — with Accessibility, Shizuku, Wireless debugging, Root or Bluetooth HID backends, Auto.js legacy compatibility, AI-Agent recovery and an MCP server.',
  },
  langSwitch: { label: '简体中文', href: '/', hreflang: 'zh-CN' },
  brand: { name: 'Izuki JS', tagline: 'Android automation script runtime' },
  nav: [
    { href: '#demo', label: 'Demo' },
    { href: '#start', label: 'Quick start' },
    { href: '#use-cases', label: 'Use cases' },
    { href: '#advanced', label: 'Advanced' },
    { href: '#docs', label: 'Docs' },
  ],
  navCta: 'Download APK',
  hero: {
    eyebrow: 'Android 9+ · Open source GPL-3.0 · Root optional',
    titleLines: [
      [{ text: 'Automate your Android phone' }],
      [{ text: 'with ' }, { text: 'JavaScript', hi: true }],
    ],
    lead: 'Write scripts to tap, type, read the screen and handle repetitive tasks. Combine Accessibility, Shizuku, Wireless debugging, Root and Bluetooth HID — the runtime picks whichever backend is available.',
    download: 'Download universal APK',
    universalName: 'izukijs-universal-release.apk',
    universalNote: 'Recommended — works on most devices',
    github: 'View on GitHub',
    phoneLabel: 'Illustration: a script creating a to-do item automatically',
    backendsLabel: '5 control backends, resolved by capability',
  },
  useCases: {
    kicker: 'Use cases',
    title: 'Find the one closest to you',
    sub: 'One runtime, three common problems. Pick the entry closest to your workflow — no need to read every technical detail first.',
    items: [
      {
        icon: 'layers',
        tag: 'Repetitive tasks',
        title: 'Hand daily taps and forms to a script',
        text: 'Use JavaScript to combine taps, typing, screen reading and OCR for check-ins, forms, inspections and routine tasks.',
        bullets: ['Hybrid Accessibility + Shizuku control', 'Continuous capture: authorize once, reuse frames'],
        href: '#demo',
        linkLabel: 'Watch a script run',
      },
      {
        icon: 'history',
        tag: 'Auto.js users',
        title: 'Keep your old scripts running',
        text: 'Add // @compat autojs6 on the first line and keep using selector, UiObject and files patterns, then migrate at your own pace.',
        bullets: ['AutoX / AutoJs6 / Auto.js v6 compatible facade', 'Unsupported blockers fail with a clear error'],
        href: '#scripts',
        linkLabel: 'See a compatibility example',
      },
      {
        icon: 'bot',
        tag: 'AI · Developers',
        title: 'Let AI clients actually operate the phone',
        text: 'The built-in MCP server exposes screenshots, taps, OCR and text input to Claude Desktop, Cursor, Cline and similar clients.',
        bullets: ['Localhost or LAN listening with token auth', 'Per-tool switches, including read-only mode'],
        href: '#demo-mcp',
        linkLabel: 'Watch the Agent × MCP demo',
      },
    ],
  },
  demo: {
    kicker: 'Interactive demo',
    title: 'Watch one small task run end to end',
    sub: 'Start with the result: the script finds buttons in a to-do app, fills in the text and saves. You can also flip the control-backend switches to see how many you can turn off before the script has to pause.',
    tabs: { script: 'Script run', mcp: 'Agent × MCP' },
    footnote: 'The capability matrix, script API and MCP tool names follow the main repository docs.',
    links: { modes: 'Control modes', mcp: 'MCP docs', scriptApi: 'Script API' },
    noscript: 'The interactive demo needs JavaScript. With it enabled you can step through the workflow, toggle control backends and inspect the code and phone screens.',
    common: {
      tabsLabel: 'Demo type',
      simBadge: 'Interactive simulation',
      stepLabel: 'Step',
      controlsLabel: 'Demo playback controls',
      controls: {
        prev: 'Previous step',
        next: 'Next step',
        play: 'Play demo',
        pause: 'Pause demo',
        replay: 'Replay demo',
      },
      home: {
        date: 'Friday, October 16',
        apps: {
          todo: 'To-do',
          chat: 'Chats',
          settings: 'Settings',
          camera: 'Camera',
          music: 'Music',
          weather: 'Weather',
        },
      },
    },
    script: {
      editorFile: 'demo-todo.js',
      editorTitle: 'Script demo · To-do',
      phoneLabel: 'Simulated phone: to-do app demo',
      code: [
        '// @need app, ocr',
        '// Add "Fri 15:00 Project review" to the to-do list',
        'app.launch("com.example.todo");',
        'sleep(1200);',
        '',
        '// Read the screen: find "New task" with OCR and tap it',
        'var fab = ocr.find("New task");',
        'if (fab) click(fab.x, fab.y);',
        '',
        '// Read + operate: find the title field, tap and type',
        'var field = ocr.find("What needs doing?");',
        'if (field) click(field.x, field.y);',
        'input("Fri 15:00 Project review");',
        '',
        '// Read + operate: find "Save" and tap it',
        'var save = ocr.find("Save");',
        'if (save) click(save.x, save.y);',
      ],
      steps: [
        {
          title: 'Launch the to-do app',
          desc: 'app.launch() needs no control backend. The phone moves from the home screen to the to-do list.',
        },
        {
          title: 'Read: locate “New task” with OCR',
          desc: 'The screenshot is recognized as text. This only needs one read backend — continuous capture is preferred, then Accessibility with screenshot support.',
        },
        {
          title: 'Operate: tap “New task”',
          desc: 'The coordinate tap goes to the current operate backend. Accessibility, Shizuku, Wireless debugging, Root and Bluetooth HID can all serve it.',
        },
        {
          title: 'Read + operate: fill in the title',
          desc: 'OCR hits the title field, then a tap and input() type the text — one capability for reading, one for operating.',
        },
        {
          title: 'Read + operate: save and finish',
          desc: 'OCR finds “Save” and taps it; back on the list the new to-do has appeared. The script uses nothing beyond read and operate.',
        },
      ],
      blocked: {
        badge: 'Paused · capability missing',
        readNone: {
          title: 'No read backend available',
          hint: 'Enable Continuous capture, Accessibility (API 30+), or one of Shizuku / Wireless debugging / Root to continue automatically. Bluetooth HID can only operate, not read.',
        },
        operateNone: {
          title: 'No operate backend available',
          hint: 'Enable any of Accessibility, Shizuku, Wireless debugging, Root or Bluetooth HID to continue automatically. Continuous capture can only read, not operate.',
        },
      },
      caps: {
        title: 'Control backends',
        hint: 'All on. Switch a few off — keep one Read and one Operate backend to continue.',
        resetLabel: 'Turn all back on',
        linkLabel: 'Full capability matrix',
        backends: ['a11y', 'capture', 'shizuku', 'wireless', 'root', 'hid'],
        rows: {
          a11y: { name: 'Accessibility' },
          capture: { name: 'Continuous capture' },
          shizuku: { name: 'Shizuku' },
          wireless: { name: 'Wireless debugging' },
          root: { name: 'Root' },
          hid: { name: 'Bluetooth HID' },
        },
        roles: { read: 'Read', operate: 'Operate' },
      },
      ui: {
        listTitle: 'To-do',
        listSub: 'Friday, October 16',
        chipAll: 'All',
        chipToday: 'Today',
        itemMilk: 'Buy milk',
        itemMilkTag: 'Today',
        itemMail: 'Reply to design email',
        itemMailTag: 'Done',
        itemNewTag: 'New',
        fab: 'New task',
        editTitle: 'New task',
        fieldLabel: 'Title',
        placeholder: 'What needs doing?',
        save: 'Save',
        hlOcr: 'OCR hit',
        taskText: 'Fri 15:00 Project review',
      },
    },
    mcp: {
      chatTitle: 'Agent chat',
      chatSub: 'Simulated AI client (Claude Desktop / Cursor style)',
      phoneLabel: 'Simulated phone: chat app demo',
      progress: {
        running: 'Running · tool calls {done} / {total}',
        done: 'Done · {total} tool calls',
        showDetails: 'Show tool calls',
        hideDetails: 'Hide',
        pendingLabel: 'Calling…',
      },
      steps: [
        {
          title: 'User gives the Agent a task',
          desc: 'The goal is described in plain language. Nothing has happened on the phone yet.',
          chat: {
            kind: 'user',
            text: 'Confirm the 9 AM review tomorrow, then tell the work group I will be there on time.',
          },
        },
        {
          title: 'Launch the chat app',
          desc: 'The Agent takes a screenshot, then brings the chat app to the foreground by package name; the phone moves from the home screen to the chat list.',
          tools: [
            { name: 'screenshot', result: 'Main screen screenshot returned' },
            { name: 'app', result: 'Switched to the chat list' },
          ],
        },
        {
          title: 'Open “Project Review”',
          desc: 'Tap the group by its text and wait for the screen transition to settle.',
          tools: [{ name: 'click', result: 'Opened Project Review' }],
        },
        {
          title: 'Read the group messages',
          desc: 'OCR reads the group chat to confirm the review time and place.',
          tools: [{ name: 'ocr', result: 'Review at 9:00 tomorrow, Room 3F' }],
        },
        {
          title: 'Type the reply',
          desc: 'Tap the input field, write “I’ll be there at 9 tomorrow”, then dismiss the soft keyboard.',
          tools: [
            { name: 'click', result: 'Input focused' },
            { name: 'text', result: 'Text entered and keyboard dismissed' },
          ],
        },
        {
          title: 'Send and confirm',
          desc: 'Tap Send, then confirm the new message really appears in the group.',
          tools: [
            { name: 'click', result: 'Message sent' },
            { name: 'wait', result: 'Message confirmed on screen' },
          ],
        },
        {
          title: 'Agent summarizes the result',
          desc: 'All tool calls completed: the meeting was confirmed first, then the group got the reply. Shell and script-running permissions were never used.',
          chat: {
            kind: 'agent',
            text: 'Confirmed: the review is at 9:00 tomorrow in Room 3F. I also replied “I’ll be there at 9 tomorrow” in the Project Review group.',
            badges: ['8 tool calls', 'No Shell / run_script used'],
          },
        },
      ],
      ui: {
        chatsTitle: 'Chats',
        chatsSearch: 'Search',
        groupName: 'Project Review',
        groupPreview: 'Wang: Review at 9:00 tomorrow, Room 3F',
        groupTime: '09:12',
        groupBadge: '2',
        peerWang: 'Wang',
        peerWangPreview: 'I will look at the deck tonight',
        peerWangTime: 'Yesterday',
        family: 'Family',
        familyPreview: 'Dinner this weekend?',
        familyTime: 'Yesterday',
        files: 'File Transfer',
        filesPreview: '1 file received',
        filesTime: 'Mon',
        chatHeader: 'Project Review',
        chatHeaderSub: '12 members',
        dayDivider: 'Today 09:12',
        msg1Sender: 'Wang',
        msg1Text: 'Review at 9:00 tomorrow, Room 3F',
        msg2Sender: 'Li',
        msg2Text: 'Got it — bring your laptop',
        inputPlaceholder: 'Message…',
        sendLabel: 'Send',
        typedText: "I'll be there at 9 tomorrow",
        sentMeta: 'Sent',
        hlOcr: 'OCR hit',
        hlSent: 'Sent',
        hlInput: 'Input focused',
      },
    },
  },
  advanced: {
    kicker: 'Advanced',
    title: 'One runtime for the whole automation pipeline',
    sub: 'Capabilities are opt-in; script examples and the control-mode matrix are below, and Quick start is the faster first read.',
  },
  features: {
    items: [
      {
        icon: 'layers',
        title: 'Multiple control backends, switched automatically',
        text: 'Accessibility, Shizuku, Wireless debugging, Root and Bluetooth HID share one model. Reading and operating are resolved separately, so the next backend takes over when the preferred one is unavailable.',
      },
      {
        icon: 'code',
        title: 'Isolated JavaScript runtime',
        text: 'Each script runs in its own QuickJS runtime. Declare what it needs with // @need, then call app, ocr, images, http, ai and other APIs.',
      },
      {
        icon: 'history',
        title: 'Auto.js legacy compatibility',
        text: 'Add // @compat autojs6 on the first line to keep using selector, UiObject, files and storages patterns. Unsupported blockers fail with a clear error.',
      },
      {
        icon: 'folder',
        title: 'Multi-file projects & ZIP import',
        text: 'projects/<id>/ directories, require with relative paths, index.js, JSON modules and package.json main. Script storage can switch between app-private and shared storage.',
      },
      {
        icon: 'eye',
        title: 'Vision & OCR',
        text: 'OpenCV image, color and feature matching; local MLKit Chinese OCR with online OCR fallback; optional ONNX classification and YOLO object detection.',
      },
      {
        icon: 'screen',
        title: 'Continuous capture & virtual display',
        text: 'Authorize screen capture once and reuse frames for screenshots, matching and OCR. A virtual display runs the target app in the background through Shizuku while the main screen stays usable.',
      },
      {
        icon: 'bot',
        title: 'AI-Agent recovery & MCP server',
        text: 'When a script gets stuck, an OpenAI-compatible model can observe the screen and operate the device. The MCP server exposes reading and control to Claude Desktop, Cursor, Cline and similar clients.',
      },
      {
        icon: 'bell',
        title: 'Notifications, schedules & remote control',
        text: 'Push channels including Webhook, Bark, Telegram, ntfy, DingTalk, WeCom and Feishu; Cron, charging, Wi-Fi and unlock triggers; a device-initiated remote control protocol.',
      },
    ],
    moreTitle: 'Also included',
    more: [
      'Layout inspector that generates selector code',
      'Draggable debug overlay and floating control bar',
      'Quick Settings tile to run a pinned script',
      'Script tags, search and version history',
      'Config export / import (Keystore encrypted)',
      'Screen-off self unlock (swipe / PIN / pattern)',
      'Recording management',
      'Volume-key emergency stop',
      'In-app updates',
    ],
  },
  matrix: {
    kicker: 'Control modes',
    title: 'One capability model, negotiated and degraded',
    sub: 'Each backend does what it does best. Accessibility, Shizuku, Wireless debugging, Root and Bluetooth HID are negotiated by capability, with global or per-capability priority.',
    capabilityCol: 'Capability',
    headers: ['Accessibility', 'Shizuku', 'Wireless debugging', 'Root', 'Bluetooth HID'],
    rows: [
      { name: 'Gestures / absolute coordinates', cells: ['yes', 'yes', 'yes', 'yes', 'yes'] },
      { name: 'Complex strokes (curves / multi-finger / pause)', cells: ['yes', 'downgrade', 'downgrade', 'downgrade', 'hidv2'] },
      { name: 'Keyboard / text', cells: ['partial', 'yes', 'yes', 'yes', 'yes'] },
      { name: 'View tree (script selector.*)', cells: ['yes', 'no', 'no', 'no', 'no'] },
      { name: 'Screenshots', cells: ['api30', 'yes', 'yes', 'yes', 'no'] },
      { name: 'Shell', cells: ['no', 'yes', 'yes', 'yes', 'no'] },
      { name: 'Target a virtual display', cells: ['no', 'yes', 'yes', 'yes', 'no'] },
    ],
    cellLabels: {
      yes: 'Supported',
      no: 'Not supported',
      partial: 'Partial',
      downgrade: 'Degraded',
      api30: 'API 30+',
      hidv2: 'v2+ firmware',
    },
    notes: [
      'Reading the view tree from scripts only works with the Accessibility backend. uiautomator dump on Shizuku / Wireless debugging / Root is only a screen-reading fallback for the AI Agent and MCP.',
      'The background virtual display and privileged unlock rely on Shizuku. Wireless debugging only provides shell-level capabilities, requires Android 11+, and on Android 17+ needs the local network permission on first use.',
      'Keep permissions to a minimum: enable only the backends a script needs and turn off the rest to reduce unnecessary exposure.',
    ],
    link: 'Read the full control mode docs',
  },
  scripts: {
    kicker: 'Script examples',
    title: 'Write JavaScript — or keep your Auto.js style',
    sub: 'Every script runs in its own QuickJS runtime and degrades gracefully instead of throwing. Old scripts usually just need one compat line at the top.',
    examples: [
      {
        title: 'Basic script',
        file: 'login.js',
        code: `// Launch app -> wait for the login button -> click
app.launch("com.example.app");
sleep(1500);

var hit = ocr.find("Login");
if (hit) {
  click(hit.x, hit.y);
  log("Clicked Login @ " + hit.x + "," + hit.y);
}

// Click via the view tree
if (selector.existsById("com.example.app:id/confirm")) {
  selector.clickById("com.example.app:id/confirm");
}

// Hand over to the AI Agent when stuck
if (ai.available()) {
  var screen = "Dismiss the ad and go home. Screen: " + ocr.recognize();
  ai.run(screen, {
    maxSteps: 6,
    onTool: function (name, args) {
      log("-> " + name + " " + args);
    }
  });
}`,
      },
      {
        title: 'Classic Auto.js script',
        file: 'legacy.js',
        code: `// @compat autojs6
// One compat line on top: no rewrite needed
toast("Starting");

var btn = text("Login").findOne(3000);
if (btn) {
  btn.click();
  sleep(800);
}

setTimeout(function () {
  log("Done");
}, 500);`,
      },
    ],
    link: 'Script API reference',
    link2: 'Legacy migration guide',
  },
  quickStart: {
    kicker: 'Quick start',
    title: 'Run your first script in four steps',
    sub: 'From download to running in a few minutes. Every privileged capability is opt-in.',
    facts: ['Android 9 and above', 'Works without Root', 'Permissions are opt-in and reversible'],
    steps: [
      {
        title: 'Download & install',
        text: 'Install the universal APK — no need to pick an ABI. If Android warns about an unknown source, allow it in system settings first.',
      },
      {
        title: 'Grant what you need',
        text: 'Open Run → Permissions & capabilities and enable modes under Read / Operate / Extra capabilities. Starting with Accessibility for the view tree plus Shizuku / Wireless debugging / Root / HID as needed is a good default.',
      },
      {
        title: 'Create & run a script',
        text: 'Create a script on the Scripts page, write with completion, then run from the cursor or from the top. The volume key stops a running script.',
      },
      {
        title: 'Unlock advanced features',
        text: 'Authorize Screen capture for unlimited frames, then configure the MCP server, remote control, notification channels and scheduled tasks in Settings.',
      },
    ],
    downloadTitle: 'Choose a package',
    downloadSub: 'The universal APK fits almost everyone. To save download size, pick the split APK for your device ABI.',
    assets: [
      { name: 'izukijs-universal-release.apk', label: 'Universal', note: 'Recommended — works on most devices', primary: true },
      { name: 'izukijs-arm64-v8a-release.apk', label: 'arm64-v8a', note: 'Most modern phones' },
      { name: 'izukijs-armeabi-v7a-release.apk', label: 'armeabi-v7a', note: 'Older 32-bit devices' },
      { name: 'izukijs-x86_64-release.apk', label: 'x86_64', note: 'Emulators / x86 tablets' },
    ],
    installNote: 'Packages are served from GitHub Releases. Building a release yourself requires configuring the release signing as described in the contributing guide.',
  },
  docs: {
    kicker: 'Docs',
    title: 'Docs live on GitHub',
    sub: 'This site only indexes the docs and never copies the text, so the two cannot drift apart.',
    notice: 'The core docs are currently maintained in Simplified Chinese. This English page is a landing overview; documentation links open the Chinese originals.',
    groups: [
      {
        title: 'Usage & scripting',
        items: [
          { name: 'SCRIPT_API.md', href: 'SCRIPT_API.md', desc: 'Script API reference: globals, input, selectors, image matching, OCR, AI', core: true },
          { name: 'LEGACY_COMPAT.md', href: 'LEGACY_COMPAT.md', desc: 'Migrating AutoX / AutoJs6 / Auto.js scripts and the diagnostic CLI', core: true },
          { name: 'TOOLS.md', href: 'TOOLS.md', desc: 'Tools and permissions: control modes, capture, debug overlay, schedules, logs' },
          { name: 'AGENT_OVERVIEW.md', href: 'AGENT_OVERVIEW.md', desc: 'Feature and switch overview for AI agents' },
        ],
      },
      {
        title: 'Control & connectivity',
        items: [
          { name: 'CONTROL_MODES.md', href: 'CONTROL_MODES.md', desc: 'Capability matrix, authorization risks, gesture and key limits, capture sources', core: true },
          { name: 'MCP.md', href: 'MCP.md', desc: 'Expose device capabilities to external AI clients: setup, config, security', core: true },
          { name: 'REMOTE_API.md', href: 'REMOTE_API.md', desc: 'Remote control protocol: device-initiated links, batches, config and files' },
          { name: 'REMOTE_SERVER.md', href: 'REMOTE_SERVER.md', desc: 'Node / TypeScript controller reference: deploy, enroll, batches, mDNS' },
          { name: 'BLE_HID_PROTOCOL.md', href: 'BLE_HID_PROTOCOL.md', desc: 'Bluetooth HID control protocol: GATT services, frames, coordinates' },
        ],
      },
      {
        title: 'Development & maintenance',
        items: [
          { name: 'ARCHITECTURE.md', href: 'ARCHITECTURE.md', desc: 'Layers, package responsibilities, run pipeline, data and threading', core: true },
          { name: 'EXTENDING.md', href: 'EXTENDING.md', desc: 'Add a control backend, script API, MCP tool, or pipeline step', core: true },
          { name: 'TESTING.md', href: 'TESTING.md', desc: 'Test layers, current coverage, recording replay and device matrix' },
          { name: 'CONTRIBUTING.md', href: '../CONTRIBUTING.md', desc: 'Environment, build, tests, style, commits and PRs' },
          { name: 'CHANGELOG.md', href: '../CHANGELOG.md', desc: 'Release history' },
        ],
      },
    ],
  },
  disclaimer: {
    title: 'Safety and boundaries',
    paragraphs: [
      'Izuki JS is an experimental runtime for personal-device automation and accessibility scenarios. Use it only on devices you own or are explicitly authorized to operate, and comply with local laws and the terms of third-party apps.',
      'Enable only the capabilities a script actually needs. Bluetooth HID injection and the AI Agent may touch the terms of third-party apps — use them only on devices and in scenarios you are entitled to operate.',
      'The project is in an early experimental stage; script APIs and backend behavior may change at any time and it is not recommended for critical tasks or production. It is provided “as is” under GPL-3.0, without warranty of stability or fitness, and you bear the consequences of use.',
    ],
  },
  footer: {
    tech: 'Kotlin 2.4.21 · Jetpack Compose · QuickJS · Shizuku · OpenCV · MLKit',
    links: [
      { href: 'https://github.com/BUGJI/IzukiJS', label: 'GitHub' },
      { href: 'https://github.com/BUGJI/IzukiJS/releases', label: 'Releases' },
      { href: 'https://github.com/BUGJI/IzukiJS/issues', label: 'Issues' },
      { href: 'https://qm.qq.com/q/88YNoZnH5m', label: 'QQ group 1081037168' },
    ],
    license: '© 2026 BUGJI · GNU General Public License v3.0',
  },
};

export const CONTENT: Record<Lang, Content> = { zh, en };

// 构建期校验：演示分镜与代码行数必须和中英文案一一对应，避免改文案时漏行。
for (const [lang, content] of Object.entries(CONTENT)) {
  const { script, mcp } = content.demo;
  if (script.steps.length !== SCRIPT_STEPS.length) {
    throw new Error(`[demo:${lang}] script.steps 数量应为 ${SCRIPT_STEPS.length}`);
  }
  if (mcp.steps.length !== MCP_STEPS.length) {
    throw new Error(`[demo:${lang}] mcp.steps 数量应为 ${MCP_STEPS.length}`);
  }
  mcp.steps.forEach((step, i) => {
    const expected = MCP_STEPS[i].toolCount;
    const actual = step.tools?.length ?? 0;
    if (actual !== expected) {
      throw new Error(`[demo:${lang}] mcp.steps[${i}].tools 数量应为 ${expected}（当前 ${actual}）`);
    }
  });
  for (const line of SCRIPT_STEPS.flatMap((step) => step.lines)) {
    if (line < 1 || line > script.code.length) {
      throw new Error(`[demo:${lang}] script.code 行数不足：缺少第 ${line} 行`);
    }
  }
}
if (zh.demo.script.code.length !== en.demo.script.code.length) {
  throw new Error('[demo] 中英文演示脚本的行数必须一致，代码高亮按行号对齐');
}

export function docHref(href: string): string {
  if (href.startsWith('http')) return href;
  if (href.startsWith('../')) return `https://github.com/BUGJI/IzukiJS/blob/main/${href.slice(3)}`;
  return `${LINKS.docsBlob}/${href}`;
}
