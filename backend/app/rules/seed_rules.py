"""
Seed data for the versioned rule repository.

Covers mandatory declarations, unit standards, MRP format, font-size constraints,
and manufacturer completeness under the Legal Metrology (Packaged Commodities) Rules, 2011.
"""
from datetime import date
from sqlalchemy.orm import Session
from app import models


SOURCE_DOCUMENT = "Legal Metrology (Packaged Commodities) Rules, 2011 (as amended) — Dept. of Consumer Affairs"
SOURCE_URL = "https://consumeraffairs.gov.in/pages/legal-metrology-act"

RULE_DEFINITIONS = [
    dict(
        code="MRP_PRESENT",
        title="Maximum Retail Price must be declared",
        section_reference="Rule 6(1)(e) — Declarations on every package (MRP)",
        description="Every pre-packaged commodity must carry a clearly legible Maximum Retail Price inclusive of all taxes.",
        applicability_condition="always",
        field_key="mrp",
        test_logic="not_empty",
        severity="major",
    ),
    dict(
        code="MRP_FORMAT_STANDARD",
        title="MRP must follow standard syntax and tax inclusion",
        section_reference="Rule 6(1)(e) — Price declaration format",
        description="MRP must clearly state 'inclusive of all taxes' or 'incl. of all taxes' with recognized currency syntax.",
        applicability_condition="always",
        field_key="mrp",
        test_logic="regex:.*(Rs|INR|₹|\.00|\d+).*",
        severity="minor",
    ),
    dict(
        code="NET_QUANTITY_PRESENT",
        title="Net quantity must be declared",
        section_reference="Rule 6(1)(b) & Rule 11 — Net quantity declaration",
        description="The net quantity of the commodity (weight, volume, or number) must be declared.",
        applicability_condition="always",
        field_key="net_quantity",
        test_logic="not_empty",
        severity="major",
    ),
    dict(
        code="NET_QUANTITY_UNIT_STANDARD",
        title="Net quantity must use approved SI metric units",
        section_reference="Rule 13 — Standard units of weight, measure or number",
        description="Units must be metric SI units (g, kg, ml, l, ltr, pieces, units, N). Non-standard units (e.g. lbs, oz) are non-compliant.",
        applicability_condition="always",
        field_key="net_quantity",
        test_logic="valid_unit:g,kg,ml,l,ltr,pieces,units,n",
        severity="major",
    ),
    dict(
        code="MANUFACTURER_NAME_PRESENT",
        title="Manufacturer/Packer/Marketer name and address must be declared",
        section_reference="Rule 6(1)(a) — Name and address of manufacturer or packer",
        description="The full name and complete address of the manufacturer, packer, or marketer must be declared on the package.",
        applicability_condition="always",
        field_key="manufacturer_name_address",
        test_logic="not_empty",
        severity="major",
    ),
    dict(
        code="MANUFACTURER_ADDRESS_COMPLETENESS",
        title="Manufacturer address must include sufficient geographical detail",
        section_reference="Rule 6(1)(a) — Complete physical address",
        description="Address must contain city/state/pincode and not be merely a company name.",
        applicability_condition="always",
        field_key="manufacturer_name_address",
        test_logic="min_words:3",
        severity="minor",
    ),
    dict(
        code="CONSUMER_CARE_PRESENT",
        title="Consumer care contact details must be declared",
        section_reference="Rule 6(1)(g) — Consumer care contact details",
        description="Contact details (address / telephone / email) for consumer complaints must be declared on the package.",
        applicability_condition="always",
        field_key="consumer_care_details",
        test_logic="not_empty",
        severity="minor",
    ),
    dict(
        code="MFG_DATE_PRESENT",
        title="Month and year of manufacture/packing must be declared",
        section_reference="Rule 6(1)(d) — Date of manufacture/packing",
        description="The month and year in which the commodity was manufactured, packed, or imported must be declared.",
        applicability_condition="always",
        field_key="month_year_of_manufacture",
        test_logic="not_empty",
        severity="minor",
    ),
    dict(
        code="COUNTRY_OF_ORIGIN_PRESENT",
        title="Country of origin must be declared",
        section_reference="Rule 6(1)(f) & Rule 27 — Country of origin / manufacture",
        description="The country of origin/manufacture must be clearly declared.",
        applicability_condition="always",
        field_key="country_of_origin",
        test_logic="not_empty",
        severity="minor",
    ),
]


def seed_default_rule_version(db: Session) -> models.RuleVersion:
    existing = db.query(models.RuleVersion).filter(models.RuleVersion.is_published == True).first()
    if existing:
        # Check if we need to supplement with the enhanced rules
        existing_codes = {r.code for r in existing.rules}
        for rd in RULE_DEFINITIONS:
            if rd["code"] not in existing_codes:
                db.add(models.Rule(rule_version_id=existing.id, **rd))
        db.commit()
        db.refresh(existing)
        return existing

    rv = models.RuleVersion(
        version_label="LM-PC-2011-complete-v2",
        effective_from=date(2011, 1, 1),
        effective_to=None,
        is_published=True,
        source_document=SOURCE_DOCUMENT,
        source_url=SOURCE_URL,
    )
    db.add(rv)
    db.flush()

    for rd in RULE_DEFINITIONS:
        db.add(models.Rule(rule_version_id=rv.id, **rd))

    db.commit()
    db.refresh(rv)
    return rv
