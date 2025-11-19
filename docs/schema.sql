-- ============================================
-- 取引管理ツール - Database Schema
-- ============================================
-- Target: Supabase (PostgreSQL 15+)
-- Version: 1.0
-- ============================================

-- ============================================
-- 1. テーブル作成
-- ============================================

-- 1.1 companies（自社情報）
CREATE TABLE IF NOT EXISTS companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  company_name varchar(255) NOT NULL,
  postal_code varchar(10),
  address text,
  phone varchar(20),
  email varchar(255),
  logo_url text,
  bank_name varchar(255),
  bank_branch varchar(255),
  bank_account_type varchar(20),
  bank_account_number varchar(20),
  bank_account_holder varchar(255),
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

-- 1.2 clients（取引先）
CREATE TABLE IF NOT EXISTS clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_name varchar(255) NOT NULL,
  contact_person varchar(255),
  postal_code varchar(10),
  address text,
  phone varchar(20),
  email varchar(255),
  notes text,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

-- 1.3 quotes（見積書）
CREATE TABLE IF NOT EXISTS quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
  quote_number varchar(50) NOT NULL UNIQUE,
  quote_date date NOT NULL,
  expiry_date date,
  subject varchar(500) NOT NULL,
  status varchar(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent')),
  subtotal decimal(12,2) NOT NULL DEFAULT 0,
  tax_amount decimal(12,2) NOT NULL DEFAULT 0,
  total_amount decimal(12,2) NOT NULL DEFAULT 0,
  notes text,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

-- 1.4 quote_items（見積書明細）
CREATE TABLE IF NOT EXISTS quote_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id uuid NOT NULL REFERENCES quotes(id) ON DELETE CASCADE,
  line_number integer NOT NULL,
  item_name varchar(500) NOT NULL,
  quantity decimal(10,2) NOT NULL CHECK (quantity > 0),
  unit_price decimal(12,2) NOT NULL CHECK (unit_price >= 0),
  tax_rate decimal(4,2) NOT NULL DEFAULT 10.00 CHECK (tax_rate >= 0),
  amount decimal(12,2) NOT NULL CHECK (amount >= 0)
);

-- 1.5 invoices（請求書）
CREATE TABLE IF NOT EXISTS invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
  quote_id uuid REFERENCES quotes(id) ON DELETE SET NULL,
  invoice_number varchar(50) NOT NULL UNIQUE,
  invoice_date date NOT NULL,
  due_date date NOT NULL CHECK (due_date >= invoice_date),
  subject varchar(500) NOT NULL,
  status varchar(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'paid')),
  subtotal decimal(12,2) NOT NULL DEFAULT 0,
  tax_amount decimal(12,2) NOT NULL DEFAULT 0,
  total_amount decimal(12,2) NOT NULL DEFAULT 0,
  notes text,
  payment_date date,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

-- 1.6 invoice_items（請求書明細）
CREATE TABLE IF NOT EXISTS invoice_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  line_number integer NOT NULL,
  item_name varchar(500) NOT NULL,
  quantity decimal(10,2) NOT NULL CHECK (quantity > 0),
  unit_price decimal(12,2) NOT NULL CHECK (unit_price >= 0),
  tax_rate decimal(4,2) NOT NULL DEFAULT 10.00 CHECK (tax_rate >= 0),
  amount decimal(12,2) NOT NULL CHECK (amount >= 0)
);

-- ============================================
-- 2. インデックス作成
-- ============================================

-- companies
CREATE INDEX IF NOT EXISTS idx_companies_user_id ON companies(user_id);

