-- ==============================================================================
-- DOCTYPE / QUADIZ: POSTGRES PERFORMANCE OPTIMIZATIONS
-- Compliant with Supabase Postgres Best Practices
-- ==============================================================================

-- 1. COMPOSITE INDEX FOR LIVE QUEUE RETRIEVAL
-- Query pattern: WHERE tenant_id = $1 AND doctor_id = $2 AND chamber_id = $3 AND appointment_date = $4 ORDER BY queue_order ASC
-- Equality columns first, sort column last for direct index scans without in-memory sorting
CREATE INDEX IF NOT EXISTS idx_appointments_queue_composite
ON public.appointments(tenant_id, doctor_id, chamber_id, appointment_date, queue_order);

-- 2. COMPOSITE INDEX FOR APPOINTMENT DATE RANGE & CALENDAR DOTS
-- Query pattern: WHERE tenant_id = $1 AND doctor_id = $2 AND appointment_date >= $3 ORDER BY appointment_date DESC
CREATE INDEX IF NOT EXISTS idx_appointments_history_range
ON public.appointments(tenant_id, doctor_id, appointment_date DESC);

-- 3. PARTIAL INDEX FOR TOTAL COLLECTED REVENUE
-- Query pattern: WHERE tenant_id = $1 AND is_fee_collected = TRUE
-- Eliminates table scans over uncollected/waiting rows; 5-10x smaller index size
CREATE INDEX IF NOT EXISTS idx_appointments_fee_collected
ON public.appointments(tenant_id, fee)
WHERE is_fee_collected = TRUE;

-- 4. PARTIAL INDEXES FOR ACTIVE DOCTORS AND CHAMBERS
-- Query pattern: WHERE tenant_id = $1 AND is_active = TRUE
CREATE INDEX IF NOT EXISTS idx_doctors_active
ON public.doctors(tenant_id)
WHERE is_active = TRUE;

CREATE INDEX IF NOT EXISTS idx_chambers_active
ON public.chambers(tenant_id)
WHERE is_active = TRUE;

-- 5. FOREIGN KEY INDEX FOR CASCADE CLEANUP & INTEGRITY
-- Missing foreign key index on consultation_logs.tenant_id
CREATE INDEX IF NOT EXISTS idx_consultation_logs_tenant_id
ON public.consultation_logs(tenant_id);
