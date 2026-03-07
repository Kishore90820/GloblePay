# GloblePay — Legal & Regulatory Requirements for Real Money

Everything that must be in place before writing any real-money code.

---

## Step 1: Form a Legal Entity

Before anything else, GloblePay needs to exist as a legal business.

- **Incorporate** as a C-Corp (if seeking VC funding) or LLC
- **Obtain an EIN** (Employer Identification Number) from the IRS — free, done online at irs.gov
- **Open a business bank account** — separate from personal finances; required for holding user funds later
- **Register the business** in your state of incorporation and any states where you operate

---

## Step 2: Hire Fintech Legal Counsel

This is non-negotiable. Payment regulation is complex and state-specific. You need a lawyer who specializes in fintech and money transmission.

**What they will do:**
- Advise on your specific licensing path (BaaS vs own licenses)
- Draft your Terms of Service, Privacy Policy, and Reg E disclosures
- Guide your BSA/AML compliance program
- Review your BaaS or banking partner agreements
- Represent you in state licensing applications (if applicable)

**Firms to consider:**
- Buckley LLP
- Venable LLP
- Hudson Cook LLP
- Boutique fintech law firms (often cheaper, more startup-friendly)

**Expected cost:** $30K–$100K in the first year depending on complexity.

---

## Step 3: Choose Your Regulatory Path

There are two ways to legally move real money. This is the single biggest decision.

### Path A: Banking-as-a-Service (BaaS) Partner — Recommended

Partner with a BaaS provider who already has a bank charter and state licenses. You operate as a "program manager" under their compliance umbrella.

- **Providers:** Unit, Column, Treasury Prime, Bond, Stripe Treasury
- **What they handle:** Bank charter, state money transmitter licenses, FBO custodial account, ACH rails
- **What you still handle:** Your own BSA/AML program, KYC integration, transaction monitoring
- **Timeline:** 2–6 months to launch
- **Cost:** $10K–$50K setup + per-transaction fees or revenue share

### Path B: Obtain Your Own Licenses — For Later Stage

Get your own Money Transmitter License (MTL) in every state where you have users.

- ~48 US states require a separate license
- Each state has different requirements, fees, and timelines
- **Timeline:** 12–24+ months (some states take 6–12 months alone)
- **Cost:** $1M–$5M+ in legal fees, surety bonds ($25K–$500K per state), net worth requirements
- Only makes sense once you have significant scale and funding

---

## Step 4: Register as a Money Services Business (MSB) with FinCEN

**Required by federal law** regardless of which path you choose.

- File **FinCEN Form 107** (Registration of Money Services Business)
- Must register within 180 days of starting money transmission operations
- Registration is free
- Must re-register every 2 years
- Failure to register is a federal crime (up to 5 years imprisonment)

**How to file:** Electronically through FinCEN's BSA E-Filing System at bsaefiling.fincen.treas.gov

---

## Step 5: Build a BSA/AML Compliance Program

The Bank Secrecy Act requires every MSB to maintain a written Anti-Money Laundering (AML) program. This program must have five components:

1. **Written internal policies, procedures, and controls**
   - Document exactly how you detect, prevent, and report money laundering
   - Cover customer onboarding, transaction monitoring, and escalation procedures

2. **Designated Compliance Officer**
   - A named individual who is responsible for day-to-day compliance
   - Must have authority to implement and enforce the program
   - Can be internal (hire) or external (contract) — expect $80K–$150K/year

3. **Ongoing employee training**
   - All employees who handle money, customer data, or compliance must be trained
   - Training must be documented and refreshed annually

4. **Independent testing/audit**
   - Annual independent review of your AML program by a qualified third party
   - Must be truly independent (not someone who built the program)
   - Cost: $10K–$25K per audit

5. **Customer Due Diligence (CDD) procedures**
   - This is your KYC program (see Step 6)
   - Must include procedures for identifying and verifying customers
   - Must include ongoing monitoring of customer activity

---

## Step 6: Implement KYC (Know Your Customer)

