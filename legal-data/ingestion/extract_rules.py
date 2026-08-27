#!/usr/bin/env python3
"""
Official Legal Document Ingestion — PDF Text & Metadata Extractor
Part of NirikshanAI Legal-Data Extraction Pipeline.

Extracts raw text, page count, and SHA-256 checksums from official statutory PDFs
(Legal Metrology Act, 2009, Packaged Commodities Rules 2011, and official DCA Amendments).

Authoritative Source: https://consumeraffairs.gov.in/pages/legal-metrology-act
"""
import argparse
import hashlib
import json
import logging
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional

# Setup structured logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("extract_rules")


def compute_sha256(file_path: Path) -> str:
    """Calculates SHA-256 checksum of a file for statutory document provenance."""
    hasher = hashlib.sha256()
    with open(file_path, "rb") as f:
        while chunk := f.read(65536):
            hasher.update(chunk)
    return hasher.hexdigest()


def extract_pdf_content(file_path: Path) -> Dict[str, Any]:
    """
    Extracts text and metadata from a PDF file using PyMuPDF (fitz) with pypdf fallback.
    Returns metadata dict including page count, extracted text, and provenance hash.
    """
    checksum = compute_sha256(file_path)
    file_size_bytes = file_path.stat().st_size
    pages_text: List[str] = []
    page_count = 0
    pdf_title: Optional[str] = None
    extraction_engine = "unknown"

    # Strategy 1: PyMuPDF / fitz
    try:
        import fitz  # PyMuPDF

        doc = fitz.open(file_path)
        page_count = len(doc)
        pdf_title = doc.metadata.get("title") if doc.metadata else None
        extraction_engine = "PyMuPDF"

        for page_num in range(page_count):
            page = doc.load_page(page_num)
            text = page.get_text("text") or ""
            pages_text.append(text)
        doc.close()
    except ImportError:
        logger.debug("PyMuPDF (fitz) not found, attempting fallback to pypdf...")
        # Strategy 2: pypdf fallback
        try:
            from pypdf import PdfReader

            reader = PdfReader(str(file_path))
            page_count = len(reader.pages)
            if reader.metadata and reader.metadata.title:
                pdf_title = reader.metadata.title
            extraction_engine = "pypdf"

            for page in reader.pages:
                text = page.extract_text() or ""
                pages_text.append(text)
        except Exception as e:
            logger.error(f"Failed to read PDF '{file_path.name}' with pypdf fallback: {e}")
            return {
                "file_name": file_path.name,
                "file_path": str(file_path),
                "checksum_sha256": checksum,
                "file_size_bytes": file_size_bytes,
                "page_count": 0,
                "extraction_status": "error",
                "error": str(e),
            }
    except Exception as e:
        logger.error(f"Error extracting text from '{file_path.name}': {e}")
        return {
            "file_name": file_path.name,
            "file_path": str(file_path),
            "checksum_sha256": checksum,
            "file_size_bytes": file_size_bytes,
            "page_count": page_count,
            "extraction_status": "error",
            "error": str(e),
        }

    full_text = "\n\n--- PAGE BREAK ---\n\n".join(pages_text)
    char_count = len(full_text.strip())

    # Check if the PDF is scanned / image-only
    is_scanned = char_count < (page_count * 50) and page_count > 0

    if is_scanned:
        logger.warning(
            f"⚠️ PDF '{file_path.name}' yielded very little text ({char_count} chars across {page_count} pages). "
            "This document appears to be scanned/image-based and may require OCR pre-processing."
        )

    return {
        "file_name": file_path.name,
        "file_path": str(file_path),
        "checksum_sha256": checksum,
        "file_size_bytes": file_size_bytes,
        "page_count": page_count,
        "title": pdf_title or file_path.stem.replace("_", " ").title(),
        "extraction_engine": extraction_engine,
        "character_count": char_count,
        "is_probably_scanned": is_scanned,
        "extraction_status": "warning_scanned" if is_scanned else "success",
        "pages": [
            {"page_number": idx + 1, "text": text.strip()}
            for idx, text in enumerate(pages_text)
        ],
    }


