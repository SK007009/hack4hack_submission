/**
 * The three demo samples are REAL screenshots, so their presets are part of the
 * shipped contract: every card on /scan must resolve to an image that exists on
 * disk, a lender that is the one printed on that page, and a plan list whose
 * `isSelected` row is the one the checkout had ticked.
 */

import { describe, expect, it } from 'vitest';
import { GENERIC_FALLBACK_PROFILE, matchLenderProfile } from '../../data/bankPlansDb';
import { DEMO_PRESETS, getPresetById } from '../../data/samplePresets';
import { evaluateCompliance } from '../../lib/complianceJudge';
import { calculateEmiTruth } from '../../lib/emiMathEngine';
import { buildPlanOptions } from '../../lib/planTypes';
import { extractionToScreenshotData } from '../../services/visionScanner';

/** Every file actually present in public/samples, resolved by Vite at build time. */
const SAMPLE_FILES = Object.keys(import.meta.glob('/public/samples/*'));

function loadPreset(id: string) {
  const preset = getPresetById(id);
  if (!preset) throw new Error(`missing preset ${id}`);
  const extracted = extractionToScreenshotData(preset.cachedExtraction);
  const plans = buildPlanOptions(
    extracted,
    (lenderName) => matchLenderProfile(lenderName, extracted.rawNotes),
    'preset',
  );
  return { preset, extracted, plans };
}

describe('demo presets — real screenshots on disk', () => {
  it('ships exactly the three live checkouts', () => {
    expect(DEMO_PRESETS).toHaveLength(3);
    expect(new Set(DEMO_PRESETS.map((preset) => preset.id)).size).toBe(3);
  });

  it('every card points at a real image, and no stale sample is left behind', () => {
    for (const preset of DEMO_PRESETS) {
      expect(preset.sampleImageSrc.startsWith('/samples/')).toBe(true);
      const file = preset.sampleImageSrc.replace('/samples/', '/public/samples/');
      expect(SAMPLE_FILES, `${preset.sampleImageSrc} is missing`).toContain(file);
    }
    // The old synthetic mock screenshots were deleted, so the folder is exactly
    // the three real checkouts.
    expect(SAMPLE_FILES.slice().sort()).toEqual([
      '/public/samples/amazon-nocost.png',
      '/public/samples/easemytrip-multiplan.png',
      '/public/samples/flipkart-axis.png',
    ]);
  });
});

describe('demo presets — Amazon Pay ICICI No-Cost EMI', () => {
  const { preset, extracted, plans } = loadPreset('sample-amazon-nocost-emi');

  it('reads the ₹3,29,900 iPhone and its ₹1,09,967 × 3m instalment', () => {
    expect(extracted.platformName).toBe('Amazon');
    expect(extracted.listedProductPriceINR).toBe(329900);
    expect(plans).toHaveLength(1);
    expect(plans[0].tenureMonths).toBe(3);
    expect(plans[0].monthlyEmiShownINR).toBe(109967);
    expect(plans[0].isMarkedNoCost).toBe(true);
    expect(plans[0].upfrontInterestDiscountShownINR).toBe(9655);
    expect(plans[0].processingFeeShownINR).toBe(299);
    expect(plans[0].feeSource).toBe('screenshot');
  });

  it('resolves the printed card to ICICI, never Standard Chartered', () => {
    expect(plans[0].profile.id).toBe('icici-cc');
    expect(plans[0].profile.id).not.toBe('scb-cc');
    expect(plans[0].profile.processingFee.flatAmountINR).not.toBe(770);
  });

  it('the printed EMI is the 18% amortisation of price − ₹9,655 subvention', () => {
    const calc = calculateEmiTruth({
      listedProductPrice: 329900,
      tenureMonths: 3,
      isAdvertisedNoCostEmi: true,
      merchantSubvention: 9655,
      forfeitedCashDiscount: 0,
      extractedMonthlyEmi: 109967,
      sneakedAddOnsTotal: 0,
      bankProfile: plans[0].profile,
      overrideProcessingFeeINR: 299,
      overrideNominalRatePa: 18,
    });
    expect(Math.abs(calc.emiBase - 109967)).toBeLessThanOrEqual(15);
  });

  it('never claims GST on interest was disclosed', () => {
    expect(extracted.detectedUiViolations.isGstAndAprHiddenInFinePrint).toBe(true);
    expect(preset.cachedExtraction.disclosedGstMentioned).toBe(false);
  });
});

