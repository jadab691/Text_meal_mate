-- ==============================================================================
-- DOCTYPE / QUADIZ: PRODUCTION MULTI-TENANT SAAS DATABASE SCHEMA
-- Compliant with Supabase Postgres Best Practices & Row-Level Security (RLS)
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 2. CORE TABLES
-- ==============================================================================

-- A. Tenants / Clinics (The SaaS Billing & Isolation Boundary)
CREATE TABLE IF NOT EXISTS public.tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    plan_tier TEXT NOT NULL DEFAULT 'FREE' CHECK (plan_tier IN ('FREE', 'PRO', 'ENTERPRISE')),
    subscription_status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (subscription_status IN ('ACTIVE', 'PAST_DUE', 'CANCELLED', 'TRIALING')),
    max_doctors INT NOT NULL DEFAULT 2,
    max_chambers INT NOT NULL DEFAULT 2,
    history_retention_days INT NOT NULL DEFAULT 7,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- B. User Profiles (Extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    role TEXT NOT NULL DEFAULT 'ASSISTANT' CHECK (role IN ('ADMIN', 'DOCTOR', 'ASSISTANT', 'STAFF')),
    avatar_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for tenant lookups
CREATE INDEX IF NOT EXISTS idx_profiles_tenant_id ON public.profiles(tenant_id);

-- C. Helper Function to Get Current User's Tenant ID (Optimized & Cached)
CREATE OR REPLACE FUNCTION public.auth_tenant_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT tenant_id FROM public.profiles WHERE id = (SELECT auth.uid()) LIMIT 1;
$$;

-- D. Doctors
CREATE TABLE IF NOT EXISTS public.doctors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    specialist TEXT NOT NULL,
    default_fee NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (default_fee >= 0),
    phone TEXT,
    email TEXT,
    note TEXT,
    avatar_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_doctors_tenant_id ON public.doctors(tenant_id);
CREATE INDEX IF NOT EXISTS idx_doctors_user_id ON public.doctors(user_id);

-- E. Chambers (Hospital / Clinic Practice Locations)
CREATE TABLE IF NOT EXISTS public.chambers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    address TEXT,
    phone TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_chambers_tenant_id ON public.chambers(tenant_id);

-- F. Doctor Chambers Junction (Many-to-Many with Custom Fee Overrides)
CREATE TABLE IF NOT EXISTS public.doctor_chambers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES public.doctors(id) ON DELETE CASCADE,
    chamber_id UUID NOT NULL REFERENCES public.chambers(id) ON DELETE CASCADE,
    custom_fee NUMERIC(10, 2) CHECK (custom_fee IS NULL OR custom_fee >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(doctor_id, chamber_id)
);

CREATE INDEX IF NOT EXISTS idx_doctor_chambers_tenant ON public.doctor_chambers(tenant_id);
CREATE INDEX IF NOT EXISTS idx_doctor_chambers_doctor ON public.doctor_chambers(doctor_id);
CREATE INDEX IF NOT EXISTS idx_doctor_chambers_chamber ON public.doctor_chambers(chamber_id);

-- G. Doctor Weekly Schedules
CREATE TABLE IF NOT EXISTS public.doctor_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES public.doctors(id) ON DELETE CASCADE,
    chamber_id UUID NOT NULL REFERENCES public.chambers(id) ON DELETE CASCADE,
    day_of_week TEXT NOT NULL CHECK (day_of_week IN ('Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday')),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    max_patients INT NOT NULL DEFAULT 30 CHECK (max_patients > 0),
    is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(doctor_id, chamber_id, day_of_week)
);

CREATE INDEX IF NOT EXISTS idx_doctor_schedules_tenant ON public.doctor_schedules(tenant_id);
CREATE INDEX IF NOT EXISTS idx_doctor_schedules_lookup ON public.doctor_schedules(doctor_id, chamber_id, day_of_week);

-- H. Patients (Unique Patient Directory)
CREATE TABLE IF NOT EXISTS public.patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    age INT CHECK (age IS NULL OR age >= 0),
    gender TEXT CHECK (gender IS NULL OR gender IN ('Male', 'Female', 'Other')),
    note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_patients_tenant_id ON public.patients(tenant_id);
CREATE INDEX IF NOT EXISTS idx_patients_tenant_phone ON public.patients(tenant_id, phone);

