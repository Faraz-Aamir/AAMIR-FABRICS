-- ============================================================
-- FIX ALL SUPABASE CRITICAL SECURITY ISSUES
-- Run this in: Supabase Dashboard → SQL Editor
-- ============================================================

-- ============================================================
-- 1. ENABLE ROW LEVEL SECURITY (RLS) ON ALL TABLES
-- ============================================================
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Order" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Newsletter" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "OrderItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SaleEvent" ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 2. RLS POLICIES
-- Since we use Prisma (server-side via service_role key),
-- we allow full access to the postgres and service_role,
-- and block direct access from anon/authenticated (Supabase client).
-- ============================================================

-- ---------- User ----------
CREATE POLICY "Service role full access on User"
  ON "User" FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- ---------- Product ----------
-- Anyone can read products (public catalog)
CREATE POLICY "Public read access on Product"
  ON "Product" FOR SELECT
  USING (true);

CREATE POLICY "Service role full access on Product"
  ON "Product" FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- ---------- Order ----------
CREATE POLICY "Service role full access on Order"
  ON "Order" FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- ---------- OrderItem ----------
CREATE POLICY "Service role full access on OrderItem"
  ON "OrderItem" FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- ---------- Newsletter ----------
CREATE POLICY "Service role full access on Newsletter"
  ON "Newsletter" FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- ---------- SaleEvent ----------
-- Anyone can read active sales (public display)
CREATE POLICY "Public read access on SaleEvent"
  ON "SaleEvent" FOR SELECT
  USING (true);

CREATE POLICY "Service role full access on SaleEvent"
  ON "SaleEvent" FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- ============================================================
-- 3. PROTECT SENSITIVE COLUMNS ON User TABLE
-- Revoke anon/authenticated direct access to password & role
-- ============================================================
REVOKE SELECT ON "User" FROM anon, authenticated;

-- Grant SELECT only on non-sensitive columns
GRANT SELECT (id, name, email, phone, address, city, "createdAt", "updatedAt")
  ON "User" TO anon, authenticated;

-- ============================================================
-- 4. INDEX UNINDEXED FOREIGN KEYS (Performance)
-- ============================================================
CREATE INDEX IF NOT EXISTS "Order_userId_idx" ON "Order" ("userId");
CREATE INDEX IF NOT EXISTS "OrderItem_orderId_idx" ON "OrderItem" ("orderId");
CREATE INDEX IF NOT EXISTS "OrderItem_productId_idx" ON "OrderItem" ("productId");

-- ============================================================
-- DONE! All critical issues should now be resolved.
-- ============================================================
