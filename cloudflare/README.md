# Cloudflare Pages 静的アセット + アバター proxy

本番サイト（Render.com）の HTML とは別に、静的画像・Astro の `/_astro`（JS/CSS）・SNS アバターを Cloudflare Pages から配信する。

- **静的画像**: `cloudflare/public/`（git 管理）
- **`/_astro`**: CI が同じ Dockerfile でビルドした `dist/_astro` を `public` と合成してデプロイ
- **SNS アバター**: Pages Function `/avatar` + R2 永続キャッシュ
- **サイト臨時お知らせ**: Pages Function `/announcement` + R2 JSON（編集 UI: `/announcement/admin`）
- **本番 URL**: `https://gbbinfo-assets.pages.dev`（プロジェクト名変更時は各所を揃える）

## ディレクトリ

```
cloudflare/
  public/
    _headers          # 画像の Cache-Control
    images/           # webp 画像・国旗など
  functions/
    avatar.ts              # GET /avatar — R2 キャッシュ付きアバター取得
    avatar/upload.ts       # POST /avatar/upload — 手動アバターアップロード（要 secret）
    announcement.ts        # GET/PUT /announcement — サイト臨時お知らせ（R2 JSON）
    announcement/admin.ts  # GET /announcement/admin — スマホ向け編集 UI
  lib/
    fetch-avatar.ts            # platform 別取得
    og-image.ts                # og:image 抽出
    announcement-admin-html.ts # お知らせ編集 UI HTML
  package.json
  wrangler.toml
shared/
  announcement/       # お知らせ JSON スキーマ・定数
  http/               # Bearer 認可など共通 HTTP ヘルパー
  avatar/             # Astro ビルドと Function で共有
    platforms.ts      # SNS プラットフォーム設定
    constants.ts      # proxy 許可値
    match.ts          # URL マッチ・unavatar 組み立て
    url.ts            # proxy / 詳細用 URL ビルダー
    validate.ts       # クエリ検証
    youtube.ts        # YouTube video ID
    normalize.ts
    types.ts
    r2-key.ts
    allowed-origins.ts
  tavily/             # Tavily キャッシュ・検索結果加工
  db/                 # Drizzle スキーマ（src / scripts 共通）
  build-cache/
  participant/
```

Astro 側は `PUBLIC_ASSET_BASE_URL` + `staticAssetUrl()` / `buildAvatarProxyUrl()` で参照する。

## 初回セットアップ（Cloudflare ダッシュボード）

