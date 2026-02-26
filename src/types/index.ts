export type EmploymentStatus = 'employed' | 'self_employed' | 'part_time' | 'unemployed' | 'student';
export type Concern = 'unemployment' | 'illness' | 'housing' | 'childcare' | 'nursing' | 'living_cost' | 'education' | 'pregnancy';

export interface UserProfile {
  age: number;
  employmentStatus: EmploymentStatus;
  annualIncome: number;
  hasSpouse: boolean;
  childrenCount: number;
  childrenAges: number[];
  childrenBirthDates: (string | null)[];
  dueDate: string | null;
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

export interface RequiredDocument {
  name: string;
  detail?: string;
}

export interface OfficialLink {
  label: string;
  url: string;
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
  requiredDocuments: RequiredDocument[];
  officialLinks: OfficialLink[];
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
  minChildAge?: number;
  maxChildAge?: number;
}

export interface PersonalizedDeadline {
  label: string;
  date: string;
  description: string;
  isUrgent: boolean;
  isPast: boolean;
}

export interface PersonalizedSchedule {
  grantId: string;
  deadlines: PersonalizedDeadline[];
}

export type MatchLevel = 'high' | 'medium' | 'low';

export interface MatchedGrant {
  grant: Grant;
  matchLevel: MatchLevel;
  matchScore: number;
  matchReasons: string[];
}
