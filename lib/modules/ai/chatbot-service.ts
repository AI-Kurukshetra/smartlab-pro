type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
};

type KnowledgeEntry = {
  keywords: string[];
  response: string;
  category: string;
};

const KNOWLEDGE_BASE: KnowledgeEntry[] = [
  // Sample Collection & Handling
  {
    keywords: ["blood", "collection", "draw", "venipuncture", "phlebotomy"],
    category: "Sample Collection",
    response:
      "**Blood Collection Procedure:**\n\n1. **Verify** patient identity using two identifiers (name + DOB/MRN)\n2. **Select** appropriate tubes based on test ordered (follow order of draw)\n3. **Apply** tourniquet no more than 1 minute before puncture\n4. **Clean** site with 70% isopropyl alcohol, allow to dry 30 seconds\n5. **Perform** venipuncture at 15-30° angle\n6. **Fill** tubes to the indicated volume line\n7. **Invert** tubes gently per manufacturer specs (e.g., EDTA 8-10x, citrate 3-4x)\n8. **Label** specimens at bedside with patient info and collection time\n9. **Transport** within 2 hours at appropriate temperature\n\n**Order of Draw (CLSI):** Blood cultures → Citrate (blue) → SST/Serum (gold/red) → Heparin (green) → EDTA (lavender) → Fluoride/Oxalate (gray)",
  },
  {
    keywords: ["order of draw", "tube order", "tube color", "draw order"],
    category: "Sample Collection",
    response:
      "**CLSI Recommended Order of Draw:**\n\n1. **Blood cultures** (yellow SPS or culture bottles)\n2. **Coagulation** (light blue top — sodium citrate 3.2%)\n3. **Serum** (red top or gold SST)\n4. **Heparin** (green top — lithium/sodium heparin)\n5. **EDTA** (lavender/purple top)\n6. **Glycolytic inhibitor** (gray top — sodium fluoride/potassium oxalate)\n\n**Why it matters:** Following order of draw prevents additive carryover between tubes, which can cause erroneous results (e.g., EDTA contamination can falsely lower calcium and elevate potassium).",
  },
  {
    keywords: ["specimen", "rejection", "reject", "criteria", "acceptable"],
    category: "Sample Collection",
    response:
      "**Common Specimen Rejection Criteria:**\n\n- **Hemolyzed** — affects potassium, LDH, AST, bilirubin\n- **Lipemic** — interferes with spectrophotometric assays\n- **Clotted** (in anticoagulant tube) — invalidates CBC, coagulation tests\n- **Insufficient volume** — QNS (quantity not sufficient)\n- **Wrong tube** — incorrect anticoagulant for test ordered\n- **Unlabeled or mislabeled** — patient safety risk\n- **Expired tube** — vacuum loss, degraded additives\n- **Improper transport** — temperature excursion, excessive delay\n\n**Action:** Document rejection reason, notify ordering provider, and request recollection. Log in LIMS for quality tracking.",
  },
  // Quality Control
  {
    keywords: ["qc", "quality control", "levey jennings", "westgard", "control"],
    category: "Quality Control",
    response:
      "**Quality Control (QC) in the Laboratory:**\n\n**Daily QC Procedure:**\n1. Run control materials at each level (low, normal, high) before patient testing\n2. Plot results on Levey-Jennings chart\n3. Apply **Westgard Rules** to evaluate acceptability\n\n**Westgard Multi-Rule System:**\n- **1₂s** — Warning rule (1 control > 2 SD from mean)\n- **1₃s** — Reject (1 control > 3 SD from mean) — random error\n- **2₂s** — Reject (2 consecutive controls > 2 SD same direction) — systematic error\n- **R₄s** — Reject (range between 2 controls > 4 SD) — random error\n- **4₁s** — Reject (4 consecutive controls > 1 SD same direction) — systematic shift\n- **10x** — Reject (10 consecutive controls on same side of mean) — systematic shift\n\n**If QC fails:** Stop patient testing, troubleshoot, recalibrate if needed, and repeat QC before releasing results.",
  },
  {
    keywords: ["calibration", "calibrate", "linearity", "standard curve"],
    category: "Quality Control",
    response:
      "**Instrument Calibration:**\n\n**When to calibrate:**\n- After new reagent lot\n- After major maintenance or part replacement\n- QC consistently out of range\n- Manufacturer recommendation schedule\n- After equipment relocation\n\n**Calibration Process:**\n1. Use certified reference materials (CRM) or calibrators\n2. Run multiple concentration levels (minimum 2, ideally 5-7 for linearity)\n3. Plot standard curve (concentration vs. signal)\n4. Verify linearity across analytical measurement range (AMR)\n5. Run QC materials after calibration to verify\n6. Document all calibration activities for compliance\n\n**Linearity Verification:** Run at least 5 concentration levels spanning the AMR. Results should fall within ±10% of expected values or within CLIA allowable limits.",
  },
  // Reference Ranges
  {
    keywords: ["reference range", "normal range", "critical value", "panic value", "critical result"],
    category: "Reference Ranges",
    response:
      "**Common Reference Ranges & Critical Values:**\n\n| Analyte | Reference Range | Critical Low | Critical High |\n|---------|----------------|-------------|---------------|\n| Glucose | 70–110 mg/dL | < 40 mg/dL | > 450 mg/dL |\n| Potassium | 3.5–5.0 mEq/L | < 2.5 mEq/L | > 6.5 mEq/L |\n| Sodium | 136–145 mEq/L | < 120 mEq/L | > 160 mEq/L |\n| Calcium | 8.5–10.5 mg/dL | < 6.0 mg/dL | > 13.0 mg/dL |\n| WBC | 4.5–11.0 ×10⁹/L | < 2.0 ×10⁹/L | > 30.0 ×10⁹/L |\n| Hemoglobin | 12–16 g/dL | < 7.0 g/dL | > 20.0 g/dL |\n| Platelets | 150–450 ×10⁹/L | < 50 ×10⁹/L | > 1000 ×10⁹/L |\n\n**Critical Value Protocol:** Notify ordering physician within 30 minutes. Document notification time, person notified, and read-back confirmation. Escalate if not acknowledged.",
  },
  // Compliance & Regulations
  {
    keywords: ["clia", "cap", "iso", "compliance", "regulation", "accreditation", "15189"],
    category: "Compliance",
    response:
      "**Laboratory Compliance Framework:**\n\n**CLIA (Clinical Laboratory Improvement Amendments):**\n- Federal regulatory standards for all US clinical labs\n- Categories: waived, moderate, and high complexity\n- Requires proficiency testing, QC, personnel qualifications, and quality assessment\n\n**CAP (College of American Pathologists):**\n- Voluntary accreditation (deemed status for CLIA)\n- Biennial self-inspection using detailed checklists\n- Proficiency testing required for each analyte\n- Emphasis on pre-analytic, analytic, and post-analytic processes\n\n**ISO 15189:**\n- International standard for medical laboratory quality and competence\n- Focuses on management system requirements AND technical requirements\n- Requires documented procedures, internal audits, management review\n- Risk-based approach to quality management\n\n**Key requirements across all:** Personnel competency, documented SOPs, equipment maintenance, internal audit, corrective/preventive actions, document control, and complete audit trail.",
  },
  {
    keywords: ["audit", "audit trail", "documentation", "record", "retention"],
    category: "Compliance",
    response:
      "**Audit Trail & Documentation Requirements:**\n\n**What must be documented:**\n- All patient test results and associated metadata\n- QC results and corrective actions\n- Calibration records and maintenance logs\n- Personnel training and competency assessments\n- Proficiency testing results and reviews\n- Specimen chain of custody\n- Report generation, review, and distribution\n- All amendments and corrections with original data preserved\n\n**Record Retention (CLIA minimums):**\n- Test requisitions/orders: 2 years\n- Test results and reports: 2 years (10 years for immunohematology/transfusion)\n- QC records: 2 years\n- Proficiency testing: 2 years\n- Instrument maintenance: life of instrument + 2 years\n- Personnel records: employment + 2 years\n\n**Best practice:** Maintain immutable audit logs with actor, timestamp, action, and before/after snapshots for every data change. SmartLab Pro handles this automatically.",
  },
  // Test Types
  {
    keywords: ["cmp", "comprehensive metabolic", "bmp", "basic metabolic", "metabolic panel"],
    category: "Test Panels",
    response:
      "**Metabolic Panels:**\n\n**BMP (Basic Metabolic Panel) — 8 tests:**\n- Glucose, BUN, Creatinine, Sodium, Potassium, Chloride, CO₂, Calcium\n- **Specimen:** SST (gold) or lithium heparin (green)\n- **Use:** Kidney function, electrolyte balance, blood sugar screening\n\n**CMP (Comprehensive Metabolic Panel) — 14 tests:**\n- BMP + Albumin, Total Protein, ALP, ALT, AST, Bilirubin\n- **Specimen:** SST (gold) or lithium heparin (green)\n- **Use:** Liver and kidney function, electrolyte balance\n\n**Fasting:** 10-12 hours recommended for accurate glucose\n**TAT:** Typically 1-2 hours (routine), <1 hour (STAT)",
  },
  {
    keywords: ["cbc", "complete blood count", "hematology", "differential", "blood count"],
    category: "Test Panels",
    response:
      "**Complete Blood Count (CBC):**\n\n**Components:**\n- **WBC** (White Blood Cells): 4.5–11.0 ×10⁹/L — infection/immune response\n- **RBC** (Red Blood Cells): 4.5–5.5 ×10¹²/L (M), 4.0–5.0 (F)\n- **Hemoglobin**: 13.5–17.5 g/dL (M), 12.0–16.0 (F)\n- **Hematocrit**: 38–50% (M), 36–44% (F)\n- **Platelets**: 150–450 ×10⁹/L\n- **MCV, MCH, MCHC, RDW** — RBC indices for anemia classification\n\n**With Differential (CBC+Diff):**\n- Neutrophils (40–70%), Lymphocytes (20–40%), Monocytes (2–8%), Eosinophils (1–4%), Basophils (0–1%)\n\n**Specimen:** EDTA (lavender top), filled to line, mix by gentle inversion 8-10x\n**Stability:** 24 hours at room temp for automated, 4 hours for manual differential\n**Common flags:** Left shift (increased bands/immature cells), atypical lymphocytes, schistocytes",
  },
  // Instruments & Troubleshooting
  {
    keywords: ["instrument", "analyzer", "troubleshoot", "error", "maintenance"],
    category: "Instruments",
    response:
      "**Instrument Troubleshooting Guide:**\n\n**Common Issues & Solutions:**\n\n1. **QC out of range:**\n   - Check reagent expiry and lot numbers\n   - Verify calibration status\n   - Inspect sample probe for clots/bubbles\n   - Run fresh control material\n   - Recalibrate if issue persists\n\n2. **Carryover/contamination:**\n   - Run cleaning cycle\n   - Check wash solutions\n   - Verify probe wash volume\n   - Run blank between high and low samples\n\n3. **Sample aspiration errors:**\n   - Check probe for obstruction or damage\n   - Verify sample volume is adequate\n   - Check tubing for leaks or kinks\n   - Ensure sample cups are properly seated\n\n4. **Communication errors (LIS interface):**\n   - Verify network connection\n   - Check interface configuration\n   - Restart interface service\n   - Review dead-letter queue for failed messages\n\n**Preventive Maintenance:** Follow manufacturer schedule for daily, weekly, monthly, and annual maintenance. Document all activities.",
  },
  // FHIR & Integration
  {
    keywords: ["fhir", "hl7", "integration", "ehr", "emr", "interoperability"],
    category: "Integration",
    response:
      "**HL7 FHIR Integration:**\n\n**What is FHIR?**\nFast Healthcare Interoperability Resources — a standard for exchanging healthcare data electronically.\n\n**Key FHIR Resources for LIS:**\n- **Patient** — Demographics\n- **ServiceRequest** — Test orders\n- **Specimen** — Sample information\n- **Observation** — Test results\n- **DiagnosticReport** — Final reports\n- **Practitioner** — Ordering/performing physicians\n\n**SmartLab Pro FHIR Capabilities:**\n- Bidirectional sync with EHR systems\n- Automatic mapping of internal entities to FHIR resources\n- Real-time order receipt and result delivery\n- Conformance checking against FHIR R4 profiles\n\n**Integration Monitoring:**\n- Interface health dashboard tracks message throughput and errors\n- Dead-letter queue for failed messages with retry capability\n- Connector status monitoring for all external systems",
  },
  // Safety
  {
    keywords: ["safety", "ppe", "biohazard", "exposure", "spill", "biosafety"],
    category: "Safety",
    response:
      "**Laboratory Safety Protocols:**\n\n**PPE Requirements:**\n- Lab coat (closed-front, fluid resistant)\n- Gloves (nitrile preferred, change between patients/tasks)\n- Eye protection when risk of splash\n- Face shield for high-risk procedures\n\n**Biohazard Spill Procedure:**\n1. Alert personnel in immediate area\n2. Don appropriate PPE (gloves, gown, eye protection)\n3. Cover spill with absorbent material/spill kit granules\n4. Apply disinfectant (10% bleach solution, 20-minute contact time)\n5. Clean from outer edge inward\n6. Dispose of materials in biohazard waste\n7. Decontaminate area with fresh disinfectant\n8. Document the incident\n\n**Exposure Incident:**\n1. Wash affected area immediately (15 minutes for splash)\n2. Report to supervisor immediately\n3. Seek medical evaluation within 1-2 hours\n4. Document in incident report system\n5. Follow up per occupational health protocol",
  },
  // SmartLab Pro specific
  {
    keywords: ["smartlab", "navigate", "how to", "where", "find", "feature", "use", "help"],
    category: "SmartLab Pro",
    response:
      "**SmartLab Pro Navigation Guide:**\n\n**Core Workflows:**\n- **Dashboard** — Overview of metrics, quick actions, and system status\n- **Patients** — Register patients, search by name or MRN\n- **Orders** — Create test orders linked to patients, set priority levels\n- **Specimens** — Register and track samples with barcode, chain of custody\n- **Results** — Enter, validate, and approve test results\n- **Reports** — Generate, review, release, and distribute reports\n\n**Quality & Workflow:**\n- **QC Dashboard** — Real-time QC monitoring with Westgard rule checks\n- **Alerts** — Critical value alerts with acknowledge workflow\n- **Workflows** — Configurable lab workflow management\n\n**Administration:**\n- **Settings** — Update your profile, change password\n- **Users** — Manage user accounts and roles (admin only)\n- **Audit** — View immutable audit trail of all actions\n\nNeed help with a specific feature? Just ask!",
  },
  {
    keywords: ["workflow", "process", "step", "procedure", "test cycle"],
    category: "Lab Workflow",
    response:
      "**Standard Laboratory Test Workflow:**\n\n```\nOrder Received → Specimen Collected → Specimen Received in Lab\n     ↓                                        ↓\nOrder Verified                         Specimen Processed\n                                              ↓\n                                       Testing Performed\n                                              ↓\n                                        QC Validated\n                                              ↓\n                                      Results Entered\n                                              ↓\n                                    Results Reviewed/Approved\n                                              ↓\n                                      Report Generated\n                                              ↓\n                                     Report Released/Distributed\n```\n\n**Key Checkpoints:**\n- Patient identity verification at collection\n- Specimen acceptability criteria at receiving\n- QC must pass before patient results are released\n- Critical values require immediate notification\n- Two-person review for high-complexity results\n- Audit trail maintained at every step",
  },
  {
    keywords: ["inventory", "reagent", "supply", "reorder", "stock", "expiration"],
    category: "Inventory",
    response:
      "**Inventory Management Best Practices:**\n\n**Reagent Storage:**\n- Follow manufacturer temperature requirements (2-8°C, -20°C, room temp)\n- FIFO (First In, First Out) rotation\n- Check expiration dates before use\n- Record lot numbers for all reagents used in testing\n\n**Reorder Management:**\n- Set minimum stock levels (safety stock) for critical reagents\n- Monitor consumption rates for demand forecasting\n- Track lead times from vendors\n- SmartLab Pro provides automatic low-stock alerts\n\n**Quality Considerations:**\n- Verify new lot performance against current lot before switching\n- Document lot-to-lot comparisons\n- Quarantine reagents that fail verification\n- Monitor temperature excursions and assess reagent viability\n\nUse the **Inventory** module to track items, stock levels, and set up automated alerts.",
  },

  // ─── Hematology & Blood Banking ───────────────────────────────────────

  {
    keywords: ["coagulation", "pt", "inr", "aptt", "fibrinogen", "d-dimer", "clotting", "prothrombin"],
    category: "Hematology",
    response:
      "**Coagulation Testing Panel:**\n\n| Test | Reference Range | Specimen | Clinical Use |\n|------|----------------|----------|-------------|\n| PT (Prothrombin Time) | 11–13.5 sec | Citrate (blue top) | Extrinsic pathway; warfarin monitoring |\n| INR | 0.8–1.1 (therapeutic 2.0–3.0) | Citrate (blue top) | Standardized PT ratio for anticoagulant therapy |\n| aPTT | 25–35 sec | Citrate (blue top) | Intrinsic pathway; heparin monitoring |\n| Fibrinogen | 200–400 mg/dL | Citrate (blue top) | Clot formation capacity; DIC evaluation |\n| D-Dimer | < 0.50 µg/mL FEU | Citrate (blue top) | Fibrinolysis marker; DVT/PE exclusion |\n\n**Critical Pre-Analytical Notes:**\n- Citrate tube **must** be filled to the mark (9:1 blood-to-anticoagulant ratio)\n- Under-filled tubes cause falsely prolonged results\n- Specimens should be tested within **4 hours** (1 hour for aPTT on heparin therapy)\n- Hemolyzed or clotted specimens must be rejected\n\n**DIC Screening:** Prolonged PT + aPTT, elevated D-dimer, decreased fibrinogen, and thrombocytopenia suggest disseminated intravascular coagulation.",
  },
  {
    keywords: ["blood type", "blood typing", "crossmatch", "cross match", "blood group", "abo", "rh", "transfusion reaction", "antibody screen"],
    category: "Blood Banking",
    response:
      "**Blood Typing & Crossmatch:**\n\n**ABO/Rh Typing:**\n1. **Forward typing** — Patient RBCs tested with anti-A, anti-B, anti-D reagents\n2. **Reverse typing** — Patient serum tested against known A1 and B cells\n3. Results must **agree** before issuing type\n\n| Blood Type | Antigens on RBCs | Antibodies in Serum | Can Receive |\n|-----------|-----------------|--------------------|-----------|\n| A | A | Anti-B | A, O |\n| B | B | Anti-A | B, O |\n| AB | A and B | None | A, B, AB, O (universal recipient) |\n| O | None | Anti-A, Anti-B | O only (universal donor) |\n\n**Crossmatch Procedure:**\n1. **Antibody screen** — Patient serum + reagent cells (detect unexpected antibodies)\n2. **Immediate spin crossmatch** — Patient serum + donor cells (if antibody screen negative)\n3. **Full antiglobulin crossmatch** — Required if antibody screen positive or history of antibodies\n\n**Transfusion Reaction Types:** Acute hemolytic (ABO incompatibility), febrile non-hemolytic, allergic/anaphylactic, TRALI, TACO. All reactions require immediate stop of transfusion and clerical check.",
  },
  {
    keywords: ["anemia", "iron deficiency", "b12", "folate", "hemolytic", "sickle cell", "thalassemia", "reticulocyte", "iron studies"],
    category: "Hematology",
    response:
      "**Anemia Classification & Workup:**\n\n**Classification by MCV:**\n\n| Type | MCV | Common Causes | Key Tests |\n|------|-----|--------------|----------|\n| Microcytic | < 80 fL | Iron deficiency, thalassemia, chronic disease | Ferritin, TIBC, iron, Hb electrophoresis |\n| Normocytic | 80–100 fL | Chronic disease, renal failure, acute blood loss | Reticulocyte count, BMP, EPO level |\n| Macrocytic | > 100 fL | B12/folate deficiency, liver disease, MDS | B12, folate, methylmalonic acid, homocysteine |\n\n**Iron Studies Interpretation:**\n- **Iron deficiency:** ↓ ferritin, ↓ iron, ↑ TIBC, ↓ % saturation\n- **Chronic disease:** ↓ iron, normal/↑ ferritin, ↓ TIBC\n- **Iron overload:** ↑ ferritin, ↑ iron, ↑ % saturation\n\n**Reticulocyte Count:**\n- Normal: 0.5–1.5% (absolute 25,000–75,000/µL)\n- Elevated → bone marrow responding (hemolysis, blood loss)\n- Low → production problem (nutritional deficiency, marrow failure)\n\n**Hemolytic Anemia Markers:** ↑ LDH, ↑ indirect bilirubin, ↓ haptoglobin, ↑ reticulocytes, positive DAT (if autoimmune).",
  },
  {
    keywords: ["peripheral blood smear", "blood smear", "manual differential", "morphology", "schistocyte", "target cell", "spherocyte"],
    category: "Hematology",
    response:
      "**Peripheral Blood Smear Interpretation:**\n\n**RBC Morphology — Key Findings:**\n\n| Finding | Appearance | Associated Conditions |\n|---------|-----------|---------------------|\n| Schistocytes | Fragmented RBCs | DIC, TTP/HUS, mechanical valve hemolysis |\n| Spherocytes | Small, round, no central pallor | Hereditary spherocytosis, autoimmune hemolytic anemia |\n| Target cells | Bull's-eye pattern | Thalassemia, liver disease, hemoglobin C |\n| Sickle cells | Crescent-shaped | Sickle cell disease |\n| Teardrop cells | Drop-shaped | Myelofibrosis, myelophthisic anemia |\n| Rouleaux | Stacked coins | Multiple myeloma, inflammation |\n| Howell-Jolly bodies | Nuclear remnants | Asplenia, megaloblastic anemia |\n| Basophilic stippling | Blue granules in RBCs | Lead poisoning, thalassemia |\n\n**WBC Findings to Report:**\n- **Left shift** — increased bands/immature granulocytes (infection, sepsis)\n- **Atypical lymphocytes** — EBV (mono), CMV, viral infections\n- **Blasts** — acute leukemia (immediate hematology consult)\n- **Auer rods** — pathognomonic for AML\n\n**Platelet Assessment:** Confirm low counts on smear (rule out platelet clumping/pseudothrombocytopenia). Check feathered edge for large platelets or clumps.",
  },

  // ─── Clinical Chemistry ───────────────────────────────────────────────

  {
    keywords: ["liver function", "lft", "alt", "ast", "alp", "bilirubin", "albumin", "hepatic", "liver panel"],
    category: "Clinical Chemistry",
    response:
      "**Liver Function Tests (LFTs) Interpretation:**\n\n| Test | Reference Range | Significance |\n|------|----------------|-------------|\n| ALT (Alanine Aminotransferase) | 7–56 U/L | Most specific for hepatocellular injury |\n| AST (Aspartate Aminotransferase) | 10–40 U/L | Liver, cardiac, and muscle injury |\n| ALP (Alkaline Phosphatase) | 44–147 U/L | Cholestasis, bile duct obstruction, bone disease |\n| GGT (Gamma-Glutamyl Transferase) | 9–48 U/L | Confirms hepatic origin of elevated ALP |\n| Total Bilirubin | 0.1–1.2 mg/dL | Hemolysis (indirect ↑) vs. obstruction (direct ↑) |\n| Direct Bilirubin | 0.0–0.3 mg/dL | Conjugated; elevated in obstructive jaundice |\n| Albumin | 3.5–5.5 g/dL | Synthetic function; low in chronic liver disease |\n| Total Protein | 6.0–8.3 g/dL | Nutritional status and liver synthetic function |\n\n**Pattern Recognition:**\n- **Hepatocellular** — ALT/AST markedly ↑, ALP mildly ↑ (hepatitis, drug toxicity)\n- **Cholestatic** — ALP/GGT markedly ↑, ALT/AST mildly ↑ (obstruction, PBC)\n- **Infiltrative** — ALP ↑, other tests normal/mild ↑ (metastases, granulomas)\n- **AST:ALT ratio > 2:1** — suggests alcoholic liver disease\n- **Albumin < 3.0 g/dL + elevated INR** — impaired synthetic function (cirrhosis)",
  },
  {
    keywords: ["renal function", "kidney", "bun", "creatinine", "egfr", "gfr", "renal panel", "kidney function"],
    category: "Clinical Chemistry",
    response:
      "**Renal Function Panel:**\n\n| Test | Reference Range | Clinical Significance |\n|------|----------------|---------------------|\n| BUN (Blood Urea Nitrogen) | 7–20 mg/dL | Protein metabolism; elevated in dehydration, renal failure, GI bleed |\n| Creatinine | 0.7–1.3 mg/dL (M), 0.6–1.1 (F) | Muscle metabolism; most reliable marker of GFR |\n| eGFR | > 90 mL/min/1.73m² | Calculated from creatinine, age, sex; stages CKD |\n| BUN:Creatinine Ratio | 10:1–20:1 | > 20:1 = pre-renal (dehydration, CHF); < 10:1 = intrinsic renal |\n\n**CKD Staging by eGFR:**\n\n| Stage | eGFR (mL/min) | Description |\n|-------|---------------|------------|\n| 1 | ≥ 90 | Normal/high GFR with kidney damage |\n| 2 | 60–89 | Mildly decreased |\n| 3a | 45–59 | Mild-to-moderate decrease |\n| 3b | 30–44 | Moderate-to-severe decrease |\n| 4 | 15–29 | Severely decreased |\n| 5 | < 15 | Kidney failure (dialysis indicated) |\n\n**Cystatin C** is an alternative GFR marker less affected by muscle mass — useful in elderly, malnourished, or amputee patients.\n\n**Specimen:** SST or lithium heparin. Creatinine is stable up to 24h at room temperature.",
  },
  {
    keywords: ["lipid panel", "cholesterol", "ldl", "hdl", "triglycerides", "lipid profile", "cardiovascular risk"],
    category: "Clinical Chemistry",
    response:
      "**Lipid Panel Interpretation:**\n\n| Component | Desirable | Borderline | High Risk |\n|-----------|----------|-----------|----------|\n| Total Cholesterol | < 200 mg/dL | 200–239 | ≥ 240 |\n| LDL Cholesterol | < 100 mg/dL | 130–159 | ≥ 160 (≥ 190 very high) |\n| HDL Cholesterol | ≥ 60 mg/dL (protective) | 40–59 | < 40 (risk factor) |\n| Triglycerides | < 150 mg/dL | 150–199 | ≥ 200 (≥ 500 pancreatitis risk) |\n| Non-HDL Cholesterol | < 130 mg/dL | — | ≥ 160 |\n\n**Key Notes:**\n- **Fasting:** 9–12 hour fast recommended for accurate triglycerides and calculated LDL\n- **Friedewald Equation:** LDL = Total Cholesterol − HDL − (Triglycerides / 5) — **invalid if TG > 400 mg/dL**\n- **Direct LDL measurement** should be used when TG > 400 or non-fasting\n- **Specimen:** SST (gold top) or lithium heparin\n- **Interference:** Lipemia can affect multiple chemistry analytes\n\n**Cardiovascular Risk Assessment:** Consider LDL as primary target. ATP guidelines recommend statin therapy for LDL ≥ 190 or with ASCVD risk factors.",
  },
  {
    keywords: ["hba1c", "a1c", "glycated hemoglobin", "diabetes", "glucose monitoring", "diabetes management"],
    category: "Clinical Chemistry",
    response:
      "**HbA1c & Diabetes Monitoring:**\n\n**HbA1c Interpretation:**\n\n| HbA1c | Classification | Estimated Average Glucose |\n|-------|---------------|-------------------------|\n| < 5.7% | Normal | ~117 mg/dL |\n| 5.7–6.4% | Prediabetes | 117–137 mg/dL |\n| ≥ 6.5% | Diabetes mellitus | ≥ 140 mg/dL |\n| < 7.0% | Target for most diabetics | ~154 mg/dL |\n\n**What HbA1c Reflects:**\n- Glycated hemoglobin — reflects average blood glucose over **2–3 months**\n- Weighted toward the most recent 30 days\n\n**Conditions Affecting Accuracy:**\n- **Falsely low:** Hemolytic anemia, recent transfusion, chronic blood loss, hemoglobin variants (HbS, HbC, HbE)\n- **Falsely high:** Iron deficiency anemia, splenectomy, alcoholism, chronic kidney disease\n- Use **fructosamine** (reflects 2–3 week average) when HbA1c is unreliable\n\n**Specimen:** EDTA (lavender top) for most methods; stable up to 7 days at 2–8°C\n\n**Monitoring Frequency:** Every 3 months for patients not at goal; every 6 months for stable patients at target.",
  },
  {
    keywords: ["cardiac markers", "troponin", "bnp", "nt-probnp", "ck-mb", "myoglobin", "heart attack", "ami", "chest pain"],
    category: "Clinical Chemistry",
    response:
      "**Cardiac Biomarkers:**\n\n| Marker | Onset | Peak | Duration | Primary Use |\n|--------|-------|------|----------|------------|\n| High-sensitivity Troponin I/T | 1–3 hrs | 12–24 hrs | 7–14 days | Gold standard for AMI diagnosis |\n| CK-MB | 3–6 hrs | 12–24 hrs | 2–3 days | Reinfarction detection |\n| Myoglobin | 1–3 hrs | 6–9 hrs | 24 hrs | Early marker (low specificity) |\n| BNP | Hours | — | — | Heart failure diagnosis/monitoring |\n| NT-proBNP | Hours | — | — | Heart failure; longer half-life than BNP |\n\n**High-Sensitivity Troponin (hs-cTn):**\n- **99th percentile URL** is the diagnostic threshold (sex-specific cutoffs recommended)\n- **Serial testing:** Baseline + 1–3 hour delta for rule-in/rule-out algorithms\n- **Rise and/or fall pattern** distinguishes acute MI from chronic elevation\n- Elevated in: MI, myocarditis, PE, renal failure, sepsis, heart failure\n\n**BNP / NT-proBNP for Heart Failure:**\n- BNP < 100 pg/mL or NT-proBNP < 300 pg/mL → HF unlikely\n- Levels increase with age and renal impairment\n- Obese patients may have lower BNP levels\n\n**Specimen:** SST or lithium heparin (troponin); EDTA for BNP. STAT TAT < 60 minutes required.",
  },
  {
    keywords: ["electrolyte", "sodium", "potassium", "chloride", "magnesium", "phosphate", "calcium", "electrolyte disorder"],
    category: "Clinical Chemistry",
    response:
      "**Electrolyte Disorders — Quick Reference:**\n\n| Electrolyte | Low (Hypo-) | High (Hyper-) |\n|------------|------------|---------------|\n| **Sodium** (136–145 mEq/L) | < 135: confusion, seizures, cerebral edema | > 145: thirst, lethargy, hyperreflexia |\n| **Potassium** (3.5–5.0 mEq/L) | < 3.5: weakness, arrhythmias, U waves on ECG | > 5.0: peaked T waves, cardiac arrest risk |\n| **Calcium** (8.5–10.5 mg/dL) | < 8.5: tetany, Chvostek/Trousseau sign, prolonged QT | > 10.5: stones, bones, groans, psychiatric moans |\n| **Magnesium** (1.7–2.2 mg/dL) | < 1.7: tremor, arrhythmias, refractory hypokalemia | > 2.2: hyporeflexia, respiratory depression |\n| **Phosphate** (2.5–4.5 mg/dL) | < 2.5: muscle weakness, rhabdomyolysis | > 4.5: calcification, renal failure |\n\n**Lab Considerations:**\n- **Pseudohyperkalemia:** hemolysis, prolonged tourniquet, fist clenching, delayed separation — always correlate clinically\n- **Corrected calcium** = measured Ca + 0.8 × (4.0 − albumin) when albumin is low\n- **Ionized calcium** is more accurate than total calcium (not affected by albumin)\n- **Critical values** require immediate physician notification (K < 2.5 or > 6.5, Na < 120 or > 160, Ca < 6.0 or > 13.0)",
  },

  // ─── Microbiology ─────────────────────────────────────────────────────

  {
    keywords: ["blood culture", "bacteremia", "sepsis", "blood culture procedure", "bottle"],
    category: "Microbiology",
    response:
      "**Blood Culture Collection & Processing:**\n\n**Collection Procedure:**\n1. **Timing:** Collect before antibiotics when possible; 2 sets from 2 separate sites\n2. **Volume:** 20–30 mL per set (8–10 mL per bottle) — volume is the **most critical factor** for sensitivity\n3. **Skin prep:** Chlorhexidine/alcohol (preferred) or povidone-iodine; allow to dry completely\n4. **Inoculate** aerobic bottle first (if using butterfly), then anaerobic\n5. **Label** with collection time, site, and patient information\n\n**Processing:**\n- Incubation: Continuous monitoring system (BacT/ALERT, BACTEC) at 35–37°C\n- Standard incubation: **5 days** (extended to 14 days for endocarditis/fungal suspicion)\n- Positive signal → Gram stain + subculture → identification + susceptibility\n\n**Interpretation:**\n- **True positive (2/2 sets):** High probability of bacteremia\n- **Single positive:** May be contaminant (especially coagulase-negative staphylococci)\n- **Time to positivity < 12 hrs:** Suggests high organism burden\n- **Common contaminants:** CoNS, Corynebacterium, Propionibacterium, Bacillus (non-anthracis)\n\n**Critical Result:** Notify physician immediately for any positive blood culture. Report Gram stain within 1 hour.",
  },
  {
    keywords: ["urine culture", "urinalysis", "ua", "uti", "urine", "urinary tract infection", "urine microscopy"],
    category: "Microbiology",
    response:
      "**Urinalysis & Urine Culture:**\n\n**Urinalysis (UA) Components:**\n\n| Test | Normal | Abnormal Significance |\n|------|--------|-----------------------|\n| pH | 4.5–8.0 | Alkaline → UTI (Proteus); acidic → stones, metabolic acidosis |\n| Specific Gravity | 1.005–1.030 | Low → dilute (diabetes insipidus); high → dehydration |\n| Protein | Negative | Positive → kidney disease, preeclampsia |\n| Glucose | Negative | Positive → diabetes (renal threshold ~180 mg/dL) |\n| Ketones | Negative | Positive → DKA, starvation, low-carb diet |\n| Blood | Negative | Positive → infection, stones, malignancy |\n| Leukocyte Esterase | Negative | Positive → pyuria, suggests UTI |\n| Nitrite | Negative | Positive → Gram-negative bacteria (E. coli, Klebsiella) |\n\n**Urine Microscopy:** WBC > 5/HPF = pyuria; bacteria, casts (WBC casts → pyelonephritis), crystals\n\n**Urine Culture:**\n- **Specimen:** Clean-catch midstream or catheterized specimen\n- **Significant bacteriuria:** ≥ 10⁵ CFU/mL (symptomatic: ≥ 10³ CFU/mL may be significant)\n- **Mixed flora (≥ 3 organisms):** Likely contamination — request recollection\n- **Common uropathogens:** E. coli (75–95%), Klebsiella, Proteus, Enterococcus, S. saprophyticus",
  },
  {
    keywords: ["gram stain", "gram positive", "gram negative", "staining", "bacteria identification", "morphology"],
    category: "Microbiology",
    response:
      "**Gram Stain Interpretation:**\n\n**Procedure:**\n1. **Crystal violet** (primary stain, 1 min) → all bacteria stain purple\n2. **Iodine mordant** (1 min) → fixes crystal violet\n3. **Decolorizer** (alcohol/acetone, 10–30 sec) → removes stain from Gram-negatives\n4. **Safranin** (counterstain, 1 min) → Gram-negatives stain pink/red\n\n**Common Morphologies & Organisms:**\n\n| Gram Stain | Morphology | Common Organisms |\n|------------|-----------|------------------|\n| Gram-positive cocci in clusters | Clusters | Staphylococcus aureus, CoNS |\n| Gram-positive cocci in chains | Chains/pairs | Streptococcus, Enterococcus |\n| Gram-positive rods | Large rods | Clostridium, Bacillus, Listeria |\n| Gram-negative rods | Rods | E. coli, Klebsiella, Pseudomonas |\n| Gram-negative diplococci | Kidney-bean pairs | Neisseria (meningitidis, gonorrhoeae) |\n| Gram-negative coccobacilli | Small rods | Haemophilus influenzae |\n\n**Quality Assessment:**\n- Sputum: Murray-Washington score — grade 5 (> 25 WBCs, < 10 epithelial cells/LPF) is acceptable\n- Report WBCs, epithelial cells, organisms per field, and morphology\n- Gram stain results are **preliminary** — confirm with culture and biochemical/molecular ID",
  },
  {
    keywords: ["antibiotic susceptibility", "sensitivity", "mic", "abst", "ast susceptibility", "kirby bauer", "breakpoint", "resistance"],
    category: "Microbiology",
    response:
      "**Antibiotic Susceptibility Testing (AST):**\n\n**Methods:**\n- **Disk diffusion (Kirby-Bauer):** Antibiotic disks on agar; measure zone of inhibition\n- **Broth microdilution:** Gold standard for MIC determination\n- **Automated systems:** VITEK 2, MicroScan, Phoenix — rapid ID + AST\n- **E-test:** Gradient strip for MIC on agar\n\n**Interpretation (CLSI/EUCAST breakpoints):**\n- **S (Susceptible):** Organism inhibited at standard dosing\n- **I (Intermediate):** May respond at higher doses or concentrated body sites\n- **R (Resistant):** Treatment likely to fail\n- **SDD (Susceptible-Dose Dependent):** Requires increased dose/frequency\n\n**Key Resistance Patterns to Detect:**\n- **MRSA** — mecA-mediated; resistant to all beta-lactams (use vancomycin, daptomycin, linezolid)\n- **ESBL** — Extended-spectrum beta-lactamases (E. coli, Klebsiella); use carbapenems\n- **CRE** — Carbapenem-resistant Enterobacterales; limited options (ceftazidime-avibactam, polymyxins)\n- **VRE** — Vancomycin-resistant Enterococcus; use linezolid, daptomycin\n\n**Reporting:** Always follow lab antibiogram guidelines. Cascade reporting — report narrow-spectrum agents first, broadening only if resistant.",
  },

  // ─── Immunology & Serology ────────────────────────────────────────────

  {
    keywords: ["ana", "autoimmune", "anti-dsdna", "lupus", "autoantibody", "antibody panel", "connective tissue"],
    category: "Immunology",
    response:
      "**Autoimmune Antibody Testing:**\n\n**ANA (Antinuclear Antibody):**\n- **Method:** Indirect immunofluorescence (IIF) on HEp-2 cells is the gold standard\n- **Positive titer:** ≥ 1:80 is generally significant (lab-specific cutoffs vary)\n- **ANA patterns & associations:**\n\n| Pattern | Associated Conditions |\n|---------|---------------------|\n| Homogeneous | SLE, drug-induced lupus |\n| Speckled | Mixed connective tissue disease, Sjögren's, SLE |\n| Nucleolar | Scleroderma (systemic sclerosis) |\n| Centromere | Limited scleroderma (CREST syndrome) |\n| Peripheral/rim | SLE (correlates with anti-dsDNA) |\n\n**Specific Autoantibodies:**\n- **Anti-dsDNA** — Highly specific for SLE; correlates with disease activity and nephritis\n- **Anti-Smith** — Most specific for SLE (low sensitivity)\n- **Anti-SSA/Ro, Anti-SSB/La** — Sjögren's, neonatal lupus\n- **Anti-Scl-70 (topoisomerase I)** — Diffuse scleroderma\n- **Anti-Jo-1** — Polymyositis/dermatomyositis\n- **Anti-CCP** — Highly specific for rheumatoid arthritis\n\n**Note:** Positive ANA alone is not diagnostic — 15–20% of healthy individuals are ANA-positive. Always correlate with clinical findings.",
  },
  {
    keywords: ["hepatitis", "hep b", "hep c", "hbsag", "anti-hbs", "hepatitis markers", "hep a", "hepatitis panel"],
    category: "Serology",
    response:
      "**Hepatitis Serological Markers Interpretation:**\n\n**Hepatitis B Panel:**\n\n| Marker | Acute Infection | Chronic Infection | Immune (Vaccine) | Immune (Natural) |\n|--------|----------------|------------------|-----------------|------------------|\n| HBsAg | + | + | − | − |\n| Anti-HBs | − | − | + | + |\n| Anti-HBc IgM | + | − | − | − |\n| Anti-HBc Total | + | + | − | + |\n| HBeAg | + (early) | +/− | − | − |\n| HBV DNA | + | + | − | − |\n\n**Hepatitis C:**\n- **Anti-HCV** (screening) → if positive → **HCV RNA** (confirmatory, viral load)\n- Anti-HCV can remain positive after cure — RNA determines active infection\n- Genotyping guides treatment selection\n\n**Hepatitis A:**\n- **Anti-HAV IgM** — Acute infection\n- **Anti-HAV Total** — Immunity (past infection or vaccination)\n\n**Key Clinical Notes:**\n- \"Window period\" in Hep B: HBsAg cleared, anti-HBs not yet detectable — only anti-HBc IgM is positive\n- HBsAg present > 6 months = chronic hepatitis B\n- Isolated anti-HBc may indicate: window period, resolved infection with waned anti-HBs, or false positive",
  },
  {
    keywords: ["hiv", "hiv test", "hiv algorithm", "western blot", "hiv screening", "hiv confirmatory", "cd4"],
    category: "Serology",
    response:
      "**HIV Testing Algorithm (CDC/APHL Recommended):**\n\n**Step 1:** 4th-generation Ag/Ab combination immunoassay (detects HIV-1/2 antibodies + p24 antigen)\n- **Negative** → Report as negative (no further testing)\n- **Positive** → Proceed to Step 2\n\n**Step 2:** HIV-1/HIV-2 antibody differentiation immunoassay\n- **HIV-1 positive** → Report HIV-1 infection\n- **HIV-2 positive** → Report HIV-2 infection\n- **Indeterminate/Negative** → Proceed to Step 3\n\n**Step 3:** HIV-1 NAT (Nucleic Acid Test / RNA)\n- **Positive** → Acute HIV-1 infection (antibodies not yet formed)\n- **Negative** → Negative for HIV-1; consider false positive from Step 1\n\n**Window Periods:**\n- 4th-gen Ag/Ab: ~2–4 weeks (detects p24 antigen earliest)\n- Antibody-only tests: 3–12 weeks\n- NAT: ~10–14 days\n\n**Monitoring Established HIV:**\n- **CD4 count** — Immune status (< 200 = AIDS-defining)\n- **HIV viral load (RNA)** — Treatment efficacy (goal: undetectable < 20 copies/mL)\n\n**Specimen:** Serum or plasma (SST or EDTA). Rapid tests use finger-stick whole blood.",
  },
  {
    keywords: ["thyroid", "tsh", "t3", "t4", "free t4", "thyroid function", "hypothyroid", "hyperthyroid"],
    category: "Immunology",
    response:
      "**Thyroid Function Tests:**\n\n| Test | Reference Range | Clinical Use |\n|------|----------------|-------------|\n| TSH | 0.4–4.0 mIU/L | First-line screening; most sensitive indicator |\n| Free T4 | 0.8–1.8 ng/dL | Active thyroid hormone level |\n| Free T3 | 2.3–4.2 pg/mL | Useful in T3 thyrotoxicosis |\n| Total T4 | 5.0–12.0 µg/dL | Affected by binding proteins (less preferred) |\n\n**Interpretation Patterns:**\n\n| TSH | Free T4 | Diagnosis |\n|-----|---------|----------|\n| ↑ High | ↓ Low | Primary hypothyroidism (Hashimoto's, post-surgical) |\n| ↓ Low | ↑ High | Primary hyperthyroidism (Graves', toxic nodule) |\n| ↑ High | Normal | Subclinical hypothyroidism |\n| ↓ Low | Normal | Subclinical hyperthyroidism |\n| ↓ Low | ↓ Low | Central (pituitary/hypothalamic) hypothyroidism |\n\n**Thyroid Antibodies:**\n- **Anti-TPO** — Hashimoto's thyroiditis (most common cause of hypothyroidism)\n- **Anti-thyroglobulin** — Hashimoto's, thyroid cancer monitoring\n- **TSH receptor antibodies (TRAb)** — Graves' disease\n\n**Specimen:** SST or lithium heparin. TSH is best drawn in the morning (diurnal variation). Biotin supplements can interfere with immunoassays — discontinue 48–72 hours before testing.",
  },

  // ─── Pre-Analytical ───────────────────────────────────────────────────

  {
    keywords: ["fasting", "patient preparation", "medication effect", "drug interference", "pre-analytical", "patient prep"],
    category: "Pre-Analytical",
    response:
      "**Patient Preparation Requirements:**\n\n**Fasting Requirements:**\n\n| Test | Fasting Duration | Notes |\n|------|-----------------|-------|\n| Lipid Panel | 9–12 hours | Water permitted; affects triglycerides and calculated LDL |\n| Glucose (fasting) | 8–12 hours | Water only; no gum, mints, or smoking |\n| Iron/TIBC | 12 hours preferred | Diurnal variation — draw in the morning |\n| GGT | 24 hours alcohol-free | Alcohol elevates GGT |\n| Cortisol (AM) | N/A | Draw at 8 AM (peak); patient should not be stressed |\n\n**Medication Considerations:**\n- **Biotin** — Interferes with streptavidin-biotin immunoassays (TSH, troponin, ferritin); discontinue 48–72 hrs\n- **Heparin therapy** — Affects aPTT, anti-Xa assays; note on requisition\n- **Warfarin** — Prolongs PT/INR; draw before daily dose\n- **ACE inhibitors** — Can affect renin/aldosterone testing\n- **Proton pump inhibitors** — Can cause false-positive chromogranin A\n\n**Timing Considerations:**\n- **Cortisol:** AM (8:00) specimen for baseline\n- **Trough drug levels:** Draw just before next scheduled dose\n- **Peak drug levels:** Draw per drug-specific timing (e.g., vancomycin 1–2 hrs post-infusion)\n- **PSA:** Avoid rectal exam, vigorous cycling, or ejaculation 48 hrs prior",
  },
  {
    keywords: ["specimen transport", "transport temperature", "cold chain", "shipping", "specimen stability"],
    category: "Pre-Analytical",
    response:
      "**Specimen Transport Requirements:**\n\n| Specimen Type | Temperature | Time Limit | Special Handling |\n|--------------|-------------|-----------|------------------|\n| Routine chemistry (serum) | Room temp or 2–8°C | Separate within 2 hrs | Centrifuge within 30 min for some analytes |\n| CBC / Hematology | Room temp | 24 hrs (automated), 4 hrs (smear) | Do not refrigerate (platelet clumping) |\n| Coagulation (citrate) | Room temp | 4 hrs (routine), 1 hr (aPTT on heparin) | Do not refrigerate; activates cold-dependent factors |\n| Blood gases (ABG) | Ice slurry | 30 minutes | Anaerobic transport; remove air bubbles |\n| Blood cultures | Room temp | Immediately to incubator | Never refrigerate; delays organism detection |\n| CSF | Room temp | Immediately | Cell counts change rapidly; stat processing required |\n| Ammonia | Ice | 15 minutes | EDTA tube on ice; separate plasma immediately |\n| Urine routine | Room temp or 2–8°C | 2 hrs (room temp) | Refrigerate if delay; preservative for 24-hr collections |\n| Lactic acid | Ice | 15 minutes | Fluoride/oxalate tube; glycolysis increases lactate rapidly |\n\n**General Rules:**\n- Protect from light: bilirubin, porphyrins, vitamin B12, folate\n- Maintain cold chain: document temperature at each transfer point\n- Use pneumatic tube system cautiously — may cause hemolysis for fragile specimens",
  },
  {
    keywords: ["hemolysis", "lipemia", "icterus", "interference", "serum indices", "hil", "specimen quality"],
    category: "Pre-Analytical",
    response:
      "**Hemolysis, Lipemia & Icterus (HIL) Interference:**\n\n**Hemolysis (H Index):**\n- Caused by: difficult draw, small-gauge needle, vigorous mixing, pneumatic tube, improper centrifugation\n- **Falsely elevated:** Potassium, LDH, AST, iron, phosphate, magnesium\n- **Falsely decreased:** Insulin, haptoglobin\n- **Detection:** Serum/plasma appears pink to red; measured spectrophotometrically\n\n**Lipemia (L Index):**\n- Caused by: non-fasting specimen, IV lipid infusion, hypertriglyceridemia\n- **Interference:** Turbidity scatters light → affects spectrophotometric assays\n- **Affected tests:** Bilirubin, hemoglobin, many chemistry analytes\n- **Mitigation:** Ultracentrifugation, lipid-clearing agents, or dilution methods\n\n**Icterus (I Index):**\n- Caused by: elevated bilirubin (liver disease, hemolysis, neonatal jaundice)\n- **Interference:** Yellow color absorbs at ~450–460 nm\n- **Affected tests:** Cholesterol, creatinine (Jaffé method), uric acid, albumin (BCG method)\n\n**Lab Response to HIL:**\n1. Automated analyzers detect and report H/I/L indices\n2. Check manufacturer-specific interference thresholds per analyte\n3. If above threshold → flag result, add comment, or request recollection\n4. Document interference and action taken in LIMS",
  },

  // ─── Lab Management ───────────────────────────────────────────────────

  {
    keywords: ["proficiency testing", "pt program", "external quality", "eqa", "peer comparison", "cap survey"],
    category: "Lab Management",
    response:
      "**Proficiency Testing (PT) / External Quality Assessment:**\n\n**What is PT?**\nBlinded samples sent by an external agency (CAP, AAFP, API) to evaluate laboratory testing accuracy against peer labs.\n\n**Requirements:**\n- **CLIA:** Mandatory for each regulated analyte; minimum 3 testing events/year with 5 challenges each\n- **CAP:** Required for accreditation; additional educational surveys available\n- PT samples must be tested in the **same manner** as patient specimens (same personnel, methods, instruments)\n\n**Acceptable Performance (CLIA criteria examples):**\n\n| Analyte | Acceptable Range |\n|---------|----------------|\n| Glucose | Target ± 6 mg/dL or ± 10% |\n| Potassium | Target ± 0.5 mEq/L |\n| Hemoglobin | Target ± 7% |\n| HbA1c | Target ± 6% |\n| Cholesterol | Target ± 10% |\n| TSH | Target ± 3 SD |\n\n**Failure Response:**\n1. Investigate root cause immediately\n2. Document corrective action\n3. Repeat testing if possible\n4. Two consecutive failures or 2/3 events → **unsuccessful** → lab must cease testing and demonstrate corrective action before resuming\n\n**Important:** PT referral to another lab, selective testing, or special handling is **prohibited** and constitutes fraud under CLIA.",
  },
  {
    keywords: ["delta check", "critical delta", "patient comparison", "previous result", "autoverification"],
    category: "Lab Management",
    response:
      "**Delta Checks (Patient Result Comparison):**\n\n**Purpose:** Compare current result with patient's previous result to detect:\n- Specimen mix-up / wrong patient\n- Acute clinical changes\n- Pre-analytical errors\n- Instrument malfunction\n\n**Common Delta Check Parameters:**\n\n| Analyte | Typical Delta Limit | Timeframe |\n|---------|--------------------|-----------|\n| Hemoglobin | ± 3.0 g/dL | 3 days |\n| MCV | ± 5.0 fL | 3 days |\n| Sodium | ± 10 mEq/L | 3 days |\n| Potassium | ± 1.5 mEq/L | 3 days |\n| Creatinine | ± 50% | 3 days |\n| Calcium | ± 2.0 mg/dL | 3 days |\n| Blood type | Any discrepancy | Lifetime |\n\n**When Delta Fails:**\n1. Hold results for review\n2. Check patient identification and specimen integrity\n3. Verify no specimen mix-up (compare other analytes)\n4. Check for clinical explanation (recent transfusion, surgery, new medication)\n5. Repeat testing if needed; contact ordering provider if discrepancy unresolved\n\n**Autoverification:** Results within delta limits and reference range can be automatically verified and released by the LIS. Failed delta checks require manual review before release.",
  },
  {
    keywords: ["turnaround time", "tat", "stat", "result delivery", "tat management", "report time"],
    category: "Lab Management",
    response:
      "**Turnaround Time (TAT) Management:**\n\n**TAT Definitions:**\n- **Ordered-to-collected:** Time from order placement to specimen collection\n- **Collected-to-received:** Specimen transport time\n- **Received-to-resulted:** Lab processing time (most commonly measured)\n- **Total TAT:** Order to result available to provider\n\n**Typical TAT Targets:**\n\n| Priority | Chemistry | Hematology | Blood Bank | Microbiology |\n|----------|----------|-----------|------------|-------------|\n| STAT | < 30–60 min | < 30 min | < 60 min | Gram stain < 1 hr |\n| Routine | < 2–4 hrs | < 2 hrs | < 4 hrs (type & screen) | Culture prelim 24 hrs |\n| Reference lab | 1–7 days | 1–3 days | — | Susceptibilities 48–72 hrs |\n\n**TAT Monitoring Best Practices:**\n- Define start/stop points consistently\n- Track at the 90th percentile (not mean) to capture outliers\n- Set up real-time alerts for TAT breaches\n- Identify bottlenecks: specimen collection, transport, centrifugation, batching, verification\n\n**Improvement Strategies:**\n- Pneumatic tube systems for transport\n- Pre-analytical automation (track systems, centrifuge-aliquot lines)\n- Autoverification rules for routine results\n- STAT specimen fast-track processing\n- SmartLab Pro dashboards track TAT in real time with trend analysis",
  },
  {
    keywords: ["lis", "lab information system", "workflow", "middleware", "interface", "order entry", "result entry"],
    category: "Lab Management",
    response:
      "**Lab Information System (LIS) Workflows:**\n\n**Core LIS Functions:**\n1. **Order Management** — Receive orders from EHR/HIS via HL7/FHIR; manual order entry\n2. **Specimen Tracking** — Barcode-based accessioning, routing, and location tracking\n3. **Worklist Generation** — Auto-assign specimens to instruments/workstations\n4. **Result Entry** — Manual entry or bidirectional instrument interface (auto-download)\n5. **Result Validation** — Delta checks, critical value flags, reference range comparison\n6. **Autoverification** — Rules-based automatic release of normal results\n7. **Report Generation** — Final/preliminary/corrected reports with electronic signatures\n8. **Result Delivery** — HL7/FHIR transmission to EHR; print/fax as needed\n\n**Middleware Role:**\n- Sits between analyzers and LIS\n- Manages reflex testing rules, auto-dilutions, reruns\n- Quality rule engine (auto-repeat, delta checks before LIS)\n- Sample routing and load balancing across multiple analyzers\n\n**Key LIS Reports for Management:**\n- TAT compliance reports\n- Test volume and utilization statistics\n- QC summary and trend reports\n- Workload and staffing analysis\n- Revenue and billing reports\n\n**SmartLab Pro** serves as a modern, cloud-ready LIS with full FHIR integration, real-time dashboards, and comprehensive audit trails.",
  },
  {
    keywords: ["chain of custody", "forensic", "legal specimen", "drug testing", "toxicology", "workplace drug"],
    category: "Lab Management",
    response:
      "**Chain of Custody (CoC) for Forensic/Legal Specimens:**\n\n**Purpose:** Maintain documented, unbroken tracking of specimen from collection to final disposition to ensure legal defensibility.\n\n**Federal Workplace Drug Testing (SAMHSA/DOT):**\n- Uses federal **Custody and Control Form (CCF)**\n- Specimen: Urine (split specimen — Bottle A and Bottle B)\n- Donor provides specimen under controlled conditions (temperature check 90–100°F within 4 min)\n\n**Chain of Custody Procedure:**\n1. **Collector** identifies donor with photo ID\n2. Donor provides specimen in secure collection site\n3. Temperature verified and recorded within 4 minutes\n4. Specimen sealed with tamper-evident tape **in donor's presence**\n5. Donor initials the seal and verifies information on CCF\n6. Each person handling specimen **signs, dates, and records time** of transfer\n7. Specimen stored in secure, limited-access area\n8. All transfers documented until analysis and disposal\n\n**Testing Protocol:**\n- **Initial screen:** Immunoassay (cutoff-based)\n- **Confirmation:** GC-MS or LC-MS/MS (gold standard for legal results)\n- **Bottle B** retained for re-testing if donor disputes result\n\n**Critical:** Any break in chain of custody can invalidate results in legal proceedings. SmartLab Pro's specimen tracking module provides full CoC documentation with electronic signatures.",
  },
  {
    keywords: ["transfusion", "blood product", "rbc transfusion", "platelet transfusion", "ffp", "cryoprecipitate", "massive transfusion"],
    category: "Blood Banking",
    response:
      "**Transfusion Medicine Basics:**\n\n**Blood Products & Indications:**\n\n| Product | Storage | Shelf Life | Indications |\n|---------|---------|-----------|------------|\n| Packed RBCs | 1–6°C | 42 days (CPDA-1) | Hgb < 7 g/dL (symptomatic anemia) |\n| Platelets | 20–24°C (agitation) | 5 days | < 10K (prophylactic), < 50K (bleeding/procedures) |\n| FFP (Fresh Frozen Plasma) | ≤ −18°C | 1 year | Coagulopathy, TTP, warfarin reversal |\n| Cryoprecipitate | ≤ −18°C | 1 year | Fibrinogen < 100 mg/dL, DIC, vWD |\n\n**Pre-Transfusion Testing:**\n1. ABO/Rh typing (current specimen required within 3 days)\n2. Antibody screen\n3. Crossmatch (electronic or serologic)\n\n**Transfusion Reactions — Recognition & Response:**\n\n| Reaction | Signs | Action |\n|----------|-------|---------|\n| Acute hemolytic | Fever, flank pain, hemoglobinuria, DIC | Stop immediately; fluids, send samples for DAT |\n| Febrile non-hemolytic | Fever, chills (no hemolysis) | Stop; antipyretics; rule out hemolytic |\n| Allergic | Urticaria, itching | Slow/stop; antihistamines |\n| TRALI | Respiratory distress within 6 hrs | Stop; supportive O₂; no diuretics |\n| TACO | Volume overload, pulmonary edema | Stop; diuretics; upright position |\n\n**Massive Transfusion Protocol:** Typically 1:1:1 ratio of RBCs:FFP:Platelets. Monitor for hypocalcemia (citrate toxicity), hypothermia, and hyperkalemia.",
  },
];

