/**
 * Treść portfolio przeniesiona z artefaktu (wariant S2 Homelab).
 * Wartości w [nawiasach] to miejsca do uzupełnienia.
 */
import type { FlowStep, ServiceStatus, Tone } from '@/design/components'

export const GITHUB_URL = 'https://github.com/PolishChowChow'
export const DOMAIN = 'polishchowchow.com'

export const nav = [
  { href: '#omnie', label: 'O mnie' },
  { href: '#nazywo', label: 'Na żywo' },
  { href: '#doswiadczenie', label: 'Staż' },
  { href: '#projekt', label: 'Submit-a-Day' },
  { href: '#siec', label: 'Sieć' },
  { href: '#uslugi', label: 'Usługi' },
  { href: '#kontakt', label: 'Kontakt' },
]

export const hero = {
  eyebrow: 'RYS. 1 | MOJE ŚRODOWISKO, WIDOK OGÓLNY',
  title: 'Zaczynałem od ręcznych wdrożeń na Debianie. Dziś mam infrastrukturę jako kod.',
  lead:
    'Jestem Bartłomiej Stokłosa. Mam za sobą 10-miesięczny staż (frontend i wdrożenia). Dziś pracuję na produkcji, a po godzinach utrzymuję własną infrastrukturę. Mam dwa VPS-y. Na jednym działa ta strona pod moją domeną. Na drugim działają Nextcloud, Portainer, Nginx Proxy Manager, backend mojej aplikacji Submit-a-Day i prywatne projekty w Dockerze. Wszystkie mają SSL, własne nazwy domenowe i są dostępne tylko w mojej sieci Tailscale. Stan serwera widać na żywo niżej.',}

export const nodes: Array<{ name: string; role: string; tone: Tone }> = [
  { name: `VPS-1 | ${DOMAIN}`, role: 'portfolio | publiczny', tone: 'ok' },
  { name: 'VPS-2', role: 'usługi | Docker | Tailscale', tone: 'ok' },
  { name: 'PC', role: 'dev | VM | aplikacje', tone: 'ok' },
  { name: 'Raspberry Pi', role: 'AdGuard | archiwum', tone: 'off' },
]

export type MetricDef = { id: string; label: string; host: string; unit: string; query: string; placeholder: string }

export const metrics: MetricDef[] = [
  { id: 'uptime', label: 'DOSTĘPNOŚĆ | 30 DNI', host: 'portfolio', unit: '%', placeholder: '[99,9]', query: 'avg_over_time(probe_success{job="blackbox"}[30d])' },
  { id: 'containers', label: 'KONTENERY DZIAŁAJĄCE', host: 'VPS-2', unit: '', placeholder: '[X]', query: 'count(time() - container_last_seen{name!=""} < 60)' },
  { id: 'cpu', label: 'CPU', host: 'VPS-2', unit: '%', placeholder: '[X]', query: '100 - avg(rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100' },
  { id: 'ram', label: 'PAMIĘĆ RAM', host: 'VPS-2', unit: '%', placeholder: '[X]', query: '(1 - node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes) * 100' },
  { id: 'cert', label: 'NAJBLIŻSZY KONIEC CERTYFIKATU', host: 'wszystkie domeny', unit: 'dni', placeholder: '[X]', query: 'min(probe_ssl_earliest_cert_expiry - time()) / 86400' },
  { id: 'deploy', label: 'OSTATNIE WDROŻENIE', host: 'GitHub Actions', unit: '', placeholder: '12.12.2026', query: 'źródło: GitHub Actions API (przebiegi na main), nie Prometheus' },
]

export const teleFlow: FlowStep[] = [
  { where: 'VPS-2 | TAILSCALE', name: 'Prometheus', note: 'zbiera metryki: node_exporter, cAdvisor, blackbox' },
  { where: 'VPS-1 | PRYWATNIE', name: 'API telemetrii', note: 'tylko wybrane zapytania, tylko odczyt, cache 60 s' },
  { where: 'PUBLICZNIE', name: 'Ta strona', note: 'pobiera gotowy JSON i rysuje kafelki' },
]

export const about = [
  { k: 'SKĄD PRZYCHODZĘ', title: 'Z produkcji do IT.', text: 'Po stażu w IT trafiłem na produkcję. Po godzinach utrzymuję własne VPS-y, piszę aplikacje mobilne i automatyzuję wdrożenia. Teraz chcę wrócić do IT na stałe.' },
  { k: 'JAK SIĘ UCZĘ', title: 'Buduję, psuję, naprawiam, zapisuję.', text: 'Nie kończę na kursie. Każdą nową rzecz uruchamiam na swoich maszynach. Każdy projekt jest na GitHubie, konfiguracja w Ansible, a wnioski zapisuję tutaj.' },
  { k: 'CO WNOSZĘ', title: 'Wiem, ile kosztuje przestój.', text: 'Na produkcji każda awaria to realna strata. Tak samo traktuję swoje usługi: certyfikaty, kopie zapasowe, dostęp tylko przez VPN, wdrożenia bez ręcznych kroków.' },
]

