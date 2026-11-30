import { notes } from './interview-notes';
import type { Locale } from '../lib/site';

type Episode = {
  id: string;
  fields: string[];
  professor: Record<Locale, string>;
  aparatId?: string;
};

// Series order is independent of the order of the articles. Add an Aparat ID only once the video is available.
export const interviews: Episode[] = [
  { id: 'baghram', fields: ['astrophysics'], professor: { fa: 'دکتر شانت باغرام', en: 'Dr. Shant Baghram' }, aparatId: 'qwi46au' },
  { id: 'khosravi', fields: ['gravity-cosmology'], professor: { fa: 'دکتر نیما خسروی', en: 'Dr. Nima Khosravi' }, aparatId: 'gdn3o98' },
  { id: 'langari', fields: ['condensed-matter'], professor: { fa: 'دکتر عبدالله لنگری', en: 'Dr. Abdollah Langari' }, aparatId: 'ceyffsx' },
  { id: 'seyed-reihani', fields: ['biophysics', 'laser-optics'], professor: { fa: 'دکتر سید نادر سیدریحانی', en: 'Dr. Seyed Nader Seyed Reihani' }, aparatId: 'iny8zgh' },
  { id: 'sedighi', fields: ['laser-optics'], professor: { fa: 'دکتر رسول صدیقی', en: 'Dr. Rasoul Sedighi' }, aparatId: 'ovb201l' },
  { id: 'ardehali', fields: ['high-energy-physics'], professor: { fa: 'دکتر آرش اعرابی اردهالی', en: 'Dr. Arash Arabi Ardehali' }, aparatId: 'dvi0uv6' },
  { id: 'khademi', fields: ['condensed-matter'], professor: { fa: 'دکتر علی خادمی', en: 'Dr. Ali Khademi' }, aparatId: 'iheem51' },
  { id: 'mirkamali', fields: ['quantum-information'], professor: { fa: 'دکتر مریم‌السادات میرکمالی', en: 'Dr. Maryam al-Sadat Mirkamali' }, aparatId: 'olt691n' },
  { id: 'moghimi', fields: ['complex-systems'], professor: { fa: 'دکتر سامان مقیمی عراقی', en: 'Dr. Saman Moghimi-Araghi' }, aparatId: 'slf6f94' },
];

export type InterviewEpisode = Episode;
export const getInterviewNotes = (id: string, locale: Locale) => notes[id]?.[locale];
export const interviewsForField = (id: string) => interviews.filter(episode => episode.fields.includes(id));
