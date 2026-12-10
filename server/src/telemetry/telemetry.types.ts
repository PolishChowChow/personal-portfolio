export type TelemetryMetric = { value: string; unit?: string };

export type TelemetryResponse = {
  updatedAt: string;
  source: 'prometheus' | 'none';
  metrics: Record<string, TelemetryMetric>;
};
