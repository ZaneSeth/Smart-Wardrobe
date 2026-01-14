"use client";

import React from "react";
import { Header } from "@/components/InternationalLaunchGuide/Header";
import { OverviewStats } from "@/components/InternationalLaunchGuide/OverviewStats";
import { ContentSections } from "@/components/InternationalLaunchGuide/ContentSections";
import { KeyFeatures } from "@/components/InternationalLaunchGuide/KeyFeatures";
import { DownloadSection } from "@/components/InternationalLaunchGuide/DownloadSection";
import { Footer } from "@/components/InternationalLaunchGuide/Footer";
import { usePDFGeneration } from "@/hooks/usePDFGeneration";

export default function InternationalLaunchGuidePage() {
  const { isGenerating, generatePDF, generateHTML, generateText } =
    usePDFGeneration();

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      }}
    >
      <div
        style={{ maxWidth: "1200px", margin: "0 auto", padding: "40px 20px" }}
      >
        <Header />

        <div
          style={{
            background: "white",
            borderRadius: "20px",
            padding: "40px",
            boxShadow: "0 20px 60px rgba(0, 0, 0, 0.1)",
            marginBottom: "30px",
          }}
        >
          <OverviewStats />
          <ContentSections />
          <KeyFeatures />
          <DownloadSection
            isGenerating={isGenerating}
            onDownload={generatePDF}
            onDownloadHTML={generateHTML}
            onDownloadText={generateText}
          />
        </div>

        <Footer />
      </div>
    </div>
  );
}