1. [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Direct Upload**
2. プロジェクト名: `gbbinfo-assets`
3. **R2** → **Create bucket** → バケット名: `gbbinfo-avatar-cache`（非公開のまま）
4. **My Profile** → **API Tokens** → **Create Token** → **Edit Cloudflare Workers** テンプレート（Pages Edit・R2 Edit 権限を含む）
5. GitHub リポジトリの **Settings → Secrets and variables → Actions** に登録:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`（Dashboard 右サイドバー）
   - `R2_ACCESS_KEY_ID`（R2 → Manage R2 API Tokens → Object Read & Write）
   - `R2_SECRET_ACCESS_KEY`（上記トークン作成時に表示される Secret）

## R2 アバター画像の WebP 日次変換

GitHub Actions が **毎日 JST 03:00** に `gbbinfo-avatar-cache` 内の非 WebP 画像を WebP に変換し、同一キーで上書きする。

- ワークフロー: [.github/workflows/convert-r2-webp.yml](../.github/workflows/convert-r2-webp.yml)
- CI 依存関係: [`scripts/r2/package.json`](../scripts/r2/package.json)（sharp / S3 SDK / tsx のみ。ルート Astro スタックは使わない）
- 手動実行: GitHub → **Actions** → **Convert R2 images to WebP** → **Run workflow**
- ローカル実行: `pnpm run r2:convert-webp`（`.env` に R2 認証情報が必要）

変換対象は R2 バケットのみ。`cloudflare/public/` の静的画像は対象外。

## アバター proxy（`/avatar`）

ビルド時に Astro が取得元 URL のみを埋め込み、ブラウザが Cloudflare に問い合わせる。

**アクセス制限**: `Origin` / `Referer` が次のホストからのリクエストのみ受け付ける。

- `gbbinfo-jpn.onrender.com`（本番・Render 既定ホスト名）
- `localhost` / `127.0.0.1` / `[::1]`（ローカル開発）

それ以外は `403 Forbidden`。

```
GET /avatar?name=SHAH&platform=youtube&url=https%3A%2F%2F...&method=ogImage
```

1. R2 にキャッシュがあれば返却（**出場者名のみ**でキー。platform / url は無視）
2. なければクエリの SNS / YouTube 情報から画像を取得して R2 に保存（以降 Tavily が変わっても更新しない）
3. 失敗時は `404`（サイト側で黒背景）

### 失敗原因の調査

| 方法 | 手順 |
|------|------|
| DevTools | Network → `/avatar` → Response Headers の `X-Avatar-Error-Reason` / `X-Avatar-Error-Detail` |
| debug モード | 許可された Origin/Referer から、同じ URL に `&debug=1` を付けて開く → 失敗時は JSON が返る（Origin チェックは常に有効） |
| CLI tail | `cd cloudflare && pnpm exec wrangler pages deployment tail --project-name=gbbinfo-assets --format pretty` を起動してからページを再読み込み |
| ローカル | `pnpm run assets:dev` → ターミナルに `[avatar]` ログが出る |

Dashboard の Logs は **Live** タブ（リアルタイムのみ、Pages は保存ログ非対応）。`wrangler pages deployment tail` が確実。

## 手動アバターアップロード（`/avatar/upload`）

R2 ダッシュボードから直接アップロードすると `avatars/NAME.jpg` のように拡張子付きキーになり、`GET /avatar` と一致しない。正しいキー（`avatars/{正規化された出場者名}`、拡張子なし）と `contentType` / `cacheControl` を設定するための API。

**アクセス制限**: `Authorization: Bearer {AVATAR_UPLOAD_SECRET}` のみ。シークレット未設定時は **404**（エンドポイント非公開）。

### 初回セットアップ

1. シークレット生成（例）: `openssl rand -hex 32`
2. Cloudflare Dashboard → Workers & Pages → `gbbinfo-assets` → Settings → Environment variables → Production に `AVATAR_UPLOAD_SECRET` を **Encrypted** で登録
3. ローカル `.env` に同じ値を設定（`pnpm run r2:upload-avatar` 用）
4. ローカル wrangler dev 用: `cloudflare/.dev.vars.example` を `cloudflare/.dev.vars` にコピーして同値を設定

### アップロード

```bash
pnpm run r2:upload-avatar --name "Shah" --file ./shah-avatar.jpg
```

curl の例:

```bash
curl -X POST "https://gbbinfo-assets.pages.dev/avatar/upload" \
  -H "Authorization: Bearer $AVATAR_UPLOAD_SECRET" \
  -F "name=Shah" \
  -F "file=@./shah-avatar.jpg"
```

成功時は `{ ok: true, name, r2Key, contentType, size }` が返る。既存キャッシュは上書きされる。

### 注意

- 対応形式: JPEG / PNG / WebP / GIF（最大 5MB）
- アップロード直後は元形式のまま。日次 WebP 変換バッチで `image/webp` に上書きされる（キーは変わらない）
- 本番 R2 へのローカル dev テスト: `pnpm run assets:dev --remote`（`cloudflare/.dev.vars` に secret 必須）

## サイト臨時お知らせ（`/announcement`）

公開サイト（Render）がクライアント JS で `GET /announcement` を読み、有効時のみ `[お知らせ]` を表示する。本文は R2 キー `site/announcement.json` に保存（既存バケット `gbbinfo-avatar-cache`）。

| メソッド | パス | 用途 | 認証 |
|----------|------|------|------|
| GET | `/announcement` | 公開 JSON | なし（CORS `*`） |
| PUT | `/announcement` | 更新 | `Authorization: Bearer {ANNOUNCEMENT_API_KEY}` |
| GET | `/announcement/admin` | スマホ向け編集 UI | なし（保存時のみ API キー） |

シークレット未設定時、PUT は **404**（エンドポイント非公開）。

### 初回セットアップ

1. シークレット生成（例）: `openssl rand -hex 32`
2. Cloudflare Dashboard → Workers & Pages → `gbbinfo-assets` → Settings → Environment variables → Production に `ANNOUNCEMENT_API_KEY` を **Encrypted** で登録
3. ローカル wrangler: `cloudflare/.dev.vars` に同値を設定
4. スマホ / PC で初回だけ次を開く（キーは URL ハッシュ経由で端末の localStorage に保存され、アドレスバーからは消える）:

```
https://gbbinfo-assets.pages.dev/announcement/admin#key=生成したAPIキー
```

5. 以降は `https://gbbinfo-assets.pages.dev/announcement/admin` をブックマークして編集

### curl 例

```bash
curl -X PUT "https://gbbinfo-assets.pages.dev/announcement" \
  -H "Authorization: Bearer $ANNOUNCEMENT_API_KEY" \
  -H "Content-Type: application/json" \
  -d "{\"enabled\":true,\"message\":\"本日18時よりメンテナンス予定です\",\"expiresAt\":null}"
```

### 注意

- 反映は CDN / ブラウザキャッシュのため最大約 60 秒かかることがある
- API キーを HTML や git に埋め込まない（`#key=` は自分の端末だけで使う）
- 日次 WebP 変換は画像のみ対象。`site/announcement.json` は変換されない

## 静的画像の追加・更新

1. `cloudflare/public/images/` に webp を配置（パスは `/images/foo.webp` 形式で参照される）
2. `main` へ push → CI（[`.github/workflows/ci.yml`](../.github/workflows/ci.yml)）が `public` + `/_astro` を合成して Pages へデプロイし、続けて Render が同一 Dockerfile で HTML を再ビルドする

本番 Pages への正規経路は上記 CI のみ（Render HTML と `/_astro` ハッシュを揃えるため）。ローカル検証手順は [README.md](../README.md) を参照。

## ローカル開発

**パターン A（推奨）**: `.env` に本番 Pages URL を設定して `pnpm run dev`

```env
PUBLIC_ASSET_BASE_URL=https://gbbinfo-assets.pages.dev
```

**パターン B（オフライン）**: ローカルで Pages + Functions を模擬

```bash
# terminal 1
pnpm run assets:dev    # http://127.0.0.1:8788（/avatar も利用可、R2 はローカルシミュレーション）

# terminal 2（.env）
PUBLIC_ASSET_BASE_URL=http://127.0.0.1:8788
pnpm run dev
```

## 関連

- [README.md](../README.md) — 環境変数・メインサイトのデプロイ
- [.github/workflows/ci.yml](../.github/workflows/ci.yml) — Pages（`public` + `/_astro`）デプロイ
- [.github/workflows/convert-r2-webp.yml](../.github/workflows/convert-r2-webp.yml) — R2 WebP 日次変換
