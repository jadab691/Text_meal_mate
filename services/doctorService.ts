import { Database } from '@/types/database.types';
import { supabase } from '@/utils/supabase';

export type DoctorRow = Database['public']['Tables']['doctors']['Row'];
export type ChamberRow = Database['public']['Tables']['chambers']['Row'];
export type DoctorScheduleRow = Database['public']['Tables']['doctor_schedules']['Row'];

export interface ChamberItem {
  id: string;
  name: string;
  address?: string | null;
  phone?: string | null;
  custom_fee?: number | null;
}

export interface DoctorWithChambers {
  id: string;
  tenant_id: string;
  doctorName: string;
  name: string;
  specialist: string;
  fee: string;
  default_fee: number;
  phone: string;
  email: string;
  note: string;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  chambers: ChamberItem[];
  patientCount: number;
}

export interface DoctorInput {
  doctorName: string;
  specialist: string;
  chambers: string[];
  fee: string;
  phone?: string;
  email?: string;
  note?: string;
}

export interface ScheduleDayItem {
  id?: string;
  name: string;
  enable: boolean;
  startTime: string;
  endTime: string;
  maxPatients: number;
}

export interface PatientHistoryItem {
  date: string;
  formattedDate: string;
  patientCount: number;
}

export class PlanLimitError extends Error {
  limitType: 'DOCTOR_LIMIT' | 'CHAMBER_LIMIT';
  currentLimit: number;
  planTier: string;

  constructor(
    message: string,
    limitType: 'DOCTOR_LIMIT' | 'CHAMBER_LIMIT',
    currentLimit: number,
    planTier: string
  ) {
    super(message);
    this.name = 'PlanLimitError';
    this.limitType = limitType;
    this.currentLimit = currentLimit;
    this.planTier = planTier;
  }
}

const ALL_DAYS = [
  'Saturday',
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
];

/**
 * Fetch all active doctors for a given tenant, along with their associated
 * chambers and today's patient count.
 */
export async function fetchDoctors(tenantId: string): Promise<DoctorWithChambers[]> {
  if (!tenantId) return [];

  // 1. Fetch doctors with their chambers
  const { data: doctorsData, error: docError } = await supabase
    .from('doctors')
    .select(`
      id,
      tenant_id,
      name,
      specialist,
      default_fee,
      phone,
      email,
      note,
      avatar_url,
      is_active,
      created_at,
      updated_at,
      doctor_chambers (
        custom_fee,
        chambers (
          id,
          name,
          address,
          phone
        )
      )
    `)
    .eq('tenant_id', tenantId)
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (docError) {
    console.error('Error fetching doctors:', docError);
    throw docError;
  }

  if (!doctorsData || doctorsData.length === 0) {
    return [];
  }

  // 2. Fetch today's appointment count per doctor
  const todayStr = new Date().toISOString().split('T')[0];
  const { data: appointmentsToday, error: apptError } = await supabase
    .from('appointments')
    .select('doctor_id')
    .eq('tenant_id', tenantId)
    .eq('appointment_date', todayStr);

  if (apptError) {
    console.warn('Warning fetching today appointments for doctors:', apptError.message);
  }

  const countMap = new Map<string, number>();
  if (appointmentsToday) {
    for (const appt of appointmentsToday) {
      countMap.set(appt.doctor_id, (countMap.get(appt.doctor_id) || 0) + 1);
    }
  }

  // 3. Map into DoctorWithChambers
  return doctorsData.map((d: any) => {
    const chambersList: ChamberItem[] = [];
    if (Array.isArray(d.doctor_chambers)) {
      for (const dc of d.doctor_chambers) {
        if (dc.chambers) {
          chambersList.push({
            id: dc.chambers.id,
            name: dc.chambers.name,
            address: dc.chambers.address,
            phone: dc.chambers.phone,
            custom_fee: dc.custom_fee,
          });
        }
      }
    }

    return {
      id: d.id,
      tenant_id: d.tenant_id,
      doctorName: d.name,
      name: d.name,
      specialist: d.specialist,
      fee: d.default_fee ? String(d.default_fee) : '0',
      default_fee: Number(d.default_fee) || 0,
      phone: d.phone || '',
      email: d.email || '',
      note: d.note || '',
      avatar_url: d.avatar_url,
      is_active: d.is_active,
      created_at: d.created_at,
      updated_at: d.updated_at,
      chambers: chambersList,
      patientCount: countMap.get(d.id) || 0,
    };
  });
}

/**
 * Fetch a single doctor by ID with chambers and full details.
 */
