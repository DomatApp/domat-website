/** Wszystko, co panel szkoły zakłada o polskiej podstawie. Działy i tematy przychodzą z API dla wybranego poziomu. */

/** Poziomy klas, które przyjmuje API (EduBackend, SchoolCurriculum). */
export const GRADES = [4, 5, 6, 7, 8];

export const gradeName = (grade: number) => `Klasa ${grade}`;
