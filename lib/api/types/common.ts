export type ApiResponse<T, M = Record<string, unknown>> = {
  data: T;
  meta: M;
};

export type ApiError = {
  error: string;
};

export type SyncFreshness = {
  status: string;
  isRunning: boolean;
  lastSuccessAt: string | null;
  lastAttemptAt: string | null;
  lastError: string | null;
  maxAgeDays: number;
  isStale: boolean;
  ageHours: number | null;
  details: Record<string, unknown>;
};
