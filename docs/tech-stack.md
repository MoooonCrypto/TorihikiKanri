# 技術スタック構成 - 取引管理ツール MVP

## 制約条件（確定事項）

以下は要件として確定しているため、選択の余地なし:
- **フロントエンド**: Next.js 14+ (App Router)
- **言語**: TypeScript (strict mode)
- **スタイリング**: Tailwind CSS
- **デプロイ**: Vercel

## 選定が必要な技術

### 1. データベース【選定: Supabase】

#### 候補
1. **Supabase** (PostgreSQL)
2. Vercel Postgres
3. PlanetScale (MySQL)
4. MongoDB Atlas

#### 選定理由: Supabase
**採用理由:**
- ✅ 要件にSupabase MCPが指定されている
- ✅ PostgreSQL（リレーショナルDB）で複雑なクエリに対応
- ✅ 認証機能が標準搭載（Supabase Auth）
- ✅ ストレージ機能でロゴ画像管理が可能
- ✅ リアルタイム機能（将来的な拡張に有利）
- ✅ 無料枠が充実（月間500MB、認証ユーザー50,000人まで）
- ✅ Row Level Security (RLS) でセキュリティ強化
- ✅ Next.jsとの公式統合が充実

**代替案を不採用とした理由:**
- Vercel Postgres: 認証・ストレージが別途必要
- PlanetScale: エッジ機能は魅力的だがMySQLでPostgreSQLほど機能豊富ではない
- MongoDB: リレーショナルデータ（請求書⇔明細）の管理に不向き

### 2. 認証【選定: Supabase Auth】

#### 候補
1. **Supabase Auth**
2. NextAuth.js (Auth.js)
3. Clerk
4. Firebase Auth

#### 選定理由: Supabase Auth
**採用理由:**
- ✅ Supabaseに標準搭載、追加コストなし
- ✅ メール認証、パスワードリセットが簡単
- ✅ Row Level Security (RLS) と統合
- ✅ セッション管理が自動
- ✅ Next.js App Routerとの統合が公式サポート

**代替案を不採用とした理由:**
- NextAuth.js: 追加のDB設定が必要、Supabaseと二重管理
- Clerk: 有料プラン必須（無料枠10,000MAU）
- Firebase Auth: Firestore使わないなら過剰

### 3. PDF生成【選定: @react-pdf/renderer】

#### 候補
1. **@react-pdf/renderer**
2. jsPDF
3. pdfmake
4. Puppeteer

#### 選定理由: @react-pdf/renderer
**採用理由:**
- ✅ Reactコンポーネントとしてテンプレート記述可能
- ✅ 型安全（TypeScript対応）
- ✅ サーバーサイド・クライアントサイド両対応
- ✅ Next.js App Routerと相性が良い
- ✅ レイアウトが直感的（Flexbox）
- ✅ 日本語フォント対応

**代替案を不採用とした理由:**
- jsPDF: 低レベルAPI、テンプレート作成が煩雑
- pdfmake: 設定がJSON形式で冗長
- Puppeteer: サーバーリソース消費大、Vercelでの動作が不安定

### 4. フォーム管理【選定: React Hook Form + Zod】

#### 候補
1. **React Hook Form + Zod**
2. Formik
3. 素のReact state

#### 選定理由: React Hook Form + Zod
**採用理由:**
- ✅ パフォーマンスが高い（再レンダリング最小化）
- ✅ Zodでスキーマベースのバリデーション
- ✅ TypeScript型推論が強力
- ✅ コード量が少ない
- ✅ Server Actionsとの統合が容易

**代替案を不採用とした理由:**
- Formik: React Hook Formより重い、再レンダリングが多い
- 素のReact state: バリデーションを自前実装する手間

### 5. UI コンポーネント【選定: shadcn/ui】

#### 候補
1. **shadcn/ui**
2. Headless UI
3. Radix UI
4. MUI (Material-UI)
5. Chakra UI

#### 選定理由: shadcn/ui
**採用理由:**
- ✅ Tailwind CSSネイティブ
- ✅ コピペで追加、カスタマイズ自由
- ✅ Radix UIベースでアクセシビリティ対応
- ✅ TypeScript完全対応
- ✅ バンドルサイズ最小（必要なコンポーネントのみ）
- ✅ Next.js App Routerと公式統合

**代替案を不採用とした理由:**
- Headless UI: コンポーネント数が少ない
- Radix UI: スタイリングを全て自前で書く必要
- MUI: バンドルサイズ大、カスタマイズが煩雑
- Chakra UI: Tailwindとの併用が微妙

