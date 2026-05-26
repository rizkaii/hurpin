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
}

export function childLogin(name: string, uniqueCode: string) {
  return request<ChildLoginResponse>('/auth/child-login', {
    method: 'POST',
    body: { name, unique_code: uniqueCode },
  });
}

export function getMe(token: string) {
  return request<{ id: string; email: string; name: string; children: Child[] }>('/me', { token });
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
  quiz_correct: number;
  quiz_total: number;
  stars: number;
}

export function getProgress(token: string, childId: string) {
  return request<ProgressData>(`/children/${childId}/progress/`, { token });
}

export function syncProgress(token: string, childId: string, progress: ProgressData) {
  return request<{ message: string }>(`/children/${childId}/progress/`, {
    method: 'PUT',
    body: progress,
    token,
  });
}

export function recordQuiz(token: string, childId: string, letter: string, isCorrect: boolean) {
  return request<{ message: string; total_stars: number }>(`/children/${childId}/progress/quiz`, {
    method: 'POST',
    body: { letter, is_correct: isCorrect },
    token,
  });
}

export function getQuizHistory(token: string, childId: string) {
  return request<{ id: string; letter: string; is_correct: boolean; created_at: string }[]>(
    `/children/${childId}/progress/quiz-history`,
    { token }
  );
}
