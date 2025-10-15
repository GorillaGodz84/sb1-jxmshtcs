import jsPDF from 'jspdf';
import type { ScanResult } from '../types';

export async function exportScanToPDF(
  brandName: string,
  result: ScanResult,
  scanMode: 'scan' | 'fullbreakdown' | 'alphaedition'
): Promise<void> {
  try {
    if (!result || !result.rubric_scores || !result.blind_spots) {
      throw new Error('Invalid scan data: missing required fields');
    }

    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 20;
    const contentWidth = pageWidth - margin * 2;
    let yPosition = margin;

    const addNewPageIfNeeded = (requiredSpace: number): boolean => {
      if (yPosition + requiredSpace > pageHeight - margin - 15) {
        pdf.addPage();
        yPosition = margin + 20;
        return true;
      }
      return false;
    };

    const addText = (
      text: string,
      fontSize: number,
      isBold: boolean = false,
      color: [number, number, number] = [0, 0, 0]
    ) => {
      pdf.setFontSize(fontSize);
      pdf.setFont('helvetica', isBold ? 'bold' : 'normal');
      pdf.setTextColor(color[0], color[1], color[2]);

      const lines = pdf.splitTextToSize(text, contentWidth);
      const lineHeight = fontSize * 0.5;

      addNewPageIfNeeded(lines.length * lineHeight + 5);

      lines.forEach((line: string) => {
        pdf.text(line, margin, yPosition);
        yPosition += lineHeight;
      });

      yPosition += 3;
    };

    const addSection = (title: string, content?: string) => {
      addNewPageIfNeeded(20);

      pdf.setDrawColor(225, 6, 0);
      pdf.setLineWidth(1);
      pdf.line(margin, yPosition, margin + 15, yPosition);
      yPosition += 5;

      addText(title, 14, true, [0, 0, 0]);

      if (content) {
        addText(content, 10, false, [60, 60, 60]);
      }
      yPosition += 3;
    };

    // COVER PAGE
    pdf.setFillColor(255, 255, 255);
    pdf.rect(0, 0, pageWidth, pageHeight, 'F');

    // Logo placeholder (text-based for now, will be replaced with image)
    pdf.setFontSize(32);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(0, 0, 0);
    pdf.text('ALPHA BRAND AI', pageWidth / 2, 50, { align: 'center' });

    pdf.setFontSize(10);
    pdf.setTextColor(225, 6, 0);
    pdf.text('NEURAL BRAND INTELLIGENCE SYSTEM', pageWidth / 2, 60, { align: 'center' });

    // Report title
    const modeName = scanMode === 'scan' ? 'QUICK SCAN' : scanMode === 'fullbreakdown' ? 'FULL BREAKDOWN' : 'ALPHA EDITION';
    pdf.setFontSize(24);
    pdf.setTextColor(0, 0, 0);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`${modeName} REPORT`, pageWidth / 2, 90, { align: 'center' });

    // Brand info box
    pdf.setDrawColor(200, 200, 200);
    pdf.setLineWidth(0.5);
    pdf.rect(margin, 110, contentWidth, 30, 'S');

    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(0, 0, 0);
    pdf.text('CLIENT:', margin + 5, 120);
    pdf.setFont('helvetica', 'normal');
    pdf.text(brandName, margin + 25, 120);

    pdf.setFont('helvetica', 'bold');
    pdf.text('DATE:', margin + 5, 128);
    pdf.setFont('helvetica', 'normal');
    const dateStr = new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
    pdf.text(dateStr, margin + 25, 128);

    pdf.setFont('helvetica', 'bold');
    pdf.text('STATUS:', margin + 5, 136);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(225, 6, 0);
    pdf.text('CONFIDENTIAL', margin + 25, 136);

    // Confidentiality notice
    pdf.setFontSize(8);
    pdf.setTextColor(100, 100, 100);
    pdf.setFont('helvetica', 'italic');
    const notice = 'This report contains confidential and proprietary information. Unauthorized distribution is prohibited.';
    pdf.text(notice, pageWidth / 2, 170, { align: 'center', maxWidth: contentWidth - 20 });

    // Footer on cover
    pdf.setFontSize(8);
    pdf.setTextColor(128, 128, 128);
    pdf.setFont('helvetica', 'normal');
    pdf.text('© 2025 Alpha Brand AI | A Division of Gorilla Godz Empire', pageWidth / 2, pageHeight - 15, { align: 'center' });

    // PAGE 2: Start content
    pdf.addPage();
    yPosition = margin + 20;

    // Executive Summary
    addSection('EXECUTIVE SUMMARY');

    const avgScore = result.rubric_scores.reduce((sum, s) => sum + s.score, 0) / result.rubric_scores.length;
    const priorityLevel = avgScore >= 8 ? 'HIGH PERFORMER' : avgScore >= 6 ? 'STRONG FOUNDATION' : avgScore >= 4 ? 'NEEDS IMPROVEMENT' : 'CRITICAL ATTENTION REQUIRED';

    addText(`Overall Brand Health Score: ${avgScore.toFixed(1)}/10 - ${priorityLevel}`, 11, true, [0, 0, 0]);
    addText(`${result.blind_spots.length} critical blind spots identified requiring immediate attention.`, 10, false, [60, 60, 60]);
    yPosition += 5;

    // Key highlights
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(0, 0, 0);
    pdf.text('Key Highlights:', margin, yPosition);
    yPosition += 6;

    const topScores = [...result.rubric_scores].sort((a, b) => b.score - a.score).slice(0, 3);
    const lowScores = [...result.rubric_scores].sort((a, b) => a.score - b.score).slice(0, 3);

    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(60, 60, 60);
    topScores.forEach(score => {
      addNewPageIfNeeded(8);
      pdf.text(`• Strong Performance: ${score.category} (${score.score}/10)`, margin + 5, yPosition);
      yPosition += 6;
    });

    yPosition += 3;
    lowScores.forEach(score => {
      addNewPageIfNeeded(8);
      pdf.text(`• Opportunity Area: ${score.category} (${score.score}/10)`, margin + 5, yPosition);
      yPosition += 6;
    });

    yPosition += 10;

    // Methodology
    addSection('METHODOLOGY');
    addText(
      'This analysis was conducted using Alpha Brand AI\'s proprietary Neural Brand Intelligence System. ' +
      'The evaluation encompasses multiple dimensions of brand performance, competitive positioning, and market perception. ' +
      `Data sources include website analysis, digital presence evaluation, and competitive benchmarking. ` +
      `Scan completed on ${dateStr}.`,
      10,
      false,
      [60, 60, 60]
    );

    // Rubric Scores
    addSection('DETAILED RUBRIC SCORES');

    result.rubric_scores.forEach((score) => {
      addNewPageIfNeeded(25);

      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(0, 0, 0);
      pdf.text(`${score.category}`, margin, yPosition);

      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(225, 6, 0);
      pdf.text(`${score.score}/10`, pageWidth - margin - 20, yPosition, { align: 'right' });

      yPosition += 8;

      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(60, 60, 60);
      const rationaleLines = pdf.splitTextToSize(score.rationale, contentWidth - 10);
      rationaleLines.forEach((line: string) => {
        addNewPageIfNeeded(6);
        pdf.text(line, margin + 5, yPosition);
        yPosition += 5;
      });

      yPosition += 8;
    });

    // Blind Spots
    addSection('CRITICAL BLIND SPOTS');

    result.blind_spots.forEach((spot, index) => {
      addNewPageIfNeeded(35);

      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(0, 0, 0);
      pdf.text(`${index + 1}. ${spot.title}`, margin, yPosition);
      yPosition += 7;

      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(60, 60, 60);

      const descLines = pdf.splitTextToSize(spot.description, contentWidth - 5);
      descLines.forEach((line: string) => {
        addNewPageIfNeeded(6);
        pdf.text(line, margin + 5, yPosition);
        yPosition += 5;
      });
      yPosition += 3;

      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(225, 6, 0);
      pdf.text('IMPACT:', margin + 5, yPosition);
      yPosition += 5;

      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(60, 60, 60);
      const impactLines = pdf.splitTextToSize(spot.impact, contentWidth - 10);
      impactLines.forEach((line: string) => {
        addNewPageIfNeeded(6);
        pdf.text(line, margin + 10, yPosition);
        yPosition += 5;
      });

      yPosition += 10;
    });

    // Priority Move
    addSection('PRIORITY MOVE', result.priority_move);

    // Overall Verdict
    addSection('OVERALL ASSESSMENT', result.overall_verdict);

    // Action Map
    if (result.action_map) {
      addSection('RECOMMENDED ACTION PLAN');

      Object.entries(result.action_map).forEach(([phase, actions]) => {
        addNewPageIfNeeded(30);

        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(0, 0, 0);
        pdf.text(phase.replace(/_/g, ' ').toUpperCase(), margin, yPosition);
        yPosition += 8;

        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(60, 60, 60);

        (actions as string[]).forEach((action: string) => {
          addNewPageIfNeeded(15);
          pdf.text('•', margin + 2, yPosition);
          const actionLines = pdf.splitTextToSize(action, contentWidth - 10);
          actionLines.forEach((line: string, idx: number) => {
            addNewPageIfNeeded(6);
            pdf.text(line, margin + 7, yPosition + (idx * 5));
          });
          yPosition += actionLines.length * 5 + 3;
        });

        yPosition += 8;
      });
    }

    // Expansion Strategy
    if (result.expansion_strategy) {
      addSection('EXPANSION STRATEGY', result.expansion_strategy);
    }

    // Implementation Roadmap
    addSection('IMPLEMENTATION ROADMAP');
    addText(
      'Phase 1 (Immediate - 0-30 days): Address critical blind spots identified in this report. ' +
      'Focus on highest-impact, lowest-effort improvements first.',
      10,
      false,
      [60, 60, 60]
    );
    addText(
      'Phase 2 (Short-term - 30-90 days): Implement recommended action plan items. ' +
      'Begin measuring KPIs and tracking improvement metrics.',
      10,
      false,
      [60, 60, 60]
    );
    addText(
      'Phase 3 (Long-term - 90+ days): Execute expansion strategy. ' +
      'Continuous optimization and competitive monitoring.',
      10,
      false,
      [60, 60, 60]
    );

    // Appendix
    pdf.addPage();
    yPosition = margin + 20;

    addSection('APPENDIX');

    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(0, 0, 0);
    pdf.text('Report Metadata:', margin, yPosition);
    yPosition += 6;

    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(60, 60, 60);
    pdf.text(`• Report Type: ${modeName}`, margin + 5, yPosition);
    yPosition += 5;
    pdf.text(`• Client: ${brandName}`, margin + 5, yPosition);
    yPosition += 5;
    pdf.text(`• Generated: ${new Date().toISOString()}`, margin + 5, yPosition);
    yPosition += 5;
    pdf.text(`• Report ID: ${brandName.substring(0, 3).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`, margin + 5, yPosition);
    yPosition += 5;
    pdf.text('• Version: 1.0', margin + 5, yPosition);
    yPosition += 10;

    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(0, 0, 0);
    pdf.text('Legal Notice:', margin, yPosition);
    yPosition += 6;

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(80, 80, 80);
    const legalText = 'This report is provided for informational purposes only. Alpha Brand AI makes no warranties, express or implied, ' +
      'regarding the accuracy or completeness of the information contained herein. This report is confidential and proprietary. ' +
      'Reproduction or distribution without written permission is prohibited.';
    const legalLines = pdf.splitTextToSize(legalText, contentWidth);
    legalLines.forEach((line: string) => {
      pdf.text(line, margin, yPosition);
      yPosition += 4;
    });

    // Add headers and footers to all pages
    const totalPages = pdf.getNumberOfPages();

    for (let i = 1; i <= totalPages; i++) {
      pdf.setPage(i);

      if (i > 1) {
        // Header on non-cover pages
        pdf.setDrawColor(200, 200, 200);
        pdf.setLineWidth(0.3);
        pdf.line(margin, 15, pageWidth - margin, 15);

        pdf.setFontSize(8);
        pdf.setTextColor(0, 0, 0);
        pdf.setFont('helvetica', 'bold');
        pdf.text('ALPHA BRAND AI', margin, 12);

        pdf.setTextColor(100, 100, 100);
        pdf.setFont('helvetica', 'normal');
        pdf.text(brandName, pageWidth - margin, 12, { align: 'right' });
      }

      // Footer on all pages
      pdf.setDrawColor(200, 200, 200);
      pdf.setLineWidth(0.3);
      pdf.line(margin, pageHeight - 18, pageWidth - margin, pageHeight - 18);

      pdf.setFontSize(7);
      pdf.setTextColor(100, 100, 100);
      pdf.setFont('helvetica', 'normal');
      pdf.text(
        '© 2025 Alpha Brand AI | A Division of Gorilla Godz Empire. All Rights Reserved.',
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      );

      pdf.setTextColor(0, 0, 0);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`${i}`, pageWidth - margin, pageHeight - 10, { align: 'right' });

      if (i === 1) {
        pdf.setFontSize(7);
        pdf.setTextColor(225, 6, 0);
        pdf.text('CONFIDENTIAL', margin, pageHeight - 10);
      }
    }

    const timestamp = new Date().toISOString().split('T')[0].replace(/-/g, '');
    const fileName = `AlphaBrandAI_${modeName.replace(/\s+/g, '')}_${brandName.replace(/\s+/g, '_')}_${timestamp}.pdf`;
    pdf.save(fileName);
  } catch (error) {
    console.error('PDF export error:', error);
    throw error;
  }
}