### 6. 状態管理【選定: なし（React Contextのみ）】

#### 候補
1. **なし（React Context + Server State）**
2. Zustand
3. Jotai
4. Redux Toolkit

#### 選定理由: なし（シンプル設計）
**採用理由:**
- ✅ MVPでは複雑な状態管理不要
- ✅ Server Componentsでサーバー側でデータ取得
- ✅ ユーザー情報のみContextで管理
- ✅ 過度な抽象化を避ける

**将来的に必要になったら:**
- Zustand（軽量でシンプル）を検討

### 7. 日付処理【選定: date-fns】

#### 候補
1. **date-fns**
2. Day.js
3. Luxon
4. 素のDate

#### 選定理由: date-fns
**採用理由:**
- ✅ Tree-shakingでバンドルサイズ最小化
- ✅ TypeScript対応
- ✅ イミュータブル
- ✅ 日本語ロケール対応
- ✅ 関数型アプローチ

**代替案を不採用とした理由:**
- Day.js: moment.js互換だがdate-fnsより小さい利点なし
- Luxon: バンドルサイズ大
- 素のDate: APIが貧弱

### 8. 画像アップロード【選定: Supabase Storage】

#### 候補
1. **Supabase Storage**
2. Cloudinary
3. AWS S3
4. Vercel Blob

#### 選定理由: Supabase Storage
**採用理由:**
- ✅ Supabaseに統合済み
- ✅ 無料枠1GB
- ✅ RLSでアクセス制御
- ✅ CDN配信
- ✅ 追加設定不要

**代替案を不採用とした理由:**
- Cloudinary: 無料枠小さい、過剰機能
- AWS S3: 設定が煩雑
- Vercel Blob: 従量課金、Supabaseとの統合性

## 最終的な技術スタック

### フロントエンド
- **フレームワーク**: Next.js 14.2+ (App Router)
- **言語**: TypeScript 5.0+ (strict mode)
- **スタイリング**: Tailwind CSS 3.4+
- **UIコンポーネント**: shadcn/ui
- **フォーム**: React Hook Form + Zod
- **日付**: date-fns

### バックエンド
- **ランタイム**: Next.js API Routes / Server Actions
- **言語**: TypeScript 5.0+

### データベース・認証
- **データベース**: Supabase (PostgreSQL 15+)
- **認証**: Supabase Auth
- **ストレージ**: Supabase Storage

### PDF生成
- **ライブラリ**: @react-pdf/renderer
- **フォント**: Noto Sans JP (日本語対応)

### 開発ツール
- **パッケージマネージャ**: npm（または pnpm）
- **リンター**: ESLint
- **フォーマッター**: Prettier
- **型チェック**: TypeScript

### デプロイ・インフラ
- **ホスティング**: Vercel
- **ドメイン**: Vercel提供サブドメイン（本番は独自ドメイン検討）
- **CI/CD**: Vercel（Git連携自動デプロイ）

## パッケージ一覧

### 本番依存
```json
{
  "dependencies": {
    "next": "^14.2.0",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "typescript": "^5.4.0",
    "@supabase/supabase-js": "^2.39.0",
    "@supabase/auth-helpers-nextjs": "^0.10.0",
    "@react-pdf/renderer": "^3.4.0",
    "react-hook-form": "^7.51.0",
    "@hookform/resolvers": "^3.3.4",
    "zod": "^3.22.4",
    "date-fns": "^3.3.1",
    "tailwindcss": "^3.4.1",
    "autoprefixer": "^10.4.18",
    "postcss": "^8.4.35",
    "lucide-react": "^0.344.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.2.1"
  }
}
```

### 開発依存
```json
{
  "devDependencies": {
    "@types/node": "^20.11.24",
    "@types/react": "^18.2.61",
    "@types/react-dom": "^18.2.19",
    "eslint": "^8.57.0",
    "eslint-config-next": "^14.2.0",
    "prettier": "^3.2.5",
    "prettier-plugin-tailwindcss": "^0.5.11"
  }
}
```

## アーキテクチャ図

### システム構成図
```mermaid
graph TB
    subgraph Client["クライアント"]
        Browser["ブラウザ"]
    end

    subgraph Vercel["Vercel"]
        NextJS["Next.js App"]
        subgraph Pages["Pages"]
            Dashboard["ダッシュボード"]
            Quotes["見積書管理"]
            Invoices["請求書管理"]
            Clients["取引先管理"]
            Settings["設定"]
        end
        subgraph API["API / Server Actions"]
            QuoteAPI["見積書API"]
            InvoiceAPI["請求書API"]
            ClientAPI["取引先API"]
            CompanyAPI["自社情報API"]
            PDFAPI["PDF生成API"]
        end
    end

    subgraph Supabase["Supabase"]
        Auth["Supabase Auth"]
        DB["PostgreSQL"]
        Storage["Supabase Storage"]
    end

    Browser --> NextJS
    NextJS --> Pages
    Pages --> API
    API --> Auth
    API --> DB
    API --> Storage
    PDFAPI -.PDF生成.-> Browser
```

