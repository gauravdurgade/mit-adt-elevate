import { kabirDesai } from './kabirDesai.js';
import { ishaanVerma } from './ishaanVerma.js';
import { nidhiPatwardhan } from './nidhiPatwardhan.js';
import { taraNair } from './taraNair.js';
import { pranavDeshpande } from './pranavDeshpande.js';

export const CASE_STUDY_STUDENTS = [
  kabirDesai,
  ishaanVerma,
  nidhiPatwardhan,
  taraNair,
  pranavDeshpande,
];

export const CASE_STUDY_BY_ID = Object.fromEntries(
  CASE_STUDY_STUDENTS.map((student) => [student.id, student])
);
