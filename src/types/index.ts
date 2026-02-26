export type EmploymentStatus = 'employed' | 'self_employed' | 'part_time' | 'unemployed' | 'student';
export type Concern = 'unemployment' | 'illness' | 'housing' | 'childcare' | 'nursing' | 'living_cost' | 'education' | 'pregnancy';

export interface UserProfile {
  age: number;
  employmentStatus: EmploymentStatus;
  annualIncome: number;
  hasSpouse: boolean;
  childrenCount: number;
  childrenAges: number[];
  isSingleParent: boolean;
  isPregnant: boolean;
  hasDisability: boolean;
  concerns: Concern[];
}

export interface GrantStep {
  step: number;
  title: string;
  description: string;
}

export interface Grant {
  id: string;
  name: string;
  category: string;
  summary: string;
  targetDescription: string;
  amount: string;
  duration: string;
  steps: GrantStep[];
  deadline: string;
  notes: string[];
  contactInfo: string;
  matchConditions: MatchConditions;
}

export interface MatchConditions {
  minAge?: number;
  maxAge?: number;
  employmentStatus?: EmploymentStatus[];
  maxIncome?: number;
  requiresSpouse?: boolean;
  requiresChildren?: boolean;
  requiresSingleParent?: boolean;
  requiresPregnant?: boolean;
  requiresDisability?: boolean;
  concerns?: Concern[];
}

export type MatchLevel = 'high' | 'medium' | 'low';

export interface MatchedGrant {
  grant: Grant;
  matchLevel: MatchLevel;
  matchScore: number;
  matchReasons: string[];
}