### データフロー図
```mermaid
sequenceDiagram
    participant User as ユーザー
    participant Browser as ブラウザ
    participant Next as Next.js
    participant Supabase as Supabase DB
    participant PDF as PDF生成

    User->>Browser: 請求書作成
    Browser->>Next: フォーム送信
    Next->>Supabase: データ保存
    Supabase-->>Next: 保存完了
    Next->>PDF: PDF生成リクエスト
    PDF-->>Next: PDFバイナリ
    Next-->>Browser: PDF返却
    Browser-->>User: PDFダウンロード
```

### ディレクトリ構造
```
TorihikiKanri/
├── app/                        # Next.js App Router
│   ├── (auth)/                 # 認証関連ルート
│   │   ├── login/
│   │   ├── signup/
│   │   └── reset-password/
│   ├── (dashboard)/            # 認証後のルート
│   │   ├── dashboard/
│   │   ├── quotes/
│   │   ├── invoices/
│   │   ├── clients/
│   │   └── settings/
│   ├── api/                    # API Routes
│   │   └── pdf/
│   ├── layout.tsx
│   └── page.tsx
├── components/                 # Reactコンポーネント
│   ├── ui/                     # shadcn/ui コンポーネント
│   ├── forms/                  # フォームコンポーネント
│   ├── pdf/                    # PDFテンプレート
│   └── layouts/                # レイアウトコンポーネント
├── lib/                        # ユーティリティ
│   ├── supabase/               # Supabase クライアント
│   ├── validations/            # Zodスキーマ
│   └── utils.ts
├── types/                      # TypeScript型定義
├── public/                     # 静的ファイル
│   └── fonts/                  # PDFフォント
├── docs/                       # ドキュメント
├── .env.local.example
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## 選定理由サマリー

### なぜこのスタックなのか？

1. **シンプルさ重視**
   - 技術数を最小限に（学習コスト削減）
   - フルスタックNext.jsで一貫性

2. **Vercel + Supabase の相性**
   - Next.js公式がVercel製
   - Supabase公式がNext.js統合をサポート
   - デプロイが簡単

3. **個人開発に最適**
   - 無料枠が充実
   - スケールしやすい（将来の成長に対応）
   - メンテナンスコスト低

4. **型安全性**
   - TypeScript strict mode
   - Zodでランタイム検証
   - Supabaseの型生成

5. **開発速度**
   - shadcn/uiでUI構築が高速
   - Server Actionsで簡潔なコード
   - Supabaseで認証・DB・ストレージが一括

## セキュリティ対策

1. **認証**
   - Supabase Auth（JWT）
   - HTTPOnly Cookie
   - CSRF対策（Next.js標準）

2. **データベース**
   - Row Level Security (RLS)
   - パラメータ化クエリ（SQL Injection対策）

3. **入力検証**
   - Zod（クライアント＋サーバー両方）
   - XSS対策（React標準のエスケープ）

4. **通信**
   - HTTPS強制（Vercel標準）
   - 環境変数で秘密鍵管理

## パフォーマンス最適化

1. **Server Components**
   - サーバー側でデータ取得
   - クライアントJavaScript削減

2. **画像最適化**
   - Next.js Image コンポーネント
   - Supabase CDN

3. **コード分割**
   - Dynamic Import
   - Route-based splitting

4. **キャッシュ戦略**
   - Next.js自動キャッシュ
   - Supabaseクエリキャッシュ

## コスト試算（月間）

### 無料枠内（想定ユーザー100人）
- **Vercel**: 無料（Hobby）
- **Supabase**: 無料（Free Plan - 500MB DB, 1GB Storage）
- **ドメイン**: 無料（vercel.app サブドメイン）
- **合計**: 0円/月

### 成長フェーズ（想定ユーザー1,000人）
- **Vercel**: 無料〜$20/月（Pro）
- **Supabase**: $25/月（Pro - 8GB DB, 100GB Storage）
- **ドメイン**: $10/年（独自ドメイン）
- **合計**: 約$25-45/月

## 次ステップ

Phase 4でこの技術スタックを基にDB設計を行う。