export const facts = [
  { k: 'DOŚWIADCZENIE', v: 'Staż | NeuroN Foundation | 10 mies.' },
  { k: 'TERAZ', v: 'Produkcja → powrót do IT' },
  { k: 'WYKSZTAŁCENIE', v: 'Student Informatyki - profil inżynierski, 3 rok' },
  { k: 'LOKALIZACJA', v: 'Katowice / zdalnie' },
  { k: 'DOSTĘPNOŚĆ', v: 'Dostępny do pracy na etacie lub stażu' },
]

export const job = {
  eyebrow: 'STAŻ | 09.2023 – 06.2024 | 10 MIESIĘCY',
  title: 'Frontend i wdrożenia',
  org: 'NeuroN Foundation',
  text: 'Pracowałem przy Lesson4Future, platformie, która wprowadzała młodych ludzi w tematykę przedsiębiorczości. Odpowiadałem za frontend i wdrożenia, a przy backendzie w Django dołożyłem drobne zmiany.',
  done: [
    'frontend aplikacji w React',
    'wdrożenia na serwer: Debian + Nginx + Gunicorn, konfiguracja od zera',
    'drobne zmiany w backendzie (Django)',
    'przejąłem inicjatywę przy wdrożeniu, choć wcześniej tego nie umiałem: nauczyłem się w trakcie i doprowadziłem do działającej produkcji',
  ],
  stack: ['React', 'Django', 'Debian', 'Nginx', 'Gunicorn', 'SSH'],
  footnote: 'app.lesson4future.com | platforma nie działa już od dłuższego czasu',}

export const thenNow = [
  { then: 'ręczne wdrożenie przez SSH', now: 'GitHub Actions' },
  { then: 'serwer konfigurowany ręcznie', now: 'playbooki Ansible' },
  { then: 'jedna aplikacja na „gołym” Debianie', now: 'kontenery Docker za Nginx Proxy Managerem' },
  { then: 'brak monitoringu', now: 'Prometheus + Grafana (w planie)' },
]

export const project = {
  eyebrow: 'APLIKACJA WEBOWA | REACT + NESTJS',
  name: 'Submit-a-Day',
  text: 'Aplikacja do śledzenia nawyków. Zapisuję w niej zrobione zadania, a na koniec dnia robię „submit” całego dnia. Kolejne dni budują serię, jak streak w Duolingo. Backend działa w kontenerze na moim VPS-ie i jest dostępny tylko w prywatnej sieci Tailscale.',
  done: [
    'projekt i interfejs aplikacji w React',
    'własny design w stylistyce Pokémonów: questy na każdy dzień, poziomy i seria dni',
    'backend / API w NestJS',
    'konteneryzacja i wdrożenie na VPS-2',
    'dostęp przez Tailscale z własną domeną i SSL (Nginx Proxy Manager)',
    '[testy / automatyczne wdrożenie — jeśli są]',
  ],
  stack: ['React', 'NestJS', 'MySQL', 'Docker', 'Nginx Proxy Manager', 'Tailscale'],
  flow: [
    { name: 'Przeglądarka', where: 'React' },
    { name: 'Tailscale', where: 'prywatna sieć' },
    { name: 'NPM | api.vps-enchanted-forrest.com', where: 'SSL' },
    { name: 'API NestJS | Docker', where: 'VPS-2' },
    { name: 'MySQL', where: 'VPS-2' },
  ] as FlowStep[],
  screenshot: {
    src: '/submit.png',
    width: 636,
    height: 785,
    alt: 'Ekran główny Submit-a-Day: seria 5 dni, poziom 2 i lista dzisiejszych questów z przyciskiem „Submit a Day”',
    caption: 'ekran główny: seria, poziom i dzisiejsze questy',
  },
}

export const zones: Array<{ id: string; tone: Tone; dashed: boolean; hosts: string[] }> = [
  { id: 'INTERNET | PUBLICZNE', tone: 'red', dashed: false, hosts: [`${DOMAIN} → VPS-1 | portfolio (HTTPS)`] },
  { id: 'TAILNET | PRYWATNE', tone: 'line', dashed: true, hosts: ['cloud.vps-enchanted-forrest.com → Nextcloud', 'docker.vps-enchanted-forrest.com → Portainer', 'proxy.vps-enchanted-forrest.com → NPM', 'api.vps-enchanted-forrest.com → backendy', '[nazwa].vps-enchanted-forrest.com → prywatne projekty'] },
  { id: 'ADMINISTRACJA', tone: 'line', dashed: true, hosts: ['SSH tylko przez Tailscale', 'logowanie kluczem', 'konfiguracja w Ansible'] },
]

export const rules = [
  { no: 'R-01', t: 'Publicznie dostępne jest tylko portfolio. Panele administracyjne nie mają publicznych portów.' },
  { no: 'R-02', t: 'Każda usługa w sieci prywatnej ma własną nazwę domenową i ważny certyfikat SSL, a nie adres IP i port.' },
  { no: 'R-03', t: 'Te same porty (80/443) obsługują dwa światy: interfejs publiczny i interfejs Tailscale. Każda usługa jest przypięta do właściwego.' },
]

