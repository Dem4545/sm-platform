CREATE SCHEMA IF NOT EXISTS sicim;

CREATE TABLE IF NOT EXISTS sicim.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('sponsor', 'security')),
  company TEXT,
  contact TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sicim.visitor_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  arrival_datetime TIMESTAMPTZ NOT NULL,
  visitor_name TEXT NOT NULL,
  visitor_company TEXT NOT NULL,
  vehicle_model TEXT NOT NULL,
  vehicle_color TEXT NOT NULL,
  vehicle_plate TEXT NOT NULL,
  sponsor_id UUID NOT NULL REFERENCES sicim.users(id) ON DELETE CASCADE,
  duration_days INTEGER NOT NULL CHECK (duration_days >= 1 AND duration_days <= 30),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by UUID REFERENCES sicim.users(id),
  reviewed_at TIMESTAMPTZ
);

ALTER TABLE sicim.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE sicim.visitor_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own data" ON sicim.users
FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Security can view all users" ON sicim.users
FOR SELECT USING (
  EXISTS (SELECT 1 FROM sicim.users WHERE id = auth.uid() AND role = 'security')
);

CREATE POLICY "Users can insert their own data" ON sicim.users
FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own data" ON sicim.users
FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE POLICY "Sponsors can insert their own requests" ON sicim.visitor_requests
FOR INSERT WITH CHECK (auth.uid() = sponsor_id);

CREATE POLICY "Sponsors can select their own requests" ON sicim.visitor_requests
FOR SELECT USING (auth.uid() = sponsor_id);

CREATE POLICY "Security can select all requests" ON sicim.visitor_requests
FOR SELECT USING (
  EXISTS (SELECT 1 FROM sicim.users WHERE id = auth.uid() AND role = 'security')
);

CREATE POLICY "Security can update requests" ON sicim.visitor_requests
FOR UPDATE USING (
  EXISTS (SELECT 1 FROM sicim.users WHERE id = auth.uid() AND role = 'security')
);
