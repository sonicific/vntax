import { getPolicy } from '../policies';
import { clamp, fmtMoney, roundVnd } from './format';
import { calcProgressiveBands, settleBands } from './pit';
import type { AnnualConfig, AnnualMonthRow, AnnualResult, AnnualSource } from './types';

export function calcAnnual(
  config: AnnualConfig,
  rows: AnnualMonthRow[],
  sources: AnnualSource[] = []
): AnnualResult {
  const policy = getPolicy(config.ayear, 12, 0);
  const sums: [number, number, number, number] = [0, 0, 0, 0];
  rows.forEach((row) => {
    sums[0] += Math.max(0, row[0] || 0);
    sums[1] += Math.max(0, row[1] || 0);
    sums[2] += Math.max(0, row[2] || 0);
    sums[3] += Math.max(0, row[3] || 0);
  });

  const includedSources = { taxable: 0, insurance: 0, tax: 0, months: 0 };
  const excludedSources = { taxable: 0, insurance: 0, tax: 0, months: 0 };
  const warnings: string[] = [];

  sources.forEach((src) => {
    const months = clamp(Math.floor(Number(src.months) || 0), 0, 12);
    const taxable = Math.max(0, Number(src.taxable) || 0);
    const insurance = Math.max(0, Number(src.insurance) || 0);
    const tax = Math.max(0, Number(src.tax) || 0);

    if (src.treatment === 'separate') {
      excludedSources.taxable += months * taxable;
      excludedSources.insurance += months * insurance;
      excludedSources.tax += months * tax;
      excludedSources.months += months;
      if (months > 0 && taxable > 15_000_000) {
        warnings.push(
          `Nguồn "${src.name || 'chưa đặt tên'}" chọn tách quyết toán nhưng bình quân ${fmtMoney(taxable)}/tháng vượt 15 triệu: kiểm tra điều kiện Điều 51 NĐ 253/2026.`
        );
      }
      if (months > 0 && Math.abs(tax - roundVnd(taxable * 0.1)) > 1) {
        warnings.push(
          `Nguồn "${src.name || 'chưa đặt tên'}" tách quyết toán nhưng số thuế khấu trừ (${fmtMoney(tax)}) không khớp 10% thu nhập tháng.`
        );
      }
    } else {
      includedSources.taxable += months * taxable;
      includedSources.insurance += months * insurance;
      includedSources.tax += months * tax;
      includedSources.months += months;
    }
  });

  const pen = rows.reduce((acc, row) => acc + Math.min(Math.max(0, row[2] || 0), policy.pensionCap), 0);
  const aself = clamp(Math.floor(Number(config.aself) || 0), 0, 12);
  const adeps = clamp(Math.floor(Number(config.adeps) || 0), 0, 1200);
  const family = policy.selfDeduction * aself + policy.dependentDeduction * adeps;
  const med = Math.min(Math.max(0, config.amed || 0), policy.medicalCap);
  const edu = Math.min(Math.max(0, config.aedu || 0), policy.educationCap);
  const aother = Math.max(0, config.aother || 0);

  const taxableIncome = sums[0] + includedSources.taxable;
  const insurance = sums[1] + includedSources.insurance;
  const taxableBase = Math.max(0, taxableIncome - insurance - pen - family - med - edu - aother);

  const bands = settleBands(calcProgressiveBands(taxableBase, policy, 12));
  const taxBeforeCredit = bands.reduce((acc, b) => acc + b.tax, 0);
  const credit = Math.min(taxBeforeCredit, Math.max(0, config.acredit || 0));
  const tax = taxBeforeCredit - credit;
  const paid = sums[3] + includedSources.tax + Math.max(0, config.apaid || 0);
  const diff = tax - paid;

  if (config.acredit > 0) {
    warnings.push(
      'Chỉ nhập số thuế nước ngoài đã xác định đủ điều kiện khấu trừ theo hồ sơ và hiệp định tránh đánh thuế hai lần.'
    );
  }
  if (config.acredit > taxBeforeCredit) {
    warnings.push('Thuế nước ngoài nhập vào vượt tổng thuế phải nộp trước khấu trừ; đã chặn tại mức thuế Việt Nam.');
  }
  if (config.ayear >= 2026 && (config.amed > 0 || config.aedu > 0)) {
    warnings.push('Có giảm trừ chi phí y tế / giáo dục: cá nhân phải tự quyết toán trực tiếp, không ủy quyền.');
  }
  if (config.ayear === 2025 && (config.amed > 0 || config.aedu > 0)) {
    warnings.push('Kỳ quyết toán 2025 không áp dụng giảm trừ chi phí y tế và giáo dục.');
  }
  if (config.ayear >= 2026 && (config.amed > policy.medicalCap || config.aedu > policy.educationCap)) {
    warnings.push('Chi phí y tế / giáo dục vượt mức trần năm (23 triệu / 24 triệu); đã tự động giới hạn tại trần.');
  }
  if (aself !== 12) {
    warnings.push('Cá nhân cư trú đủ điều kiện thông thường được tính giảm trừ bản thân đủ 12 tháng khi quyết toán năm.');
  }
  if (rows.some((row) => row[1] > row[0])) {
    warnings.push('Có tháng bảo hiểm bắt buộc vượt thu nhập chịu thuế: kiểm tra lại bảng lương hoặc chứng từ.');
  }
  if (config.delegated && (sources.length > 0 || config.amed > 0 || config.aedu > 0)) {
    warnings.push('Đang chọn ủy quyền quyết toán nhưng có nguồn thu nhập ngoài hoặc giảm trừ y tế/giáo dục: cần kiểm tra lại điều kiện ủy quyền.');
  }

  const status: AnnualResult['status'] =
    diff > 0 ? 'pay_more' : diff < 0 ? 'refund_eligible' : 'balanced';

  const refundChecklist: AnnualResult['refundChecklist'] = [
    {
      item: 'Tờ khai quyết toán thuế TNCN mẫu 02/QTT-TNCN (nộp qua eTax Mobile / Thuế điện tử)',
      required: true,
      reason: 'Bắt buộc khi tự quyết toán trực tiếp hoặc đề nghị hoàn thuế nộp thừa.',
    },
    {
      item: 'Chứng từ khấu trừ thuế TNCN điện tử của tất cả đơn vị chi trả thu nhập trong năm',
      required: true,
      reason: 'Chứng minh tổng thu nhập chịu thuế và số thuế đã tạm khấu trừ.',
    },
    {
      item: 'Phụ lục bảng kê giảm trừ gia cảnh người phụ thuộc (mẫu 02-1/BK-QTT-TNCN)',
      required: adeps > 0,
      reason: adeps > 0 ? `Bạn đang khai ${adeps} tháng-người phụ thuộc.` : 'Chỉ cần nếu có đăng ký người phụ thuộc.',
    },
    {
      item: `Hóa đơn, bảng kê chi phí khám chữa bệnh BHYT / học phí tại cơ sở trong nước (${config.ayear})`,
      required: config.ayear >= 2026 && (med > 0 || edu > 0),
      reason:
        config.ayear >= 2026 && (med > 0 || edu > 0)
          ? 'Bắt buộc theo CV 47199/HAN-QLDN5 để được chấp nhận giảm trừ y tế/giáo dục.'
          : 'Không phát sinh trong kỳ này.',
    },
    {
      item: 'Chứng từ đóng bảo hiểm tự nguyện / hưu trí / từ thiện hợp lệ',
      required: pen > 0 || aother > 0,
      reason: pen > 0 || aother > 0 ? 'Chứng minh khoản giảm trừ bổ sung.' : 'Chỉ cần khi khai giảm trừ bổ sung.',
    },
    {
      item: 'Thông tin tài khoản ngân hàng chính chủ trùng tên & MST cá nhân',
      required: diff < 0,
      reason: diff < 0 ? `Dự kiến hoàn ${fmtMoney(Math.abs(diff))} về tài khoản ngân hàng.` : 'Chỉ cần khi có số thuế nộp thừa đề nghị hoàn.',
    },
  ];

  return {
    policy,
    sums,
    includedSources,
    excludedSources,
    pen,
    family,
    med,
    edu,
    taxableIncome,
    insurance,
    taxableBase,
    bands,
    taxBeforeCredit,
    credit,
    tax,
    paid,
    diff,
    status,
    warnings: [...new Set(warnings)],
    refundChecklist,
  };
}