function normalizeQuery(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
}

function scoreEntry(query: string, entry: KnowledgeEntry): number {
  const normalized = normalizeQuery(query);
  const words = normalized.split(/\s+/);
  let score = 0;

  for (const keyword of entry.keywords) {
    if (normalized.includes(keyword)) {
      score += 3;
    }
    for (const word of words) {
      if (keyword.includes(word) || word.includes(keyword)) {
        score += 1;
      }
    }
  }

  return score;
}

function generateResponse(query: string): string {
  const scored = KNOWLEDGE_BASE.map((entry) => ({
    entry,
    score: scoreEntry(query, entry),
  }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return "I'm SmartLab Pro's AI assistant, specialized in laboratory procedures, quality control, compliance, and system navigation. I can help with:\n\n- **Sample collection** procedures and tube selection\n- **Quality control** — Westgard rules, calibration, troubleshooting\n- **Reference ranges** and critical values\n- **Compliance** — CLIA, CAP, ISO 15189 requirements\n- **Test panels** — CBC, CMP, BMP details\n- **Instrument troubleshooting** and maintenance\n- **FHIR/HL7 integration** guidance\n- **Lab safety** protocols\n- **SmartLab Pro** navigation and features\n\nTry asking something like *\"What is the order of draw?\"* or *\"How do I handle a QC failure?\"*";
  }

  const best = scored[0].entry;

  if (scored.length > 1 && scored[1].score > scored[0].score * 0.6) {
    return `${best.response}\n\n---\n*Related: I also have information about **${scored[1].entry.category}**. Ask me for more details!*`;
  }

  return best.response;
}

const conversations = new Map<string, ChatMessage[]>();

export function chatWithAssistant(
  sessionId: string,
  userMessage: string,
): { messages: ChatMessage[]; latestReply: ChatMessage } {
  if (!conversations.has(sessionId)) {
    conversations.set(sessionId, []);
  }

  const history = conversations.get(sessionId)!;

  const userMsg: ChatMessage = {
    id: crypto.randomUUID(),
    role: "user",
    content: userMessage,
    timestamp: new Date().toISOString(),
  };
  history.push(userMsg);

  const replyContent = generateResponse(userMessage);
  const assistantMsg: ChatMessage = {
    id: crypto.randomUUID(),
    role: "assistant",
    content: replyContent,
    timestamp: new Date().toISOString(),
  };
  history.push(assistantMsg);

  if (history.length > 100) {
    history.splice(0, history.length - 100);
  }

  return { messages: history, latestReply: assistantMsg };
}

export function getChatHistory(sessionId: string): ChatMessage[] {
  return conversations.get(sessionId) ?? [];
}

export function clearChatHistory(sessionId: string): void {
  conversations.delete(sessionId);
}