Federal law (the USA PATRIOT Act and FinCEN's CDD Rule) requires you to verify the identity of every user before they can transact with real money.

### Minimum information you must collect:
- Full legal name
- Date of birth
- Residential address
- Social Security Number (US persons) or passport number (non-US persons)

### Verification steps required:
- **Identity verification** — Match provided info against authoritative data sources (credit bureaus, government databases)
- **Document verification** — User must upload a government-issued photo ID (driver's license, passport, state ID)
- **Selfie / liveness check** — Match a live photo of the user's face to their ID document
- **Enhanced Due Diligence (EDD)** — Higher-risk customers (high volume, PEPs, foreign nationals) require deeper review

### KYC provider options:
- **Persona** — Popular with US fintechs, Flutter SDK available
- **Alloy** — KYC + sanctions screening in one platform
- **Onfido** — Strong for international users
- **Jumio** — Established player, good document verification

**Cost:** $1–$5 per verification depending on provider and volume.

---

## Step 7: OFAC Sanctions Screening

The Office of Foreign Assets Control (OFAC) maintains lists of sanctioned individuals, entities, and countries. **Screening is mandatory** — not optional.

### What you must do:
- Screen every user at onboarding against the OFAC SDN (Specially Designated Nationals) list
- Re-screen all users periodically (at least daily batch or on each transaction)
- Screen every transaction before it is processed
- Block any transaction involving a sanctioned party and freeze the funds
- Report blocked transactions to OFAC within 10 business days

### Penalties for violations:
- Civil penalties up to $20 million per violation
- Criminal penalties up to $1 million and 20 years imprisonment
- Strict liability — ignorance is not a defense

### Screening provider options:
- Dow Jones Risk & Compliance
- ComplyAdvantage
- Alloy (combines KYC + sanctions)
- Refinitiv World-Check

---

## Step 8: Set Up Suspicious Activity Reporting (SARs) and CTRs

You are legally required to monitor for and report suspicious activity.

### Suspicious Activity Reports (SARs):
- File with FinCEN for any suspicious transaction involving $2,000 or more
- Also file for patterns of suspicious behavior regardless of amount (structuring, rapid movement, unusual patterns)
- Must file within 30 days of detection
- Filing is confidential — you cannot tell the customer a SAR was filed
- Filed electronically through FinCEN's BSA E-Filing System

### Currency Transaction Reports (CTRs):
- File with FinCEN for any transaction (or aggregate of transactions in a day) exceeding $10,000
- Must file within 15 days
- Applies to both cash-in and cash-out

### Recordkeeping:
- Retain all transaction records for a minimum of 5 years (7 years in some states)
- Records must be producible on demand for regulatory examinations
- Includes KYC records, transaction logs, SAR filings, and correspondence

---

## Step 9: Prepare Required Legal Documents

Before any user can transact, the following documents must be drafted (by your fintech lawyer) and presented to users.

### Terms of Service
- Clearly disclose all fees (transfer fees, FX markup, withdrawal fees)
- Liability limits and disclaimers
- Account closure and fund recovery procedures
- Dispute resolution (arbitration clause, if desired)
- Prohibited uses (money laundering, terrorist financing, illegal activity)

### Privacy Policy
- What data you collect and why
- How data is stored, shared, and protected
- User rights (access, deletion, correction)
- CCPA/CPRA compliant (California) — required if you have any California users
- GDPR compliant if serving EU users

### E-Sign Consent
- ESIGN Act requires user consent before providing electronic disclosures
- Users must affirmatively agree to receive documents electronically

### Regulation E Disclosures (Electronic Fund Transfer Act)
- **Error resolution rights** — Users must be told how to report unauthorized transactions
- **Unauthorized transaction protections** — Liability limits ($50 if reported within 2 days, $500 within 60 days)
- **Fee schedule** — All fees disclosed before account opening
- **Periodic statements or transaction history** — Must be available to users

### Funds Availability Policy
- Disclose when deposited funds become available for use
- ACH deposits typically take 1–3 business days

### Complaint Resolution Procedure
- Required by most state MTL laws
- Must include a process for users to file complaints
- Must include contact information and expected response time

---

## Step 10: Establish Funds Custody (FBO Account)

User funds cannot be mixed with company operating funds. This is a legal requirement in virtually every state.

- User funds must be held in a **For Benefit Of (FBO) account** at an FDIC-insured bank
- The FBO account is held in trust for your users — it belongs to them, not you
- If your company goes bankrupt, user funds in the FBO account are protected from creditors
- Your BaaS provider or sponsor bank will set this up
- Your internal ledger must reconcile exactly with the FBO account balance at all times

---

## Step 11: Insurance

### Required or strongly recommended:
- **Surety bonds** — Required by most states for MTL holders (amounts vary by state, $25K–$500K)
- **Errors & Omissions (E&O) insurance** — Covers professional liability
- **Cyber liability insurance** — Covers data breaches and security incidents
- **Fidelity bond** — Covers employee theft or fraud
- **General commercial liability**

**Expected cost:** $5K–$15K/year for a startup-stage company.

---

## Step 12: Security Requirements Before Launch

These are prerequisites, not nice-to-haves. Banking partners and regulators will ask about all of them.

- **Encryption at rest** — All PII and financial data must be encrypted in the database
- **Encryption in transit** — TLS/HTTPS everywhere (no exceptions)
- **Secrets management** — No hardcoded secrets in code; use AWS Secrets Manager, HashiCorp Vault, or similar
- **Access controls** — Role-based access, principle of least privilege, MFA for all internal systems
- **Penetration testing** — Third-party pen test before launch ($10K–$30K)
- **SOC 2 Type II audit** — Not legally required but virtually every BaaS provider and banking partner will demand it
- **Incident response plan** — Documented procedure for handling security breaches
- **Data retention and deletion policies** — Comply with privacy laws while meeting 5-year recordkeeping minimums

---

## Step 13: Ongoing Compliance (Post-Launch)

These are recurring obligations that begin once you launch and never stop.

- **Annual independent AML audit**
- **Annual employee compliance training**
- **State license renewals** (most annual, some biennial)
- **Updated audited financial statements** (required by most state regulators)
- **Quarterly/annual state reports** (transaction volume, complaints, financials)
- **Continuous transaction monitoring** for suspicious activity
- **Periodic re-screening** of all users against sanctions lists
- **Policy and procedure updates** as regulations change

---

## Step 14: International Transfers (If Applicable)

If GloblePay will support cross-border transfers (which the current FX system suggests), additional rules apply.

### Dodd-Frank Remittance Transfer Rules (Regulation E, Subpart B):
- **Pre-payment disclosure** — Before the user confirms, show: exact exchange rate, all fees, exact amount the recipient will receive, date of availability
- **Receipt** — Provide a written or electronic receipt after the transfer
- **30-minute cancellation window** — Users must be able to cancel within 30 minutes of initiating a remittance for a full refund
- **Error resolution** — Extended error resolution rights for remittance transfers

### Foreign licenses:
- **EU:** Payment Services Directive 2 (PSD2) — need an Electronic Money Institution (EMI) license or partner with a licensed entity
- **UK:** Financial Conduct Authority (FCA) authorization required
- **Other countries:** Each jurisdiction has its own licensing requirements

**Recommendation:** Start US-only. Add international once the domestic operation is stable and compliant.

---

## Checklist Summary

| #  | Requirement                        | Blocking Code? | Estimated Cost         | Timeline        |
|----|-------------------------------------|----------------|------------------------|-----------------|
| 1  | Form legal entity + EIN             | Yes            | $500–$2,000            | 1–2 weeks       |
| 2  | Hire fintech legal counsel          | Yes            | $30K–$100K/year        | 2–4 weeks       |
| 3  | Choose regulatory path (BaaS)       | Yes            | $10K–$50K setup        | 1–3 months      |
| 4  | FinCEN MSB registration             | Yes            | Free                   | 1–2 weeks       |
| 5  | BSA/AML compliance program          | Yes            | $10K–$25K (audit)      | 1–2 months      |
| 6  | KYC implementation plan             | Yes            | $1–$5/verification     | Concurrent       |
| 7  | OFAC sanctions screening plan       | Yes            | Provider-dependent     | Concurrent       |
| 8  | SAR/CTR filing procedures           | Yes            | Internal cost          | 1 month          |
| 9  | Legal documents (ToS, Privacy, etc) | Yes            | Included in legal fees | 1–2 months       |
| 10 | FBO custodial account               | Yes            | Bank-dependent         | With BaaS setup  |
| 11 | Insurance + surety bonds            | Yes            | $5K–$15K/year          | 2–4 weeks        |
| 12 | Security hardening + pen test       | Yes            | $10K–$30K              | 1–2 months       |
| 13 | Ongoing compliance processes        | No (post-launch)| Recurring              | Ongoing          |
| 14 | International compliance            | No (phase 2)   | Significant            | 6–12 months      |

**Every item marked "Blocking Code? Yes" must be at least in progress before real-money features can go to production.**
