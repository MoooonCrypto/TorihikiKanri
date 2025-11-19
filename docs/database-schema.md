# データベース設計書 - 取引管理ツール

## ER図

```mermaid
erDiagram
    users ||--o| companies : has
    users ||--o{ clients : has
    users ||--o{ quotes : creates
    users ||--o{ invoices : creates
    clients ||--o{ quotes : receives
    clients ||--o{ invoices : receives
    quotes ||--o{ quote_items : contains
    invoices ||--o{ invoice_items : contains
    quotes ||--o| invoices : "converts to"

    users {
        uuid id PK
        string email UK
        timestamp created_at
        timestamp updated_at
    }

    companies {
        uuid id PK
        uuid user_id FK
        string company_name
        string postal_code
        string address
        string phone
        string email
        string logo_url
        string bank_name
        string bank_branch
        string bank_account_type
        string bank_account_number
        string bank_account_holder
        timestamp created_at
        timestamp updated_at
    }

    clients {
        uuid id PK
        uuid user_id FK
        string client_name
        string contact_person
        string postal_code
        string address
        string phone
        string email
        text notes
        timestamp created_at
        timestamp updated_at
    }

    quotes {
        uuid id PK
        uuid user_id FK
        uuid client_id FK
        string quote_number UK
        date quote_date
        date expiry_date
        string subject
        string status
        decimal subtotal
        decimal tax_amount
        decimal total_amount
        text notes
        timestamp created_at
        timestamp updated_at
    }

    quote_items {
        uuid id PK
        uuid quote_id FK
        integer line_number
        string item_name
        decimal quantity
        decimal unit_price
        decimal tax_rate
        decimal amount
    }

    invoices {
        uuid id PK
        uuid user_id FK
        uuid client_id FK
        uuid quote_id FK
        string invoice_number UK
        date invoice_date
        date due_date
        string subject
        string status
        decimal subtotal
        decimal tax_amount
        decimal total_amount
        text notes
        date payment_date
        timestamp created_at
        timestamp updated_at
    }

    invoice_items {
        uuid id PK
        uuid invoice_id FK
        integer line_number
        string item_name
        decimal quantity
        decimal unit_price
        decimal tax_rate
        decimal amount
    }
```

## テーブル定義

### 1. users（ユーザー）
Supabase Authが自動生成するテーブルを利用。追加カスタマイズなし。

| カラム名 | 型 | 制約 | 説明 |
|---|---|---|---|
| id | uuid | PK | ユーザーID（Supabase Auth管理） |
| email | varchar | NOT NULL, UNIQUE | メールアドレス |
| created_at | timestamp | NOT NULL | 作成日時 |
| updated_at | timestamp | NOT NULL | 更新日時 |

**備考:**
- Supabase Authの`auth.users`テーブルを参照
- パスワードハッシュ等はSupabaseが管理

---

### 2. companies（自社情報）
ユーザーの自社情報を管理。1ユーザー1社の関係。

| カラム名 | 型 | 制約 | デフォルト | 説明 |
|---|---|---|---|---|
| id | uuid | PK | gen_random_uuid() | 自社情報ID |
| user_id | uuid | FK, NOT NULL, UNIQUE | - | ユーザーID |
| company_name | varchar(255) | NOT NULL | - | 会社名/屋号 |
| postal_code | varchar(10) | NULL | - | 郵便番号（ハイフン含む） |
| address | text | NULL | - | 住所 |
| phone | varchar(20) | NULL | - | 電話番号 |
| email | varchar(255) | NULL | - | メールアドレス |
| logo_url | text | NULL | - | ロゴ画像URL（Supabase Storage） |
| bank_name | varchar(255) | NULL | - | 銀行名 |
| bank_branch | varchar(255) | NULL | - | 支店名 |
| bank_account_type | varchar(20) | NULL | - | 口座種別（普通/当座） |
| bank_account_number | varchar(20) | NULL | - | 口座番号 |
| bank_account_holder | varchar(255) | NULL | - | 口座名義 |
| created_at | timestamp | NOT NULL | now() | 作成日時 |
| updated_at | timestamp | NOT NULL | now() | 更新日時 |

**インデックス:**
- `user_id` (FK, UNIQUE)

**RLS (Row Level Security):**
- ユーザーは自分の会社情報のみ参照・更新可能

---

### 3. clients（取引先）
取引先情報を管理。

