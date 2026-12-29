/** Odpowiedzi API modułu szkolnego (EduBackend, Infrastructure/Schools). */

export interface School {
  id: string;
  name: string;
  createdAt: string;
  teachers: number;
  classes: number;
  students: number;
  openInvites: number;
}

export interface Invite {
  id: string;
  hint: string;
  status: "active" | "used" | "expired" | "revoked";
  createdAt: string;
  expiresAt: string;
  usedAt: string | null;
  teacher: string | null;
  /** Pełny kod da się jeszcze odczytać. */
  canReveal: boolean;
}

export interface ClassRow {
  id: string;
  name: string;
  grade: number;
  code: string;
  school: string;
  students: number;
  assignments: number;
  createdAt: string;
  archivedAt: string | null;
}

export interface TeacherHome {
  schools: { id: string; name: string }[];
  classes: ClassRow[];
}

export interface StudentCard {
  id: string;
  alias: string;
  pin: string;
}

export interface StudentRow {
  id: string;
  alias: string;
  isActive: boolean;
  isLocked: boolean;
  completed: number;
  attempts: number;
  effectiveness: number | null;
  durationSeconds: number;
  lastActiveAt: string | null;
}

export interface AssignmentRow {
  id: string;
  department: string;
  taskCount: number;
  timeLimitMinutes: number | null;
  createdAt: string;
  finishedBy: number;
  effectiveness: number | null;
}

export interface ClassDashboard {
  id: string;
  name: string;
  /** Początek aliasów tej klasy, np. „5a” w „5a19”. */
  aliasPrefix: string;
  grade: number;
  code: string;
  school: string;
  archivedAt: string | null;
  summary: {
    students: number;
    studentsWithAttempts: number;
    effectiveness: number | null;
    completion: number | null;
    durationSeconds: number;
  };
  students: StudentRow[];
  assignments: AssignmentRow[];
}

export interface TaskReview {
  question: string;
  given: string | null;
  correct: boolean;
  answerText: string;
  unit: string | null;
  explanation: string;
  /** Zadanie miało rysunek, którego panel nie pokazuje. */
  hasDrawing?: boolean;
}

/** Postęp z modelu nauki. `null`: w temacie nie ma jeszcze zadań do oceny. */
export interface GradeProgress {
  grade: number;
  departments: DepartmentProgress<{ state?: TopicState | null; answers?: number }>[];
  gaps: { name: string; topic: string; department: string; grade: number }[];
  /** Z ostatnich `days` dni; `learned` to te z `gained`, w których wcześniej były błędy. */
  growth?: { days: number; gained: number; learned: number };
}

/** Opanowany, słaby, pomiędzy albo za mało odpowiedzi. Starszy model go nie podaje. */
export type TopicState = "STRONG" | "WEAK" | "LEARNING" | "UNKNOWN";

/** `progress` to ile działu było opanowane na koniec tygodnia. */
export interface WeekProgress {
  week: string;
  progress: number;
  answered: number;
  correct: number;
}

export interface DepartmentProgress<Topic = unknown> {
  id: string;
  name: string;
  progress: number | null;
  topics: ({ name: string; progress: number | null } & Topic)[];
  /** Najwyżej 8 tygodni, od najstarszego do bieżącego. */
  history?: WeekProgress[];
}

/** Przypuszczenie algorytmu, jaką część typowych zadań uczeń rozwiązałby teraz sam, od 0 do 1. `null`: za mało odpowiedzi. */
type Level = number | null;

/** Statystyki klasy z modelu nauki. Średnie obejmują uczniów (`learners`), którzy rozwiązali choć jedno zadanie. */
export interface ClassProgress {
  learners: number;
  level: Level;
  departments: DepartmentProgress<{
    prediction: { share: number; learners: number } | null;
    /** Ilu z `learners` jest w każdym stanie. */
    states?: Partial<Record<TopicState, number>>;
  }>[];
  gaps: { name: string; topic: string; grade: number; learners: number }[];
  mistakes: { id: string; name: string; tip: string; count: number; learners: number; topic: string | null }[];
  /** Z ostatnich 30 dni. `learned` to te z `gained`, w których wcześniej były błędy. */
  growth: { gained: number; learned: number; learners: number };
  mastered: { name: string; topic: string; learners: number }[];
  students: {
    student_id: string;
    level: Level;
    /** Umiejętności opanowane w 30 dni. */
    gained?: number;
    topics: { name: string; department: string; progress: number; prediction: Level }[];
  }[];
}

