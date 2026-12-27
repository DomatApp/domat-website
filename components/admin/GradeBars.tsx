const BLUE = "#338ced";

const gradeName = (grade: number) => (grade <= 8 ? `Klasa ${grade}` : `Szkoła średnia, klasa ${grade - 8}`);

export function GradeBars({ grades }: { grades: { grade: number; learners: number }[] }) {
  const top = Math.max(...grades.map((item) => item.learners));
  return (
    <ul className="mt-5 space-y-3">
      {grades.map(({ grade, learners }) => (
        <li key={grade}>
          <div className="flex justify-between text-sm text-slate-300">
            <span>{gradeName(grade)}</span><strong className="text-white">{learners.toLocaleString("pl-PL")}</strong>
          </div>
          <div className="mt-1 h-2 rounded-r" style={{ background: BLUE, width: `${(100 * learners) / top}%` }} />
        </li>
      ))}
    </ul>
  );
}
