import type { Grant, UserProfile, MatchedGrant, MatchLevel } from '../types';

export function matchGrants(profile: UserProfile, grants: Grant[]): MatchedGrant[] {
  const results: MatchedGrant[] = [];

  for (const grant of grants) {
    const { score, reasons } = calculateMatch(profile, grant);
    if (score > 0) {
      const matchLevel: MatchLevel = score >= 3 ? 'high' : score >= 2 ? 'medium' : 'low';
      results.push({ grant, matchLevel, matchScore: score, matchReasons: reasons });
    }
  }

  results.sort((a, b) => b.matchScore - a.matchScore);
  return results;
}

function getChildAgesFromBirthDates(birthDates: (string | null)[]): number[] {
  const now = new Date();
  const ages: number[] = [];
  for (const bd of birthDates) {
    if (!bd) continue;
    const birthDate = new Date(bd);
    let age = now.getFullYear() - birthDate.getFullYear();
    const monthDiff = now.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birthDate.getDate())) {
      age--;
    }
    ages.push(age);
  }
  return ages;
}

function calculateMatch(profile: UserProfile, grant: Grant): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];
  const cond = grant.matchConditions;
  let hasRequiredMismatch = false;

  // Age check
  if (cond.minAge !== undefined && profile.age < cond.minAge) {
    hasRequiredMismatch = true;
  }
  if (cond.maxAge !== undefined && profile.age > cond.maxAge) {
    hasRequiredMismatch = true;
  }

  // Employment status match
  if (cond.employmentStatus) {
    if (cond.employmentStatus.includes(profile.employmentStatus)) {
      score += 2;
      reasons.push('就業状態が条件に合致');
    } else {
      hasRequiredMismatch = true;
    }
  }

  // Income check
  if (cond.maxIncome !== undefined) {
    if (profile.annualIncome <= cond.maxIncome) {
      score += 2;
      reasons.push('収入が基準内');
    } else if (profile.annualIncome <= cond.maxIncome * 1.5) {
      score += 1;
      reasons.push('収入が基準に近い（詳細確認推奨）');
    }
  }

  // Children requirement with age-based filtering
  if (cond.requiresChildren) {
    const hasChildren = profile.childrenCount > 0 || profile.isPregnant;
    if (hasChildren) {
      // 年齢制限チェック（生年月日が入力されている場合のみ）
      if (cond.maxChildAge !== undefined && profile.childrenBirthDates.length > 0) {
        const childAges = getChildAgesFromBirthDates(profile.childrenBirthDates);
        const hasEligibleChild = childAges.some(age => age <= cond.maxChildAge!) || profile.isPregnant;
        if (childAges.length > 0 && !hasEligibleChild) {
          hasRequiredMismatch = true;
        } else if (hasEligibleChild) {
          score += 2;
          reasons.push(`対象年齢のお子さまがいらっしゃる（${cond.maxChildAge}歳以下）`);
        } else {
          score += 2;
          reasons.push('お子さまがいらっしゃる');
        }
      } else {
        score += 2;
        reasons.push('お子さまがいらっしゃる');
      }
    } else {
      hasRequiredMismatch = true;
    }
  }

  // Single parent requirement
  if (cond.requiresSingleParent) {
    if (profile.isSingleParent) {
      score += 2;
      reasons.push('ひとり親家庭');
    } else {
      hasRequiredMismatch = true;
    }
  }

  // Pregnancy requirement - also match if user has young children (for grants like childbirth lump sum)
  if (cond.requiresPregnant) {
    if (profile.isPregnant) {
      score += 2;
      reasons.push('妊娠中・出産予定');
    } else if (cond.maxChildAge !== undefined) {
      // 出産関連の助成金は、小さい子供がいる場合もマッチ（差額請求等のため）
      const childAges = getChildAgesFromBirthDates(profile.childrenBirthDates);
      const hasYoungChild = childAges.some(age => age <= cond.maxChildAge!);
      if (hasYoungChild) {
        score += 1;
        reasons.push(`${cond.maxChildAge}歳以下のお子さまがいる（申請期限内の可能性あり）`);
      } else {
        hasRequiredMismatch = true;
      }
    } else {
      hasRequiredMismatch = true;
    }
  }

  // Disability requirement
  if (cond.requiresDisability) {
    if (profile.hasDisability) {
      score += 2;
      reasons.push('障害をお持ち');
    } else {
      hasRequiredMismatch = true;
    }
  }

  // Concerns match
  if (cond.concerns) {
    const matchingConcerns = cond.concerns.filter((c) => profile.concerns.includes(c));
    if (matchingConcerns.length > 0) {
      score += matchingConcerns.length;
      const concernLabels: Record<string, string> = {
        unemployment: '失業',
        illness: '病気・ケガ',
        housing: '住居',
        childcare: '子育て',
        nursing: '介護',
        living_cost: '生活費',
        education: '教育・スキルアップ',
        pregnancy: '妊娠・出産',
      };
      const labels = matchingConcerns.map((c) => concernLabels[c] || c);
      reasons.push(`関連する困りごと: ${labels.join('、')}`);
    }
  }

  if (hasRequiredMismatch) {
    return { score: 0, reasons: [] };
  }

  return { score, reasons };
}