export interface ClassWork {
  answered: number;
  correct: number;
  points: number;
  activeStudents: number;
  week: { date: string; answered: number; correct: number }[];
  students: { id: string; answered: number; correct: number }[];
  /** `null`, gdy model nauki nie odpowiedział. */
  progress: ClassProgress | null;
}

export interface ClassStats {
  students: number;
  all: ClassWork;
  /** Bez zadań od nauczyciela. */
  own: ClassWork;
  arena: { players: number; level: number; maxLevel: number; wins: number; losses: number } | null;
}

export interface StudentDetails {
  student: StudentRow;
  attempts: {
    id: string;
    department: string;
    correct: number;
    total: number;
    durationSeconds: number;
    startedAt: string;
    finishedAt: string;
    tasks: TaskReview[];
  }[];
}

export interface Department {
  id: string;
  name: string;
  topics: string[];
}

export interface StudentAssignment {
  id: string;
  department: string;
  taskCount: number;
  timeLimitMinutes: number | null;
  createdAt: string;
  status: "todo" | "started" | "done";
  best: number | null;
  attempts: number;
}

export interface StudentHome {
  alias: string;
  className: string;
  classCode: string;
  assignments: StudentAssignment[];
}

export interface TaskView {
  question: string;
  options: { id: string; text: string }[];
  unit: string | null;
}

export interface LiveRank {
  place: number;
  alias: string;
  points: number;
  correctAnswers: number;
  connected: boolean;
}

export interface LiveState {
  type: "state";
  phase: "lobby" | "question" | "summary" | "finished";
  code: string;
  department: string;
  question: number;
  questionCount: number;
  seconds: number;
  millisecondsLeft: number;
  players: number;
  answered: number;
  task: TaskView | null;
  solution: {
    answer: string;
    answerText: string;
    explanation: string;
    given: string | null;
    correctCount: number;
    counts: Record<string, number>;
  } | null;
  you: {
    alias: string;
    points: number;
    hasAnswered: boolean;
    correctAnswers: number;
    place: number;
    correct: boolean | null;
    gained: number | null;
  } | null;
  ranking: LiveRank[];
}

export interface InteractionSummary {
  from: string;
  to: string;
  tasksOpened: number;
  answersSubmitted: number;
  tasksCompleted: number;
  /** Tylko zadania, bez tabliczki i rachunków. */
  total: number;
  drillsOpened: number;
  drillAnswers: number;
  drillsCompleted: number;
  /** Zalogowani uczniowie, każde konto raz. W sumie od pierwszego konta. Starszy serwer ich nie podaje. */
  activeLearners?: number;
  /** Ci z `activeLearners`, którzy mają co najmniej jedną odpowiedź. */
  answeringLearners?: number;
}

/** Panel admina (EduBackend, Infrastructure/Admin). Same liczby, bez danych pojedynczych uczniów. */
export interface AdminStats {
  at: string;
  learners: {
    total: number;
    verified: number;
    newIn7Days: number;
    newIn30Days: number;
    grades: { grade: number; learners: number }[];
  };
  active: { now: number; nowMinutes: number; today: number; in7Days: number; in30Days: number };
  /** Ostatnie 30 dni, od najstarszego do dzisiaj. */
  days: { date: string; active: number; newLearners: number; answered: number; correct: number }[];
  schools: { schools: number; teachers: number; classes: number; students: number; activeNow: number; activeToday?: number; activeIn7Days: number; activeIn30Days?: number };
  /** Wejścia do aplikacji po przerwie `sessionBreakMinutes`. Starszy serwer ich nie podaje. */
  sessions?: SessionCounts;
  schoolSessions?: SessionCounts;
  sessionBreakMinutes?: number;
  interactionsThisWeek: InteractionSummary;
  /** Starszy serwer go nie podaje. */
  interactionsLastWeek?: InteractionSummary;
  interactionsTotal: InteractionSummary;
}

export interface SessionCounts {
  today: number;
  in7Days: number;
  in30Days: number;
}

export type UsageRange = "HalfHour" | "Day" | "Week" | "Month" | "Quarter" | "HalfYear";