| カラム名 | 型 | 制約 | デフォルト | 説明 |
|---|---|---|---|---|
| id | uuid | PK | gen_random_uuid() | 取引先ID |
| user_id | uuid | FK, NOT NULL | - | ユーザーID |
| client_name | varchar(255) | NOT NULL | - | 取引先名 |
| contact_person | varchar(255) | NULL | - | 担当者名 |
| postal_code | varchar(10) | NULL | - | 郵便番号 |
| address | text | NULL | - | 住所 |
| phone | varchar(20) | NULL | - | 電話番号 |
| email | varchar(255) | NULL | - | メールアドレス |
| notes | text | NULL | - | 備考 |
| created_at | timestamp | NOT NULL | now() | 作成日時 |
| updated_at | timestamp | NOT NULL | now() | 更新日時 |

**インデックス:**
- `user_id, created_at DESC` (複合インデックス)
- `user_id, client_name` (検索用)

**RLS:**
- ユーザーは自分の取引先のみCRUD可能

---

### 4. quotes（見積書）
見積書の基本情報を管理。

| カラム名 | 型 | 制約 | デフォルト | 説明 |
|---|---|---|---|---|
| id | uuid | PK | gen_random_uuid() | 見積書ID |
| user_id | uuid | FK, NOT NULL | - | ユーザーID |
| client_id | uuid | FK, NOT NULL | - | 取引先ID |
| quote_number | varchar(50) | NOT NULL, UNIQUE | - | 見積書番号（例: Q-2025-01-0001） |
| quote_date | date | NOT NULL | - | 見積日 |
| expiry_date | date | NULL | - | 有効期限 |
| subject | varchar(500) | NOT NULL | - | 件名 |
| status | varchar(20) | NOT NULL | 'draft' | ステータス（draft/sent） |
| subtotal | decimal(12,2) | NOT NULL | 0 | 小計 |
| tax_amount | decimal(12,2) | NOT NULL | 0 | 消費税額 |
| total_amount | decimal(12,2) | NOT NULL | 0 | 合計金額 |
| notes | text | NULL | - | 備考 |
| created_at | timestamp | NOT NULL | now() | 作成日時 |
| updated_at | timestamp | NOT NULL | now() | 更新日時 |

**インデックス:**
- `user_id, created_at DESC`
- `user_id, status`
- `quote_number` (UNIQUE)

**CHECK制約:**
- `status IN ('draft', 'sent')`

**RLS:**
- ユーザーは自分の見積書のみCRUD可能

---

### 5. quote_items（見積書明細）
見積書の明細行を管理。

| カラム名 | 型 | 制約 | デフォルト | 説明 |
|---|---|---|---|---|
| id | uuid | PK | gen_random_uuid() | 明細ID |
| quote_id | uuid | FK, NOT NULL | - | 見積書ID |
| line_number | integer | NOT NULL | - | 行番号（1から開始） |
| item_name | varchar(500) | NOT NULL | - | 商品/サービス名 |
| quantity | decimal(10,2) | NOT NULL | - | 数量 |
| unit_price | decimal(12,2) | NOT NULL | - | 単価 |
| tax_rate | decimal(4,2) | NOT NULL | 10.00 | 税率（%） |
| amount | decimal(12,2) | NOT NULL | - | 金額（quantity × unit_price） |

**インデックス:**
- `quote_id, line_number`

**外部キー:**
- `quote_id` ON DELETE CASCADE（見積書削除時に明細も削除）

**CHECK制約:**
- `quantity > 0`
- `unit_price >= 0`
- `tax_rate >= 0`
- `amount >= 0`

**RLS:**
- 親の見積書へのアクセス権限に従う

---

### 6. invoices（請求書）
請求書の基本情報を管理。

| カラム名 | 型 | 制約 | デフォルト | 説明 |
|---|---|---|---|---|
| id | uuid | PK | gen_random_uuid() | 請求書ID |
| user_id | uuid | FK, NOT NULL | - | ユーザーID |
| client_id | uuid | FK, NOT NULL | - | 取引先ID |
| quote_id | uuid | FK, NULL | - | 元となった見積書ID（任意） |
| invoice_number | varchar(50) | NOT NULL, UNIQUE | - | 請求書番号（例: I-2025-01-0001） |
| invoice_date | date | NOT NULL | - | 請求日 |
| due_date | date | NOT NULL | - | 支払期限 |
| subject | varchar(500) | NOT NULL | - | 件名 |
| status | varchar(20) | NOT NULL | 'draft' | ステータス（draft/sent/paid） |
| subtotal | decimal(12,2) | NOT NULL | 0 | 小計 |
| tax_amount | decimal(12,2) | NOT NULL | 0 | 消費税額 |
| total_amount | decimal(12,2) | NOT NULL | 0 | 合計金額 |
| notes | text | NULL | - | 備考 |
| payment_date | date | NULL | - | 支払日（支払済みの場合） |
| created_at | timestamp | NOT NULL | now() | 作成日時 |
| updated_at | timestamp | NOT NULL | now() | 更新日時 |

