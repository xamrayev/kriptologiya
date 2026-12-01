import { writable } from 'svelte/store';

function persisted(key, initial) {
  let start = initial;
  try {
    const raw = localStorage.getItem(key);
    if (raw != null) start = JSON.parse(raw);
  } catch (_) {}
  const s = writable(start);
  s.subscribe((v) => {
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch (_) {}
  });
  return s;
}

/** O'qituvchi rejimi: dars rejasi, izohlar, yechimlar ko'rinadi */
export const teacher = persisted('kl.teacher', false);
/** Talaba ma'lumoti (hisobot uchun) */
export const student = persisted('kl.student', { name: '', group: '' });
/** Bajarilgan topshiriqlar: { "a3-t2": { ok: true, at: 1700000000, code: "..." } } */
export const progress = persisted('kl.progress', {});
/** Talaba kodi qoralamalari */
export const drafts = persisted('kl.drafts', {});
/** Shrift kattaligi (proyektor uchun) */
export const fontScale = persisted('kl.font', 1);
/** Test javoblari */
export const quizAnswers = persisted('kl.quiz', {});

export function markSolved(id, code) {
  progress.update((p) => ({ ...p, [id]: { ok: true, at: Date.now(), code } }));
}
