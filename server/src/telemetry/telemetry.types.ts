/** Punkt wykresu: [czas unix w sekundach, wartość]. */
export type SeriesPoint = [number, number];

export type TelemetryMetric = {
  value: string;
  unit?: string;
  /** Liczba miejsc po przecinku, z jaką formatować wartości wykresu. */
  decimals?: number;
  /** Przebieg z ostatnich 24 h; brak, gdy Prometheus go nie zwrócił. Luki w danych to brakujące punkty. */
  series?: SeriesPoint[];
};

export type TelemetryResponse = {
  updatedAt: string;
  source: 'prometheus' | 'none';
  metrics: Record<string, TelemetryMetric>;
};
