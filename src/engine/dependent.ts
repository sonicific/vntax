import { getPolicy, type PolicyYear } from '../policies';
import { clamp, fmtMoney } from './format';

export type DependentRelation =
  | 'child_under_18'
  | 'child_student'
  | 'child_disabled'
  | 'spouse'
  | 'parent'
  | 'other_relative';

export interface DependentCheckInput {
  year: PolicyYear;
  relation: DependentRelation;
  age: number;
  gender: 'male' | 'female';
  inWorkingAge: boolean;
  unableToWork: boolean;
  isStudent: boolean;
  monthlyAvgIncome: number;
  directSupport: boolean; // Đối với người khác không nơi nương tựa
  registeredBeforeDeadline: boolean;
  monthsClaimed: number;
}

export interface DependentCheckResult {
  eligible: boolean;
  statusLabel: string;
  incomeCap: number;
  monthlyDeduction: number;
  annualDeduction: number;
  passedCriteria: string[];
  failedCriteria: string[];
  warnings: string[];
  requiredDocuments: string[];
}

export function checkDependentEligibility(input: DependentCheckInput): DependentCheckResult {
  const policy = getPolicy(input.year, 12, 0);
  const incomeCap = policy.dependentIncomeLimit; // 3.000.000 (2026) / 1.000.000 (2025)
  const months = clamp(Math.floor(Number(input.monthsClaimed) || 0), 1, 12);

  const passed: string[] = [];
  const failed: string[] = [];
  const warnings: string[] = [];
  const docs: string[] = ['Tờ khai đăng ký người phụ thuộc (mẫu 07/ĐK-NPT-TNCN)', 'Bản sao CCCD / Giấy khai sinh của người phụ thuộc'];

  const incomeOk = input.monthlyAvgIncome <= incomeCap;

  if (input.relation === 'child_under_18') {
    if (input.age < 18) {
      passed.push(`Con dưới 18 tuổi (${input.age} tuổi) — không yêu cầu xét điều kiện thu nhập.`);
    } else {
      failed.push(`Độ tuổi ${input.age} đã từ 18 tuổi trở lên — hãy chọn nhóm "Con đang học ĐH/CĐ" hoặc "Con bị khuyết tật".`);
    }
    docs.push('Giấy khai sinh (nếu chưa có CCCD)');
  } else if (input.relation === 'child_student') {
    if (input.age >= 18 && input.isStudent) {
      passed.push('Con từ 18 tuổi trở lên đang theo học đại học, cao đẳng, trung học chuyên nghiệp hoặc học nghề.');
    } else {
      failed.push('Phải từ 18 tuổi trở lên và đang theo học bậc học hợp lệ tại Việt Nam hoặc nước ngoài.');
    }
    if (incomeOk) {
      passed.push(`Thu nhập bình quân tháng (${fmtMoney(input.monthlyAvgIncome)}) không vượt ngưỡng ${fmtMoney(incomeCap)} (năm ${input.year}).`);
    } else {
      failed.push(`Thu nhập bình quân tháng (${fmtMoney(input.monthlyAvgIncome)}) vượt ngưỡng tối đa ${fmtMoney(incomeCap)} của năm ${input.year}.`);
    }
    docs.push('Bản sao thẻ sinh viên hoặc giấy xác nhận của nhà trường đang theo học');
  } else if (input.relation === 'child_disabled') {
    if (input.unableToWork) {
      passed.push('Con bị khuyết tật, không có khả năng lao động.');
    } else {
      failed.push('Cần có xác nhận khuyết tật, không có khả năng lao động theo quy định pháp luật.');
    }
    docs.push('Giấy xác nhận khuyết tật hoặc hồ sơ bệnh án theo quy định của cơ quan y tế có thẩm quyền');
  } else if (input.relation === 'spouse' || input.relation === 'parent') {
    const label = input.relation === 'spouse' ? 'Vợ / Chồng' : 'Cha đẻ, mẹ đẻ, cha vợ/chồng, mẹ vợ/chồng';
    if (!input.inWorkingAge) {
      passed.push(`${label} đã ngoài độ tuổi lao động theo Bộ luật Lao động.`);
    } else if (input.unableToWork) {
      passed.push(`${label} trong độ tuổi lao động nhưng bị khuyết tật, không có khả năng lao động.`);
      docs.push('Giấy xác nhận khuyết tật hoặc hồ sơ bệnh án mất khả năng lao động');
    } else {
      failed.push(`${label} đang trong độ tuổi lao động và có khả năng lao động → không đủ điều kiện giảm trừ.`);
    }
    if (incomeOk) {
      passed.push(`Thu nhập bình quân tháng (${fmtMoney(input.monthlyAvgIncome)}) ≤ ${fmtMoney(incomeCap)} (năm ${input.year}).`);
    } else {
      failed.push(`Thu nhập bình quân tháng (${fmtMoney(input.monthlyAvgIncome)}) vượt mức trần ${fmtMoney(incomeCap)}.`);
    }
    if (input.relation === 'spouse') {
      docs.push('Giấy chứng nhận kết hôn hoặc xác nhận thông tin cư trú thể hiện quan hệ vợ chồng');
    } else {
      docs.push('Giấy khai sinh của người nộp thuế / giấy tờ chứng minh quan hệ cha-mẹ-con');
    }
  } else {
    // other_relative
    if (input.directSupport) {
      passed.push('Người nộp thuế đang trực tiếp nuôi dưỡng người không nơi nương tựa (anh/chị/em ruột, ông/bà, cô/dì/chú/cậu...).');
    } else {
      failed.push('Phải thuộc diện không nơi nương tựa mà người nộp thuế đang trực tiếp nuôi dưỡng.');
    }
    if (!input.inWorkingAge || input.unableToWork) {
      passed.push('Ngoài độ tuổi lao động hoặc trong độ tuổi lao động nhưng không có khả năng lao động.');
    } else {
      failed.push('Đang trong độ tuổi lao động và có khả năng lao động → không đủ điều kiện.');
    }
    if (incomeOk) {
      passed.push(`Thu nhập bình quân tháng (${fmtMoney(input.monthlyAvgIncome)}) ≤ ${fmtMoney(incomeCap)}.`);
    } else {
      failed.push(`Thu nhập bình quân tháng (${fmtMoney(input.monthlyAvgIncome)}) vượt mức trần ${fmtMoney(incomeCap)}.`);
    }
    docs.push('Bản kê khai xác nhận nghĩa vụ nuôi dưỡng (mẫu 07/XN-NPT-TNCN có xác nhận UBND xã/phường)');
    docs.push('Giấy tờ chứng minh quan hệ nhân thân theo pháp luật');
    if (input.unableToWork) {
      docs.push('Giấy xác nhận khuyết tật / mất khả năng lao động');
    }
  }

  if (!input.registeredBeforeDeadline) {
    warnings.push(
      'Lưu ý thời hạn đăng ký: với nhóm người phụ thuộc khác (không nơi nương tựa), thời hạn đăng ký chậm nhất là ngày 31/12 của năm tính thuế. Mỗi NPT chỉ được tính giảm trừ cho 1 người nộp thuế duy nhất trong năm.'
    );
  }
  warnings.push(
    `Năm ${input.year}: mức giảm trừ mỗi NPT là ${fmtMoney(policy.dependentDeduction)}/tháng; ngưỡng thu nhập bình quân tháng là ${fmtMoney(incomeCap)}.`
  );

  const eligible = failed.length === 0;
  return {
    eligible,
    statusLabel: eligible ? 'Đủ điều kiện giảm trừ gia cảnh' : 'Chưa đủ điều kiện giảm trừ',
    incomeCap,
    monthlyDeduction: eligible ? policy.dependentDeduction : 0,
    annualDeduction: eligible ? policy.dependentDeduction * months : 0,
    passedCriteria: passed,
    failedCriteria: failed,
    warnings,
    requiredDocuments: [...new Set(docs)],
  };
}
