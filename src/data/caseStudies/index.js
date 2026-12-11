import { aaravSharma } from './aaravSharma.js';
import { rohanPatil } from './rohanPatil.js';
import { ananyaDeshmukh } from './ananyaDeshmukh.js';
import { meeraKulkarni } from './meeraKulkarni.js';

export const CASE_STUDY_STUDENTS = [
  aaravSharma,
  rohanPatil,
  ananyaDeshmukh,
  meeraKulkarni,
];

export const CASE_STUDY_BY_ID = Object.fromEntries(
  CASE_STUDY_STUDENTS.map((student) => [student.id, student])
);
