import type { Grant, UserProfile, PersonalizedSchedule, PersonalizedDeadline } from '../types';

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}年${parseInt(m)}月${parseInt(d)}日`;
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

function addYears(date: Date, years: number): Date {
  const result = new Date(date);
  result.setFullYear(result.getFullYear() + years);
  return result;
}

function daysUntil(target: Date): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const t = new Date(target);
  t.setHours(0, 0, 0, 0);
  return Math.ceil((t.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function makeDeadline(label: string, date: Date, description: string): PersonalizedDeadline {
  const days = daysUntil(date);
  return {
    label,
    date: formatDate(date),
    description,
    isUrgent: days >= 0 && days <= 30,
    isPast: days < 0,
  };
}

function getChildAgeYears(birthDate: Date): number {
  const now = new Date();
  let age = now.getFullYear() - birthDate.getFullYear();
  const monthDiff = now.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

function getFiscalYearEndDate(age: number, birthDate: Date): Date {
  // 年齢到達後の最初の3月31日
  const targetYear = birthDate.getFullYear() + age;
  // その年の誕生日を過ぎた後の3月31日
  const marchEnd = new Date(targetYear + 1, 2, 31); // 3月31日
  // 誕生日が4月1日以前なら同年度の3月31日
  if (birthDate.getMonth() < 3 || (birthDate.getMonth() === 3 && birthDate.getDate() === 1)) {
    return new Date(targetYear, 2, 31);
  }
  return marchEnd;
}

// 出産育児一時金の期限計算
function calculateChildbirthLumpSum(profile: UserProfile): PersonalizedDeadline[] {
  const deadlines: PersonalizedDeadline[] = [];

  // 出産予定日がある場合
  if (profile.dueDate) {
    const due = new Date(profile.dueDate);
    const deadline = addYears(due, 2);
    deadlines.push(makeDeadline(
      '出産育児一時金 申請期限（予定日基準）',
      deadline,
      `出産予定日（${formatDate(due)}）から2年以内に差額請求が可能です`
    ));
  }

  // 子供の生年月日がある場合
  for (let i = 0; i < profile.childrenBirthDates.length; i++) {
    const bd = profile.childrenBirthDates[i];
    if (!bd) continue;
    const birthDate = new Date(bd);
    const childAge = getChildAgeYears(birthDate);
    if (childAge > 2) continue; // 2歳以上は申請期限切れ
    const deadline = addYears(birthDate, 2);
    deadlines.push(makeDeadline(
      `出産育児一時金 差額請求期限（第${i + 1}子）`,
      deadline,
      `出産日（${formatDate(birthDate)}）から2年以内に差額を請求できます`
    ));
  }

  return deadlines;
}

// 育児休業給付金の期限計算
function calculateChildcareLeave(profile: UserProfile): PersonalizedDeadline[] {
  const deadlines: PersonalizedDeadline[] = [];

  if (profile.dueDate) {
    const due = new Date(profile.dueDate);
    // 産後休業終了（出産日+8週間後）から育休開始
    const postpartumEnd = addDays(due, 56);
    deadlines.push(makeDeadline(
      '育児休業開始予定日（予定日基準）',
      postpartumEnd,
      `出産予定日（${formatDate(due)}）の8週間後から育児休業を取得可能`
    ));
    // 子が1歳まで
    const oneYearOld = addYears(due, 1);
    deadlines.push(makeDeadline(
      '育児休業給付金 原則終了日（予定日基準）',
      oneYearOld,
      `お子さまが1歳になるまで（保育所に入れない場合は最長2歳まで延長可）`
    ));
  }

  for (let i = 0; i < profile.childrenBirthDates.length; i++) {
    const bd = profile.childrenBirthDates[i];
    if (!bd) continue;
    const birthDate = new Date(bd);
    const childAge = getChildAgeYears(birthDate);
    if (childAge > 2) continue;

    const oneYearOld = addYears(birthDate, 1);
    const twoYearsOld = addYears(birthDate, 2);

    deadlines.push(makeDeadline(
      `育児休業給付金 原則終了日（第${i + 1}子）`,
      oneYearOld,
      `お子さま（${formatDate(birthDate)}生まれ）が1歳になる日まで`
    ));
    deadlines.push(makeDeadline(
      `育児休業給付金 最長延長期限（第${i + 1}子）`,
      twoYearsOld,
      `保育所に入れない場合等、最長2歳まで延長可能`
    ));
  }

  return deadlines;
}

// 児童手当の期限計算
function calculateChildAllowance(profile: UserProfile): PersonalizedDeadline[] {
  const deadlines: PersonalizedDeadline[] = [];

  if (profile.dueDate) {
    const due = new Date(profile.dueDate);
    const applicationDeadline = addDays(due, 15);
    deadlines.push(makeDeadline(
      '児童手当 申請期限（予定日基準）',
      applicationDeadline,
      `出生日翌日から15日以内に申請してください。遅れると遡及されない場合があります`
    ));
  }

  for (let i = 0; i < profile.childrenBirthDates.length; i++) {
    const bd = profile.childrenBirthDates[i];
    if (!bd) continue;
    const birthDate = new Date(bd);
    const childAge = getChildAgeYears(birthDate);

    // 新生児なら申請期限を表示
    if (childAge === 0) {
      const applicationDeadline = addDays(birthDate, 15);
      deadlines.push(makeDeadline(
        `児童手当 申請期限（第${i + 1}子）`,
        applicationDeadline,
        `出生日（${formatDate(birthDate)}）の翌日から15日以内に申請が必要`
      ));
    }

    // 受給終了日
    if (childAge <= 18) {
      const endDate = getFiscalYearEndDate(18, birthDate);
      deadlines.push(makeDeadline(
        `児童手当 受給終了日（第${i + 1}子）`,
        endDate,
        `高校卒業（18歳到達後の最初の3月31日）まで受給可能`
      ));
    }
  }

  return deadlines;
}

// 出産手当金の期限計算
function calculateMaternityAllowance(profile: UserProfile): PersonalizedDeadline[] {
  const deadlines: PersonalizedDeadline[] = [];

  if (profile.dueDate) {
    const due = new Date(profile.dueDate);
    const prenatalStart = addDays(due, -42);
    const postnatalEnd = addDays(due, 56);
    const applicationDeadline = addYears(prenatalStart, 2);

    deadlines.push(makeDeadline(
      '産前休業開始日（予定日基準）',
      prenatalStart,
      `出産予定日（${formatDate(due)}）の42日前（6週間前）から産前休業を取得可能`
    ));
    deadlines.push(makeDeadline(
      '産後休業終了日（予定日基準）',
      postnatalEnd,
      `出産予定日の56日後（8週間後）まで産後休業`
    ));
    deadlines.push(makeDeadline(
      '出産手当金 申請期限',
      applicationDeadline,
      `産休開始日の翌日から2年以内に申請が必要`
    ));
  }

  return deadlines;
}

// 育児時短就業給付金の期限計算
function calculateChildcareShortHours(profile: UserProfile): PersonalizedDeadline[] {
  const deadlines: PersonalizedDeadline[] = [];

  for (let i = 0; i < profile.childrenBirthDates.length; i++) {
    const bd = profile.childrenBirthDates[i];
    if (!bd) continue;
    const birthDate = new Date(bd);
    const childAge = getChildAgeYears(birthDate);
    if (childAge > 2) continue;

    const twoYearsOld = addYears(birthDate, 2);
    deadlines.push(makeDeadline(
      `育児時短就業給付金 受給終了日（第${i + 1}子）`,
      twoYearsOld,
      `お子さま（${formatDate(birthDate)}生まれ）が2歳になるまで受給可能`
    ));
  }

  if (profile.dueDate) {
    const due = new Date(profile.dueDate);
    const twoYearsOld = addYears(due, 2);
    deadlines.push(makeDeadline(
      '育児時短就業給付金 受給終了日（予定日基準）',
      twoYearsOld,
      `お子さまが2歳になるまで受給可能`
    ));
  }

  return deadlines;
}

// 出生時育児休業給付金（産後パパ育休）の期限計算
function calculatePaternityLeave(profile: UserProfile): PersonalizedDeadline[] {
  const deadlines: PersonalizedDeadline[] = [];

  for (let i = 0; i < profile.childrenBirthDates.length; i++) {
    const bd = profile.childrenBirthDates[i];
    if (!bd) continue;
    const birthDate = new Date(bd);
    const childAge = getChildAgeYears(birthDate);
    if (childAge > 0) continue;

    const eightWeeks = addDays(birthDate, 56);
    deadlines.push(makeDeadline(
      `産後パパ育休 取得期限（第${i + 1}子）`,
      eightWeeks,
      `出生日（${formatDate(birthDate)}）から8週間以内に最大4週間の休業を取得可能`
    ));
  }

  if (profile.dueDate) {
    const due = new Date(profile.dueDate);
    const eightWeeks = addDays(due, 56);
    deadlines.push(makeDeadline(
      '産後パパ育休 取得期限（予定日基準）',
      eightWeeks,
      `出生日から8週間以内に最大4週間の休業を取得可能`
    ));
  }

  return deadlines;
}

// 児童扶養手当の期限計算
function calculateChildRearingAllowance(profile: UserProfile): PersonalizedDeadline[] {
  const deadlines: PersonalizedDeadline[] = [];

  for (let i = 0; i < profile.childrenBirthDates.length; i++) {
    const bd = profile.childrenBirthDates[i];
    if (!bd) continue;
    const birthDate = new Date(bd);
    const childAge = getChildAgeYears(birthDate);

    if (childAge <= 18) {
      const endDate = getFiscalYearEndDate(18, birthDate);
      deadlines.push(makeDeadline(
        `児童扶養手当 受給終了日（第${i + 1}子）`,
        endDate,
        `18歳到達後の最初の3月31日まで受給可能`
      ));
    }
  }

  return deadlines;
}

export function calculatePersonalizedSchedule(grant: Grant, profile: UserProfile): PersonalizedSchedule | null {
  let deadlines: PersonalizedDeadline[] = [];

  switch (grant.id) {
    case 'childbirth-lump-sum':
      deadlines = calculateChildbirthLumpSum(profile);
      break;
    case 'childcare-leave-benefit':
      deadlines = calculateChildcareLeave(profile);
      break;
    case 'child-allowance':
      deadlines = calculateChildAllowance(profile);
      break;
    case 'child-rearing-allowance':
      deadlines = calculateChildRearingAllowance(profile);
      break;
    case 'maternity-allowance':
      deadlines = calculateMaternityAllowance(profile);
      break;
    case 'childcare-short-hours-benefit':
      deadlines = calculateChildcareShortHours(profile);
      break;
    case 'paternity-leave-benefit':
      deadlines = calculatePaternityLeave(profile);
      break;
    default:
      return null;
  }

  if (deadlines.length === 0) return null;

  // 日付順にソート（期限が近い順）
  deadlines.sort((a, b) => {
    if (a.isPast && !b.isPast) return 1;
    if (!a.isPast && b.isPast) return -1;
    return 0;
  });

  return { grantId: grant.id, deadlines };
}
