import { supabase } from '@/utils/supabase';

export interface ClinicStats {
  doctorsCount: number;
  chambersCount: number;
  patientsTreatedCount: number;
  todayPatientsCount: number;
  totalFeesCollected: number;
}

export interface UpdateProfileInput {
  name?: string;
  phone?: string;
  clinicName?: string;
}

/**
 * Fetch live aggregate counts and statistics for the clinic/tenant.
 */
export async function fetchClinicStats(tenantId: string): Promise<ClinicStats> {
  if (!tenantId) {
    return {
      doctorsCount: 0,
      chambersCount: 0,
      patientsTreatedCount: 0,
      todayPatientsCount: 0,
      totalFeesCollected: 0,
    };
  }

  const todayStr = new Date().toISOString().split('T')[0];

  const [
    { count: docCount, error: docErr },
    { count: chamCount, error: chamErr },
    { count: totalAppts, error: apptErr },
    { count: todayAppts, error: todayErr },
    { data: feesData, error: feesErr },
  ] = await Promise.all([
    supabase
      .from('doctors')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', tenantId)
      .eq('is_active', true),
    supabase
      .from('chambers')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', tenantId)
      .eq('is_active', true),
    supabase
      .from('appointments')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', tenantId),
    supabase
      .from('appointments')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', tenantId)
      .eq('appointment_date', todayStr),
    supabase
      .from('appointments')
      .select('fee')
      .eq('tenant_id', tenantId)
      .eq('is_fee_collected', true),
  ]);

  if (docErr) console.warn('Error fetching doctors count:', docErr.message);
  if (chamErr) console.warn('Error fetching chambers count:', chamErr.message);
  if (apptErr) console.warn('Error fetching appointments count:', apptErr.message);
  if (todayErr) console.warn('Error fetching today appointments count:', todayErr.message);
  if (feesErr) console.warn('Error fetching fees collected:', feesErr.message);

  let totalFees = 0;
  if (feesData) {
    for (const f of feesData) {
      totalFees += Number(f.fee) || 0;
    }
  }

  return {
    doctorsCount: docCount || 0,
    chambersCount: chamCount || 0,
    patientsTreatedCount: totalAppts || 0,
    todayPatientsCount: todayAppts || 0,
    totalFeesCollected: totalFees,
  };
}

/**
 * Updates user profile details (name, phone) and clinic/organization name in Supabase.
 */
export async function updateProfileAndClinic(
  userId: string,
  tenantId: string,
  input: UpdateProfileInput
): Promise<void> {
  if (!userId || !tenantId) throw new Error('User ID and Tenant ID are required.');

  // 1. Update Profile (name, phone)
  if (input.name !== undefined || input.phone !== undefined) {
    const profileUpdates: any = { updated_at: new Date().toISOString() };
    if (input.name !== undefined) profileUpdates.name = input.name.trim();
    if (input.phone !== undefined) profileUpdates.phone = input.phone.trim() || null;

    const { error: pErr } = await supabase
      .from('profiles')
      .update(profileUpdates)
      .eq('id', userId)
      .eq('tenant_id', tenantId);

    if (pErr) {
      console.error('Error updating profile:', pErr);
      throw pErr;
    }
  }

  // 2. Update Tenant (clinic/organization name)
  if (input.clinicName !== undefined && input.clinicName.trim().length > 0) {
    const { error: tErr } = await supabase
      .from('tenants')
      .update({
        name: input.clinicName.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', tenantId);

    if (tErr) {
      console.error('Error updating tenant clinic name:', tErr);
      throw tErr;
    }
  }
}

/**
 * Updates tenant plan tier and auto-adjusts limits.
 */
export async function upgradeTenantPlan(
  tenantId: string,
  planTier: 'FREE' | 'PRO' | 'ENTERPRISE'
): Promise<void> {
  if (!tenantId) throw new Error('Tenant ID is required.');

  const limits = {
    FREE: { max_doctors: 3, max_chambers: 2, history_retention_days: 30 },
    PRO: { max_doctors: 25, max_chambers: 15, history_retention_days: 180 },
    ENTERPRISE: { max_doctors: 999, max_chambers: 999, history_retention_days: 365 },
  }[planTier];

  const { error } = await supabase
    .from('tenants')
    .update({
      plan_tier: planTier,
      max_doctors: limits.max_doctors,
      max_chambers: limits.max_chambers,
      history_retention_days: limits.history_retention_days,
      subscription_status: 'ACTIVE',
      updated_at: new Date().toISOString(),
    })
    .eq('id', tenantId);

  if (error) {
    console.error('Error updating tenant plan:', error);
    throw error;
  }
}
