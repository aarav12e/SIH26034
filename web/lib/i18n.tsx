"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type LanguageCode = "en" | "hi" | "kn";

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeName: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: "en", label: "English", nativeName: "English", flag: "🇬🇧" },
  { code: "hi", label: "Hindi", nativeName: "हिंदी", flag: "🇮🇳" },
  { code: "kn", label: "Kannada", nativeName: "ಕನ್ನಡ", flag: "🇮🇳" },
];

export const translations: Record<LanguageCode, Record<string, string>> = {
  en: {
    app_name: "NirikshanAI",
    app_subtitle: "Legal Metrology Compliance",
    nav_home: "Home",
    nav_scan: "Scan & Check",
    nav_dashboard: "Dashboard",
    nav_inspections: "Inspections",
    nav_violations: "Violations",
    nav_products: "Products",
    nav_rules: "Rules",
    nav_history: "Reports",
    nav_about: "About",
    nav_login: "Login",
    nav_logout: "Sign Out",
    
    // Scanner Modal
    scanner_title: "NirikshanAI Scanner",
    scanner_subtitle: "Rule 6 Statutory Declaration Extraction & Verification",
    tab_camera: "Live Camera",
    tab_upload: "Upload Photo",
    tab_ecommerce: "E-Commerce URL",
    tab_samples: "Samples",
    btn_capture: "Capture & Check",
    btn_flip: "Flip",
    btn_upload: "Upload",
    btn_retake: "Retake Photo",
    btn_save_db: "Save in Database",
    btn_saved_db: "Saved in Database",
    btn_saving_db: "Saving Record…",
    btn_dispatch_notice: "Dispatch Notice",
    btn_export_pdf: "Export PDF",
    btn_close: "Close",
    
    // E-Commerce Auditor
    ecommerce_title: "Audit E-Commerce Product Listing URL",
    ecommerce_desc: "Enter product listing URL from Amazon India, Flipkart, Blinkit, Zepto, BigBasket, or JioMart to audit mandatory declarations.",
    ecommerce_placeholder: "https://www.amazon.in/dp/... or https://www.flipkart.com/...",
    btn_audit_listing: "Audit Listing",
    btn_auditing_listing: "Auditing Listing…",
    test_sample_urls: "Test Sample URLs:",
    
    // Compliance Verdicts
    verdict_compliant: "STATUTORILY COMPLIANT",
    verdict_non_compliant: "STATUTORY VIOLATIONS DETECTED",
    verdict_inconclusive: "INCONCLUSIVE / REVIEW NEEDED",
    status_pass: "Pass",
    status_violation: "Violation",
    
    // Declarations & Math Audit
    rule_6_title: "Extracted Mandatory Declarations (Rule 6 Analysis):",
    usp_math_title: "Unit Sale Price (USP) Mathematical Audit",
    usp_math_subtitle: "Rule 6(1)(e) Math Cross-Verification",
    usp_math_verified: "Math Verified",
    usp_math_fraud: "Price Math Fraud / Discrepancy",
    label_mrp: "Declared MRP",
    label_net_qty: "Net Quantity",
    label_expected_usp: "Expected USP (MRP÷Qty)",
    label_declared_usp: "Declared USP",
    
    // Section 65B & Dispatch
    sec_65b_title: "Section 65B Certified",
    align_packaging: "Align Packaging In Frame",
    live_viewfinder: "Live AI Viewfinder",
    dispatch_modal_title: "Dispatch Notice to Manufacturer",
    dispatch_modal_sub: "Legal Metrology Section 39 Electronic Transmission",
    btn_transmit_notice: "Transmit Notice Now",
    btn_transmitting: "Transmitting…",
    cancel: "Cancel",
    select_language: "Select Language / ಭಾಷೆ",
  },
  hi: {
    app_name: "निरीक्षण AI",
    app_subtitle: "विधिक मापविज्ञान",
    nav_home: "होम",
    nav_scan: "स्कैन करें",
    nav_dashboard: "डैशबोर्ड",
    nav_inspections: "निरीक्षण",
    nav_violations: "उल्लंघन",
    nav_products: "उत्पाद",
    nav_rules: "नियम",
    nav_history: "रिपोर्ट्स",
    nav_about: "परिचय",
    nav_login: "लॉगिन",
    nav_logout: "लॉग आउट",
    
    // Scanner Modal
    scanner_title: "निरीक्षण AI स्कैनर",
    scanner_subtitle: "नियम 6 वैधानिक घोषणा निष्कर्षण एवं सत्यापन",
    tab_camera: "लाइव कैमरा",
    tab_upload: "फोटो अपलोड",
    tab_ecommerce: "ई-कॉमर्स URL",
    tab_samples: "नमूने",
    btn_capture: "स्कैन एवं जाँचें",
    btn_flip: "कैमरा बदलें",
    btn_upload: "अपलोड",
    btn_retake: "पुनः फोटो लें",
    btn_save_db: "डेटाबेस में सुरक्षित करें",
    btn_saved_db: "डेटाबेस में सुरक्षित",
    btn_saving_db: "रिकॉर्ड सुरक्षित हो रहा है…",
    btn_dispatch_notice: "कानूनी नोटिस भेजें",
    btn_export_pdf: "PDF डाउनलोड",
    btn_close: "बंद करें",
    
    // E-Commerce Auditor
    ecommerce_title: "ई-कॉमर्स उत्पाद लिस्टिंग URL ऑडिट करें",
    ecommerce_desc: "Amazon, Flipkart, Blinkit, Zepto आदि का उत्पाद URL दर्ज करके वैधानिक घोषणाओं की जाँच करें।",
    ecommerce_placeholder: "https://www.amazon.in/dp/... या https://www.flipkart.com/...",
    btn_audit_listing: "ऑडिट करें",
    btn_auditing_listing: "ऑडिट हो रहा है…",
    test_sample_urls: "परीक्षण नमूना लिंक:",
    
    // Compliance Verdicts
    verdict_compliant: "वैधानिक रूप से अनुरूप (पास)",
    verdict_non_compliant: "वैधानिक उल्लंघन पाया गया",
    verdict_inconclusive: "अपूर्ण / समीक्षा आवश्यक",
    status_pass: "सफल",
    status_violation: "उल्लंघन",
    
    // Declarations & Math Audit
    rule_6_title: "प्राप्त अनिवार्य वैधानिक घोषणाएं (नियम 6 विश्लेषण):",
    usp_math_title: "इकाई मूल्य (USP) गणितीय ऑडिट",
    usp_math_subtitle: "नियम 6(1)(e) गणितीय सत्यापन",
    usp_math_verified: "गणितीय रूप से सही",
    usp_math_fraud: "मूल्य गणित में विसंगति",
    label_mrp: "घोषित MRP",
    label_net_qty: "शुद्ध मात्रा (Net Qty)",
    label_expected_usp: "अपेक्षित USP (MRP÷मात्रा)",
    label_declared_usp: "मुद्रित USP",
    
    // Section 65B & Dispatch
    sec_65b_title: "धारा 65B साक्ष्य प्रमाणित",
    align_packaging: "पैकेजिंग को फ्रेम में सीधा रखें",
    live_viewfinder: "लाइव AI दृश्यदर्शी",
    dispatch_modal_title: "निर्माता को कानूनी नोटिस प्रेषित करें",
    dispatch_modal_sub: "विधिक मापविज्ञान धारा 39 इलेक्ट्रॉनिक नोटिस",
    btn_transmit_notice: "अभी नोटिस भेजें",
    btn_transmitting: "नोटिस भेजा जा रहा है…",
    cancel: "रद्द करें",
    select_language: "भाषा चुनें",
  },
  kn: {
    app_name: "ನಿರೀಕ್ಷಣೆ AI",
    app_subtitle: "ವಿಧಿಕ ಮಾಪನಶಾಸ್ತ್ರ",
    nav_home: "ಮುಖಪುಟ",
    nav_scan: "ಸ್ಕ್ಯಾನ್ ಮಾಡಿ",
    nav_dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    nav_inspections: "ತಪಾಸಣೆಗಳು",
    nav_violations: "ಉಲ್ಲಂಘನೆಗಳು",
    nav_products: "ಉತ್ಪನ್ನಗಳು",
    nav_rules: "ನಿಯಮಗಳು",
    nav_history: "ವರದಿಗಳು",
    nav_about: "ಕುರಿತು",
    nav_login: "ಲಾಗಿನ್",
    nav_logout: "ಸೈನ್ ಔಟ್",
    
    // Scanner Modal
    scanner_title: "ನಿರೀಕ್ಷಣೆ AI ಸ್ಕ್ಯಾನರ್",
    scanner_subtitle: "ನಿಯಮ 6 ಶಾಸನಬದ್ಧ ಘೋಷಣೆ ಹೊರತೆಗೆಯುವಿಕೆ",
    tab_camera: "ಲೈವ್ ಕ್ಯಾಮೆರಾ",
    tab_upload: "ಫೋಟೋ ಅಪ್‌ಲೋಡ್",
    tab_ecommerce: "ಇ-ಕಾಮರ್ಸ್ URL",
    tab_samples: "ಮಾದರಿಗಳು",
    btn_capture: "ಸ್ಕ್ಯಾನ್ ಮಾಡಿ",
    btn_flip: "ಕ್ಯಾಮೆರಾ ಬದಲಿಸಿ",
    btn_upload: "ಅಪ್‌ಲೋಡ್",
    btn_retake: "ಮತ್ತೆ ತೆಗೆಯಿರಿ",
    btn_save_db: "ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ಉಳಿಸಿ",
    btn_saved_db: "ಉಳಿಸಲಾಗಿದೆ",
    btn_saving_db: "ಉಳಿಸಲಾಗುತ್ತಿದೆ…",
    btn_dispatch_notice: "ನೋಟಿಸ್ ಕಳುಹಿಸಿ",
    btn_export_pdf: "PDF ಡೌನ್‌ಲೋಡ್",
    btn_close: "ಮುಚ್ಚಿ",
    
    // E-Commerce Auditor
    ecommerce_title: "ಇ-ಕಾಮರ್ಸ್ URL ಆಡಿಟ್ ಮಾಡಿ",
    ecommerce_desc: "Amazon, Flipkart, Blinkit, Zepto ಇತ್ಯಾದಿಗಳ ಉತ್ಪನ್ನ URL ನಮೂದಿಸಿ ಘೋಷಣೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
    ecommerce_placeholder: "https://www.amazon.in/dp/... ಅಥವಾ https://www.flipkart.com/...",
    btn_audit_listing: "ಆಡಿಟ್ ಮಾಡಿ",
    btn_auditing_listing: "ಆಡಿಟ್ ಮಾಡಲಾಗುತ್ತಿದೆ…",
    test_sample_urls: "ಪರೀಕ್ಷಾ ಮಾದರಿ ಲಿಂಕ್‌ಗಳು:",
    
    // Compliance Verdicts
    verdict_compliant: "ಅನುಸರಿಸಿದೆ (ಪಾಸ್)",
    verdict_non_compliant: "ಉಲ್ಲಂಘನೆ ಪತ್ತೆಯಾಗಿದೆ",
    verdict_inconclusive: "ಅಪೂರ್ಣ / ಮರುಪರಿಶೀಲನೆ",
    status_pass: "ಯಶಸ್ವಿ",
    status_violation: "ಉಲ್ಲಂಘನೆ",
    
    // Declarations & Math Audit
    rule_6_title: "ಕಡ್ಡಾಯ ಘೋಷಣೆಗಳು (ನಿಯಮ 6 ವಿಶ್ಲೇಷಣೆ):",
    usp_math_title: "ಘಟಕ ಮಾರಾಟ ಬೆಲೆ (USP) ಗಣಿತ ಆಡಿಟ್",
    usp_math_subtitle: "ನಿಯಮ 6(1)(e) ಗಣಿತ ಪರಿಶೀಲನೆ",
    usp_math_verified: "ಗಣಿತ ಸರಿಯಾಗಿದೆ",
    usp_math_fraud: "ಬೆಲೆ ಲೆಕ್ಕಾಚಾರದಲ್ಲಿ ವ್ಯತ್ಯಾಸ",
    label_mrp: "ಘೋಷಿತ MRP",
    label_net_qty: "ನಿವ್ವಳ ಪ್ರಮಾಣ",
    label_expected_usp: "ನಿರೀಕ್ಷಿತ USP (MRP÷ಪ್ರಮಾಣ)",
    label_declared_usp: "ಮುದ್ರಿತ USP",
    
    // Section 65B & Dispatch
    sec_65b_title: "ಸೆಕ್ಷನ್ 65B ಪ್ರಮಾಣೀಕೃತ",
    align_packaging: "ಪ್ಯಾಕೇಜಿಂಗ್ ಅನ್ನು ಫ್ರೇಮ್‌ನಲ್ಲಿ ಇರಿಸಿ",
    live_viewfinder: "ಲೈವ್ AI ವ್ಯೂಫೈಂಡರ್",
    dispatch_modal_title: "ತಯಾರಕರಿಗೆ ನೋಟಿಸ್ ಕಳುಹಿಸಿ",
    dispatch_modal_sub: "ಸೆಕ್ಷನ್ 39 ಎಲೆಕ್ಟ್ರಾನಿಕ್ ನೋಟಿಸ್ ಪ್ರಸರಣ",
    btn_transmit_notice: "ಈಗಲೇ ಕಳುಹಿಸಿ",
    btn_transmitting: "ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ…",
    cancel: "ರದ್ದುಮಾಡಿ",
    select_language: "ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ",
  },
};

interface I18nContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextType>({
  language: "en",
  setLanguage: () => {},
  t: (key: string) => key,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>("en");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("nirikshan_lang") as LanguageCode;
      if (saved && (saved === "en" || saved === "hi" || saved === "kn")) {
        setLanguageState(saved);
      }
    }
  }, []);

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    if (typeof window !== "undefined") {
      localStorage.setItem("nirikshan_lang", lang);
    }
  };

  const t = (key: string): string => {
    const dict = translations[language] || translations.en;
    return dict[key] || translations.en[key] || key;
  };

  return React.createElement(
    I18nContext.Provider,
    { value: { language, setLanguage, t } },
    children
  );
}

export function useTranslation() {
  return useContext(I18nContext);
}
