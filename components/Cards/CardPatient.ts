export type PatientState =
  | "Waiting"
  | "Running"
  | "Completed"
  | "Absent"
  | "FeesGiven"
  | "Missed";

export interface PatientData {
  id: string;
  patient_id?: string;
  name: string;
  phone: string;
  age?: string | number;
  gender?: string;
  note?: string;
  fee: number;
  state: PatientState;
  time?: string;
  startTime?: number;
  serial?: number;
  queue_order?: number;
}
