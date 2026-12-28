# GBBINFO4.0

gbbinfo3.0 の Flask/Jinja 実装を、Render.com（Docker）上の **Astro 静的サイト（SSG）** へ置き換える実装リポジトリです。

## 技術スタック

- **フレームワーク**: Astro 7（`output: "static"`）
- **UI**: React 19（インタラクティブ部分のみ island として利用）
- **スタイル**: Tailwind CSS 4
- **i18n**: inlang + Paraglide JS（`messages/` → `paraglide/`）
- **DB**: Supabase Postgres + Drizzle ORM
- **本番配信**: nginx（Docker イメージ内で静的ファイルを配信）
- **静的アセット**: Cloudflare Pages（[`cloudflare/`](cloudflare/)）
- **Node.js**: 24.x（`.nvmrc` 参照）

## 実装方針

- 言語状態は URL のみ（`/{lang}/...`）、cookie / session は不使用
- 対応言語: `ja`（デフォルト）, `ko`, `en`, `cs`, `da`, `de`, `es`, `et`, `fr`, `hi`, `hu`, `it`, `ms`, `nl`, `no`, `pl`, `pt`, `ta`, `zh_Hans_CN`, `zh_Hant_TW`（`src/constants/languageLabels.ts` が正）
- ビルド時（SSG）に `sync:build-cache` で Supabase から一括取得したスナップショット（`.cache/build/`）を参照し、全ページを静的 HTML として生成
- 出場者詳細ページは astro build 中に DB へアクセスしない（帯域削減）
- DB アクセスは `src/db/` 層（Drizzle ORM）を経由
- ページは Astro（`.astro`）、本文 UI は React コンポーネント（`src/views/`）に分離

## 主なディレクトリ

| パス | 説明 |
|------|------|
| `src/pages/` | Astro ルート（`[lang]/` プレフィックス、`getStaticPaths` で SSG） |
| `src/views/` | 各ページの React コンテンツコンポーネント |
| `src/components/` | 共通 UI（Astro / React） |
| `src/layouts/` | ページレイアウト（`SiteFrame.astro` など） |
| `src/db/` | DB アクセス層（Drizzle ORM） |
| `src/middleware.ts` | SSG ビルド時の Paraglide ロケール設定 |
| `messages/` | 翻訳 JSON（inlang ソース） |
| `paraglide/` | Paraglide 生成物（編集しない） |
| `shared/` | ページ・スクリプト共通の定数・型 |
| `scripts/` | ロケール同期・Tavily 同期などの補助スクリプト |
| `docs/DATABASE.md` | データベーススキーマ |
| `cloudflare/` | 静的画像アセットと Cloudflare Pages デプロイ設定 |
| `vercel/` | サイト内検索 API（Clef 2） |

## 開発コマンド

Node.js 24 と pnpm 11.25.0 を使用する。各プロジェクトの `devEngines.packageManager` で npm の install / run を拒否する。npm から切り替える場合は、既存の `node_modules` を各ディレクトリで退避してからインストールする。

```bash
# pnpm が未導入の場合（Node.js 24 付属の Corepack）
corepack enable pnpm

# 依存関係のインストール
pnpm install --frozen-lockfile

# 必要なサブプロジェクトのみ個別にインストール
pnpm --dir cloudflare install --frozen-lockfile  # Wrangler を使う場合
pnpm --dir vercel install --frozen-lockfile      # 検索 API
pnpm --dir scripts/r2 install --frozen-lockfile  # R2 単独実行用

# ローカル開発（locales 同期 → build-cache 同期 → astro dev）
pnpm run dev

# 本番ビルド（locales → build-cache → search-catalog → astro build）
pnpm run build

# ビルド成果物のプレビュー
pnpm run preview

# 型チェック
pnpm run typecheck

# 静的アセットのローカル配信（http://127.0.0.1:8788、画像のみ）
pnpm run assets:dev

# 本番相当: dist/_astro を合成してローカル Pages エミュレータで配信
pnpm run assets:dev:with-astro

# ローカル検証用: public + /_astro を合成して Pages 相当をデプロイ（本番正規経路ではない）
pnpm run assets:deploy
```

### 補助スクリプト

