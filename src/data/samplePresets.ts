/**
 * CheckMate — demo checkout samples.
 *
 * Three REAL checkout screenshots, served from `/public/samples`, each paired
 * with the Vision output extracted from that exact image. Clicking a card loads
 * the screenshot and the stored extraction instantly — no `/api/scan` call —
 * and every plan row in the image becomes a selectable tenure pill.
 *
 * `hasExplicitPlanSelection`, `feeSource` and the plan pills are all derived by
 * `extractionToScreenshotData` / `buildPlanOptions`: a printed `processingFee`
 * means the fee came off the screen, `0` means it is estimated from the lender
 * profile, and `allDetectedPlans[].isSelected` seeds the default active plan.
 *
 * Numbers here are the page's own printed figures (verified against the shot):
 *   • Amazon   ₹3,29,900 · ₹1,09,967 × 3m · 18% p.a. offset by a ₹9,655 discount
 *   • Flipkart ₹2,19,999 · ₹75,421 × 3m and ₹38,506 × 6m at 17% p.a.
 *   • EaseMyTrip ₹23,306 · five tenures at 15.99% p.a., 12m pre-selected
 */

import type { DemoPreset } from '../services/visionScanner';

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'sample-amazon-nocost-emi',
    title: 'Amazon — ₹3,29,900 iPhone on “No-Cost EMI”',
    subtitle: 'Amazon Pay ICICI 3-month plan · 18% interest cancelled by a ₹9,655 discount',
    reveals: [
      '“View only No Cost EMI options” toggle is on, so the 18% p.a. interest is hidden behind a matching discount',
      '₹299 processing fee is charged by the bank on top of the ₹1,09,967 instalment',
      '18% GST on the monthly interest is never mentioned on the page',
      'Printed “Total cost ₹3,29,900” still leaves the fee and GST to be debited in the statement',
    ],
    sampleImageSrc: '/samples/amazon-nocost.png',
    cachedExtraction: {
      merchant: 'Amazon',
      lenderName: 'Amazon Pay ICICI Credit Card',
      productPrice: 329900,
      emiAmount: 109967,
      tenureMonths: 3,
      advertisedRatePercent: 18,
      processingFee: 299,
      merchantSubvention: 9655,
      forfeitedCashDiscount: 0,
      instantDiscountLost: 9655,
      isNoCostEmi: true,
      disclosedGstMentioned: false,
      confidence: 0.96,
      rawNotes:
        '“EMI Options · Other EMIs” modal filtered with “View only \'No Cost EMI\' options” switched on. Amazon Pay ICICI Credit Card, “Processing Fee of ₹299 by Bank”. No Cost EMI Plans table: “₹1,09,967 x 3m · Interest 18% p.a. ₹9,655 · Discount ₹9,655 · Total cost ₹3,29,900”. Note under the table: “The bank will continue to charge interest on No Cost EMI plans as per existing rates. However, the interest to be charged by the bank will be passed on to you as an upfront discount.” No GST on interest, no APR and no effective annualised cost anywhere on the page.',
      allDetectedPlans: [
        {
          label: '3 months · No Cost EMI',
          tenureMonths: 3,
          emiAmount: 109967,
          advertisedRatePercent: 18,
          isNoCostEmi: true,
          merchantSubvention: 9655,
          isSelected: true,
        },
      ],
    },
    recommendedLenderKeyword: 'amazon pay icici',
    sneakedAddOnsTotal: 0,
  },
  {
    id: 'sample-flipkart-standard-emi',
    title: 'Flipkart — ₹2,19,999 Fold8 Ultra at 17% p.a.',
    subtitle: 'Flipkart Axis Bank 3- and 6-month plans · ₹299 + GST fee under the Apply button',
    reveals: [
      'Both tenures print 17% p.a. beside the instalment and a ₹6,263 interest line',
      '₹299 + GST processing fee sits in small grey text below the Apply button',
      'No GST on the monthly interest component is disclosed in this sheet',
      '“Total Cost ₹2,26,262” is ₹6,263 above the cash price — interest, not a no-cost offer',
    ],
    sampleImageSrc: '/samples/flipkart-axis.png',
    cachedExtraction: {
      merchant: 'Flipkart',
      lenderName: 'Flipkart Axis Bank Credit Card',
      productPrice: 219999,
      emiAmount: 75421,
      tenureMonths: 3,
      advertisedRatePercent: 17,
      processingFee: 299,
      merchantSubvention: 0,
      forfeitedCashDiscount: 0,
      instantDiscountLost: 0,
      isNoCostEmi: false,
      disclosedGstMentioned: false,
      confidence: 0.97,
      rawNotes:
        '“Flipkart Axis Bank Credit Card” EMI sheet. Two radio rows: “₹75,421 for 3 months · 17% p.a.” (selected) and “₹38,506 for 6 months · 17% p.a.”. Expanded 3-month breakdown: Price (1 item) ₹2,19,999, Interest amount (@17% interest) ₹6,263, Total Cost / Total EMI ₹2,26,262. Grey line under Apply: “A one-time processing fee of ₹299 + GST will be charged by the bank along with your first month EMI.” No GST on interest line and no APR printed.',
      allDetectedPlans: [
        {
          label: '3 months · 17% p.a.',
          tenureMonths: 3,
          emiAmount: 75421,
          advertisedRatePercent: 17,
          isNoCostEmi: false,
          merchantSubvention: 0,
          isSelected: true,
        },
        {
          label: '6 months · 17% p.a.',
          tenureMonths: 6,
          emiAmount: 38506,
          advertisedRatePercent: 17,
          isNoCostEmi: false,
          merchantSubvention: 0,
          isSelected: false,
        },
      ],
    },
    recommendedLenderKeyword: 'flipkart axis',
    sneakedAddOnsTotal: 0,
  },
  {
    id: 'sample-easemytrip-emi',
    title: 'EaseMyTrip — ₹23,306 booking across 5 tenures',
    subtitle: 'No-Cost tab is off · every row charges 15.99% p.a. and 12 months is pre-picked',
    reveals: [
      '12-month radio is pre-selected at ₹2,114.46/mo instead of the cheaper 6-month ₹4,067.49/mo',
      '15.99% p.a. is printed on all five rows together with the effective interest paid to the bank',
      'No issuing bank and no processing fee are printed, so the fee is estimated from market terms',
      'GST on the monthly interest is not shown on any row',
    ],
    sampleImageSrc: '/samples/easemytrip-multiplan.png',
    cachedExtraction: {
      merchant: 'EaseMyTrip',
      lenderName: null,
      productPrice: 23306,
      emiAmount: 2114,
      tenureMonths: 12,
      advertisedRatePercent: 15.99,
      processingFee: 0,
      merchantSubvention: 0,
      forfeitedCashDiscount: 0,
      instantDiscountLost: 0,
      isNoCostEmi: false,
      disclosedGstMentioned: false,
      confidence: 0.95,
      rawNotes:
        'Credit Card tab selected on the payment page (“No Cost EMI” and “Debit Card EMI” tabs exist but are not selected). Choose EMI Tenure table, Principal Amount Rs 23306 on every row, Effective Interest* 15.99% (p.a.), Monthly Installments: 6 months Rs 4067.49, 9 months Rs 2765.13, 12 months Rs 2114.46 (radio checked), 18 months Rs 1464.82, 24 months Rs 1141.02; Effective interest paid to bank Rs 1098.94 / 1580.17 / 2067.52 / 3060.76 / 4078.48. The EMI rail lists supported banks generically and the tenure table never names the issuing bank, so no lender-specific fee or rate should be attached to this booking. No processing fee, no GST on interest and no APR are printed anywhere.',
      allDetectedPlans: [
        {
          label: '6 months',
          tenureMonths: 6,
          emiAmount: 4067,
          advertisedRatePercent: 15.99,
          isNoCostEmi: false,
          merchantSubvention: 0,
          isSelected: false,
        },
        {
          label: '9 months',
          tenureMonths: 9,
          emiAmount: 2765,
          advertisedRatePercent: 15.99,
          isNoCostEmi: false,
          merchantSubvention: 0,
          isSelected: false,
        },
        {
          label: '12 months',
          tenureMonths: 12,
          emiAmount: 2114,
          advertisedRatePercent: 15.99,
          isNoCostEmi: false,
          merchantSubvention: 0,
          isSelected: true,
        },
        {
          label: '18 months',
          tenureMonths: 18,
          emiAmount: 1465,
          advertisedRatePercent: 15.99,
          isNoCostEmi: false,
          merchantSubvention: 0,
          isSelected: false,
        },
        {
          label: '24 months',
          tenureMonths: 24,
          emiAmount: 1141,
          advertisedRatePercent: 15.99,
          isNoCostEmi: false,
          merchantSubvention: 0,
          isSelected: false,
        },
      ],
    },
    recommendedLenderKeyword: 'card emi',
    sneakedAddOnsTotal: 0,
  },
];

export function getPresetById(id: string): DemoPreset | undefined {
  return DEMO_PRESETS.find((preset) => preset.id === id);
}
