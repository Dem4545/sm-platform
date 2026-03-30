-- Create users table
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('sponsor', 'security')),
  company TEXT,
  contact TEXT,
  created_at TIMESTAMPTZ WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on users table
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Policies for users table
CREATE POLICY "Users can view their own data" ON public.users
FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Security can view all users" ON public.users
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'security'
  )
);

CREATE POLICY "Users can insert their own data" ON public.users
FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own data" ON public.users
FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Create visitor_requests table
CREATE TABLE IF NOT EXISTS public.visitor_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMPTZ WITH TIME ZONE DEFAULT NOW(),
  arrival_datetime TIMESTAMPTZ WITH TIME ZONE NOT NULL,
  visitor_name TEXT NOT NULL,
  visitor_company TEXT NOT NULL,
  vehicle_model TEXT NOT NULL,
  vehicle_color TEXT NOT NULL,
  vehicle_plate TEXT NOT NULL,
  sponsor_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  duration_days INTEGER NOT NULL CHECK (duration_days >= 1 AND duration_days <= 30),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by UUID REFERENCES public.users(id),
  reviewed_at TIMESTAMPTZ WITH TIME ZONE
);

-- Enable RLS on visitor_requests table
ALTER TABLE public.visitor_requests ENABLE ROW LEVEL SECURITY;

-- Policies for visitor_requests table
CREATE POLICY "Sponsors can insert their own requests" ON public.visitor_requests
FOR INSERT WITH CHECK (auth.uid() = sponsor_id);

CREATE POLICY "Sponsors can select their own requests" ON public.visitor_requests
FOR SELECT USING (auth.uid() = sponsor_id);

CREATE POLICY "Security can select all requests" ON public.visitor_requests
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'security'
  )
);

CREATE POLICY "Security can update requests" ON public.visitor_requests
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'security'
  )
);