import { useState } from "react";
import {
  generatePDF,
  downloadPDFBlob,
  downloadHTML,
  downloadPlainText,
} from "@/utils/pdfGenerator";

export function usePDFGeneration() {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGeneratePDF = async () => {
    setIsGenerating(true);

    try {
      const pdfBlob = await generatePDF();
      downloadPDFBlob(pdfBlob);
    } catch (error) {
      console.error("PDF生成失败:", error);
      alert("PDF生成失败，请稍后重试");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateHTML = async () => {
    setIsGenerating(true);

    try {
      downloadHTML();
    } catch (error) {
      console.error("HTML生成失败:", error);
      alert("HTML生成失败，请稍后重试");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateText = async () => {
    setIsGenerating(true);

    try {
      downloadPlainText();
    } catch (error) {
      console.error("文本生成失败:", error);
      alert("文本生成失败，请稍后重试");
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    isGenerating,
    generatePDF: handleGeneratePDF,
    generateHTML: handleGenerateHTML,
    generateText: handleGenerateText,
  };
}