/** Osobno konta założone w aplikacji i konta od nauczycieli. */
export interface PeopleCount {
  app: number;
  school: number;
}

/** Co uczniowie robią w jednym miejscu. `null`, gdy zapisy tego nie mówią. */
export interface PlaceWork {
  started: number;
  finished: number;
  answered: number;
  correct: number | null;
  minutes: number | null;
}

export interface Usage {
  since: string;
  loggedIn: PeopleCount;
  used: PeopleCount;
  learning: PeopleCount;
  exam: PeopleCount;
  assignments: number;
  /** Ćwiczenia i walki, nie osoby: te wpisy nie mają konta ucznia. */
  drills: number;
  battles: number;
  grades: { grade: number; learners: number }[];
  /** Bez nazwy, gdy model nie zna działu albo nie odpowiedział. */
  departments: { id: string; grade: number | null; name: string | null; learners: number; answered: number; correct: number }[];
  /** Tych i czasu starszy serwer nie podaje. */
  learningWork?: PlaceWork;
  examWork?: PlaceWork;
  assignmentWork?: PlaceWork;
  drillWork?: PlaceWork;
  /** Czas w aplikacji od `since`, czyli najwcześniej od początku pomiaru. */
  time?: { since: string; seconds: number; users: number; sessions: number } | null;
}

export type PeriodLength = "Week" | "Month";

/** `learners` to null, gdy wpisy nie mają konta ucznia; `unfinished` to null, gdy nie da się tego poznać. */
export interface FeatureUse {
  learners: number | null;
  uses: number;
  unfinished: number | null;
}

export interface PeriodStats {
  from: string;
  /** Ostatni dzień okresu, w trwającym okresie jeszcze przed nami. */
  to: string;
  newAccounts: number;
  learners: number;
  first: number;
  stayed: number;
  back: number;
  sessions: number;
  /** Starszy serwer tego nie podaje. */
  minutesInApp?: number;
  answered: number;
  correct: number;
  /** Nad zadaniami. */
  minutes: number;
  learning: FeatureUse;
  exam: FeatureUse;
  assignments: FeatureUse;
  drills: FeatureUse;
  battles: FeatureUse;
}

export interface History {
  /** Od najstarszego; ostatni jeszcze trwa. */
  periods: PeriodStats[];
  stopped: {
    days: number;
    everyone: number;
    learners: number;
    upTo5: number;
    upTo20: number;
    over20: number;
    departments: { id: string; grade: number | null; name: string | null; learners: number }[];
  };
}

/** Ilu uczniów podniosło poziom: opanowało umiejętność, w której wcześniej się myliło. */
export interface Growth {
  days: number;
  answered: number;
  improved: number;
  improvedEver: number;
  skillsLearned: number;
}

export interface Admin {
  id: string;
  email: string | null;
  /** Wskazany w ustawieniach serwera, więc panel nie odbiera mu roli. */
  isSuperAdmin: boolean;
}

/** Strona konta w panelu (EduBackend, Infrastructure/Admin/AccountService.cs). Czasy są w UTC, bez strefy. */
export interface AccountDetails {
  emailConfirmed: boolean;
  grade: number;
  createdAt: string;
  lastLoggedInAt: string;
  lastUsedAt: string;
  isActiveNow: boolean;
  devices: number;
  answered: number;
  correct: number;
  days: { date: string; answered: number; correct: number }[];
  /** Dział jest pusty w egzaminie. */
  recent: { at: string; department: string | null; status: string; seconds: number }[];
  arenaLevel: number;
  arenaWins: number;
  arenaLosses: number;
  exams: number;
  classes: number;
  /** Dlaczego konta nie można zbanować ani usunąć. */
  protected: string | null;
  bans: {
    id: number;
    reason: string;
    until: string | null;
    givenBy: string | null;
    givenAt: string;
    liftedBy: string | null;
    liftedAt: string | null;
    isInForce: boolean;
  }[];
}

/** Temat z programu: nazwa jest niepowtarzalna tylko w swoim dziale. */
export interface TopicChoice {
  /** Identyfikator działu. */
  department: string;
  topic: string;
}

/** Temat dodany przez nauczyciela. Bez `studentId` dotyczy całej klasy. */
export interface TeacherTopic {
  id: string;
  studentId: string | null;
  departmentId: string;
  department: string;
  topic: string;
}
