# 🛡️ CheckMate (#AbHogaAsliHisab)
> *A "No-Cost EMI" Truth Calculator & CCPA Dark Pattern Auditor for Indian Consumers*

🔗 *Live Demo:* satyam-kumar.embarko.app

---

## 📌 What It Does
Indian online shoppers routinely fall for "0% / No-Cost EMI" promotions and deceptive checkout interfaces. While merchants discount the bank's nominal interest upfront, consumers still pay *upfront processing fees + 18% GST, **mandatory 18% GST on every month's interest component*, and sneaky pre-ticked add-ons.

*CheckMate* lets users drop any e-commerce or travel checkout screenshot to get an instant forensic audit in under 3 seconds:
1. *True Effective APR Engine:* Computes the exact month-by-month amortization schedule and solves for the *True Effective Annual Percentage Rate (APR)* using the Newton-Raphson Internal Rate of Return (IRR) method.
2. *Extensible Bank MITC Database:* Pre-loaded with official EMI schedules for *HDFC Bank, ICICI Bank, Bajaj Finserv Insta EMI, and SBI Card*, with runtime support for adding custom bank profiles.
3. *CCPA 2023 Consumer Rights Judge:* Flags illegal UI dark patterns (Drip Pricing, Basket Sneaking, False Urgency, Confirm Shaming, APR Omission) mapped to *Annexure 1 of India's CCPA Guidelines (2023)* and *RBI Key Facts Statement (KFS) norms*.
4. *One-Click NCH 1915 Dispute Dossier:* Auto-generates a formal complaint packet with mathematical proof ready to file on the National Consumer Helpline.

---

## 📸 Screenshots
<img width="1903" height="835" alt="image" src="https://github.com/user-attachments/assets/cd2a01b6-d8cc-4a40-bd2c-76f5c3ab3a21" />
<img width="1919" height="840" alt="image" src="https://github.com/user-attachments/assets/4530fc52-0ed8-42c6-aef2-3c25b6c5139c" />
<img width="1906" height="818" alt="image" src="https://github.com/user-attachments/assets/4b696d3b-22c2-4cf0-9470-0607e9c1b424" />
<img width="1893" height="825" alt="image" src="https://github.com/user-attachments/assets/72d408e1-10b7-4c85-9fc6-eb22ea8f446c" />
<img width="1916" height="889" alt="image" src="https://github.com/user-attachments/assets/f6282a0c-973f-4bbf-8421-5151343ce823" />
<img width="1919" height="839" alt="image" src="https://github.com/user-attachments/assets/5dfe2dcd-6a3f-47a2-a347-2e6629814dae" />
<img width="1917" height="825" alt="image" src="https://github.com/user-attachments/assets/f1668588-102a-4ba1-bbf5-50b28a51a25f" />

---

## 🛠️ Tech Stack
* *Frontend:* React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons
* *Visual Processing:* Serverless Vision LLM at `/api/scan` — Qwen 3.8 27B via Groq (reasoning disabled) with an automatic Gemini 3.5 Flash-Lite fallback. Screenshots are compressed to a 1280px JPEG in the browser; keys stay server-side (`GROQ_API_KEY`, `GEMINI_API_KEY`)
* *Financial Math Engine:* Pure TypeScript Newton-Raphson IRR Solver & Reducing-Balance Amortization Calculator
* *Deployment:* Freebuff

---

## 🚀 How to Run Locally
```bash
# 1. Clone the repository
git clone https://github.com/SK007009/hack4hack_submission.git
cd hack4hack_submission

# 2. Install dependencies
npm install

# 3. Start the Express API (serves /api/scan on port 3000)
npm start

# 4. In a second terminal, start Vite (it proxies /api to Express)
npm run dev

# Production: one process serves the built app and the API
npm run build && npm start   # PORT defaults to 3000, binds 0.0.0.0