def scan_directory(base_dir: Path) -> List[Path]:
    """Finds all supported PDF files in raw/act, raw/rules, and raw/amendments."""
    target_dirs = [
        base_dir / "raw" / "act",
        base_dir / "raw" / "rules",
        base_dir / "raw" / "amendments",
    ]
    pdf_files: List[Path] = []
    for d in target_dirs:
        if d.exists() and d.is_dir():
            for p in d.rglob("*.pdf"):
                if p.is_file():
                    pdf_files.append(p)
    return sorted(pdf_files)


def main():
    parser = argparse.ArgumentParser(
        description="NirikshanAI Legal Document PDF Text & Metadata Extractor"
    )
    parser.add_argument(
        "--file",
        type=str,
        default=None,
        help="Path to a single PDF file to extract. If omitted, scans all raw directories.",
    )
    parser.add_argument(
        "--output-dir",
        type=str,
        default=None,
        help="Directory to save extracted JSON output (defaults to legal-data/processed/extracted).",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Scan and report metadata without saving extraction JSON files.",
    )
    args = parser.parse_args()

    # Determine project root and paths
    script_dir = Path(__file__).resolve().parent
    legal_data_dir = script_dir.parent

    out_dir = (
        Path(args.output_dir)
        if args.output_dir
        else legal_data_dir / "processed" / "extracted"
    )

    if args.file:
        target_path = Path(args.file)
        if not target_path.exists() or not target_path.is_file():
            logger.error(f"Target PDF file does not exist: {target_path}")
            sys.exit(1)
        pdf_files = [target_path]
    else:
        pdf_files = scan_directory(legal_data_dir)

    logger.info("=" * 65)
    logger.info(" NIRIKSHAN AI — LEGAL DATA EXTRACTION TOOL")
    logger.info(" Authoritative Source: Department of Consumer Affairs (DCA)")
    logger.info(f" Discovered: {len(pdf_files)} PDF documents")
    logger.info("=" * 65)

    if not pdf_files:
        logger.info(
            "ℹ️ No raw PDF documents found in legal-data/raw/{act,rules,amendments}/. "
            "Download authoritative government PDFs into those folders to extract text."
        )
        return

    if not args.dry_run:
        out_dir.mkdir(parents=True, exist_ok=True)

    success_count = 0
    warning_count = 0
    error_count = 0

    for pdf_path in pdf_files:
        logger.info(f"Processing: {pdf_path.name}")
        extracted = extract_pdf_content(pdf_path)

        status = extracted.get("extraction_status")
        if status == "success":
            success_count += 1
            logger.info(
                f"  ✅ Extracted: {extracted['page_count']} pages | {extracted['character_count']} chars | SHA-256: {extracted['checksum_sha256'][:12]}..."
            )
        elif status == "warning_scanned":
            warning_count += 1
            logger.warning(
                f"  ⚠️ Scanned PDF: {extracted['page_count']} pages | {extracted['character_count']} chars | SHA-256: {extracted['checksum_sha256'][:12]}..."
            )
        else:
            error_count += 1
            logger.error(f"  ❌ Error extracting: {extracted.get('error')}")

        if not args.dry_run:
            out_file = out_dir / f"{pdf_path.stem}.extracted.json"
            with open(out_file, "w", encoding="utf-8") as f:
                json.dump(extracted, f, indent=2, ensure_ascii=False)
            logger.info(f"  💾 Saved extraction metadata to: {out_file.name}")

    logger.info("-" * 65)
    logger.info(
        f"Extraction Summary: {success_count} success, {warning_count} scanned/warnings, {error_count} errors"
    )
    logger.info("=" * 65)


if __name__ == "__main__":
    main()
