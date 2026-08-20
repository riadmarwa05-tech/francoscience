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

export interface Prospect {
  id: number;
  parent_name: string;
  email: string | null;
  phone: string | null;
  student_name: string | null;
  student_public_id: string | null;
  score_percent: number | null;
  result_level: 'level_1' | 'level_2' | 'level_3' | null;
  attempt_id: number | null;
  attempt_date: string | null;
  status: string;
  created_at: string | null;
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