export async function fetchDoctorById(
  doctorId: string,
  tenantId: string
): Promise<DoctorWithChambers | null> {
  if (!doctorId || !tenantId) return null;

  const { data: d, error } = await supabase
    .from('doctors')
    .select(`
      id,
      tenant_id,
      name,
      specialist,
      default_fee,
      phone,
      email,
      note,
      avatar_url,
      is_active,
      created_at,
      updated_at,
      doctor_chambers (
        custom_fee,
        chambers (
          id,
          name,
          address,
          phone
        )
      )
    `)
    .eq('id', doctorId)
    .eq('tenant_id', tenantId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching doctor by id:', error);
    throw error;
  }

  if (!d) return null;

  const todayStr = new Date().toISOString().split('T')[0];
  const { count: todayCount } = await supabase
    .from('appointments')
    .select('*', { count: 'exact', head: true })
    .eq('doctor_id', doctorId)
    .eq('tenant_id', tenantId)
    .eq('appointment_date', todayStr);

  const chambersList: ChamberItem[] = [];
  if (Array.isArray((d as any).doctor_chambers)) {
    for (const dc of (d as any).doctor_chambers) {
      if (dc.chambers) {
        chambersList.push({
          id: dc.chambers.id,
          name: dc.chambers.name,
          address: dc.chambers.address,
          phone: dc.chambers.phone,
          custom_fee: dc.custom_fee,
        });
      }
    }
  }

  return {
    id: d.id,
    tenant_id: d.tenant_id,
    doctorName: d.name,
    name: d.name,
    specialist: d.specialist,
    fee: d.default_fee ? String(d.default_fee) : '0',
    default_fee: Number(d.default_fee) || 0,
    phone: d.phone || '',
    email: d.email || '',
    note: d.note || '',
    avatar_url: d.avatar_url,
    is_active: d.is_active,
    created_at: d.created_at,
    updated_at: d.updated_at,
    chambers: chambersList,
    patientCount: todayCount || 0,
  };
}

/**
 * Creates a doctor, finds or creates chambers, establishes doctor_chambers
 * relationships, and initializes weekly schedules.
 */
export async function createDoctor(
  tenantId: string,
  input: DoctorInput
): Promise<DoctorWithChambers> {
  if (!tenantId) throw new Error('Tenant ID is required to create a doctor.');
  if (!input.doctorName?.trim()) throw new Error('Doctor name is required.');
  if (!input.specialist?.trim()) throw new Error('Specialist field is required.');

  const parsedFee = parseFloat(input.fee) || 0;

  // 0. Enforce SaaS Plan limits for doctors
  const [{ count: currentDoctorCount }, { data: tenant }] = await Promise.all([
    supabase
      .from('doctors')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', tenantId)
      .eq('is_active', true),
    supabase
      .from('tenants')
      .select('max_doctors, max_chambers, plan_tier')
      .eq('id', tenantId)
      .single(),
  ]);

  if (tenant && (currentDoctorCount || 0) >= tenant.max_doctors) {
    throw new PlanLimitError(
      `You've reached the maximum limit of ${tenant.max_doctors} doctors on your ${tenant.plan_tier} plan. Please upgrade to Pro for additional doctors.`,
      'DOCTOR_LIMIT',
      tenant.max_doctors,
      tenant.plan_tier
    );
  }

  // 1. Resolve chambers: find existing or insert new chamber
  const chamberIds: string[] = [];
  const validChamberNames = (input.chambers || [])
    .map((c) => c.trim())
    .filter((c) => c.length > 0);

  for (const chamberName of validChamberNames) {
    const { data: existingChamber } = await supabase
      .from('chambers')
      .select('id, name')
      .eq('tenant_id', tenantId)
      .ilike('name', chamberName)
      .maybeSingle();

    if (existingChamber) {
      chamberIds.push(existingChamber.id);
    } else {
      const { data: newChamber, error: chamberErr } = await supabase
        .from('chambers')
        .insert({
          tenant_id: tenantId,
          name: chamberName,
          is_active: true,
        })
        .select()
        .single();

      if (chamberErr) {
        console.error('Error creating chamber:', chamberErr);
        throw chamberErr;
      }
      chamberIds.push(newChamber.id);
    }
  }

  // 2. Insert Doctor
  const { data: newDoc, error: docErr } = await supabase
    .from('doctors')
    .insert({
      tenant_id: tenantId,
      name: input.doctorName.trim(),
      specialist: input.specialist.trim(),
      default_fee: parsedFee,
      phone: input.phone?.trim() || null,
      email: input.email?.trim() || null,
      note: input.note?.trim() || null,
      is_active: true,
    })
    .select()
    .single();

  if (docErr) {
    console.error('Error inserting doctor:', docErr);
    throw docErr;
  }

  // 3. Insert Doctor-Chamber Relations & Schedules
  if (chamberIds.length > 0) {
    const doctorChambersData = chamberIds.map((chamberId) => ({
      tenant_id: tenantId,
      doctor_id: newDoc.id,
      chamber_id: chamberId,
      custom_fee: parsedFee,
    }));

    const { error: dcErr } = await supabase
      .from('doctor_chambers')
      .insert(doctorChambersData);

    if (dcErr) {
      console.error('Error linking doctor to chambers:', dcErr);
    }

    // Default schedules: Saturday-Thursday enabled, Friday disabled
    const schedules = chamberIds.flatMap((chamberId) =>
      ALL_DAYS.map((day) => ({
        tenant_id: tenantId,
        doctor_id: newDoc.id,
        chamber_id: chamberId,
        day_of_week: day,
        start_time: '09:00:00',
        end_time: '17:00:00',
        max_patients: 30,
        is_enabled: day !== 'Friday',
      }))
    );

    const { error: schedErr } = await supabase
      .from('doctor_schedules')
      .insert(schedules);

    if (schedErr) {
      console.warn('Warning creating default schedules:', schedErr.message);
    }
  }

  const created = await fetchDoctorById(newDoc.id, tenantId);
  if (!created) {
    throw new Error('Failed to retrieve newly created doctor.');
  }
  return created;
}