-- clients
CREATE INDEX IF NOT EXISTS idx_clients_user_id_created_at ON clients(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_clients_user_id_name ON clients(user_id, client_name);

-- quotes
CREATE INDEX IF NOT EXISTS idx_quotes_user_id_created_at ON quotes(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quotes_user_id_status ON quotes(user_id, status);
CREATE UNIQUE INDEX IF NOT EXISTS idx_quotes_quote_number ON quotes(quote_number);

-- quote_items
CREATE INDEX IF NOT EXISTS idx_quote_items_quote_id ON quote_items(quote_id, line_number);

-- invoices
CREATE INDEX IF NOT EXISTS idx_invoices_user_id_created_at ON invoices(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_invoices_user_id_status ON invoices(user_id, status);
CREATE INDEX IF NOT EXISTS idx_invoices_user_id_due_date ON invoices(user_id, due_date);
CREATE UNIQUE INDEX IF NOT EXISTS idx_invoices_invoice_number ON invoices(invoice_number);

-- invoice_items
CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice_id ON invoice_items(invoice_id, line_number);

-- ============================================
-- 3. 採番関数
-- ============================================

-- 見積書番号採番関数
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 請求書番号採番関数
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- 4. トリガー（updated_at自動更新）
-- ============================================

-- 汎用updated_atトリガー関数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- companies
CREATE TRIGGER update_companies_updated_at
  BEFORE UPDATE ON companies
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- clients
CREATE TRIGGER update_clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- quotes
CREATE TRIGGER update_quotes_updated_at
  BEFORE UPDATE ON quotes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- invoices
CREATE TRIGGER update_invoices_updated_at
  BEFORE UPDATE ON invoices
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 5. Row Level Security (RLS) 有効化
-- ============================================

ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quote_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 6. RLS ポリシー
-- ============================================

-- ===== companies =====
-- SELECT
CREATE POLICY "Users can view their own company"
  ON companies FOR SELECT
  USING (auth.uid() = user_id);

-- INSERT
CREATE POLICY "Users can insert their own company"
  ON companies FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- UPDATE
CREATE POLICY "Users can update their own company"
  ON companies FOR UPDATE
  USING (auth.uid() = user_id);

-- DELETE
CREATE POLICY "Users can delete their own company"
  ON companies FOR DELETE
  USING (auth.uid() = user_id);

-- ===== clients =====
-- SELECT
CREATE POLICY "Users can view their own clients"
  ON clients FOR SELECT
  USING (auth.uid() = user_id);

-- INSERT
CREATE POLICY "Users can insert their own clients"
  ON clients FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- UPDATE
CREATE POLICY "Users can update their own clients"
  ON clients FOR UPDATE
  USING (auth.uid() = user_id);

-- DELETE
CREATE POLICY "Users can delete their own clients"
  ON clients FOR DELETE
  USING (auth.uid() = user_id);

-- ===== quotes =====
-- SELECT
CREATE POLICY "Users can view their own quotes"
  ON quotes FOR SELECT
  USING (auth.uid() = user_id);

-- INSERT
CREATE POLICY "Users can insert their own quotes"
  ON quotes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- UPDATE
CREATE POLICY "Users can update their own quotes"
  ON quotes FOR UPDATE
  USING (auth.uid() = user_id);

-- DELETE
CREATE POLICY "Users can delete their own quotes"
  ON quotes FOR DELETE
  USING (auth.uid() = user_id);

-- ===== quote_items =====
-- SELECT
CREATE POLICY "Users can view items of their quotes"
  ON quote_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM quotes
      WHERE quotes.id = quote_items.quote_id
        AND quotes.user_id = auth.uid()
    )
  );

-- INSERT
CREATE POLICY "Users can insert items to their quotes"
  ON quote_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM quotes
      WHERE quotes.id = quote_items.quote_id
        AND quotes.user_id = auth.uid()
    )
  );

-- UPDATE
CREATE POLICY "Users can update items of their quotes"
  ON quote_items FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM quotes
      WHERE quotes.id = quote_items.quote_id
        AND quotes.user_id = auth.uid()
    )
  );

-- DELETE
CREATE POLICY "Users can delete items of their quotes"
  ON quote_items FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM quotes
      WHERE quotes.id = quote_items.quote_id
        AND quotes.user_id = auth.uid()
    )
  );

-- ===== invoices =====
-- SELECT
CREATE POLICY "Users can view their own invoices"
  ON invoices FOR SELECT
  USING (auth.uid() = user_id);

-- INSERT
CREATE POLICY "Users can insert their own invoices"
  ON invoices FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- UPDATE
CREATE POLICY "Users can update their own invoices"
  ON invoices FOR UPDATE
  USING (auth.uid() = user_id);

-- DELETE
CREATE POLICY "Users can delete their own invoices"
  ON invoices FOR DELETE
  USING (auth.uid() = user_id);

-- ===== invoice_items =====
-- SELECT
CREATE POLICY "Users can view items of their invoices"
  ON invoice_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM invoices
      WHERE invoices.id = invoice_items.invoice_id
        AND invoices.user_id = auth.uid()
    )
  );

-- INSERT
CREATE POLICY "Users can insert items to their invoices"
  ON invoice_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM invoices
      WHERE invoices.id = invoice_items.invoice_id
        AND invoices.user_id = auth.uid()
    )
  );

-- UPDATE
CREATE POLICY "Users can update items of their invoices"
  ON invoice_items FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM invoices
      WHERE invoices.id = invoice_items.invoice_id
        AND invoices.user_id = auth.uid()
    )
  );

-- DELETE
CREATE POLICY "Users can delete items of their invoices"
  ON invoice_items FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM invoices
      WHERE invoices.id = invoice_items.invoice_id
        AND invoices.user_id = auth.uid()
    )
  );

-- ============================================
-- マイグレーション完了
-- ============================================
-- 適用方法:
-- 1. Supabase Dashboardにログイン
-- 2. SQL Editorを開く
-- 3. このファイルの内容を貼り付けて実行
-- ============================================
