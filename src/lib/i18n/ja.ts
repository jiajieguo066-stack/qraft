import type { Dictionary } from "./types";

export const ja: Dictionary = {
  nav: { studio: "スタジオ", pricing: "料金", scanner: "スキャナー", templates: "テンプレート", login: "ログイン", openApp: "ワークスペース", demo: "デモを試す" },
  hero: {
    eyebrow: "オールインワンQRスタジオ",
    title: "思わず読み取りたくなるQRコードを。",
    subtitle: "作成、デザイン、スキャン確認、透かしなしのPNG/SVGダウンロードまで数秒。アカウント不要。",
    ctaPrimary: "作成を始める",
    ctaSecondary: "料金を見る",
    watermarkFree: "透かしなし · 即時ダウンロード · スキャン確認済み",
  },
  modes: { custom: "カスタムQR", ai: "AIアートQR", image: "画像QR" },
  studio: {
    destination: "リンク先", generate: "プレビュー更新", downloadPng: "PNG", downloadSvg: "SVG", downloadWebp: "WebP", downloadPdf: "PDF",
    scanCheck: "スキャン確認", scannable: "読み取り可能", notScannable: "コントラスト不足", contrast: "コントラスト", quietZone: "クワイエットゾーン",
    prompt: "アートプロンプト", style: "スタイル", generateArt: "アートQRを生成", uploadImage: "背景画像", opacity: "不透明度", scale: "スケール",
    dots: "ドット形状", eyes: "コーナーアイ", fg: "前景色", bg: "背景色", transparent: "背景を透明に", logo: "中央ロゴ",
    frame: "フレーム", caption: "キャプション", ecc: "誤り訂正", type: "QRタイプ",
  },
  gallery: { title: "AIアートQRテンプレート", subtitle: "テンプレートをクリックするとスタジオに読み込まれます。" },
  beforeAfter: { title: "ありきたりから、仕立てへ", before: "Before", after: "After", body: "黒い正方形はポスターに埋もれます。ブランドカラー、ロゴ、明確な誘導があるコードはスキャンされます。" },
  trust: {
    title: "信頼のための設計",
    items: [
      { title: "フィッシング対策", body: "動的コード公開前に危険なスキームや類似ドメインを検査します。" },
      { title: "匿名の分析", body: "スキャンは端末種別のみを記録し、生のIPアドレスは保存しません。" },
      { title: "静的コードは期限なし", body: "Wi-FiやvCardなど直接エンコードしたコードは契約なしで動作します。" },
      { title: "GDPRを意識した初期設定", body: "Cookie設定、データ書き出し、ワークスペース削除を設定から行えます。" },
    ],
  },
  pricing: {
    title: "スタジオ向けのシンプルな料金", subtitle: "無料で開始。7日間トライアルは最初の動的QRまたはスマートリンク作成時に始まります。",
    free: "無料", trial: "7日間トライアル", premium: "Premium", pro: "Pro", business: "Business", monthly: "月額", yearly: "年額", api: "開発者APIクレジット",
    currency: "通貨", taxId: "税番号 / VAT", vat: "Stripe Tax対応のチェックアウト", checkout: "チェックアウトへ", demoUpgrade: "デモアップグレード",
  },
  footer: { privacy: "プライバシー", terms: "利用規約", rights: "無断転載を禁じます。" },
  cookies: { title: "Cookie設定", body: "ログインと言語のために必須Cookieを使用します。任意の分析Cookieは同意するまでオフです。", accept: "すべて許可", essential: "必須のみ" },
  app: { dashboard: "ダッシュボード", codes: "QRコード", links: "スマートリンク", barcodes: "バーコード", analytics: "分析", api: "API", billing: "請求", settings: "設定", workspaces: "ワークスペース", logout: "ログアウト" },
  seo: { generator: "QRコード生成", faq: "よくある質問" },
  common: { save: "保存", cancel: "キャンセル", create: "作成", loading: "読み込み中…", language: "言語" },
};
