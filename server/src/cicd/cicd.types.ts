/** Wynik przebiegu w uproszczeniu dla strony. */
export type RunResult = 'success' | 'failure' | 'cancelled' | 'running' | 'other';

export type CicdRun = {
  number: number;
  result: RunResult;
  /** Start przebiegu (ISO). */
  at: string;
  /** Czas trwania w sekundach; null, dopóki przebieg trwa. */
  durationSec: number | null;
  sha: string;
  /** Pierwsza linia opisu commita, skrócona. */
  message: string;
  url: string;
};

export type CicdResponse = {
  updatedAt: string;
  source: 'github' | 'none';
  /** Ostatni udany przebieg na main, czyli ostatnie wdrożenie. */
  lastDeploy: CicdRun | null;
  /** Przebiegi na main, od najnowszego. */
  runs: CicdRun[];
  stats: {
    /** Odsetek udanych spośród zakończonych przebiegów (bez anulowanych); null bez danych. */
    successRate: number | null;
    /** Średni czas udanych przebiegów w sekundach; null bez danych. */
    avgDurationSec: number | null;
  };
  actionsUrl: string;
};
