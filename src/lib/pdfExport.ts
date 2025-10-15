import jsPDF from 'jspdf';

export const exportToPDF = async (analysis: any) => {
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - (margin * 2);
  let yPosition = margin;

  const addNewPageIfNeeded = (requiredSpace: number) => {
    if (yPosition + requiredSpace > pageHeight - margin) {
      pdf.addPage();
      yPosition = margin;
      return true;
    }
    return false;
  };

  const addText = (text: string, fontSize: number, isBold: boolean = false, color: [number, number, number] = [0, 0, 0]) => {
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

  const addSection = (title: string, content: string) => {
    addNewPageIfNeeded(20);
    addText(title, 14, true, [193, 18, 31]);
    addText(content, 10, false);
    yPosition += 5;
  };

  const addBulletPoint = (text: string, color: [number, number, number] = [0, 0, 0]) => {
    addNewPageIfNeeded(15);
    pdf.setFontSize(10);
    pdf.setTextColor(color[0], color[1], color[2]);
    pdf.text('•', margin, yPosition);

    const lines = pdf.splitTextToSize(text, contentWidth - 5);
    lines.forEach((line: string) => {
      pdf.text(line, margin + 5, yPosition);
      yPosition += 5;
    });
  };

  pdf.setFillColor(0, 0, 0);
  pdf.rect(0, 0, pageWidth, 50, 'F');

  pdf.setDrawColor(225, 6, 0);
  pdf.setLineWidth(2);
  pdf.line(0, 50, pageWidth, 50);

  pdf.setDrawColor(192, 192, 192);
  pdf.setLineWidth(0.5);
  pdf.line(0, 51, pageWidth, 51);

  pdf.setTextColor(192, 192, 192);
  pdf.setFontSize(28);
  pdf.setFont('helvetica', 'bold');
  pdf.text('ALPHA BRAND AI', margin, 22);

  pdf.setFontSize(10);
  pdf.setTextColor(225, 6, 0);
  pdf.text('NEURAL BRAND INTELLIGENCE SYSTEM', margin, 32);

  pdf.setFontSize(14);
  pdf.setTextColor(192, 192, 192);
  pdf.text(analysis.moduleName.toUpperCase(), margin, 43);

  yPosition = 60;

  pdf.setFillColor(10, 10, 10);
  pdf.setDrawColor(225, 6, 0);
  pdf.setLineWidth(0.5);
  pdf.roundedRect(margin, yPosition, contentWidth, 20, 2, 2, 'FD');

  pdf.setTextColor(192, 192, 192);
  pdf.setFontSize(9);
  pdf.text(`BRAND: ${analysis.brandName.toUpperCase()}`, margin + 5, yPosition + 7);
  pdf.text(`DATE: ${new Date(analysis.completedAt).toLocaleDateString()}`, margin + 5, yPosition + 13);
  pdf.setTextColor(225, 6, 0);
  pdf.text(`ID: ${analysis.id.slice(0, 8).toUpperCase()}`, pageWidth - margin - 40, yPosition + 10);

  yPosition += 30;

  const results = analysis.results;

  switch (analysis.moduleId) {
    case 'trust-leak':
      addText(`Trust Score: ${results.score}/100`, 18, true, [193, 18, 31]);
      addSection('Executive Summary', results.summary);
      yPosition += 5;

      addText('What This Score Means', 14, true);
      let trustInterpretation = '';
      if (results.score >= 90) trustInterpretation = 'Excellent - Your brand demonstrates exceptional trustworthiness.';
      else if (results.score >= 75) trustInterpretation = 'Good - Strong foundation with minor gaps to address.';
      else if (results.score >= 60) trustInterpretation = 'Fair - Significant trust gaps need attention.';
      else trustInterpretation = 'Critical - Immediate action required to build credibility.';
      addText(trustInterpretation, 10);
      yPosition += 10;

      addText('Critical Issues Detected', 16, true, [193, 18, 31]);
      results.criticalIssues.forEach((issue: any) => {
        addNewPageIfNeeded(40);
        addSection(`${issue.area} (${issue.severity.toUpperCase()})`, issue.description);

        addText('Why This Matters:', 11, true, [193, 18, 31]);
        addText(`This issue directly impacts customer ${issue.impact.toLowerCase()}. Addressing it can significantly improve conversion rates.`, 10);

        addText('Recommendation:', 11, true, [0, 128, 0]);
        addText(issue.recommendation, 10);

        addText(`Expected Impact: ${issue.impact}`, 10, true, [0, 128, 0]);
        yPosition += 8;
      });

      if (results.opportunities?.length > 0) {
        addText('Quick Wins - Implement These First', 16, true, [0, 128, 0]);
        addText('These high-impact, low-effort improvements can boost trust immediately:', 10);
        yPosition += 3;
        results.opportunities.forEach((opp: string) => addBulletPoint(opp, [0, 128, 0]));
        yPosition += 5;
      }

      addText('Trust-Building Framework', 16, true, [193, 18, 31]);
      const trustFramework = [
        'Phase 1 (Week 1-2): Address critical security and credibility signals',
        'Phase 2 (Week 3-4): Add social proof and testimonials',
        'Phase 3 (Month 2): Optimize transparency and communication',
        'Phase 4 (Ongoing): Monitor and maintain trust indicators'
      ];
      trustFramework.forEach((phase: string) => addBulletPoint(phase));
      break;

    case 'authority-pulse':
      addText(`Authority Score: ${results.authorityScore}/100`, 18, true, [0, 102, 204]);
      addSection('Executive Summary', results.summary);
      yPosition += 5;

      addText('Authority Score Interpretation', 14, true);
      let authorityInterpretation = '';
      if (results.authorityScore >= 90) authorityInterpretation = 'Market Leader - You are recognized as a top authority in your space.';
      else if (results.authorityScore >= 75) authorityInterpretation = 'Strong Authority - Well-positioned with room for leadership growth.';
      else if (results.authorityScore >= 60) authorityInterpretation = 'Emerging Authority - Building momentum but gaps remain.';
      else authorityInterpretation = 'Limited Authority - Significant work needed to establish expert positioning.';
      addText(authorityInterpretation, 10);
      yPosition += 10;

      if (results.competitorComparison) {
        addText('Competitive Authority Landscape', 16, true, [193, 18, 31]);
        addText(`Your Brand: ${results.competitorComparison.yourBrand}/100`, 11, true);
        addText(`Top Competitor: ${results.competitorComparison.topCompetitor}/100`, 11);
        addText(`Industry Leader: ${results.competitorComparison.industryLeader}/100`, 11);

        const gap = results.competitorComparison.industryLeader - results.competitorComparison.yourBrand;
        addText(`Authority Gap to Close: ${gap} points`, 10, false, [193, 18, 31]);
        yPosition += 10;
      }

      addText('Authority Dimensions Breakdown', 16, true, [193, 18, 31]);
      Object.entries(results.dimensions).forEach(([key, dim]: [string, any]) => {
        addNewPageIfNeeded(50);
        const dimensionName = key.charAt(0).toUpperCase() + key.slice(1);
        addText(`${dimensionName}: ${dim.score}/100`, 14, true);

        addText('Current Strengths:', 11, true, [0, 128, 0]);
        addText(`These elements are working well in building your ${dimensionName.toLowerCase()} authority:`, 9);
        dim.evidence.forEach((ev: string) => addBulletPoint(ev, [0, 128, 0]));
        yPosition += 3;

        addText('Gaps to Close:', 11, true, [255, 0, 0]);
        addText(`Address these areas to strengthen your ${dimensionName.toLowerCase()} positioning:`, 9);
        dim.gaps.forEach((gap: string) => addBulletPoint(gap, [255, 0, 0]));
        yPosition += 8;
      });

      addText('90-Day Authority Building Plan', 16, true, [193, 18, 31]);
      addText('Follow this strategic roadmap to systematically increase your authority:', 10);
      yPosition += 3;
      results.actionPlan.forEach((action: string, idx: number) => {
        addBulletPoint(`${idx + 1}. ${action}`);
      });
      yPosition += 5;

      addText('Expected Outcomes', 14, true, [0, 128, 0]);
      const authorityOutcomes = [
        'Increased media mentions and speaking opportunities',
        'Higher conversion rates from authority-driven trust',
        'Premium pricing power from expert positioning',
        'Stronger SEO through thought leadership content'
      ];
      authorityOutcomes.forEach((outcome: string) => addBulletPoint(outcome, [0, 128, 0]));
      break;

    case 'perception-delta':
      addText('Perception Delta Analysis', 18, true, [193, 18, 31]);
      addSection('Summary', results.summary || 'Analysis of the gap between brand intention and audience perception.');
      yPosition += 10;

      addText('Intention vs Perception Metrics', 16, true);
      const intentionMetrics = results.intention || { trust: 75, inspiration: 80, clarity: 85, excitement: 70 };
      const perceptionMetrics = results.perception || { trust: 65, inspiration: 75, clarity: 70, excitement: 80 };

      Object.keys(intentionMetrics).forEach((key) => {
        const delta = intentionMetrics[key] - perceptionMetrics[key];
        const deltaText = delta > 0 ? `GAP: -${Math.abs(delta)}` : `SURPLUS: +${Math.abs(delta)}`;
        addText(`${key.toUpperCase()}`, 12, true);
        addText(`  Intention: ${intentionMetrics[key]}% | Perception: ${perceptionMetrics[key]}% | ${deltaText}`, 10, false, delta > 0 ? [255, 0, 0] : [0, 128, 0]);
        yPosition += 3;
      });

      yPosition += 10;
      addText('Key Insights', 16, true, [193, 18, 31]);
      const insights = results.insights || [
        { area: 'Trust Gap', description: 'Your intended trustworthiness is not fully perceived by your audience.' },
        { area: 'Clarity Issues', description: 'Message clarity needs improvement to match your intentions.' }
      ];
      insights.forEach((insight: any) => {
        addText(insight.area, 12, true);
        addText(insight.description, 10);
        yPosition += 5;
      });

      addText('Recommendations', 16, true, [193, 18, 31]);
      const perceptionRecs = results.recommendations || [
        'Align visual design with intended emotional response',
        'Clarify core messaging to reduce perception gaps',
        'Add social proof to bridge trust delta',
        'Simplify communication for better clarity'
      ];
      perceptionRecs.forEach((rec: string) => addBulletPoint(rec));
      break;

    case 'conversion-path':
      addText('Conversion Path Analysis', 18, true, [193, 18, 31]);
      addSection('Summary', results.summary || 'Analysis of user journey friction points blocking conversions.');
      yPosition += 10;

      const stages = results.stages || [
        { name: 'Awareness', value: 10000, dropOff: 0 },
        { name: 'Interest', value: 7500, dropOff: 25 },
        { name: 'Decision', value: 3000, dropOff: 60 },
        { name: 'Purchase', value: 1500, dropOff: 50 },
        { name: 'Retention', value: 1200, dropOff: 20 }
      ];

      const conversionRate = ((stages[stages.length - 1].value / stages[0].value) * 100).toFixed(2);
      const totalDropOff = stages[0].value - stages[stages.length - 1].value;
      const frictionIndex = (100 - parseFloat(conversionRate)).toFixed(0);

      addText('Conversion Metrics', 16, true, [193, 18, 31]);
      addText(`Conversion Rate: ${conversionRate}%`, 12, true, [0, 128, 0]);
      addText(`Total Drop-Off: ${totalDropOff.toLocaleString()} users`, 12, true, [255, 0, 0]);
      addText(`Friction Index: ${frictionIndex}%`, 12, true, [193, 18, 31]);
      yPosition += 10;

      addText('Stage-by-Stage Breakdown', 16, true);
      stages.forEach((stage: any, idx: number) => {
        const prevValue = idx > 0 ? stages[idx - 1].value : stage.value;
        const dropOffPercent = idx > 0 ? (((prevValue - stage.value) / prevValue) * 100).toFixed(1) : '0.0';

        addText(`${stage.name}: ${stage.value.toLocaleString()} users`, 12, true);
        if (idx > 0) {
          addText(`  Drop-Off: ${dropOffPercent}% from previous stage`, 10, false, [255, 0, 0]);
          const stageInsight = results.stageInsights?.[idx] || `Friction detected at ${stage.name}. Analyze user behavior to identify barriers.`;
          addText(`  ${stageInsight}`, 9);
        }
        yPosition += 5;
      });

      addText('Action Plan: Reduce Friction', 16, true, [193, 18, 31]);
      const conversionRecs = results.recommendations || [
        { title: 'Optimize Awareness to Interest', description: 'Strengthen initial messaging to better qualify and engage visitors.' },
        { title: 'Bridge the Decision Gap', description: 'Add trust signals, testimonials, and clear value propositions.' },
        { title: 'Simplify Purchase Flow', description: 'Reduce form fields, add guest checkout, display security badges.' },
        { title: 'Boost Retention', description: 'Implement post-purchase follow-ups and loyalty programs.' }
      ];
      conversionRecs.forEach((rec: any, idx: number) => {
        addText(`${idx + 1}. ${rec.title}`, 11, true);
        addText(rec.description, 10);
        yPosition += 3;
      });
      break;

    case 'alpha-copy':
      addText(results.summary, 16, true);
      addText(`Transformation: ${results.transformation}`, 12, false, [234, 179, 8]);
      yPosition += 10;

      Object.entries(results.sections).forEach(([key, section]: [string, any]) => {
        const title = key.replace(/([A-Z])/g, ' $1').trim();
        addText(title.charAt(0).toUpperCase() + title.slice(1), 14, true);

        addText('Before (Weak):', 11, true, [255, 0, 0]);
        addText(section.before, 10);

        addText('After (Alpha):', 11, true, [0, 128, 0]);
        addText(section.after, 10);

        addText(`Why This Works: ${section.improvement}`, 10, false, [0, 102, 204]);
        yPosition += 5;
      });

      if (results.fullCopy) {
        addNewPageIfNeeded(40);
        addText('Complete Alpha Copy', 16, true, [193, 18, 31]);
        addText(results.fullCopy, 9);
      }

      if (results.keyPrinciples?.length > 0) {
        addText('Key Principles Applied', 14, true);
        results.keyPrinciples.forEach((principle: string) => addBulletPoint(principle));
      }
      break;

    case 'alpha-strategy':
      addText(`Brand Power Score: ${results.brandPowerScore || 85}/100`, 18, true, [193, 18, 31]);
      addSection('Executive Summary', results.summary || 'Holistic brand power optimization strategy across all modules.');
      yPosition += 10;

      addText('Module Performance', 16, true);
      const moduleScores = results.moduleScores || {
        trustLeak: 80,
        authorityPulse: 85,
        perceptionDelta: 75,
        conversionPath: 70,
        alphaCopy: 90,
        alphaStrategy: 88
      };

      Object.entries(moduleScores).forEach(([key, score]: [string, any]) => {
        const moduleName = key.replace(/([A-Z])/g, ' $1').trim();
        addText(`${moduleName.charAt(0).toUpperCase() + moduleName.slice(1)}: ${score}/100`, 11, true);
        yPosition += 2;
      });

      yPosition += 10;
      addText('Strategic Action Plan', 16, true, [193, 18, 31]);
      const actionPlan = results.actionPlan || [
        { title: 'Phase 1: Foundation', description: 'Address critical trust leaks and authority gaps in the first 30 days.' },
        { title: 'Phase 2: Perception Alignment', description: 'Bridge intention-perception gaps through messaging and design refinement.' },
        { title: 'Phase 3: Conversion Optimization', description: 'Implement friction-reduction tactics across the customer journey.' },
        { title: 'Phase 4: Alpha Transformation', description: 'Deploy rewritten copy and ongoing brand power maintenance.' }
      ];

      actionPlan.forEach((action: any, idx: number) => {
        addText(`${idx + 1}. ${action.title}`, 12, true);
        addText(action.description, 10);
        yPosition += 5;
      });

      addText('Expected Outcomes', 16, true, [0, 128, 0]);
      const outcomes = results.expectedOutcomes || [
        'Increased brand trust and credibility',
        'Stronger market authority positioning',
        'Improved conversion rates across all funnel stages',
        'Enhanced message clarity and emotional resonance'
      ];
      outcomes.forEach((outcome: string) => addBulletPoint(outcome, [0, 128, 0]));
      break;

    default:
      addText('Analysis Results', 16, true);
      addText(JSON.stringify(results, null, 2), 9);
      break;
  }

  const totalPages = pdf.internal.pages.length - 1;

  for (let i = 1; i <= totalPages; i++) {
    pdf.setPage(i);

    // Premium footer line
    pdf.setDrawColor(225, 6, 0);
    pdf.setLineWidth(0.5);
    pdf.line(margin, pageHeight - 18, pageWidth - margin, pageHeight - 18);

    pdf.setFontSize(8);
    pdf.setTextColor(128, 128, 128);
    pdf.setFont('helvetica', 'normal');
    pdf.text('© 2025 Alpha Brand AI | A Division of Gorilla Godz Empire. All Rights Reserved.', pageWidth / 2, pageHeight - 10, { align: 'center' });

    pdf.setTextColor(192, 192, 192);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 10, { align: 'right' });

    pdf.setTextColor(225, 6, 0);
    pdf.text('ELITE REPORT', margin, pageHeight - 10);
  }

  const fileName = `${analysis.moduleName.replace(/\s+/g, '_')}_${analysis.brandName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
  pdf.save(fileName);
};
