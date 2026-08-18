-- RLS Policies for Atlas
-- Apply these in Supabase SQL Editor after running migrations

-- Users: read/update own row only
CREATE POLICY "users_own_row" ON users
  FOR ALL USING (auth.uid() = id);

-- Portfolios: users can CRUD their own
CREATE POLICY "portfolios_owner" ON portfolios
  FOR ALL USING (auth.uid() = user_id);

-- Portfolio companies: users can CRUD entries in their own portfolios
CREATE POLICY "portfolio_companies_owner" ON portfolio_companies
  FOR ALL USING (
    portfolio_id IN (SELECT id FROM portfolios WHERE user_id = auth.uid())
  );

-- Companies: read-only for all authenticated users
CREATE POLICY "companies_read_auth" ON companies
  FOR SELECT TO authenticated USING (true);

-- Company timeline events: read-only for all authenticated users
CREATE POLICY "timeline_read_auth" ON company_timeline_events
  FOR SELECT TO authenticated USING (true);

-- Evidence: read for authenticated, write for admin only
CREATE POLICY "evidence_read_auth" ON evidence
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "evidence_admin_write" ON evidence
  FOR ALL TO authenticated USING (
    (SELECT role FROM users WHERE id = auth.uid()) = 'admin'
  );

-- Doctrine: read for authenticated, write for admin only
CREATE POLICY "doctrine_read_auth" ON doctrine
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "doctrine_admin_write" ON doctrine
  FOR ALL TO authenticated USING (
    (SELECT role FROM users WHERE id = auth.uid()) = 'admin'
  );

-- Reasoning sessions: read for authenticated, write for admin only
CREATE POLICY "reasoning_read_auth" ON reasoning_sessions
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "reasoning_admin_write" ON reasoning_sessions
  FOR ALL TO authenticated USING (
    (SELECT role FROM users WHERE id = auth.uid()) = 'admin'
  );

-- Watchpoints: read for authenticated, write for admin only
CREATE POLICY "watchpoints_read_auth" ON watchpoints
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "watchpoints_admin_write" ON watchpoints
  FOR ALL TO authenticated USING (
    (SELECT role FROM users WHERE id = auth.uid()) = 'admin'
  );

-- Attention states: read for authenticated, write for admin only
CREATE POLICY "attention_states_read_auth" ON attention_states
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "attention_states_admin_write" ON attention_states
  FOR ALL TO authenticated USING (
    (SELECT role FROM users WHERE id = auth.uid()) = 'admin'
  );

-- Attention state history: read-only for all authenticated users
CREATE POLICY "attention_history_read_auth" ON attention_state_history
  FOR SELECT TO authenticated USING (true);

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolios ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_timeline_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctrine ENABLE ROW LEVEL SECURITY;
ALTER TABLE reasoning_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE watchpoints ENABLE ROW LEVEL SECURITY;
ALTER TABLE attention_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE attention_state_history ENABLE ROW LEVEL SECURITY;
