export interface Role {
  id: number;
  code: string;
  name: string;
}

export interface User {
  id: number;
  public_id: string;
  first_name: string;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  status: string;
  user_status?: string;
  call?: { called_at: string | null; notes: string | null; duration_minutes: number | null };
  roles: Role[];
  created_at: string;
}

export interface AssessmentOption {
  id: number;
  option_text_fr: string;
  option_text_ar: string | null;
  display_order: number;
}

export interface AssessmentQuestion {
  id: number;
  question_type: string;
  prompt_fr: string;
  prompt_ar: string | null;
  points: number;
  display_order: number;
  options: AssessmentOption[];
}

export interface Assessment {
  id: number;
  title_fr: string;
  title_ar: string | null;
  assessment_type: string;
  questions: AssessmentQuestion[];
}

export interface EvaluationResult {
  assessment_id: number;
  score_points: number;
  max_points: number;
  score_percent: number;
  result_level: 'level_1' | 'level_2' | 'level_3';
}

export interface GradeLevel {
  id: number;
  code: string;
  name_fr: string;
  name_ar: string;
}

export interface Prospect {
  id: number;
  // Parent
  parent_name: string;
  email: string | null;
  phone: string | null;
  // Élève
  student_name: string | null;
  student_grade_level: GradeLevel | null;
  // Score
  score_percent: number | null;
  result_level: 'level_1' | 'level_2' | 'level_3' | null;
  // Dates
  created_at: string | null;
  attempt_date: string | null;
  // Statuts
  status: string;
  global_status: string;
  user_status: string;
  // Relations
  call?: { called_at: string | null; notes: string | null; duration_minutes: number | null };
  subscription?: {
    id: number;
    status: string;
    plan: { id: number; name_fr: string; price_amount: number; currency_code: string } | null;
  } | null;
  invitation?: {
    id: number;
    status: string;
    delivery_channel: string;
    sent_at: string | null;
    expires_at: string | null;
  } | null;
  students?: Array<{ id: number; first_name: string; last_name: string; status: string }>;
}

export interface ProspectsResponse {
  data: Prospect[];
  meta: {
    total: number;
    per_page: number;
    current_page: number;
    last_page: number;
  };
}

export type ResultLevel = 'level_1' | 'level_2' | 'level_3';

export const LEVEL_LABELS: Record<ResultLevel, string> = {
  level_1: 'Débutant',
  level_2: 'Intermédiaire',
  level_3: 'Avancé',
};

export const LEVEL_DESCRIPTIONS: Record<ResultLevel, string> = {
  level_1: 'L’élève a besoin de consolider les bases du vocabulaire scientifique.',
  level_2: 'L’élève maîtrise des notions mais gagnerait à renforcer sa compréhension.',
  level_3: 'L’élève a un bon niveau. Le programme renforcera sa précision et sa rapidité.',
};

export interface ParentDashboardData {
  user: {
    first_name: string;
    last_name: string | null;
    email: string;
    phone: string | null;
    status: string;
  };
  parent_profile: {
    status: string;
    subscription_plan_id: number | null;
    subscription_status: string | null;
  };
  students: Array<{
    id: number;
    public_id: string;
    first_name: string;
    last_name: string;
    status: string;
    access_code: string | null;
    placement_attempts: Array<{
      id: number;
      assessment: {
        title_fr: string;
        subject?: { name_fr: string };
      };
      score_percent: number;
      result_level: string;
      submitted_at: string;
    }>;
  }>;
}

