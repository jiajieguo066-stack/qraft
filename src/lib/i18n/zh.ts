import type { Dictionary } from "./types";

export const zh: Dictionary = {
  nav: { studio: "工作室", pricing: "定价", scanner: "扫描器", templates: "模板", login: "登录", openApp: "打开工作区", demo: "试用演示工作区" },
  hero: {
    eyebrow: "一站式二维码工作室",
    title: "做出让人愿意扫的二维码。",
    subtitle: "几秒内完成创建、美化、扫码检测，并下载无水印 PNG 与 SVG。无需注册。",
    ctaPrimary: "开始创作",
    ctaSecondary: "查看定价",
    watermarkFree: "无水印 · 即时下载 · 已通过扫码检测",
  },
  modes: { custom: "自定义二维码", ai: "AI 艺术二维码", image: "图片二维码" },
  studio: {
    destination: "目标内容", generate: "更新预览", downloadPng: "PNG", downloadSvg: "SVG", downloadWebp: "WebP", downloadPdf: "PDF",
    scanCheck: "扫码检测", scannable: "可扫描", notScannable: "对比度不足", contrast: "对比度", quietZone: "静区",
    prompt: "艺术提示词", style: "风格", generateArt: "生成艺术二维码", uploadImage: "背景图片", opacity: "叠加透明度", scale: "二维码比例",
    dots: "点阵样式", eyes: "定位角样式", fg: "前景色", bg: "背景色", transparent: "透明背景", logo: "中心标志",
    frame: "边框", caption: "说明文字", ecc: "纠错等级", type: "二维码类型",
  },
  gallery: { title: "AI 艺术二维码模板", subtitle: "点击任意模板即可载入工作室。" },
  beforeAfter: { title: "从普通到精工", before: "之前", after: "之后", body: "纯黑方块会淹没在海报里。带品牌色、标志和清晰引导的二维码更容易被扫描。" },
  trust: {
    title: "为信任而建",
    items: [
      { title: "反钓鱼检查", body: "动态码上线前会筛查不安全协议与仿冒域名。" },
      { title: "匿名分析", body: "扫描事件只记录设备类别，不保存原始 IP。" },
      { title: "静态码永不过期", body: "Wi-Fi、电子名片等直接编码内容无需订阅即可使用。" },
      { title: "默认符合 GDPR 思路", body: "Cookie 偏好、数据导出和工作区删除都在设置中。" },
    ],
  },
  pricing: {
    title: "适合每个工作室的清晰方案", subtitle: "免费开始。7 天试用仅在创建第一个动态二维码或智能链接时启动。",
    free: "免费", trial: "7 天试用", premium: "高级版", pro: "Pro", business: "Business", monthly: "月付", yearly: "年付", api: "开发者 API 积分包",
    currency: "货币", taxId: "增值税号 / 税号", vat: "支持 Stripe Tax 元数据的结账", checkout: "继续结账", demoUpgrade: "演示升级",
  },
  footer: { privacy: "隐私", terms: "条款", rights: "保留所有权利。" },
  cookies: { title: "Cookie 偏好", body: "我们使用必要 Cookie 维持登录与语言。可选分析 Cookie 在你同意前保持关闭。", accept: "全部接受", essential: "仅必要" },
  app: { dashboard: "总览", codes: "二维码", links: "智能链接", barcodes: "条形码", analytics: "分析", api: "API", billing: "账单", settings: "设置", workspaces: "工作区", logout: "退出" },
  seo: { generator: "二维码生成器", faq: "常见问题" },
  common: { save: "保存", cancel: "取消", create: "创建", loading: "加载中…", language: "语言" },
};