export const services: Array<{ name: string; where: string; what: string; learned: string; status: ServiceStatus }> = [
  { name: 'Portfolio (ta strona)', where: 'VPS-1 | publiczna', what: 'Strona pod własną domeną, wdrażana automatycznie z repozytorium.', learned: 'DNS, hosting, wdrożenia', status: 'dziala' },
  { name: 'Nginx Proxy Manager', where: 'VPS-2 | Tailscale', what: 'Reverse proxy dla wszystkich usług, certyfikaty SSL i własne nazwy domenowe.', learned: 'reverse proxy, TLS, DNS', status: 'dziala' },
  { name: 'Nextcloud', where: 'VPS-2 | Tailscale', what: 'Własna chmura na pliki, kalendarz i kontakty, zamiast usług zewnętrznych.', learned: 'aplikacje webowe, bazy, kopie', status: 'dziala' },
  { name: 'Portainer', where: 'VPS-2 | Tailscale', what: 'Panel do zarządzania kontenerami Docker na serwerze.', learned: 'Docker, wolumeny, sieci', status: 'dziala' },
  { name: 'Backend Submit-a-Day i projekty', where: 'VPS-2 | Docker', what: 'API mojej aplikacji Submit-a-Day (NestJS) i prywatne projekty uruchamiane w kontenerach.', learned: 'API, Docker Compose, sieci Docker', status: 'dziala' },
  { name: 'Wdrożenia i konfiguracja', where: 'GitHub Actions + Ansible', what: 'Push do repozytorium uruchamia wdrożenie, a konfigurację serwera opisują playbooki.', learned: 'CI/CD, IaC, sekrety', status: 'dziala' },
  { name: 'Sieć Tailscale', where: 'wszystkie węzły', what: 'Prywatna sieć mesh łącząca VPS-y i PC. Administracja wyłącznie po niej.', learned: 'VPN, WireGuard, ACL', status: 'dziala' },
  { name: 'AdGuard Home + exit node', where: 'Raspberry Pi', what: 'Filtrowanie DNS dla całej sieci i wyjście do internetu przez Tailscale.', learned: 'DNS, routing, exit node', status: 'archiwum' },
  { name: 'Prometheus + Grafana', where: 'VPS-2 | Tailscale', what: 'Metryki serwerów i kontenerów, dashboardy i alerty. Wybrane liczby trafiają na tę stronę przez API.', learned: 'PromQL, exportery, alerting', status: 'plan' },
  { name: 'Jenkins', where: '[gdzie — np. VPS-2 | Docker]', what: 'Uczę się Jenkinsa: pipeline zapisany w Jenkinsfile, porównuję go z GitHub Actions, którego używam na co dzień.', learned: 'Jenkinsfile, agenci, pipeline CI/CD', status: 'budowa' },
]

export const skills: Array<{ name: string; tone: Tone; dashed: boolean; items: string[] }> = [
  { name: 'INFRASTRUKTURA I SIECI', tone: 'line', dashed: false, items: ['Linux / VPS', 'SSH', 'Docker / Compose', 'Portainer', 'Nginx Proxy Manager', 'SSL / TLS', 'DNS / AdGuard', 'Tailscale', 'Maszyny wirtualne'] },
  { name: 'AUTOMATYZACJA', tone: 'line', dashed: false, items: ['Ansible', 'GitHub Actions', 'Bash'] },
  { name: 'PROGRAMOWANIE I WEB', tone: 'line', dashed: false, items: ['React', 'NestJS', 'TypeScript / JavaScript', 'Python', 'Django', 'MySQL', 'PostgreSQL', 'React Native', 'Kotlin', 'Web design', 'Git'] },
  { name: 'UCZĘ SIĘ TERAZ', tone: 'red', dashed: true, items: ['Jenkins', 'Prometheus / PromQL', 'Grafana'] },
]

export const todo = [
  { done: true, text: 'VPS + domena + SSL' },
  { done: true, text: 'prywatna sieć Tailscale z własnymi domenami' },
  { done: true, text: 'wdrożenia: GitHub Actions + Ansible' },
  { done: false, text: 'Prometheus + Grafana, alerty na telefon' },
  { done: false, text: 'telemetria na tej stronie (API tylko do odczytu)' },
  { done: false, text: 'automatyczne kopie zapasowe poza serwerem' },
]

export const contact = {
  title: 'Chcę, żeby to, co robię po godzinach, stało się moją pracą.',
  text: 'Szukam pracy w IT: staż, junior, wsparcie IT, administracja albo DevOps. Katowice / zdalnie | Chętnie pokażę całe środowisko na rozmowie.',
  email: 'bartlomiej.stoklosa@gmail.com',
  linkedin: 'https://www.linkedin.com/in/polishchowchow/',
  // plik leży na serwerze w /srv/portfolio/files/cv.pdf (poza repo), serwuje go Caddy
  cv: { href: '/files/cv.pdf', filename: 'Bartlomiej-Stoklosa-CV.pdf', label: 'Pobierz CV (PDF) ↓' },
}
