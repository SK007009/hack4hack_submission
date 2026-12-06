/**
 * Regression suite for six bugs found during live Embarko testing.
 *
 * Each block pins one shipped defect so it cannot come back:
 *   1. a generic "Standard EMI option selected" label matched Standard Chartered
 *      (and attached its ₹770 fee);
 *   2. a standard EMI with the rate and fee printed but 18% GST omitted scored
 *      100/100 and claimed GST was disclosed;
 *   3. the pie/donut legend rounded each slice independently and printed 101%.
 */

import { describe, expect, it } from 'vitest';
import { matchLenderProfile, GENERIC_FALLBACK_PROFILE } from '../../data/bankPlansDb';
import { calculateEmiTruth, presentValueOfAnnuity } from '../../lib/emiMathEngine';
import { evaluateCompliance } from '../../lib/complianceJudge';
import { largestRemainderRound } from '../rounding';
import { cardProfile, makeScreen } from './fixtures';

describe('lender matching — generic words never pick a niche bank', () => {
  it('"Standard EMI option selected" does not match Standard Chartered', () => {
    const profile = matchLenderProfile('Standard EMI option selected');
    expect(profile.id).not.toBe('scb-cc');
    expect(profile.displayName).not.toMatch(/Standard Chartered/i);
    // No lender was named, so the neutral market-standard terms apply — never a
    // high-fee niche bank.
    expect(profile.id).toBe(GENERIC_FALLBACK_PROFILE.id);
    expect(profile.processingFee.flatAmountINR).not.toBe(770);
  });

  it('a generic lender label falls back to the unverified profile, not a bank', () => {
    for (const label of [
      'Card EMI on this checkout',
      'Credit Card EMI',
      'Standard',
      'Bank EMI options',
      '',
    ]) {
      const profile = matchLenderProfile(label);
      expect(profile.id, `label "${label}" must not resolve to a real bank`).toBe(
        GENERIC_FALLBACK_PROFILE.id,
      );
    }
  });

  it('rawNotes only match a lender when they name an explicit bank brand', () => {
    const genericNotes = matchLenderProfile(
      'Card EMI on this checkout',
      '3 months no cost emi standard plan. Processing fee applies.',
    );
    expect(genericNotes.id).toBe(GENERIC_FALLBACK_PROFILE.id);

    const brandedNotes = matchLenderProfile(
      'Card EMI on this checkout',
      'Standard Chartered Bank credit card, 6 months.',
    );
    expect(brandedNotes.id).toBe('scb-cc');
  });

  it('still matches Standard Chartered on its explicit phrases only', () => {
    expect(matchLenderProfile('Standard Chartered').id).toBe('scb-cc');
    expect(matchLenderProfile('StanChart card').id).toBe('scb-cc');
    expect(matchLenderProfile('SCB credit card').id).toBe('scb-cc');
    // A word that merely contains the letters "scb" must not match.
    expect(matchLenderProfile('scbsomething plan').id).not.toBe('scb-cc');
  });
});

describe('compliance score — GST omitted can never read 100/100', () => {
  // Flipkart Z Fold 8: ₹2,19,999 · 3 months · 17% p.a. · ₹299 fee · no GST mention.
  function auditWithoutGst() {
    const calc = calculateEmiTruth({
      listedProductPrice: 219_999,
      tenureMonths: 3,
      isAdvertisedNoCostEmi: false,
      sneakedAddOnsTotal: 0,
      bankProfile: cardProfile,
      overrideNominalRatePa: 17,
      overrideProcessingFeeINR: 299,
    });
    const extracted = makeScreen({
      price: 219_999,
      monthlyEmi: calc.emiBase,
      tenureMonths: 3,
      isNoCost: false,
      rateShownPa: 17,
      feeShownINR: 299,
      gstHidden: true,
      aprShown: true,
    });
    return evaluateCompliance({ calc, extracted });
  }

  it('scores 80–88 instead of 100', () => {
    const verdict = auditWithoutGst();
    expect(verdict.trustScore).toBeGreaterThanOrEqual(80);
    expect(verdict.trustScore).toBeLessThanOrEqual(88);
    expect(verdict.trustScore).not.toBe(100);
    expect(verdict.clearlyDisclosed).toBe(false);
    expect(verdict.disclosureTier).toBe('mostly-disclosed');
  });

  it('labels the omission instead of calling the terms clear', () => {
    const verdict = auditWithoutGst();
    expect(verdict.verdictLabel).toBe('Mostly Disclosed — 18% GST on Interest Omitted');
    expect(verdict.disclosureNote).toMatch(/18% GST on interest/);
    expect(verdict.headline).not.toMatch(/rate, processing fee and GST treatment are disclosed/i);
  });

  it('keeps 90+ only when rate, fee and GST are all on screen', () => {
    const calc = calculateEmiTruth({
      listedProductPrice: 219_999,
      tenureMonths: 3,
      isAdvertisedNoCostEmi: false,
      sneakedAddOnsTotal: 0,
      bankProfile: cardProfile,
      overrideNominalRatePa: 17,
      overrideProcessingFeeINR: 299,
    });
    const verdict = evaluateCompliance({
      calc,
      extracted: makeScreen({
        price: 219_999,
        monthlyEmi: calc.emiBase,
        tenureMonths: 3,
        rateShownPa: 17,
        feeShownINR: 299,
        gstHidden: false,
        aprShown: true,
      }),
    });
    expect(verdict.trustScore).toBeGreaterThanOrEqual(90);
    expect(verdict.disclosureTier).toBe('clear');
  });
});

describe('pie breakdown — percentages always total exactly 100', () => {
  it('rounds [6262.53, 1127.26, 352.82] to [81, 15, 4]', () => {
    const rounded = largestRemainderRound([6262.53, 1127.26, 352.82], 100);
    expect(rounded).toEqual([81, 15, 4]);
    expect(rounded.reduce((sum, value) => sum + value, 0)).toBe(100);
  });

  it('never prints 101% for thirds that each round up', () => {
    const rounded = largestRemainderRound([1, 1, 1], 100);
    expect(rounded.reduce((sum, value) => sum + value, 0)).toBe(100);
    expect(rounded).toEqual([34, 33, 33]);
  });

  it('handles amounts that are whole percentages without drifting', () => {
    const rounded = largestRemainderRound([50, 25, 25], 100);
    expect(rounded).toEqual([50, 25, 25]);
  });
});

describe('printed EMI vs principal — back-solving keeps the table honest', () => {
  it('present value of the printed EMI reproduces that EMI as the computed one', () => {
    const printedEmi = 28_289;
    const ratePa = 17;
    const months = 9;
    const monthlyRate = ratePa / 1200;
    const principal = presentValueOfAnnuity(printedEmi, monthlyRate, months);

    const calc = calculateEmiTruth({
      listedProductPrice: Math.round(principal),
      tenureMonths: months,
      isAdvertisedNoCostEmi: false,
      sneakedAddOnsTotal: 0,
      bankProfile: cardProfile,
      overrideNominalRatePa: ratePa,
      overrideProcessingFeeINR: 0,
    });

    // Within a rupee of the printed instalment, so the card and the amortisation
    // table cannot contradict each other after a sync.
    expect(Math.abs(calc.emiBase - printedEmi)).toBeLessThan(1);
  });
});
