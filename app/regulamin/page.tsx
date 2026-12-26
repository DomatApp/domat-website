import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Regulamin usług",
  description: "Zasady korzystania z serwisu internetowego DoMat.",
};

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Dokumenty DoMat"
      title="Regulamin usług"
      intro="Regulamin określa zasady korzystania z edukacyjnej aplikacji internetowej DoMat."
      updated="12 grudnia 2026 r."
      sections={[
        { title: "§ 1. Postanowienia ogólne", body: <><p>Niniejszy Regulamin określa zasady korzystania z edukacyjnej aplikacji internetowej DoMat (dalej: „Aplikacja”), dostępnej pod adresem <strong>https://app.do-mat.pl</strong>.</p><p>Właścicielem i podmiotem prowadzącym Aplikację jest zespół projektowy DoMat realizujący projekt społeczny w ramach olimpiady „Zwolnieni z Teorii”, reprezentowany przez: <strong>Szymona Tokarskiego</strong>, adres do kontaktu: <strong>Nowa Wieś Złotoryjska 41</strong>, e-mail: <strong>kontakt@zespol.do-mat.pl</strong> (dalej: „Usługodawca”).</p><p>Aplikacja ma charakter edukacyjny i społeczny. Korzystanie z Aplikacji jest bezpłatne i wolne od reklam oraz mikropłatności.</p><p>Regulamin jest udostępniony nieodpłatnie w Aplikacji w formie umożliwiającej jego pobranie, utrwalenie i wydrukowanie.</p></> },
        { title: "§ 2. Definicje", body: <ul className="list-disc space-y-2 pl-5"><li><strong>Użytkownik</strong> – każda osoba fizyczna korzystająca z Aplikacji, zarówno niezalogowana, jak i posiadająca Konto.</li><li><strong>Konto</strong> – indywidualny panel Użytkownika zabezpieczony loginem (adresem e-mail) i hasłem, umożliwiający zapisywanie postępów w nauce, wyników quizów oraz statystyk.</li><li><strong>Materiały Edukacyjne</strong> – autorskie zadania matematyczne, rozwiązania, materiały wideo, grafiki oraz teksty udostępniane w Aplikacji.</li></ul> },
        { title: "§ 3. Wymagania techniczne", body: <p>Do prawidłowego korzystania z Aplikacji niezbędne są: urządzenie z dostępem do Internetu; aktualna przeglądarka (np. Chrome, Firefox, Safari lub Edge) z włączoną obsługą JavaScript i plików cookies; oraz aktywny adres poczty elektronicznej, jeśli Użytkownik chce założyć Konto.</p> },
        { title: "§ 4. Zakres usług i zasady rejestracji", body: <><p>Usługodawca świadczy za pośrednictwem Aplikacji następujące usługi elektroniczne:</p><ul className="list-disc space-y-2 pl-5"><li><strong>Dostęp otwarty (bez rejestracji)</strong> – przeglądanie wybranych Materiałów Edukacyjnych oraz rozwiązywanie zadań bez zapisywania historii w chmurze;</li><li><strong>Prowadzenie Konta</strong> – rejestracja profilu, zapisywanie historii rozwiązanych zadań, wyników quizów oraz indywidualnych statystyk nauki.</li></ul><p>Założenie Konta wymaga wypełnienia formularza rejestracyjnego (adres e-mail, nazwa użytkownika/nick i hasło) oraz akceptacji Regulaminu.</p><p>Osoby poniżej 16. roku życia mogą założyć Konto wyłącznie za zgodą rodzica lub opiekuna prawnego. W trakcie rejestracji wymagane jest potwierdzenie uzyskania takiej zgody.</p><p>Użytkownik zobowiązuje się do podawania prawdziwych danych oraz do nieudostępniania hasła osobom trzecim.</p></> },
        { title: "§ 5. Prawa autorskie i licencja", body: <><p>Materiały Edukacyjne, w tym zadania, rozwiązania, nagrania wideo, układ graficzny i kod Aplikacji, mogą stanowić utwory chronione prawem autorskim.</p><p>Usługodawca udziela Użytkownikowi niewyłącznej, nieodpłatnej i nieprzenoszalnej licencji na korzystanie z Materiałów Edukacyjnych na własny użytek osobisty i edukacyjny.</p><p>Bez uprzedniej pisemnej zgody Usługodawcy zabronione jest kopiowanie, rozpowszechnianie, modyfikowanie, komercyjne wykorzystywanie oraz automatyczne pobieranie Materiałów Edukacyjnych.</p></> },
        { title: "§ 6. Odpowiedzialność i dostępność Aplikacji", body: <><p>Aplikacja jest projektem edukacyjnym typu non-profit. Usługodawca dokłada starań, aby treści merytoryczne były rzetelne, jednak mogą wystąpić omyłki pisarskie lub rachunkowe.</p><p>Usługodawca nie ponosi odpowiedzialności za wyniki egzaminów, sprawdzianów ani oceny Użytkowników w placówkach oświatowych.</p><p>Usługodawca może czasowo zawiesić działanie Aplikacji z powodu prac technicznych, aktualizacji lub zakończenia projektu.</p></> },
        { title: "§ 7. Zakończenie korzystania i reklamacje", body: <><p>Użytkownik może w każdej chwili usunąć Konto poprzez opcję w ustawieniach profilu lub wysyłając wiadomość na adres <strong>kontakt@zespol.do-mat.pl</strong>. Usunięcie Konta jest równoznaczne z rozwiązaniem umowy o prowadzenie Konta.</p><p>Uwagi, błędy w zadaniach i reklamacje dotyczące funkcjonowania Aplikacji należy zgłaszać na adres <strong>kontakt@zespol.do-mat.pl</strong>. Usługodawca rozpatruje zgłoszenia w terminie 14 dni.</p></> },
        { title: "§ 8. Postanowienia końcowe", body: <><p>W sprawach nieuregulowanych Regulaminem zastosowanie mają przepisy prawa polskiego, w szczególności Kodeksu cywilnego oraz ustawy o świadczeniu usług drogą elektroniczną.</p><p>Regulamin wchodzi w życie z dniem <strong>12 grudnia 2026 r.</strong>.</p></> },
      ]}
    />
  );
}
