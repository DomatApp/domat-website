import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Polityka prywatności i cookies",
  description: "Informacje o prywatności i plikach cookies w serwisie DoMat.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Dokumenty DoMat"
      title="Polityka prywatności i cookies"
      intro="Poniżej znajdziesz informacje o danych przetwarzanych przez aplikację DoMat, celach ich wykorzystania oraz plikach cookies."
      updated="12 grudnia 2026 r."
      sections={[
        { title: "1. Administrator danych osobowych", body: <><p>Administratorem Twoich danych osobowych jest <strong>[Imię i Nazwisko lidera/osoby odpowiedzialnej]</strong> prowadzący projekt społeczny DoMat w ramach olimpiady „Zwolnieni z Teorii”.</p><p>Kontakt z Administratorem: <strong>kontakt@do-mat.pl</strong> </p></>},
        { title: "2. Jakie dane przetwarzamy, w jakim celu i na jakiej podstawie?", body: <div className="overflow-x-auto"><table className="w-full min-w-[700px] border-collapse text-left text-sm"><thead><tr className="border-b border-white/15 text-slate-100"><th className="p-3">Cel</th><th className="p-3">Zakres danych</th><th className="p-3">Podstawa prawna</th><th className="p-3">Okres</th></tr></thead><tbody className="text-slate-300"><tr className="border-b border-white/10"><td className="p-3">Rejestracja i prowadzenie Konta</td><td className="p-3">Adres e-mail, nick, hasło</td><td className="p-3">Art. 6 ust. 1 lit. b RODO – wykonanie umowy</td><td className="p-3">Do usunięcia Konta</td></tr><tr className="border-b border-white/10"><td className="p-3">Zapisywanie postępów w nauce</td><td className="p-3">Wyniki quizów, historia zadań, statystyki</td><td className="p-3">Art. 6 ust. 1 lit. b RODO – realizacja funkcji Aplikacji</td><td className="p-3">Do usunięcia Konta lub zresetowania postępów</td></tr><tr className="border-b border-white/10"><td className="p-3">Obsługa zapytań i zgłoszeń</td><td className="p-3">Adres e-mail, treść wiadomości</td><td className="p-3">Art. 6 ust. 1 lit. f RODO – komunikacja</td><td className="p-3">Do wyjaśnienia sprawy, maks. 12 miesięcy</td></tr><tr className="border-b border-white/10"><td className="p-3">Bezpieczeństwo i działanie strony</td><td className="p-3">Adres IP, logi serwera, dane przeglądarki</td><td className="p-3">Art. 6 ust. 1 lit. f RODO – bezpieczeństwo</td><td className="p-3">Maksymalnie 30 dni</td></tr><tr><td className="p-3">Analityka ruchu (cookies)</td><td className="p-3">Zanonimizowane statystyki odwiedzin, czas korzystania</td><td className="p-3">Art. 6 ust. 1 lit. a RODO – zgoda</td><td className="p-3">Do wycofania zgody lub wygaśnięcia cookie</td></tr></tbody></table></div> },
        { title: "3. Ochrona danych osób poniżej 16. roku życia", body: <p>Aplikacja jest skierowana również do uczniów szkół podstawowych i ponadpodstawowych. Jeżeli Użytkownik nie ukończył 16 lat, założenie Konta wymaga zgody rodzica lub opiekuna prawnego. Administrator może podjąć rozsądne kroki w celu weryfikacji, czy zgoda została wyrażona przez osobę sprawującą władzę rodzicielską, np. poprzez wysłanie powiadomienia na adres e-mail rodzica.</p> },
        { title: "4. Odbiorcy danych i transfer poza EOG", body: <><p>Twoje dane mogą być powierzane dostawcom usług technicznych niezbędnych do działania Aplikacji, np. dostawcy hostingu, bazy danych lub usługi wysyłki e-maili: <strong>[wpisz używane narzędzia, np. Vercel, Supabase, Firebase, Google Analytics]</strong>.</p><p>Jeżeli używane są narzędzia, których serwery znajdują się poza Europejskim Obszarem Gospodarczym, transfer danych powinien odbywać się na podstawie właściwego mechanizmu prawnego, np. decyzji stwierdzającej odpowiedni stopień ochrony lub standardowych klauzul umownych.</p><p>Dane nie są sprzedawane ani udostępniane podmiotom trzecim w celach marketingowych.</p></> },
        { title: "5. Twoje prawa", body: <><p>W związku z przetwarzaniem danych osobowych przysługuje Ci prawo do:</p><ul className="list-disc space-y-2 pl-5"><li>dostępu do danych oraz otrzymania ich kopii;</li><li>sprostowania danych;</li><li>usunięcia danych;</li><li>ograniczenia przetwarzania;</li><li>przenoszenia danych;</li><li>cofnięcia zgody w dowolnym momencie, bez wpływu na zgodność z prawem wcześniejszego przetwarzania;</li><li>wniesienia skargi do Prezesa Urzędu Ochrony Danych Osobowych (ul. Stawki 2, 00-193 Warszawa).</li></ul></> },
        { title: "6. Pliki cookies", body: <><p>Aplikacja wykorzystuje pliki cookies:</p><ul className="list-disc space-y-2 pl-5"><li><strong>Niezbędne (techniczne)</strong> – wymagane do utrzymania sesji zalogowanego Użytkownika i prawidłowego wyświetlania strony.</li><li><strong>Analityczne</strong> – pomagają zrozumieć, z których działów matematyki Użytkownicy korzystają najczęściej; są uruchamiane wyłącznie po wyrażeniu zgody.</li></ul><p>Możesz zmienić ustawienia plików cookies w swojej przeglądarce internetowej lub w panelu zarządzania zgodami na stronie.</p></> },
        { title: "Zmiany Polityki", body: <p>Polityka może być aktualizowana, gdy zmieni się sposób działania Aplikacji lub wymagania prawne. Aktualna wersja jest publikowana na tej stronie wraz z datą aktualizacji.</p> },
      ]}
    />
  );
}
