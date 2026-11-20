import { PatientData, PatientState } from '@/components/Cards/CardPatient';
import { Database } from '@/types/database.types';
import { supabase } from '@/utils/supabase';

export type AppointmentRow = Database['public']['Tables']['appointments']['Row'];
export type PatientRow = Database['public']['Tables']['patients']['Row'];

export interface NewPatientQueueInput {
  name: string;
  phone: string;
  age?: string | number;
  gender?: string;
  note?: string;
  fee?: number;
}

const formatTimer = (totalSecs: number) => {
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Fetch all appointments for a specific tenant, doctor, chamber, and date.
 * Returns sorted by queue_order.
 */
export async function fetchQueueAppointments(
  tenantId: string,
  doctorId: string,
  chamberId?: string,
  dateStr?: string
): Promise<PatientData[]> {
  if (!tenantId || !doctorId) return [];

  const targetDate = dateStr || new Date().toISOString().split('T')[0];

  let query = supabase
    .from('appointments')
    .select(`
      id,
      patient_id,
      serial_number,
      queue_order,
      status,
      fee,
      is_fee_collected,
      elapsed_seconds,
      consultation_start_time,
      note,
      created_at,
      patients (
        id,
        name,
        phone,
        age,
        gender,
        note
      )
    `)
    .eq('tenant_id', tenantId)
    .eq('doctor_id', doctorId)
    .eq('appointment_date', targetDate)
    .order('queue_order', { ascending: true });

  if (chamberId) {
    query = query.eq('chamber_id', chamberId);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching queue appointments:', error);
    throw error;
  }

  if (!data) return [];

  return data.map((appt: any) => {
    const p = appt.patients || {};
    const elapsed = appt.elapsed_seconds || 0;
    const isRunning = appt.status === 'Running';

    let startTime: number | undefined;
    let timeStr = formatTimer(elapsed);

    if (isRunning && appt.consultation_start_time) {
      const startMs = new Date(appt.consultation_start_time).getTime();
      startTime = startMs - elapsed * 1000;
      const currentElapsed = Math.max(0, Math.floor((Date.now() - startMs) / 1000)) + elapsed;
      timeStr = formatTimer(currentElapsed);
    }

    return {
      id: appt.id,
      patient_id: p.id,
      name: p.name || 'Unnamed Patient',
      phone: p.phone || '',
      age: p.age ?? undefined,
      gender: p.gender ?? undefined,
      note: appt.note || p.note || undefined,
      fee: Number(appt.fee) || 0,
      state: appt.status as PatientState,
      time: timeStr,
      startTime,
      serial: appt.serial_number,
      queue_order: appt.queue_order,
    };
  });
}

/**
 * Add a new or returning patient to the queue for a given doctor & chamber.
 */
export async function addPatientToQueue(
  tenantId: string,
  doctorId: string,
  chamberId: string,
  input: NewPatientQueueInput,
  dateStr?: string
): Promise<PatientData> {
  if (!tenantId || !doctorId || !chamberId) {
    throw new Error('Tenant, Doctor, and Chamber are required to add a patient.');
  }
  if (!input.name.trim()) throw new Error('Patient name is required.');

  const targetDate = dateStr || new Date().toISOString().split('T')[0];
  const cleanPhone = input.phone.trim() || '01000000000';

  // 1. Find or create patient record
  let patientId: string;
  const { data: existingPatient } = await supabase
    .from('patients')
    .select('id')
    .eq('tenant_id', tenantId)
    .eq('phone', cleanPhone)
    .maybeSingle();

  if (existingPatient) {
    patientId = existingPatient.id;
    // Update existing patient info if new details are provided
    await supabase
      .from('patients')
      .update({
        name: input.name.trim(),
        age: input.age !== undefined && input.age !== '' ? Number(input.age) : null,
        gender: (input.gender as any) || null,
        note: input.note?.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', patientId);
  } else {
    const { data: newPatient, error: pErr } = await supabase
      .from('patients')
      .insert({
        tenant_id: tenantId,
        name: input.name.trim(),
        phone: cleanPhone,
        age: input.age !== undefined && input.age !== '' ? Number(input.age) : null,
        gender: (input.gender as any) || null,
        note: input.note?.trim() || null,
      })
      .select()
      .single();

    if (pErr) {
      console.error('Error inserting patient:', pErr);
      throw pErr;
    }
    patientId = newPatient.id;
  }

  // 2. Determine next serial number & queue order
  const { data: lastAppts } = await supabase
    .from('appointments')
    .select('serial_number, queue_order')
    .eq('tenant_id', tenantId)
    .eq('doctor_id', doctorId)
    .eq('chamber_id', chamberId)
    .eq('appointment_date', targetDate)
    .order('serial_number', { ascending: false })
    .limit(1);

  const nextSerial =
    lastAppts && lastAppts.length > 0 ? lastAppts[0].serial_number + 1 : 1;
  const nextQueueOrder =
    lastAppts && lastAppts.length > 0
      ? (lastAppts[0].queue_order || nextSerial * 1000) + 1000
      : 1000;

  // 3. Insert Appointment
  const feeNumber = input.fee !== undefined ? Number(input.fee) : 0;
  const { data: appt, error: apptErr } = await supabase
    .from('appointments')
    .insert({
      tenant_id: tenantId,
      doctor_id: doctorId,
      chamber_id: chamberId,
      patient_id: patientId,
      appointment_date: targetDate,
      serial_number: nextSerial,
      queue_order: nextQueueOrder,
      status: 'Waiting',
      fee: feeNumber,
      is_fee_collected: false,
      elapsed_seconds: 0,
      note: input.note?.trim() || null,
    })
    .select(`
      id,
      patient_id,
      serial_number,
      queue_order,
      status,
      fee,
      is_fee_collected,
      elapsed_seconds,
      note,
      patients (
        id,
        name,
        phone,
        age,
        gender,
        note
      )
    `)
    .single();

  if (apptErr) {
    console.error('Error creating appointment:', apptErr);
    throw apptErr;
  }

  const p = (appt as any).patients || {};
  return {
    id: appt.id,
    patient_id: p.id,
    name: p.name || input.name.trim(),
    phone: p.phone || cleanPhone,
    age: p.age ?? undefined,
    gender: p.gender ?? undefined,
    note: appt.note || p.note || undefined,
    fee: Number(appt.fee) || feeNumber,
    state: 'Waiting',
    serial: appt.serial_number,
    queue_order: appt.queue_order,
  };
}

/**
 * Update an appointment's status (Waiting, Running, Completed, Absent, FeesGiven, Missed).
 * Automatically records consultation timers and fees.
 */
export async function updateAppointmentState(
  appointmentId: string,
  tenantId: string,
  newState: PatientState,
  extra?: { fee?: number; time?: string; startTime?: number }
): Promise<void> {
  if (!appointmentId || !tenantId) return;

  // 1. Fetch current appointment state
  const { data: current } = await supabase
    .from('appointments')
    .select('status, consultation_start_time, elapsed_seconds, fee, is_fee_collected')
    .eq('id', appointmentId)
    .eq('tenant_id', tenantId)
    .single();

  if (!current) return;

  const updates: any = {
    status: newState,
    updated_at: new Date().toISOString(),
  };

  // If changing to Running
  if (newState === 'Running') {
    updates.consultation_start_time = new Date().toISOString();
  } else if (current.status === 'Running' && current.consultation_start_time) {
    // Left Running status: accumulate elapsed seconds
    const startMs = new Date(current.consultation_start_time).getTime();
    const sessionSeconds = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
    const totalElapsed = (current.elapsed_seconds || 0) + sessionSeconds;

    updates.elapsed_seconds = totalElapsed;
    updates.consultation_end_time = new Date().toISOString();
    updates.consultation_start_time = null;

    // Log consultation
    await supabase.from('consultation_logs').insert({
      tenant_id: tenantId,
      appointment_id: appointmentId,
      started_at: current.consultation_start_time,
      ended_at: updates.consultation_end_time,
      duration_seconds: sessionSeconds,
    });
  }

  if (extra?.fee !== undefined) {
    updates.fee = Number(extra.fee);
  }

  if (newState === 'FeesGiven') {
    updates.is_fee_collected = true;
  }

  const { error } = await supabase
    .from('appointments')
    .update(updates)
    .eq('id', appointmentId)
    .eq('tenant_id', tenantId);

  if (error) {
    console.error('Error updating appointment state:', error);
    throw error;
  }
}

/**
 * Update patient/appointment editable fields (name, phone, age, gender, fee, note).
 */
export async function updateAppointmentDetails(
  appointmentId: string,
  tenantId: string,
  patientId: string | undefined,
  fields: Partial<PatientData>
): Promise<void> {
  if (!appointmentId || !tenantId) return;

  // 1. Update appointment fields
  const apptUpdates: any = { updated_at: new Date().toISOString() };
  if (fields.fee !== undefined) apptUpdates.fee = Number(fields.fee);
  if (fields.note !== undefined) apptUpdates.note = fields.note;

  await supabase
    .from('appointments')
    .update(apptUpdates)
    .eq('id', appointmentId)
    .eq('tenant_id', tenantId);

  // 2. Update patient directory row if present
  if (patientId) {
    const patientUpdates: any = { updated_at: new Date().toISOString() };
    if (fields.name) patientUpdates.name = fields.name;
    if (fields.phone) patientUpdates.phone = fields.phone;
    if (fields.age !== undefined) {
      patientUpdates.age = fields.age === '' ? null : Number(fields.age);
    }
    if (fields.gender !== undefined) patientUpdates.gender = fields.gender || null;
    if (fields.note !== undefined) patientUpdates.note = fields.note;

    await supabase
      .from('patients')
      .update(patientUpdates)
      .eq('id', patientId)
      .eq('tenant_id', tenantId);
  }
}

/**
 * Remove an appointment from the queue.
 */
export async function deleteAppointment(
  appointmentId: string,
  tenantId: string
): Promise<void> {
  if (!appointmentId || !tenantId) return;

  const { error } = await supabase
    .from('appointments')
    .delete()
    .eq('id', appointmentId)
    .eq('tenant_id', tenantId);

  if (error) {
    console.error('Error deleting appointment:', error);
    throw error;
  }
}

/**
 * Persist reordered queue order numbers after dragging.
 */
export async function reorderQueueAppointments(
  tenantId: string,
  reordered: { id: string; queue_order: number }[]
): Promise<void> {
  if (!tenantId || reordered.length === 0) return;

  // Update in parallel
  await Promise.all(
    reordered.map((item) =>
      supabase
        .from('appointments')
        .update({ queue_order: item.queue_order, updated_at: new Date().toISOString() })
        .eq('id', item.id)
        .eq('tenant_id', tenantId)
    )
  );
}

/**
 * Fetch all distinct appointment dates for a given doctor in a tenant.
 */
export async function fetchAppointmentDatesForDoctor(
  tenantId: string,
  doctorId: string
): Promise<string[]> {
  if (!tenantId || !doctorId) return [];

  const pastLimit = new Date();
  pastLimit.setDate(pastLimit.getDate() - 90);
  const futureLimit = new Date();
  futureLimit.setDate(futureLimit.getDate() + 60);

  const { data, error } = await supabase
    .from('appointments')
    .select('appointment_date')
    .eq('tenant_id', tenantId)
    .eq('doctor_id', doctorId)
    .gte('appointment_date', pastLimit.toISOString().split('T')[0])
    .lte('appointment_date', futureLimit.toISOString().split('T')[0])
    .order('appointment_date', { ascending: false });

  if (error) {
    console.error('Error fetching appointment dates:', error);
    return [];
  }

  const dateSet = new Set<string>();
  if (data) {
    for (const row of data) {
      if (row.appointment_date) {
        dateSet.add(row.appointment_date);
      }
    }
  }

  return Array.from(dateSet);
}