**インデックス:**
- `user_id, created_at DESC`
- `user_id, status`
- `user_id, due_date` (支払期限検索用)
- `invoice_number` (UNIQUE)

**CHECK制約:**
- `status IN ('draft', 'sent', 'paid')`
- `due_date >= invoice_date`

**RLS:**
- ユーザーは自分の請求書のみCRUD可能

---

### 7. invoice_items（請求書明細）
請求書の明細行を管理。

| カラム名 | 型 | 制約 | デフォルト | 説明 |
|---|---|---|---|---|
| id | uuid | PK | gen_random_uuid() | 明細ID |
| invoice_id | uuid | FK, NOT NULL | - | 請求書ID |
| line_number | integer | NOT NULL | - | 行番号（1から開始） |
| item_name | varchar(500) | NOT NULL | - | 商品/サービス名 |
| quantity | decimal(10,2) | NOT NULL | - | 数量 |
| unit_price | decimal(12,2) | NOT NULL | - | 単価 |
| tax_rate | decimal(4,2) | NOT NULL | 10.00 | 税率（%） |
| amount | decimal(12,2) | NOT NULL | - | 金額（quantity × unit_price） |

**インデックス:**
- `invoice_id, line_number`

**外部キー:**
- `invoice_id` ON DELETE CASCADE（請求書削除時に明細も削除）

**CHECK制約:**
- `quantity > 0`
- `unit_price >= 0`
- `tax_rate >= 0`
- `amount >= 0`

**RLS:**
- 親の請求書へのアクセス権限に従う

---

## リレーション

### 1対1
- `users` ↔ `companies` (1ユーザー1社)

### 1対多
- `users` → `clients` (1ユーザー複数取引先)
- `users` → `quotes` (1ユーザー複数見積書)
- `users` → `invoices` (1ユーザー複数請求書)
- `clients` → `quotes` (1取引先複数見積書)
- `clients` → `invoices` (1取引先複数請求書)
- `quotes` → `quote_items` (1見積書複数明細)
- `invoices` → `invoice_items` (1請求書複数明細)

### 任意の1対1
- `quotes` → `invoices` (1見積書が0または1請求書に変換される)

---

## インデックス戦略

### 主要なクエリパターン
1. **取引先一覧取得**: `WHERE user_id = ? ORDER BY created_at DESC`
2. **見積書一覧取得**: `WHERE user_id = ? AND status = ? ORDER BY created_at DESC`
3. **請求書一覧取得**: `WHERE user_id = ? AND status = ? ORDER BY created_at DESC`
4. **未払い請求書取得**: `WHERE user_id = ? AND status IN ('sent') ORDER BY due_date ASC`
5. **取引先検索**: `WHERE user_id = ? AND client_name LIKE ?`

### 作成するインデックス
```sql
-- companies
CREATE INDEX idx_companies_user_id ON companies(user_id);

-- clients
CREATE INDEX idx_clients_user_id_created_at ON clients(user_id, created_at DESC);
CREATE INDEX idx_clients_user_id_name ON clients(user_id, client_name);

-- quotes
CREATE INDEX idx_quotes_user_id_created_at ON quotes(user_id, created_at DESC);
CREATE INDEX idx_quotes_user_id_status ON quotes(user_id, status);
CREATE UNIQUE INDEX idx_quotes_quote_number ON quotes(quote_number);

-- quote_items
CREATE INDEX idx_quote_items_quote_id ON quote_items(quote_id, line_number);

-- invoices
CREATE INDEX idx_invoices_user_id_created_at ON invoices(user_id, created_at DESC);
CREATE INDEX idx_invoices_user_id_status ON invoices(user_id, status);
CREATE INDEX idx_invoices_user_id_due_date ON invoices(user_id, due_date);
CREATE UNIQUE INDEX idx_invoices_invoice_number ON invoices(invoice_number);

-- invoice_items
CREATE INDEX idx_invoice_items_invoice_id ON invoice_items(invoice_id, line_number);
```

---

## 番号採番ルール

### 見積書番号 (quote_number)
- フォーマット: `Q-YYYY-MM-XXXX`
- 例: `Q-2025-01-0001`
- XXXX: 月ごとに1から開始する連番

### 請求書番号 (invoice_number)
- フォーマット: `I-YYYY-MM-XXXX`
- 例: `I-2025-01-0001`
- XXXX: 月ごとに1から開始する連番

