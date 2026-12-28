/** Wszystko, co panel szkoły zakłada o polskiej podstawie. Działy i tematy przychodzą z API dla wybranego poziomu. */

/** Poziomy klas, które przyjmuje API (EduBackend, SchoolCurriculum). */
export const GRADES = [4, 5, 6, 7, 8];

export const gradeName = (grade: number) => `Klasa ${grade}`;

/** „Klasa 4 · LICZBY I DZIAŁANIA” jako „Liczby i działania”, tak samo jak w API (SchoolCurriculum.DepartmentName). */
export function departmentName(name: string) {
  const short = name.replace(/^Klasa \d+ · /, "");
  return short.length > 1 && short === short.toUpperCase() ? short[0] + short.slice(1).toLowerCase() : short;
}
