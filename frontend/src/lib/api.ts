const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';

interface ApiOptions {
  method?: string;
  body?: unknown;
  token?: string;
}

async function request<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
  const { method = 'GET', body, token } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Terjadi kesalahan');
  }

  return data as T;
}

// Auth
export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
  };
}

export function register(email: string, password: string, name: string) {
  return request<AuthResponse>('/auth/register', {
    method: 'POST',
    body: { email, password, name },
  });
}

export function login(email: string, password: string) {
  return request<AuthResponse>('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

export interface ChildLoginResponse {
  child: Child;
  token: string;
  parent_code: string;
}

export function childLogin(name: string, parentCode: string) {
  return request<ChildLoginResponse>('/auth/child-login', {
    method: 'POST',
    body: { name, parent_code: parentCode },
  });
}

export function getMe(token: string) {
  return request<{ id: string; email: string; name: string; parent_code: string; children: Child[] }>('/me', { token });
}

// Children
export interface Child {
  id: string;
  name: string;
  age: number;
  parent_id: string;
  unique_code?: string;
  progress?: ProgressData;
}

export function createChild(token: string, name: string, age: number) {
  return request<Child>('/children/', {
    method: 'POST',
    body: { name, age },
    token,
  });
}

export function getChildren(token: string) {
  return request<Child[]>('/children/', { token });
}

export function getChild(token: string, childId: string) {
  return request<Child>(`/children/${childId}`, { token });
}

export function deleteChild(token: string, childId: string) {
  return request<{ message: string }>(`/children/${childId}`, {
    method: 'DELETE',
    token,
  });
}

// Progress
export interface ProgressData {
  letters_learned: string[];
  letters_traced: string[];
  numbers_traced: string[];
  quiz_correct: number;
  quiz_total: number;
  stars: number;
  last_active_at?: string | null;
  total_duration?: number;
}

export function getProgress(token: string, childId: string) {
  return request<ProgressData>(`/children/${childId}/progress/`, { token });
}

export interface SyncProgressPayload {
  letters_learned: string[];
  letters_traced: string[];
  numbers_traced: string[];
  quiz_correct: number;
  quiz_total: number;
  stars: number;
  duration?: number;
}

export function syncProgress(token: string, childId: string, progress: SyncProgressPayload) {
  return request<{ message: string; last_active_at?: string; total_duration?: number }>(`/children/${childId}/progress/`, {
    method: 'PUT',
    body: progress,
    token,
  });
}

export function resetProgress(token: string, childId: string) {
  return request<{ message: string }>(`/children/${childId}/progress/`, {
    method: 'DELETE',
    token,
  });
}

export function recordQuiz(token: string, childId: string, letter: string, isCorrect: boolean) {
  return request<{ message: string; total_stars: number; quiz_correct: number; quiz_total: number }>(`/children/${childId}/progress/quiz`, {
    method: 'POST',
    body: { letter, is_correct: isCorrect },
    token,
  });
}

export interface QuizHistoryEntry {
  id: string;
  letter: string;
  is_correct: boolean;
  created_at: string;
}

export interface QuizHistoryResponse {
  data: QuizHistoryEntry[];
  total: number;
  page: number;
  limit: number;
}

export function getQuizHistory(token: string, childId: string, page = 1, limit = 50) {
  return request<QuizHistoryResponse>(
    `/children/${childId}/progress/quiz-history?page=${page}&limit=${limit}`,
    { token }
  );
}

export function sendHeartbeat(token: string, childId: string) {
  return request<{ message: string; last_active_at: string; total_duration: number }>(`/children/${childId}/progress/heartbeat`, {
    method: 'POST',
    token,
  });
}

// Per-game stats
export type GameKey =
  | 'lengkapi'
  | 'tebak'
  | 'gelembung'
  | 'kereta'
  | 'tema-buah-mengenali'
  | 'tema-buah-memahami'
  | 'tema-buah-membaca'
  | 'tema-buah-menulis'
  | 'tema-tanaman-hias-mengenali'
  | 'tema-tanaman-hias-memahami'
  | 'tema-tanaman-hias-membaca'
  | 'tema-tanaman-hias-menulis'
  | 'tema-tanaman-sayur-mengenali'
  | 'tema-tanaman-sayur-memahami'
  | 'tema-tanaman-sayur-membaca'
  | 'tema-tanaman-sayur-menulis'
  | 'tema-tanaman-pohon-mengenali'
  | 'tema-tanaman-pohon-memahami'
  | 'tema-tanaman-pohon-membaca'
  | 'tema-tanaman-pohon-menulis';

export interface GameStat {
  game_key: GameKey;
  label: string;
  correct: number;
  total: number;
  best_score: number;
  session_progress: number;
  plays: number;
  wins: number;
  last_played_at?: string | null;
}

export function recordGameStat(
  token: string,
  childId: string,
  gameKey: GameKey,
  isCorrect: boolean,
  score: number,
  sessionProgress = 0,
) {
  return request<{
    message: string;
    game_key: string;
    correct: number;
    total: number;
    best_score: number;
    session_progress: number;
    plays: number;
    wins: number;
    last_played_at?: string | null;
  }>(`/children/${childId}/progress/game-stat`, {
    method: 'POST',
    body: { game_key: gameKey, is_correct: isCorrect, score, session_progress: sessionProgress },
    token,
  });
}

export function recordGameSessionEnd(
  token: string,
  childId: string,
  gameKey: GameKey,
  earnedStars: number,
  isWin: boolean,
) {
  return request<{
    message: string;
    game_key: string;
    plays: number;
    wins: number;
    best_score: number;
  }>(`/children/${childId}/progress/game-stat`, {
    method: 'POST',
    body: {
      game_key: gameKey,
      is_correct: false,
      score: earnedStars,        // best_score di backend = bintang terbaik
      session_progress: 0,
      is_session_end: true,
      is_win: isWin,
    },
    token,
  });
}

export function getGameStats(token: string, childId: string) {
  return request<{ data: GameStat[] }>(`/children/${childId}/progress/game-stats`, { token });
}

// Adventure game progress (Petualangan Literasi)
export interface AdventureLevelState {
  id: number;
  stars: number;
  status: 'locked' | 'open' | 'complete';
}

export interface AdventureProgressData {
  current_area: string;
  current_level: number;
  total_crystals: number;
  total_stars: number;
  total_coins: number;
  character: string;
  unlocked_areas: string[];
  level_states: AdventureLevelState[];
  updated_at?: string;
}

export interface AdventureProgressPayload {
  current_area: string;
  current_level: number;
  total_crystals: number;
  total_stars: number;
  total_coins: number;
  character: string;
  unlocked_areas: string[];
  level_states: AdventureLevelState[];
}

export function getAdventureProgress(token: string, childId: string) {
  return request<AdventureProgressData>(`/children/${childId}/adventure/`, { token });
}

export function syncAdventureProgress(
  token: string,
  childId: string,
  payload: AdventureProgressPayload
) {
  return request<AdventureProgressData>(`/children/${childId}/adventure/`, {
    method: 'PUT',
    body: payload,
    token,
  });
}