/**
 * Updates a doctor's personal info, syncs chambers, and creates default
 * schedules for newly added chambers.
 */
export async function updateDoctor(
  doctorId: string,
  tenantId: string,
  input: DoctorInput
): Promise<DoctorWithChambers> {
  if (!doctorId || !tenantId) throw new Error('Doctor ID and Tenant ID are required.');

  const parsedFee = parseFloat(input.fee) || 0;

  // 1. Update basic doctor info
  const { error: docErr } = await supabase
    .from('doctors')
    .update({
      name: input.doctorName.trim(),
      specialist: input.specialist.trim(),
      default_fee: parsedFee,
      phone: input.phone?.trim() || null,
      email: input.email?.trim() || null,
      note: input.note?.trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', doctorId)
    .eq('tenant_id', tenantId);

  if (docErr) {
    console.error('Error updating doctor:', docErr);
    throw docErr;
  }

  // 2. Synchronize chambers
  const validChamberNames = (input.chambers || [])
    .map((c) => c.trim())
    .filter((c) => c.length > 0);

  const newChamberIds: string[] = [];
  for (const chamberName of validChamberNames) {
    const { data: existingChamber } = await supabase
      .from('chambers')
      .select('id, name')
      .eq('tenant_id', tenantId)
      .ilike('name', chamberName)
      .maybeSingle();

    if (existingChamber) {
      newChamberIds.push(existingChamber.id);
    } else {
      const { data: newChamber, error: cErr } = await supabase
        .from('chambers')
        .insert({
          tenant_id: tenantId,
          name: chamberName,
          is_active: true,
        })
        .select()
        .single();

      if (cErr) throw cErr;
      newChamberIds.push(newChamber.id);
    }
  }

  // Fetch current doctor_chambers
  const { data: currentLinks } = await supabase
    .from('doctor_chambers')
    .select('chamber_id')
    .eq('doctor_id', doctorId)
    .eq('tenant_id', tenantId);

  const currentChamberIds = (currentLinks || []).map((l) => l.chamber_id);

  // Chambers to add
  const toAdd = newChamberIds.filter((id) => !currentChamberIds.includes(id));
  // Chambers to remove
  const toRemove = currentChamberIds.filter((id) => !newChamberIds.includes(id));

  if (toRemove.length > 0) {
    await supabase
      .from('doctor_chambers')
      .delete()
      .eq('doctor_id', doctorId)
      .in('chamber_id', toRemove);
  }

  if (toAdd.length > 0) {
    const inserts = toAdd.map((cId) => ({
      tenant_id: tenantId,
      doctor_id: doctorId,
      chamber_id: cId,
      custom_fee: parsedFee,
    }));
    await supabase.from('doctor_chambers').insert(inserts);

    // Initialize default schedules for newly added chambers
    const newSchedules = toAdd.flatMap((cId) =>
      ALL_DAYS.map((day) => ({
        tenant_id: tenantId,
        doctor_id: doctorId,
        chamber_id: cId,
        day_of_week: day,
        start_time: '09:00:00',
        end_time: '17:00:00',
        max_patients: 30,
        is_enabled: day !== 'Friday',
      }))
    );
    await supabase.from('doctor_schedules').insert(newSchedules);
  }

  const updated = await fetchDoctorById(doctorId, tenantId);
  if (!updated) {
    throw new Error('Failed to retrieve updated doctor.');
  }
  return updated;
}

/**
 * Permanently deletes a doctor (foreign keys cascade to doctor_chambers and schedules).
 */
export async function deleteDoctor(doctorId: string, tenantId: string): Promise<void> {
  if (!doctorId || !tenantId) throw new Error('Doctor ID and Tenant ID are required.');

  const { error } = await supabase
    .from('doctors')
    .delete()
    .eq('id', doctorId)
    .eq('tenant_id', tenantId);

  if (error) {
    console.error('Error deleting doctor:', error);
    throw error;
  }
}

/**
 * Fetch schedule for a doctor, optionally filtered by chamber.
 */
export async function fetchDoctorSchedules(
  doctorId: string,
  tenantId: string,
  chamberId?: string
): Promise<ScheduleDayItem[]> {
  if (!doctorId || !tenantId) return [];

  let query = supabase
    .from('doctor_schedules')
    .select('id, day_of_week, start_time, end_time, max_patients, is_enabled')
    .eq('doctor_id', doctorId)
    .eq('tenant_id', tenantId);

  if (chamberId) {
    query = query.eq('chamber_id', chamberId);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching schedules:', error);
    throw error;
  }

  const scheduleMap = new Map<string, any>();
  if (data) {
    for (const s of data) {
      scheduleMap.set(s.day_of_week, s);
    }
  }

  return ALL_DAYS.map((day) => {
    const existing = scheduleMap.get(day);
    return {
      id: existing?.id,
      name: day,
      enable: existing ? existing.is_enabled : day !== 'Friday',
      startTime: existing?.start_time || '09:00:00',
      endTime: existing?.end_time || '17:00:00',
      maxPatients: existing?.max_patients || 30,
    };
  });
}

/**
 * Save schedule days for a doctor in a chamber.
 */
export async function saveDoctorSchedules(
  doctorId: string,
  tenantId: string,
  chamberId: string,
  days: ScheduleDayItem[]
): Promise<void> {
  if (!doctorId || !tenantId || !chamberId) {
    throw new Error('Doctor ID, Tenant ID, and Chamber ID are required.');
  }

  const upsertRows = days.map((d) => ({
    tenant_id: tenantId,
    doctor_id: doctorId,
    chamber_id: chamberId,
    day_of_week: d.name,
    start_time: d.startTime || '09:00:00',
    end_time: d.endTime || '17:00:00',
    max_patients: d.maxPatients || 30,
    is_enabled: d.enable,
  }));

  const { error } = await supabase.from('doctor_schedules').upsert(upsertRows, {
    onConflict: 'doctor_id,chamber_id,day_of_week',
  });

  if (error) {
    console.error('Error saving schedules:', error);
    throw error;
  }
}

/**
 * Fetch patient history for a doctor over the last N days.
 */
export async function fetchDoctorPatientHistory(
  doctorId: string,
  tenantId: string,
  daysCount: number = 7
): Promise<PatientHistoryItem[]> {
  if (!doctorId || !tenantId) return [];

  const now = new Date();
  const pastDate = new Date();
  pastDate.setDate(now.getDate() - daysCount);

  const pastDateStr = pastDate.toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('appointments')
    .select('appointment_date')
    .eq('doctor_id', doctorId)
    .eq('tenant_id', tenantId)
    .gte('appointment_date', pastDateStr)
    .order('appointment_date', { ascending: false });

  if (error) {
    console.error('Error fetching patient history:', error);
    return [];
  }

  const countsByDate = new Map<string, number>();
  if (data) {
    for (const appt of data) {
      countsByDate.set(
        appt.appointment_date,
        (countsByDate.get(appt.appointment_date) || 0) + 1
      );
    }
  }

  // Generate date entries
  const history: PatientHistoryItem[] = [];
  for (let i = 0; i < daysCount; i++) {
    const d = new Date();
    d.setDate(now.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const formattedDate = d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    history.push({
      date: dateStr,
      formattedDate,
      patientCount: countsByDate.get(dateStr) || 0,
    });
  }

  return history;
}

/**
 * Fetch all chambers for the tenant.
 */
export async function fetchChambers(tenantId: string): Promise<ChamberRow[]> {
  if (!tenantId) return [];

  const { data, error } = await supabase
    .from('chambers')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('is_active', true)
    .order('name', { ascending: true });

  if (error) {
    console.error('Error fetching chambers:', error);
    throw error;
  }

  return data || [];
}
