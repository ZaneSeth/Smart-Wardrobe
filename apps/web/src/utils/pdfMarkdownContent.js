import { generateHeader } from "./pdfMarkdownContent/sections/header";
import { generateArchitectureSection } from "./pdfMarkdownContent/sections/architecture";
import { generateBudgetSection } from "./pdfMarkdownContent/sections/budget";
import { generateTimelineSection } from "./pdfMarkdownContent/sections/timeline";
import { generateTechStackSection } from "./pdfMarkdownContent/sections/techStack";
import { generateComplianceSection } from "./pdfMarkdownContent/sections/compliance";
import { generateLocalizationSection } from "./pdfMarkdownContent/sections/localization";
import { generateInfrastructureSection } from "./pdfMarkdownContent/sections/infrastructure";
import { generateAppStoreSection } from "./pdfMarkdownContent/sections/appStore";
import { generatePaymentSection } from "./pdfMarkdownContent/sections/payment";
import { generateMarketingSection } from "./pdfMarkdownContent/sections/marketing";
import { generateSupportSection } from "./pdfMarkdownContent/sections/support";
import { generateContentSafetySection } from "./pdfMarkdownContent/sections/contentSafety";
import { generatePerformanceSection } from "./pdfMarkdownContent/sections/performance";
import { generateLaunchStrategySection } from "./pdfMarkdownContent/sections/launchStrategy";
import { generateChecklistSection } from "./pdfMarkdownContent/sections/checklist";
import { generateMetricsSection } from "./pdfMarkdownContent/sections/metrics";
import { generateRisksSection } from "./pdfMarkdownContent/sections/risks";
import { generateContactSection } from "./pdfMarkdownContent/sections/contact";
import { generateAppendixSection } from "./pdfMarkdownContent/sections/appendix";
import { generateGDPRCodeSection } from "./pdfMarkdownContent/sections/gdprCode";
import { generateRiskManagementSection } from "./pdfMarkdownContent/sections/riskManagement";
import { generateMarketingDetailedSection } from "./pdfMarkdownContent/sections/marketingDetailed";
import { generateChinaMarketSection } from "./pdfMarkdownContent/sections/chinaMarket";
import { generateROIPredictionSection } from "./pdfMarkdownContent/sections/roiPrediction";
import { generateCaseStudiesSection } from "./pdfMarkdownContent/sections/caseStudies";

export function generateMarkdownContent() {
  const currentDate = new Date().toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  return [
    generateHeader(currentDate),
    generateArchitectureSection(),
    generateBudgetSection(),
    generateTimelineSection(),
    generateTechStackSection(),
    generateComplianceSection(),
    generateLocalizationSection(),
    generateInfrastructureSection(),
    generateAppStoreSection(),
    generatePaymentSection(),
    generateMarketingSection(),
    generateSupportSection(),
    generateContentSafetySection(),
    generatePerformanceSection(),
    generateLaunchStrategySection(),
    generateChecklistSection(),
    generateMetricsSection(),
    generateRisksSection(),
    generateContactSection(),
    generateAppendixSection(),
    generateGDPRCodeSection(),
    generateRiskManagementSection(),
    generateMarketingDetailedSection(),
    generateChinaMarketSection(),
    generateROIPredictionSection(),
    generateCaseStudiesSection(),
  ].join("\n");
}
