# 取引管理ツール (TorihikiKanri)

シンプルな汎用取引管理ツール - 見積書・請求書を簡単に作成・管理

## 概要

個人事業主・フリーランス・小規模事業者向けの、シンプルで使いやすい取引管理ツールです。
Excelより便利で、他社ツールよりシンプルをコンセプトに、必要最小限の機能に絞って開発しています。

## 主な機能

### ✅ 実装済み（MVP）

- **認証機能**
  - メールアドレス + パスワードでのサインアップ/ログイン
  - パスワードリセット

- **自社情報管理**
  - 会社名、住所、連絡先、ロゴの登録
  - 銀行口座情報の登録

- **取引先管理**
  - 取引先の登録・編集・削除
  - 取引先情報（会社名、担当者、住所、連絡先）の管理

- **見積書機能**
  - 見積書の作成（取引先選択、明細入力、消費税自動計算）
  - 見積書一覧表示
  - 見積番号の自動採番（Q-YYYY-MM-XXXX形式）
  - ステータス管理（下書き/送付済み）

- **請求書機能**
  - 請求書の作成（取引先選択、明細入力、消費税自動計算）
  - 請求書一覧表示
  - 請求番号の自動採番（I-YYYY-MM-XXXX形式）
  - ステータス管理（下書き/送付済み/支払済み）
  - 支払期限管理

- **ダッシュボード**
  - 今月の売上合計表示
  - 未払い請求書一覧
  - 今月の請求書件数
  - 取引先件数
  - 最近の取引履歴

### 🚧 今後実装予定

- PDF生成機能（見積書・請求書のPDF出力）
- メール自動送信機能
- 見積書から請求書への変換機能
- 定期請求（サブスクリプション対応）
- 納品書・領収書作成
- 複数テンプレート選択
- CSV/Excelエクスポート

## 技術スタック

### フロントエンド
- **Next.js 14.2+** (App Router)
- **TypeScript 5.0+** (strict mode)
- **Tailwind CSS 3.4+**
- **React Hook Form** + **Zod** (フォーム管理・バリデーション)
- **Lucide React** (アイコン)

### バックエンド
- **Next.js** API Routes / Server Actions
- **TypeScript 5.0+**

### データベース・認証
- **Supabase** (PostgreSQL 15+)
- **Supabase Auth** (認証)
- **Supabase Storage** (ロゴ画像保存)

### デプロイ
- **Vercel** (ホスティング)

## セットアップ手順

### 1. 前提条件

- Node.js 18.0以降
- npm または pnpm
- Supabaseアカウント

### 2. リポジトリのクローン

```bash
git clone https://github.com/MoooonCrypto/TorihikiKanri.git
cd TorihikiKanri
```

### 3. 依存関係のインストール

```bash
npm install
```

### 4. Supabaseプロジェクトの作成

1. [Supabase](https://supabase.com/)にログイン
2. 新しいプロジェクトを作成
3. プロジェクトのURL・APIキーを取得

### 5. データベーススキーマの適用

Supabase Dashboardの「SQL Editor」を開き、`docs/schema.sql`の内容を実行してください。

### 6. 環境変数の設定

`.env.example`をコピーして`.env.local`を作成:

```bash
cp .env.example .env.local
```

`.env.local`を編集して、以下の値を設定:

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 7. 開発サーバーの起動

```bash
npm run dev
```

http://localhost:3000 にアクセスしてください。

## デプロイ (Vercel)

### Vercelへのデプロイ手順

1. [Vercel](https://vercel.com/)にログイン
2. 「New Project」をクリック
3. GitHubリポジトリを選択
4. 環境変数を設定（`.env.local`と同じ内容）
5. 「Deploy」をクリック

### 環境変数の設定（Vercel）

Vercelのプロジェクト設定で、以下の環境変数を設定してください:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_APP_URL` (例: https://your-app.vercel.app)

## ディレクトリ構造

```
TorihikiKanri/
├── app/                        # Next.js App Router
│   ├── (auth)/                 # 認証関連ルート
│   │   ├── login/
│   │   ├── signup/
│   │   └── reset-password/
│   ├── dashboard/              # ダッシュボード
│   │   ├── clients/
│   │   ├── quotes/
│   │   ├── invoices/
│   │   └── settings/
│   ├── actions/                # Server Actions
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/                 # Reactコンポーネント
│   ├── ui/
│   ├── forms/
│   ├── pdf/
│   └── layouts/
├── lib/                        # ユーティリティ
│   ├── supabase/               # Supabase クライアント
│   ├── validations/            # Zodスキーマ
│   └── utils.ts
├── types/                      # TypeScript型定義
├── docs/                       # ドキュメント
│   ├── competitive-analysis.md
│   ├── feature-design.md
│   ├── tech-stack.md
│   ├── database-schema.md
│   └── schema.sql
├── public/                     # 静的ファイル
├── .env.example
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## ライセンス

このプロジェクトは個人開発プロジェクトです。

## 開発者

- GitHub: [@MoooonCrypto](https://github.com/MoooonCrypto)

## サポート・バグ報告

問題が発生した場合やフィードバックがある場合は、[Issues](https://github.com/MoooonCrypto/TorihikiKanri/issues)で報告してください。

## 設計ドキュメント

詳細な設計ドキュメントは`docs/`ディレクトリにあります:

- [競合分析](docs/competitive-analysis.md)
- [機能設計](docs/feature-design.md)
- [技術スタック](docs/tech-stack.md)
- [データベース設計](docs/database-schema.md)
- [SQLスキーマ](docs/schema.sql)
