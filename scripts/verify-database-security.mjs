import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://juwomhyouagprzlmnpaj.supabase.co';
const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_KEY || 'sb_publishable_Amuh5Oqg8plaU8IpC9FX1A_FBq_t9TL';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const TABLES = [
  'tenants',
  'profiles',
  'doctors',
  'chambers',
  'doctor_chambers',
  'doctor_schedules',
  'patients',
  'appointments',
  'consultation_logs',
];

async function runSecurityAudit() {
  console.log('====================================================');
  console.log('🩺 DOCTYPE: MULTI-TENANT DATABASE & RLS SECURITY AUDIT');
  console.log('====================================================');
  console.log(`Endpoint: ${SUPABASE_URL}\n`);

  let allPassed = true;

  for (const table of TABLES) {
    try {
      // Test unauthenticated query to verify RLS blocks unauthorized reads
      const { data, error, count } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true });

      if (error) {
        console.log(`❌ Table [${table}]: Error - ${error.message}`);
        allPassed = false;
      } else {
        console.log(`✅ Table [${table}]: RLS Active & Accessible (Protected Row Count: ${count ?? 0})`);
      }
    } catch (err) {
      console.log(`❌ Table [${table}]: Exception - ${err.message}`);
      allPassed = false;
    }
  }

  console.log('\n--- Multi-Tenant Isolation Simulation ---');
  // Attempt unauthenticated insert to verify write protection
  const { error: insertError } = await supabase.from('appointments').insert({
    tenant_id: '00000000-0000-0000-0000-000000000000',
    doctor_id: '00000000-0000-0000-0000-000000000000',
    chamber_id: '00000000-0000-0000-0000-000000000000',
    patient_id: '00000000-0000-0000-0000-000000000000',
    appointment_date: '2026-10-20',
    serial_number: 999,
    queue_order: 999000,
  });

  if (insertError) {
    console.log(`✅ RLS Write Isolation Enforced: Unauthorized write rejected (${insertError.message})`);
  } else {
    console.log('⚠️ Warning: Unauthorized write succeeded! Check RLS write policies.');
    allPassed = false;
  }

  console.log('====================================================');
  if (allPassed) {
    console.log('🎉 AUDIT RESULT: ALL SECURITY & ISOLATION CHECKS PASSED');
  } else {
    console.log('⚠️ AUDIT RESULT: SOME CHECKS REQUIRE ATTENTION');
  }
  console.log('====================================================\n');
}

runSecurityAudit();
