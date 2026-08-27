# NirikshanAI — REST API Reference

All protected endpoints require `Authorization: Bearer <JWT_TOKEN>` in header.

## 1. Authentication (`/auth`)
- `POST /auth/login` — Sign in with email & password. Returns JWT token and User object.
- `POST /auth/register` — Create new user (admin only).
- `GET /auth/me` — Returns current authenticated user.

## 2. Inspections (`/inspections`)
- `POST /inspections` — Create new inspection session (returns inspection number `LMI-YYYYMM-XXXXXX`).
- `GET /inspections` — List inspections with optional `search`, `status`, `outcome` filters.
- `GET /inspections/{id}` — Get complete inspection details (images, declarations, violations, outcome).
- `POST /inspections/{id}/images` — Multipart upload product surface evidence image.
- `POST /inspections/{id}/analyze` — Run quality check, OCR, extraction, and rule evaluation.
- `PATCH /inspections/declarations/{declaration_id}` — Officer manual correction of extracted field.
- `POST /inspections/{id}/recalculate` — Re-evaluate rules after human correction without rerunning OCR.
- `POST /inspections/{id}/finalize` — Lock and finalize inspection audit record.

## 3. Products (`/products`)
- `GET /products` — Fuzzy search products by name, barcode, or manufacturer.
- `GET /products/by-barcode/{barcode}` — Exact barcode lookup.
- `GET /products/{id}` — Single product record.
- `GET /products/{id}/inspections` — Historical inspection records for a product.

## 4. Violations (`/violations`)
- `GET /violations` — Filter violations by result (`fail`, `pass`, `inconclusive`) and review status.
- `GET /violations/summary` — Aggregated infraction counts.
- `PATCH /violations/{id}/review` — Mark violation reviewed / acknowledged.

## 5. Reports (`/reports`)
- `GET /reports` — Search and list generated inspection reports.
- `GET /reports/{id}/pdf` — Download PDF compliance report.
- `GET /reports/{id}/docx` — Download editable Word (.docx) compliance report.

## 6. Dashboard & Analytics (`/dashboard`)
- `GET /dashboard/stats` — Live summary counts (total, compliant, non-compliant, partial, inconclusive, pending review).
- `GET /dashboard/enforcement-activity` — Enforcement timeline, top infraction breakdown.
- `GET /dashboard/inspector-performance` — Admin officer leaderboard.

## 7. Rules (`/rules`)
- `GET /rules/versions` — List published legal rule versions.
- `GET /rules/versions/{id}` — Retrieve rules for a specific version.