### 実装方法
採番関数をPostgreSQLで作成:
```sql
-- 見積書番号採番
CREATE OR REPLACE FUNCTION generate_quote_number(p_user_id uuid)
RETURNS varchar AS $$
DECLARE
  v_year varchar(4);
  v_month varchar(2);
  v_seq integer;
  v_number varchar(50);
BEGIN
  v_year := TO_CHAR(CURRENT_DATE, 'YYYY');
  v_month := TO_CHAR(CURRENT_DATE, 'MM');

  SELECT COALESCE(MAX(CAST(SUBSTRING(quote_number FROM 12) AS INTEGER)), 0) + 1
  INTO v_seq
  FROM quotes
  WHERE user_id = p_user_id
    AND quote_number LIKE 'Q-' || v_year || '-' || v_month || '-%';

  v_number := 'Q-' || v_year || '-' || v_month || '-' || LPAD(v_seq::text, 4, '0');
  RETURN v_number;
END;
$$ LANGUAGE plpgsql;

-- 請求書番号採番（同様の構造）
CREATE OR REPLACE FUNCTION generate_invoice_number(p_user_id uuid)
RETURNS varchar AS $$
DECLARE
  v_year varchar(4);
  v_month varchar(2);
  v_seq integer;
  v_number varchar(50);
BEGIN
  v_year := TO_CHAR(CURRENT_DATE, 'YYYY');
  v_month := TO_CHAR(CURRENT_DATE, 'MM');

  SELECT COALESCE(MAX(CAST(SUBSTRING(invoice_number FROM 12) AS INTEGER)), 0) + 1
  INTO v_seq
  FROM invoices
  WHERE user_id = p_user_id
    AND invoice_number LIKE 'I-' || v_year || '-' || v_month || '-%';

  v_number := 'I-' || v_year || '-' || v_month || '-' || LPAD(v_seq::text, 4, '0');
  RETURN v_number;
END;
$$ LANGUAGE plpgsql;
```

---

## Row Level Security (RLS) ポリシー

### companies
```sql
-- SELECT: 自分の会社情報のみ
CREATE POLICY "Users can view their own company"
  ON companies FOR SELECT
  USING (auth.uid() = user_id);

-- INSERT: 自分の会社情報のみ
CREATE POLICY "Users can insert their own company"
  ON companies FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- UPDATE: 自分の会社情報のみ
CREATE POLICY "Users can update their own company"
  ON companies FOR UPDATE
  USING (auth.uid() = user_id);

-- DELETE: 自分の会社情報のみ
CREATE POLICY "Users can delete their own company"
  ON companies FOR DELETE
  USING (auth.uid() = user_id);
```

### clients, quotes, invoices
同様のパターンで、`auth.uid() = user_id` を使用

### quote_items, invoice_items
親テーブル経由でアクセス権限を確認:
```sql
-- quote_items: SELECT例
CREATE POLICY "Users can view items of their quotes"
  ON quote_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM quotes
      WHERE quotes.id = quote_items.quote_id
        AND quotes.user_id = auth.uid()
    )
  );
```

---

## マイグレーション戦略

### 初期マイグレーション
1. テーブル作成（外部キー制約含む）
2. インデックス作成
3. RLSポリシー作成
4. 採番関数作成

### 将来的な拡張
- `templates` テーブル（PDFテンプレート管理）
- `recurring_invoices` テーブル（定期請求）
- `payments` テーブル（入金管理）

---

## バックアップ・リカバリ

### Supabaseの自動バックアップ
- Pro Planで毎日自動バックアップ
- 7日間保持

### 手動バックアップ
```bash
# pg_dump経由でエクスポート
pg_dump -h db.xxx.supabase.co -U postgres -d postgres > backup.sql
```

---

## パフォーマンス目標

### クエリ実行時間
- 一覧取得: < 100ms
- 詳細取得: < 50ms
- 作成/更新: < 200ms

### スケーラビリティ
- 想定ユーザー数: 1,000人（初期）
- 1ユーザーあたり平均データ:
  - 取引先: 50件
  - 見積書: 200件/年
  - 請求書: 200件/年
- 合計レコード数: 約45万件（3年運用想定）

Supabase Free Planは500MB制限なので、Pro Plan ($25/月) へのアップグレード検討ライン: 約300ユーザー

---

## セキュリティチェックリスト

- [x] RLS有効化（全テーブル）
- [x] 外部キー制約
- [x] CHECK制約
- [x] UNIQUE制約
- [x] NOT NULL制約
- [x] パスワードハッシュ化（Supabase Auth）
- [x] HTTPS強制（Vercel/Supabase標準）
- [x] 環境変数で接続情報管理

---

## 次ステップ

Phase 5でこのスキーマをSupabaseに適用し、実装を開始する。