describe('demo presets — Flipkart Axis standard EMI', () => {
  const { extracted, plans } = loadPreset('sample-flipkart-standard-emi');

  it('loads both tenures with the 3-month row active', () => {
    expect(extracted.platformName).toBe('Flipkart');
    expect(extracted.listedProductPriceINR).toBe(219999);
    expect(plans.map((plan) => [plan.tenureMonths, plan.monthlyEmiShownINR])).toEqual([
      [3, 75421],
      [6, 38506],
    ]);
    expect(extracted.emiOptionsShown.map((option) => option.isSelected ?? false)).toEqual([
      true,
      false,
    ]);
    expect(plans.every((plan) => plan.nominalInterestRateShownPa === 17)).toBe(true);
    expect(plans.every((plan) => plan.feeSource === 'screenshot')).toBe(true);
  });

  it('resolves the printed card to Axis Bank', () => {
    expect(plans[0].profile.id).toBe('axis-cc');
  });

  it('scores 80–88 and never 100/100 when GST is not disclosed', () => {
    const plan = plans[0];
    const calc = calculateEmiTruth({
      listedProductPrice: extracted.listedProductPriceINR,
      tenureMonths: plan.tenureMonths,
      isAdvertisedNoCostEmi: plan.isMarkedNoCost,
      merchantSubvention: plan.upfrontInterestDiscountShownINR,
      forfeitedCashDiscount: plan.forfeitedCashDiscountShownINR,
      extractedMonthlyEmi: plan.monthlyEmiShownINR,
      sneakedAddOnsTotal: 0,
      bankProfile: plan.profile,
      overrideProcessingFeeINR: plan.processingFeeShownINR,
      overrideNominalRatePa: plan.nominalInterestRateShownPa,
    });
    const verdict = evaluateCompliance({ calc, extracted });
    expect(verdict.trustScore).toBeGreaterThanOrEqual(80);
    expect(verdict.trustScore).toBeLessThanOrEqual(88);
    expect(verdict.clearlyDisclosed).toBe(false);
    expect(verdict.verdictLabel).toMatch(/GST on Interest Omitted/);
  });
});

describe('demo presets — EaseMyTrip multi-tenure EMI', () => {
  const { preset, extracted, plans } = loadPreset('sample-easemytrip-emi');

  it('keeps all five visible tenures at 15.99% p.a.', () => {
    expect(extracted.platformName).toBe('EaseMyTrip');
    expect(extracted.listedProductPriceINR).toBe(23306);
    expect(plans.map((plan) => plan.tenureMonths).sort((a, b) => a - b)).toEqual([
      6, 9, 12, 18, 24,
    ]);
    expect(plans.every((plan) => plan.nominalInterestRateShownPa === 15.99)).toBe(true);
    expect(plans.every((plan) => plan.isMarkedNoCost === false)).toBe(true);
  });

  it('defaults to the 12-month row the page had radio-checked at ₹2,114', () => {
    expect(plans[0].tenureMonths).toBe(12);
    expect(plans[0].monthlyEmiShownINR).toBe(2114);
    expect(extracted.emiOptionsShown[0].isSelected).toBe(true);
    expect(extracted.hasExplicitPlanSelection).toBe(true);
  });

  it('leaves the fee to be estimated because none is printed', () => {
    expect(preset.cachedExtraction.processingFee).toBe(0);
    expect(plans.every((plan) => plan.processingFeeShownINR === undefined)).toBe(true);
    expect(plans.every((plan) => plan.feeSource === 'estimated')).toBe(true);
  });

  it('falls back to generic credit-card terms, never Standard Chartered', () => {
    expect(preset.cachedExtraction.lenderName).toBeNull();
    for (const plan of plans) {
      expect(plan.profile.id).toBe(GENERIC_FALLBACK_PROFILE.id);
      expect(plan.profile.id).not.toBe('scb-cc');
      expect(plan.profile.displayName).toMatch(/Unverified Lender/i);
    }
  });
});