```bash
# languageLabels.ts → project.inlang/settings.json へロケールを同期（dev / build で自動実行）
pnpm run sync:locales

# Supabase → ビルド用スナップショット（.cache/build/）へ一括ダウンロード（dev / build で自動実行）
pnpm run sync:build-cache

# Supabase 同期をスキップ（dev で自動付与。既存 .cache/build/ をそのまま利用）
pnpm run sync:build-cache --skip

# 検索ハブカタログを vercel/data/page-catalog.json へ書き出す
pnpm run sync:search-catalog

# Tavily 検索結果を Supabase へ upload（要 DATABASE_URL, Tavily / DeepL API キー）
pnpm run sync:tavily:upload

# Supabase Tavily テーブル → ローカルキャッシュ（.cache/tavily/）へ download
pnpm run sync:tavily:download
```

## デプロイ（GitHub Actions CI → Render After CI）

`main` への push で **GitHub Actions が CI ゲート**（Tavily + build-cache + **Dockerfile export で `_astro` を Pages へ公開**）になり、成功後に Render が **同じ Dockerfile** でフルビルドして **GBBinfo** をデプロイします（Auto-Deploy: After CI Checks Pass）。

HTML 内の JS/CSS は `build.assetsPrefix` により `PUBLIC_ASSET_BASE_URL`（Pages）を指す。Render イメージから `/_astro` は削除する。`pnpm run dev` の開発体験は従来どおり（assetsPrefix は production build のみ）。

```mermaid
flowchart LR
  push[push main] --> gha[GHA CI]
  gha --> tavily[sync:tavily:upload]
  gha --> dockerExport[Docker export _astro]
  dockerExport --> pages[Cloudflare Pages]
  pages -->|checks pass| render[gbbinfo]
  render --> docker[same Dockerfile build]
```

| ブランチ | Render サービス | Tavily/DeepL | 備考 |
|----------|-----------------|--------------|------|
| `main` | `gbbinfo` | GHA で `sync:tavily:upload` | `DEPLOY_ENV=production` |

ワークフロー: [`.github/workflows/ci.yml`](.github/workflows/ci.yml)

### 必要な GitHub Secrets / Variables

**Secrets**

| 名前 | 用途 |
|------|------|
| `DATABASE_URL` | build-cache / tavily（GHA と Render 双方） |
| `TAVILY_API_KEY` | GHA の `sync:tavily:upload` |
| `DEEPL_API_KEY` | GHA の `sync:tavily:upload` |

### ローカルでの Docker ビルド

```bash
docker build -t gbbinfo4.0:local \
  --build-arg DATABASE_URL=... \
  --build-arg PUBLIC_ASSET_BASE_URL=https://gbbinfo-assets.pages.dev \
  --build-arg PUBLIC_SITE_URL=https://gbbinfo-jpn.onrender.com \
  --build-arg PUBLIC_SEARCH_API_URL=https://gbbinfo-ai.vercel.app \
  --build-arg DEPLOY_ENV=production \
  .
```
## 環境変数

| 変数名 | 説明 |
|--------|------|
| `DATABASE_URL` | Supabase Postgres の接続文字列（SSG ビルド時に必須） |
| `DEPLOY_ENV` | 実行環境（`production` / `preview` / `dev`。`production` 以外は title にプレフィックス、`noindex`） |
| `PUBLIC_ASSET_BASE_URL` | Cloudflare Pages の公開 URL（例: `https://gbbinfo-assets.pages.dev`。dev / build とも必須） |
| `PUBLIC_SITE_URL` | （任意）サイト絶対 URL の上書き。未設定時は Render の `RENDER_EXTERNAL_URL`、それも無ければ本番既定 URL |
| `RENDER_EXTERNAL_URL` | Render が自動注入（`https://xxx.onrender.com`）。手設定不要 |
| `TAVILY_API_KEY` | `sync:tavily:upload` 用（GHA / 手動同期） |
| `DEEPL_API_KEY` | `sync:tavily:upload` 用（GHA / 手動同期） |
| `PUBLIC_SEARCH_API_URL` | サイト内検索 API のベース URL（例: `https://gbbinfo-ai.vercel.app`）。**ビルド時**に HTML へ埋め込まれる。Render の Docker では `ARG` 経由。未設定時は検索が「Search is not configured.」になる |

canonical / OGP / sitemap の絶対 URL はビルド時に確定する。Render ではサービス環境変数の `PUBLIC_SITE_URL`（または `RENDER_EXTERNAL_URL`）を使う。

`.env.example` を `.env` にコピーし、Supabase Dashboard → Connect → Shared Pooler → Transaction mode の URI と Cloudflare Pages URL を設定してください。画像の追加・更新は [`cloudflare/README.md`](cloudflare/README.md) を参照。
