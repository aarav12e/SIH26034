# ⚖️ NirikshanAI — Legal Data & Statutory Ingestion Layer

Authoritative legal data ingestion, normalization, and statutory rule catalog for **NirikshanAI** (AI-powered Legal Metrology compliance and inspection platform).

---

## 1. Purpose

The `legal-data/` repository is the authoritative source-of-truth for all statutory rules, acts, and official gazetted amendments evaluated by the NirikshanAI compliance engine.

It establishes a deterministic legal knowledge pipeline ensuring that:
- Every rule is directly traceable to an official statutory gazette or notification.
- No legal requirements are hallucinated or generated autonomously by an LLM.
- Historical amendments and effective dates are versioned for accurate temporal compliance checks.

---

## 2. Folder Structure

```
legal-data/
│
├── raw/                               # Authoritative government source documents (PDFs)
│   ├── act/                           # The Legal Metrology Act, 2009 (Act No. 1 of 2010)
│   ├── rules/                         # Legal Metrology (Packaged Commodities) Rules, 2011
│   └── amendments/                    # Official DCA Gazetted Amendment notifications
│
├── processed/                         # Structured, machine-readable JSON rule catalogs
│   ├── legal_documents.json           # Catalog of authoritative source documents
│   ├── legal_rules.json               # Deterministic rule catalog with statutory logic
│   ├── rule_versions.json             # Version history and amendment timelines
│   └── rule_applicability.json        # Category conditions and statutory exemptions
│
├── ingestion/                         # Python CLI ingestion and verification tooling
│   ├── extract_rules.py               # PDF text, page count & SHA-256 provenance extractor
│   ├── normalize_rules.py             # ISO-date, whitespace and metadata normalizer
│   └── validate_rules.py              # Strict schema, foreign key & temporal integrity validator
│
└── README.md                          # Comprehensive architecture and workflow guide
```

---

## 3. Official Source

The primary government source for all documents in this repository is:

🏛️ **Department of Consumer Affairs (DCA), Government of India**  
🔗 **[https://consumeraffairs.gov.in/pages/legal-metrology-act](https://consumeraffairs.gov.in/pages/legal-metrology-act)**

Core statutory corpus:
1. **The Legal Metrology Act, 2009** (Act No. 1 of 2010)
2. **Legal Metrology (Packaged Commodities) Rules, 2011** (GSR 202(E))
3. **Legal Metrology (Packaged Commodities) Amendment Rules, 2017** (GSR 629(E))
4. **Legal Metrology (Packaged Commodities) (Second Amendment) Rules, 2021** (GSR 779(E)) — *Unit Sale Price (USP) Mandate*

---

## 4. What Belongs in Each Folder

- **`legal-data/raw/`**: ONLY official statutory government PDF documents downloaded from `consumeraffairs.gov.in` or the Gazette of India.
  - ❌ *Never place product images, Cloudinary assets, test pictures, or inspection reports here.*
- **`legal-data/processed/`**: ONLY version-controlled, human-verified structured JSON catalogs conforming to the validation schemas.
- **`legal-data/ingestion/`**: ONLY deterministic Python extraction, normalization, and validation scripts.

---

## 5. Intended Legal Document Workflow

```
       OFFICIAL DCA SOURCE (consumeraffairs.gov.in)
                           ↓
             Download official Gazette PDF
                           ↓
                   legal-data/raw/
                           ↓
               extract_rules.py (CLI)
                           ↓
             Normalize extracted text (CLI)
                           ↓
            Human / Legal Officer Verification
                           ↓
                 legal-data/processed/
                           ↓
               validate_rules.py (CLI)
                           ↓
         Seed approved rules into Neon PostgreSQL
                           ↓
             FastAPI Compliance Rule Engine
```

> [!IMPORTANT]
> The live application **never** parses raw PDF files during a product scan. The runtime compliance engine evaluates scans strictly against the approved, machine-readable rules stored in the database.

---

## 6. How to Add a New Statutory Amendment

When the Department of Consumer Affairs publishes a new Gazette notification or amendment:

1. **Download the PDF**:
   Save the official PDF into `legal-data/raw/amendments/` (e.g. `lmpc_amendment_2024.pdf`).

2. **Run Text Extraction**:
   ```bash
   python legal-data/ingestion/extract_rules.py --file legal-data/raw/amendments/lmpc_amendment_2024.pdf
   ```
   This extracts text, page count, and computes the SHA-256 hash.

3. **Register Document in `processed/legal_documents.json`**:
   Add the document entry with official gazette notification number, publication date, and effective date.

4. **Add or Update Rules in `processed/legal_rules.json`**:
   Encode the statutory requirement with precise section references and verification status `human_verified`.

5. **Record Version in `processed/rule_versions.json`**:
   Add a version entry pointing to the new `source_document_id` with `effective_from` matching the gazette.

6. **Normalize and Validate**:
   ```bash
   python legal-data/ingestion/normalize_rules.py
   python legal-data/ingestion/validate_rules.py
   ```

---

## 7. CLI Tooling Reference

### 🔍 Extract Rules Tool (`extract_rules.py`)
Scans all PDF documents across `raw/` and produces structured text extraction metadata with SHA-256 provenance hashes:

```bash
# Scan all raw folders
python legal-data/ingestion/extract_rules.py

# Extract a single document
python legal-data/ingestion/extract_rules.py --file legal-data/raw/rules/legal_metrology_packaged_commodities_rules_2011.pdf

# Dry-run check without writing extraction output
python legal-data/ingestion/extract_rules.py --dry-run
```

---

### 🧹 Normalize Rules Tool (`normalize_rules.py`)
Cleans whitespace, standardizes ISO-8601 dates (`YYYY-MM-DD`), normalizes rule codes, and formats JSON files for review:

```bash
python legal-data/ingestion/normalize_rules.py
```

---

### ✅ Validate Rules Tool (`validate_rules.py`)
Performs rigorous structural, relational, and temporal integrity verification:
- **A.** JSON syntax validity
- **B.** Mandatory field presence
- **C.** ISO-8601 calendar date correctness
- **D.** Allowed enum values (categories, severities, verification statuses)
- **E.** Unique rule IDs and rule codes
- **F.** No conflicting active versions for the same rule
- **G.** Foreign key integrity (`source_document_id`, `legal_rule_id`, `rule_id`)
- **H.** Temporal validity (`effective_from <= effective_to`)
- **I.** Mandatory source documentation for all approved rules

```bash
python legal-data/ingestion/validate_rules.py
```
*Returns exit code `0` on PASS, and non-zero on ERROR.*

---

## 8. Rule Versioning & Effective Date Handling

Statutory compliance rules evolve through legislative amendments. The platform supports **temporal rule evaluation**:

- Every rule in `legal_rules.json` and `rule_versions.json` defines `effective_from` and `effective_to`.
- When an inspection is conducted for a commodity manufactured in **March 2021**, the engine evaluates the rule version active on that specific date.
- When inspecting a commodity manufactured in **January 2023**, the engine applies post-2022 amendments (such as mandatory Unit Sale Price under GSR 779(E)).

---

## 9. Neon PostgreSQL Database Seeding

The JSON schemas in `legal-data/processed/` map 1-to-1 with the database models in `backend/app/models.py`:
- `legal_documents.json` ➔ `legal_documents` table
- `legal_rules.json` ➔ `rules` table
- `rule_versions.json` ➔ `rule_versions` table
- `rule_applicability.json` ➔ `rule_applicability` table

To seed or update rules from `legal-data/processed/` into Neon PostgreSQL:
```bash
python backend/app/rules/seed_rules.py
```

---

## 10. ⚠️ Crucial Legal Safety Warning

> [!CAUTION]
> **DO NOT TREAT LLM OUTPUT AS AUTHORITATIVE LEGAL RULES.**  
> Large Language Models (LLMs) may only assist in OCR transcription or preliminary text extraction. An LLM must NEVER autonomously generate or activate binding legal rules. All rules governing legal enforcement must be sourced from official gazette notifications and verified by an authorized Legal Metrology Officer.
