"use client";

import { api } from "@/lib/api";
import type {
  AssessmentQuestion,
  ProspectsResponse,
  ProspectCall,
  ResultLevel,
  User,
} from "@/lib/types";

interface DataWrapper<T> {
  data: T;
}

export interface RegisterVisitorPayload {
  first_name: string;
  last_name?: string;
  email?: string | null;
  phone?: string | null;
  student_first_name: string;
  student_last_name?: string;
  student_date_of_birth?: string;
  grade_level_id: number;
  placement_result_token: string;
}

export interface PlacementAnswerBlock {
  assessment_id: number;
  answers: Record<number, number>;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface PlacementSubjectBlock {
  assessment_id: number;
  title_fr: string;
  title_ar: string;
  subject: {
    id: number;
    code: string;
    name_fr: string;
    name_ar: string;
  };
  questions: AssessmentQuestion[];
}

export interface PlacementTest {
  grade_level: {
    id: number;
    code: string;
    name_fr: string;
    name_ar: string;
  };
  assessments: PlacementSubjectBlock[];
  placement_token: string;
}

export interface SubjectEvaluationResult {
  assessment_id: number;
  subject: {
    id: number;
    code: string;
    name_fr: string;
    name_ar: string;
  };
  score_points: number;
  max_points: number;
  score_percent: number;
  result_level: ResultLevel;
}

export const placementApi = {
  getGradeLevels: () =>
    api.get<DataWrapper<GradeLevel[]>>("/api/public/grade-levels"),
  getTest: (gradeLevelId: number) =>
    api.get<DataWrapper<PlacementTest>>(`/api/public/placement/${gradeLevelId}`),
  evaluate: (
    gradeLevelId: number,
    placementToken: string,
    results: PlacementAnswerBlock[],
  ) =>
    api.post<DataWrapper<{ results: SubjectEvaluationResult[]; placement_result_token: string }>>(
      `/api/public/placement/${gradeLevelId}/evaluate`,
      { placement_token: placementToken, results },
    ),
};
export const authApi = {
  register: (payload: RegisterVisitorPayload) =>
    api.post<{ message: string; user: User }>("/api/v1/register", payload),
  login: (login: string, password: string) =>
    api.post<LoginResponse>("/api/v1/login", { login, password }),
  logout: () => api.post<{ message: string }>("/api/v1/logout"),
  checkActivationToken: (token: string) =>
    api.get<{ valid: boolean; email?: string | null }>(`/api/public/activation/check/${token}`),
  activateAccount: (payload: { token: string; email: string; password: string; password_confirmation: string }) =>
    api.post<{ message: string; access_token: string; token_type: string; redirect: string; user: User }>(
      "/api/public/activation",
      payload,
    ),
};

export interface ProspectAttemptDetail {
  id: number;
  assessment_id: number;
  title_fr: string;
  title_ar: string | null;
  grade_level: { id: number; code: string; name_fr: string } | null;
  subject: { id: number; code: string; name_fr: string } | null;
  score_points: number | null;
  max_points: number | null;
  score_percent: number | null;
  result_level: ResultLevel | null;
  submitted_at: string | null;
  questions: Array<{
    question_id: number;
    question_type: string;
    prompt_fr: string;
    prompt_ar: string | null;
    points: number | null;
    options: Array<{ id: number; option_text_fr: string; is_correct: boolean }>;
    selected_option_id: number | null;
    answer_text: string | null;
    is_correct: boolean | null;
    points_awarded: number | null;
  }>;
}

export interface ProspectAttemptsDetail {
  parent_name: string;
  email: string | null;
  phone: string | null;
  student_name: string;
  status: string;
  calls: ProspectCall[];
  attempts: ProspectAttemptDetail[];
}

export const crmApi = {
  prospects: () => api.get<ProspectsResponse>("/api/v1/admin/prospects"),
  reactivate: (id: number, reason: string) =>
    api.post<{ message: string }>(`/api/v1/admin/prospects/${id}/reactivate`, { reason }),
  startCall: (id: number, direction: "inbound" | "outbound" = "outbound") =>
    api.post<{ message: string; data: { id: number; started_at: string } }>(`/api/v1/admin/prospects/${id}/calls`, { direction }),
  completeCall: (prospectId: number, callId: number, payload: {
    direction?: "inbound" | "outbound";
    outcome: string;
    notes?: string;
    next_call_at?: string;
  }) =>
    api.post<{ message: string; data: { status: string } }>(`/api/v1/admin/prospects/${prospectId}/calls/${callId}/complete`, payload),
  stopCall: (prospectId: number, callId: number) =>
    api.post<{ message: string; data: { ended_at: string; duration_seconds: number } }>(`/api/v1/admin/prospects/${prospectId}/calls/${callId}/stop`),
  cancelCall: (prospectId: number, callId: number) =>
    api.delete<{ message: string }>(`/api/v1/admin/prospects/${prospectId}/calls/${callId}`),
  deleteProspect: (id: number) =>
    api.delete<{ message: string }>(`/api/v1/admin/prospects/${id}`),
  attempts: (userId: number) =>
    api.get<{ data: ProspectAttemptsDetail | null }>(
      `/api/v1/admin/prospects/${userId}/attempts`,
    ),
};

export interface InvitationTemplate {
  id: number;
  name: string;
  subject: string;
  body: string;
  created_at: string;
}

export const invitationTemplateApi = {
  list: () => api.get<{ data: InvitationTemplate[] }>("/api/v1/admin/invitation-templates"),
  create: (payload: Partial<InvitationTemplate>) =>
    api.post<{ message: string; data: InvitationTemplate }>("/api/v1/admin/invitation-templates", payload),
  update: (id: number, payload: Partial<InvitationTemplate>) =>
    api.put<{ message: string; data: InvitationTemplate }>(`/api/v1/admin/invitation-templates/${id}`, payload),
  destroy: (id: number) => api.delete<{ message: string }>(`/api/v1/admin/invitation-templates/${id}`),
};

export interface InvitationLog {
  id: number;
  user_id: number;
  destination: string;
  delivery_channel: string;
  status: string;
  sent_at: string | null;
  accepted_at: string | null;
  created_at: string;
  user?: {
    first_name: string;
    last_name: string | null;
    email: string | null;
  };
}

export const invitationApi = {
  list: (status?: string, search?: string) => {
    const params = new URLSearchParams();
    if (status) params.append("status", status);
    if (search) params.append("search", search);
    return api.get<{ data: InvitationLog[] }>(`/api/v1/admin/invitations?${params.toString()}`);
  },
  create: (payload: {
    role: string;
    first_name: string;
    email?: string;
    phone?: string;
    delivery_channel?: string;
    template_id?: number;
    custom_subject?: string;
    custom_body?: string;
  }) => api.post<{ message: string; link: string }>("/api/v1/admin/invitations", payload),
};

export interface AdminAssessmentQuestion {
  id: number;
  question_type: "single_choice" | "true_false";
  prompt_fr: string;
  prompt_ar: string | null;
  points: number;
  display_order: number;
  options: Array<{
    id: number;
    option_text_fr: string;
    option_text_ar: string | null;
    is_correct: boolean;
    display_order: number;
  }>;
}

export interface AdminAssessment {
  id: number;
  title_fr: string;
  title_ar: string | null;
  assessment_type: string;
  grade_level_id: number | null;
  subject_id: number | null;
  is_published: boolean;
  questions_count?: number;
  questions_per_attempt?: number | null;
  gradeLevel?: GradeLevel | null;
  subject?: Subject | null;
  questions?: AdminAssessmentQuestion[];
}

export const placementTestApi = {
  list: () => api.get<{ data: AdminAssessment[] }>("/api/v1/admin/placement-tests"),
  show: (id: number) =>
    api.get<{ data: AdminAssessment }>(`/api/v1/admin/placement-tests/${id}`),
  create: (gradeLevelId: number, subjectId: number) =>
    api.post<{ assessment: AdminAssessment; message: string }>(
      "/api/v1/admin/placement-tests",
      { grade_level_id: gradeLevelId, subject_id: subjectId },
    ),
  addQuestion: (
    id: number,
    payload: {
      question_type: "single_choice" | "true_false";
      prompt_fr: string;
      prompt_ar?: string;
      points: number;
      options?: Array<{ option_text_fr: string; option_text_ar?: string; is_correct: boolean }>;
      is_true?: boolean;
    },
  ) => api.post<{ message: string; question: AdminAssessmentQuestion }>(`/api/v1/admin/placement-tests/${id}/questions`, payload),
  updateQuestion: (
    id: number,
    questionId: number,
    payload: {
      question_type: "single_choice" | "true_false";
      prompt_fr: string;
      prompt_ar?: string;
      points: number;
      options?: Array<{ option_text_fr: string; option_text_ar?: string; is_correct: boolean }>;
      is_true?: boolean;
    },
  ) => api.put<{ message: string; question: AdminAssessmentQuestion }>(`/api/v1/admin/placement-tests/${id}/questions/${questionId}`, payload),
  deleteQuestion: (testId: number, questionId: number) =>
    api.delete<{ message: string }>(`/api/v1/admin/placement-tests/${testId}/questions/${questionId}`),
  update: (id: number, payload: { questions_per_attempt?: number | null; is_published?: boolean }) =>
    api.put<{ test: AdminAssessment; message: string }>(`/api/v1/admin/placement-tests/${id}`, payload),
  destroy: (id: number) =>
    api.delete<{ message: string }>(`/api/v1/admin/placement-tests/${id}`),
};

export interface GradeLevel {
  id: number;
  code: string;
  name_fr: string;
  name_ar: string;
}

export interface Subject {
  id: number;
  code: string;
  name_fr: string;
  name_ar: string;
}

export interface AudioAsset {
  id: number;
  url: string;
  mime_type: string;
}

export interface LearningItem {
  id: number;
  item_type: "word" | "sentence";
  french_text: string;
  arabic_translation: string;
  arabic_explanation: string | null;
  example_sentence_fr: string | null;
  example_sentence_ar: string | null;
  exercise_context_fr: string | null;
  exercise_context_ar: string | null;
  audio?: AudioAsset | null;
  pivot?: { display_order: number; is_required: boolean };
}

export interface QuizOption {
  id: number;
  option_text_fr: string;
  option_text_ar: string | null;
  is_correct: boolean;
}

export interface QuizQuestion {
  id: number;
  question_type: "single_choice" | "true_false";
  prompt_fr: string;
  prompt_ar: string | null;
  points: number;
  options: QuizOption[];
}

export interface LessonQuiz {
  id: number;
  title_fr: string;
  title_ar: string | null;
  is_published: boolean;
  questions: QuizQuestion[];
}

export interface Lesson {
  id: number;
  lesson_number: number;
  title_fr: string;
  title_ar: string;
  estimated_minutes: number | null;
  status: string;
  learning_items: LearningItem[];
  assessments: LessonQuiz[];
}

export interface ProgramWeek {
  id: number;
  week_number: number;
  title_fr: string;
  title_ar: string;
  learning_objectives_fr: string | null;
  learning_objectives_ar: string | null;
  status: string;
  lessons: Lesson[];
}

export interface Program {
  id: number;
  public_id: string;
  code: string;
  name_fr: string;
  name_ar: string;
  description_fr: string | null;
  description_ar: string | null;
  duration_weeks: number;
  status: string;
  weeks_count?: number;
  grade_level_id?: number;
  subject_id?: number;
  gradeLevel?: GradeLevel | null;
  subject?: Subject | null;
  weeks?: ProgramWeek[];
}

export interface CatalogResponse {
  grade_levels: GradeLevel[];
  subjects: Subject[];
  programs: Program[];
}

export interface ProgramPayload {
  grade_level_id: number;
  subject_id: number;
  code: string;
  name_fr: string;
  name_ar: string;
  description_fr?: string;
  description_ar?: string;
  duration_weeks: number;
}

export const catalogApi = {
  get: async (): Promise<CatalogResponse> => {
    const response = await api.get<{ data: CatalogResponse }>("/api/v1/admin/catalog");
    return response.data;
  },
  createGradeLevel: (payload: { code: string; name_fr: string; name_ar: string; sort_order: number }) =>
    api.post<GradeLevel>("/api/v1/admin/grade-levels", payload),
  destroyGradeLevel: (id: number) =>
    api.delete<{ message: string }>(`/api/v1/admin/grade-levels/${id}`),
  createSubject: (payload: { code: string; name_fr: string; name_ar: string; sort_order: number }) =>
    api.post<Subject>("/api/v1/admin/subjects", payload),
  destroySubject: (id: number) =>
    api.delete<{ message: string }>(`/api/v1/admin/subjects/${id}`),
};

export const programApi = {
  list: () => api.get<Program[]>("/api/v1/admin/programs"),
  show: (id: number) => api.get<Program>(`/api/v1/admin/programs/${id}`),
  create: (payload: ProgramPayload) =>
    api.post<Program>("/api/v1/admin/programs", payload),
  update: (id: number, payload: Partial<ProgramPayload>) =>
    api.put<Program>(`/api/v1/admin/programs/${id}`, payload),
  destroy: (id: number) =>
    api.delete<{ message: string }>(`/api/v1/admin/programs/${id}`),
};

export interface WeekPayload {
  week_number: number;
  title_fr: string;
  title_ar: string;
  learning_objectives_fr?: string;
  learning_objectives_ar?: string;
}

export const weekApi = {
  create: (programId: number, payload: WeekPayload) =>
    api.post<ProgramWeek>(`/api/v1/admin/programs/${programId}/weeks`, payload),
  update: (programId: number, weekId: number, payload: Partial<WeekPayload>) =>
    api.put<ProgramWeek>(`/api/v1/admin/programs/${programId}/weeks/${weekId}`, payload),
  destroy: (programId: number, weekId: number) =>
    api.delete<{ message: string }>(
      `/api/v1/admin/programs/${programId}/weeks/${weekId}`,
    ),
};

export interface LessonPayload {
  lesson_number: number;
  title_fr: string;
  title_ar: string;
  estimated_minutes?: number;
}

export const lessonApi = {
  create: (programId: number, weekId: number, payload: LessonPayload) =>
    api.post<Lesson>(
      `/api/v1/admin/programs/${programId}/weeks/${weekId}/lessons`,
      payload,
    ),
  update: (
    programId: number,
    weekId: number,
    lessonId: number,
    payload: Partial<LessonPayload>,
  ) =>
    api.put<Lesson>(
      `/api/v1/admin/programs/${programId}/weeks/${weekId}/lessons/${lessonId}`,
      payload,
    ),
  destroy: (programId: number, weekId: number, lessonId: number) =>
    api.delete<{ message: string }>(
      `/api/v1/admin/programs/${programId}/weeks/${weekId}/lessons/${lessonId}`,
    ),
};

export interface LearningItemPayload {
  item_type: "word" | "sentence";
  french_text: string;
  arabic_translation: string;
  arabic_explanation?: string;
  example_sentence_fr?: string;
  example_sentence_ar?: string;
  exercise_context_fr?: string;
  exercise_context_ar?: string;
  audio_asset_id?: number | null;
}

export const learningItemApi = {
  create: (
    programId: number,
    weekId: number,
    lessonId: number,
    payload: LearningItemPayload,
  ) =>
    api.post<LearningItem>(
      `/api/v1/admin/programs/${programId}/weeks/${weekId}/lessons/${lessonId}/learning-items`,
      payload,
    ),
  update: (
    programId: number,
    weekId: number,
    lessonId: number,
    itemId: number,
    payload: Partial<LearningItemPayload>,
  ) =>
    api.put<LearningItem>(
      `/api/v1/admin/programs/${programId}/weeks/${weekId}/lessons/${lessonId}/learning-items/${itemId}`,
      payload,
    ),
  destroy: (
    programId: number,
    weekId: number,
    lessonId: number,
    itemId: number,
  ) =>
    api.delete<{ message: string }>(
      `/api/v1/admin/programs/${programId}/weeks/${weekId}/lessons/${lessonId}/learning-items/${itemId}`,
    ),
};

export interface QuizPayload {
  title_fr: string;
  title_ar?: string;
}

export interface QuizQuestionPayload {
  question_type: "single_choice" | "true_false";
  prompt_fr: string;
  prompt_ar?: string;
  points?: number;
  options: Array<{
    option_text_fr: string;
    option_text_ar?: string;
    is_correct: boolean;
  }>;
}

export const quizApi = {
  create: (programId: number, weekId: number, lessonId: number, payload: QuizPayload) =>
    api.post<LessonQuiz>(
      `/api/v1/admin/programs/${programId}/weeks/${weekId}/lessons/${lessonId}/quizzes`,
      payload,
    ),
  destroy: (programId: number, weekId: number, lessonId: number, quizId: number) =>
    api.delete<{ message: string }>(
      `/api/v1/admin/programs/${programId}/weeks/${weekId}/lessons/${lessonId}/quizzes/${quizId}`,
    ),
  addQuestion: (quizId: number, payload: QuizQuestionPayload) =>
    api.post<QuizQuestion>(`/api/v1/admin/quizzes/${quizId}/questions`, payload),
  updateQuestion: (quizId: number, questionId: number, payload: Partial<QuizQuestionPayload>) =>
    api.put<QuizQuestion>(
      `/api/v1/admin/quizzes/${quizId}/questions/${questionId}`,
      payload,
    ),
  destroyQuestion: (quizId: number, questionId: number) =>
    api.delete<{ message: string }>(
      `/api/v1/admin/quizzes/${quizId}/questions/${questionId}`,
    ),
};

export const audioApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append("audio", file);
    return api.upload<AudioAsset>("/api/v1/admin/audio", formData);
  },
};