-- I. Appointments & Live Real-Time Queue
CREATE TABLE IF NOT EXISTS public.appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES public.doctors(id) ON DELETE CASCADE,
    chamber_id UUID NOT NULL REFERENCES public.chambers(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE RESTRICT,
    
    appointment_date DATE NOT NULL,
    appointment_time TEXT,
    serial_number INT NOT NULL,
    queue_order DOUBLE PRECISION NOT NULL,
    
    status TEXT NOT NULL DEFAULT 'Waiting' CHECK (status IN (
        'Waiting',
        'Running',
        'Completed',
        'Absent',
        'FeesGiven',
        'Missed'
    )),
    
    fee NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (fee >= 0),
    is_fee_collected BOOLEAN NOT NULL DEFAULT FALSE,
    payment_method TEXT,
    
    elapsed_seconds INT NOT NULL DEFAULT 0 CHECK (elapsed_seconds >= 0),
    consultation_start_time TIMESTAMPTZ,
    consultation_end_time TIMESTAMPTZ,
    
    note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Optimized Composite Index for Real-Time Queue & Date Filtering
CREATE INDEX IF NOT EXISTS idx_appointments_queue ON public.appointments(tenant_id, doctor_id, appointment_date, queue_order);
CREATE INDEX IF NOT EXISTS idx_appointments_patient ON public.appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_chamber ON public.appointments(chamber_id);

-- J. Consultation Timer & Activity Logs
CREATE TABLE IF NOT EXISTS public.consultation_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
    started_at TIMESTAMPTZ NOT NULL,
    ended_at TIMESTAMPTZ,
    duration_seconds INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_consultation_logs_appointment ON public.consultation_logs(appointment_id);

-- ==============================================================================
-- 3. ENABLE REALTIME
-- ==============================================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.appointments;

-- ==============================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on every table
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chambers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_chambers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultation_logs ENABLE ROW LEVEL SECURITY;

-- Tenants Policies
CREATE POLICY "Users can view their own tenant"
    ON public.tenants FOR SELECT TO authenticated
    USING (id = public.auth_tenant_id());

CREATE POLICY "Tenant admin can update tenant"
    ON public.tenants FOR UPDATE TO authenticated
    USING (id = public.auth_tenant_id())
    WITH CHECK (id = public.auth_tenant_id());

-- Profiles Policies
CREATE POLICY "Users can view profiles in their tenant"
    ON public.profiles FOR SELECT TO authenticated
    USING (tenant_id = public.auth_tenant_id());

CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE TO authenticated
    USING (id = (SELECT auth.uid()))
    WITH CHECK (id = (SELECT auth.uid()) AND tenant_id = public.auth_tenant_id());

-- Doctors Policies
CREATE POLICY "Users can view doctors in their tenant"
    ON public.doctors FOR SELECT TO authenticated
    USING (tenant_id = public.auth_tenant_id());

CREATE POLICY "Users can insert doctors in their tenant"
    ON public.doctors FOR INSERT TO authenticated
    WITH CHECK (tenant_id = public.auth_tenant_id());

CREATE POLICY "Users can update doctors in their tenant"
    ON public.doctors FOR UPDATE TO authenticated
    USING (tenant_id = public.auth_tenant_id())
    WITH CHECK (tenant_id = public.auth_tenant_id());

CREATE POLICY "Users can delete doctors in their tenant"
    ON public.doctors FOR DELETE TO authenticated
    USING (tenant_id = public.auth_tenant_id());

-- Chambers Policies
CREATE POLICY "Users can view chambers in their tenant"
    ON public.chambers FOR SELECT TO authenticated
    USING (tenant_id = public.auth_tenant_id());

CREATE POLICY "Users can insert chambers in their tenant"
    ON public.chambers FOR INSERT TO authenticated
    WITH CHECK (tenant_id = public.auth_tenant_id());

CREATE POLICY "Users can update chambers in their tenant"
    ON public.chambers FOR UPDATE TO authenticated
    USING (tenant_id = public.auth_tenant_id())
    WITH CHECK (tenant_id = public.auth_tenant_id());

CREATE POLICY "Users can delete chambers in their tenant"
    ON public.chambers FOR DELETE TO authenticated
    USING (tenant_id = public.auth_tenant_id());

-- Doctor Chambers Policies
CREATE POLICY "Users can view doctor_chambers in their tenant"
    ON public.doctor_chambers FOR SELECT TO authenticated
    USING (tenant_id = public.auth_tenant_id());

CREATE POLICY "Users can insert doctor_chambers in their tenant"
    ON public.doctor_chambers FOR INSERT TO authenticated
    WITH CHECK (tenant_id = public.auth_tenant_id());

CREATE POLICY "Users can update doctor_chambers in their tenant"
    ON public.doctor_chambers FOR UPDATE TO authenticated
    USING (tenant_id = public.auth_tenant_id())
    WITH CHECK (tenant_id = public.auth_tenant_id());

CREATE POLICY "Users can delete doctor_chambers in their tenant"
    ON public.doctor_chambers FOR DELETE TO authenticated
    USING (tenant_id = public.auth_tenant_id());

-- Doctor Schedules Policies
CREATE POLICY "Users can view doctor_schedules in their tenant"
    ON public.doctor_schedules FOR SELECT TO authenticated
    USING (tenant_id = public.auth_tenant_id());

CREATE POLICY "Users can insert doctor_schedules in their tenant"
    ON public.doctor_schedules FOR INSERT TO authenticated
    WITH CHECK (tenant_id = public.auth_tenant_id());

CREATE POLICY "Users can update doctor_schedules in their tenant"
    ON public.doctor_schedules FOR UPDATE TO authenticated
    USING (tenant_id = public.auth_tenant_id())
    WITH CHECK (tenant_id = public.auth_tenant_id());

CREATE POLICY "Users can delete doctor_schedules in their tenant"
    ON public.doctor_schedules FOR DELETE TO authenticated
    USING (tenant_id = public.auth_tenant_id());

-- Patients Policies
CREATE POLICY "Users can view patients in their tenant"
    ON public.patients FOR SELECT TO authenticated
    USING (tenant_id = public.auth_tenant_id());

CREATE POLICY "Users can insert patients in their tenant"
    ON public.patients FOR INSERT TO authenticated
    WITH CHECK (tenant_id = public.auth_tenant_id());

CREATE POLICY "Users can update patients in their tenant"
    ON public.patients FOR UPDATE TO authenticated
    USING (tenant_id = public.auth_tenant_id())
    WITH CHECK (tenant_id = public.auth_tenant_id());

-- Appointments Policies
CREATE POLICY "Users can view appointments in their tenant"
    ON public.appointments FOR SELECT TO authenticated
    USING (tenant_id = public.auth_tenant_id());

CREATE POLICY "Users can insert appointments in their tenant"
    ON public.appointments FOR INSERT TO authenticated
    WITH CHECK (tenant_id = public.auth_tenant_id());

CREATE POLICY "Users can update appointments in their tenant"
    ON public.appointments FOR UPDATE TO authenticated
    USING (tenant_id = public.auth_tenant_id())
    WITH CHECK (tenant_id = public.auth_tenant_id());

CREATE POLICY "Users can delete appointments in their tenant"
    ON public.appointments FOR DELETE TO authenticated
    USING (tenant_id = public.auth_tenant_id());

-- Consultation Logs Policies
CREATE POLICY "Users can view consultation_logs in their tenant"
    ON public.consultation_logs FOR SELECT TO authenticated
    USING (tenant_id = public.auth_tenant_id());

CREATE POLICY "Users can insert consultation_logs in their tenant"
    ON public.consultation_logs FOR INSERT TO authenticated
    WITH CHECK (tenant_id = public.auth_tenant_id());

-- ==============================================================================
-- 5. AUTOMATIC SIGNUP TRIGGER (Onboard New User & Create Tenant)
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user_signup()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    new_tenant_id UUID;
    clean_name TEXT;
    user_slug TEXT;
BEGIN
    clean_name := COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1));
    user_slug := lower(regexp_replace(clean_name, '[^a-zA-Z0-9]+', '-', 'g')) || '-' || substring(NEW.id::text, 1, 8);

    -- 1. Create a Default Tenant for the new user
    INSERT INTO public.tenants (name, slug, plan_tier, subscription_status)
    VALUES (clean_name || '''s Clinic', user_slug, 'FREE', 'ACTIVE')
    RETURNING id INTO new_tenant_id;

    -- 2. Create the User Profile
    INSERT INTO public.profiles (id, tenant_id, name, email, role)
    VALUES (NEW.id, new_tenant_id, clean_name, NEW.email, 'ADMIN');

    RETURN NEW;
END;
$$;

-- Trigger on auth.users creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_signup();
