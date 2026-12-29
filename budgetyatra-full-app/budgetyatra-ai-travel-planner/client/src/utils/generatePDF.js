import { jsPDF } from 'jspdf';
import { formatIndianNumber } from './formatCurrency.js';

const cleanText = (value) => {
  if (value === undefined || value === null) return '';
  return String(value)
    .replace(/₹/g, 'INR ')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[—–]/g, '-')
    .replace(/•/g, '|')
    .replace(/·/g, '|')
    .replace(/[^\x20-\x7E\n]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
};

const formatInrAscii = (amount) => `INR ${formatIndianNumber(amount)}`;

// Draws a crisp vector Rupee glyph (₹) at (x, y) baseline using jsPDF lines so
// the Indian currency symbol renders cleanly without needing an external font CDN.
const drawRupeeGlyph = (doc, x, y, fontSize) => {
  const s = fontSize / 10;
  const prevWidth = doc.getLineWidth();
  doc.setLineWidth(0.32 * s);

  const topY = y - 2.35 * s;
  const midY = y - 1.55 * s;
  const rightX = x + 1.55 * s;
  const loopRightX = x + 1.15 * s;

  // Two horizontal bars
  doc.line(x, topY, rightX, topY);
  doc.line(x, midY, rightX, midY);
  // Top vertical stem + rounded curve
  doc.line(x + 0.15 * s, topY, x + 0.15 * s, midY - 0.1 * s);
  doc.line(x + 0.15 * s, topY, loopRightX, topY + 0.32 * s);
  doc.line(loopRightX, topY + 0.32 * s, loopRightX, midY + 0.25 * s);
  doc.line(loopRightX, midY + 0.25 * s, x + 0.22 * s, y - 0.9 * s);
  // Diagonal leg
  doc.line(x + 0.22 * s, y - 0.9 * s, x + 1.38 * s, y);

  doc.setLineWidth(prevWidth);
  return 2.0 * s;
};

const drawInrText = (doc, amount, x, y, fontSize, color = [28, 25, 23], align = 'left') => {
  const formatted = formatIndianNumber(amount);
  doc.setFontSize(fontSize);
  doc.setTextColor(...color);
  doc.setDrawColor(...color);

  const glyphWidth = 2.0 * (fontSize / 10) + 0.4;
  const numWidth = doc.getTextWidth(formatted);
  const totalWidth = glyphWidth + numWidth;

  let startX = x;
  if (align === 'right') startX = x - totalWidth;
  else if (align === 'center') startX = x - totalWidth / 2;

  drawRupeeGlyph(doc, startX, y, fontSize);
  doc.text(formatted, startX + glyphWidth, y);
};

const STATUS_LABELS = {
  within_budget: 'Within Budget',
  near_budget: 'Near Budget',
  over_budget: 'Over Budget',
};

export const generateTripPDF = (trip) => {
  if (!trip) {
    throw new Error('No trip data available to generate PDF.');
  }

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = 0;

  const ensureSpace = (neededHeight) => {
    if (y + neededHeight > pageHeight - 16) {
      doc.addPage();
      y = 18;
    }
  };

  const addSectionHeading = (title) => {
    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 118, 110);
    doc.text(cleanText(title).toUpperCase(), margin, y);
    y += 2;
    doc.setDrawColor(249, 115, 22);
    doc.setLineWidth(0.6);
    doc.line(margin, y, margin + 28, y);
    y += 6;
  };

  const addWrappedText = (text, fontSize = 9.5, color = [87, 83, 78], lineHeight = 4.6, fontStyle = 'normal') => {
    const cleaned = cleanText(text);
    if (!cleaned) return;
    doc.setFont('helvetica', fontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(cleaned, contentWidth);
    for (const line of lines) {
      ensureSpace(lineHeight + 2);
      doc.text(line, margin, y);
      y += lineHeight;
    }
  };

  // Header Banner
  doc.setFillColor(15, 118, 110);
  doc.rect(0, 0, pageWidth, 42, 'F');

  doc.setFillColor(249, 115, 22);
  doc.roundedRect(margin, 8, 9, 9, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text('BY', margin + 2.1, 14);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('BudgetYatra', margin + 12, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(204, 251, 241);
  doc.text('AI-Powered Budget Travel Planner', margin + 12, 18.2);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  const titleLines = doc.splitTextToSize(cleanText(trip.tripTitle || `Trip to ${trip.destination}`), contentWidth);
  doc.text(titleLines[0] || `Trip to ${cleanText(trip.destination)}`, margin, 29);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(240, 253, 250);
  const metaParts = [
    cleanText(trip.destination),
    `${trip.days} Day${trip.days === 1 ? '' : 's'}`,
    `${trip.travellers} Traveler${trip.travellers === 1 ? '' : 's'}`,
    trip.travelType ? cleanText(trip.travelType) : null,
    trip.accommodation ? cleanText(trip.accommodation) : null,
  ].filter(Boolean);
  doc.text(metaParts.join('  |  '), margin, 36.2);

  y = 52;

  // Trip Summary KPI Cards
  const totalBudget = Number(trip.totalBudget) || 0;
  const estTotal = Number(trip.estimatedTotalCost) || 0;
  const diff = totalBudget - estTotal;
  const statusLabel = STATUS_LABELS[trip.budgetStatus] || 'Within Budget';

  const cardGap = 4;
  const cardWidth = (contentWidth - cardGap * 3) / 4;
  const cards = [
    { label: 'TOTAL BUDGET', amount: totalBudget, color: [28, 25, 23] },
    { label: 'EST. COST', amount: estTotal, color: [15, 118, 110] },
    {
      label: diff >= 0 ? 'REMAINING' : 'EXCESS',
      amount: Math.abs(diff),
      color: diff >= 0 ? [22, 101, 52] : [153, 27, 27],
    },
    { label: 'STATUS', text: statusLabel, color: [249, 115, 22] },
  ];

  cards.forEach((card, idx) => {
    const cx = margin + idx * (cardWidth + cardGap);
    doc.setFillColor(250, 250, 247);
    doc.setDrawColor(225, 222, 215);
    doc.setLineWidth(0.3);
    doc.roundedRect(cx, y, cardWidth, 18, 2.5, 2.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(120, 113, 108);
    doc.text(card.label, cx + 3.5, y + 6);

    doc.setFont('helvetica', 'bold');
    if (card.text) {
      doc.setFontSize(9.5);
      doc.setTextColor(...card.color);
      doc.text(card.text, cx + 3.5, y + 13);
    } else {
      drawInrText(doc, card.amount, cx + 3.5, y + 13.2, 10.5, card.color, 'left');
    }
  });

  y += 25;

  if (trip.summary) {
    addWrappedText(trip.summary, 9.5, [87, 83, 78], 4.8);
    y += 4;
  }

  // Expense Breakdown
  const bd = trip.expenseBreakdown || {};
  const breakdownItems = [
    { label: 'Hotels & Stay', value: Number(bd.stay) || 0, color: [15, 118, 110] },
    { label: 'Food & Drinks', value: Number(bd.food) || 0, color: [249, 115, 22] },
    { label: 'Local Transport', value: Number(bd.transport) || 0, color: [99, 102, 241] },
    { label: 'Attractions & Activities', value: Number(bd.activities) || 0, color: [245, 158, 11] },
    { label: 'Miscellaneous', value: Number(bd.miscellaneous) || 0, color: [236, 72, 153] },
  ];

  addSectionHeading('Budget Breakdown (Estimated)');
  breakdownItems.forEach((item) => {
    ensureSpace(10);
    const pct = estTotal > 0 ? Math.round((item.value / estTotal) * 100) : 0;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(28, 25, 23);
    doc.text(item.label, margin, y);

    const barX = margin + 48;
    const barW = contentWidth - 88;
    doc.setFillColor(240, 238, 233);
    doc.roundedRect(barX, y - 2.8, barW, 3.2, 1.5, 1.5, 'F');

    const fillW = Math.max(0, Math.min(barW, (barW * pct) / 100));
    if (fillW > 0) {
      doc.setFillColor(...item.color);
      doc.roundedRect(barX, y - 2.8, fillW, 3.2, 1.5, 1.5, 'F');
    }

    doc.setFont('helvetica', 'bold');
    drawInrText(doc, item.value, margin + contentWidth - 13, y, 9, [28, 25, 23], 'right');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(120, 113, 108);
    doc.text(`${pct}%`, margin + contentWidth, y, { align: 'right' });

    y += 7;
  });

  y += 3;

  // Daily Itinerary
  if (Array.isArray(trip.itinerary) && trip.itinerary.length > 0) {
    addSectionHeading('Day-Wise Itinerary');

    trip.itinerary.forEach((day) => {
      const slots = [
        `Morning: ${cleanText(day.morning)}`,
        `Afternoon: ${cleanText(day.afternoon)}`,
        `Evening: ${cleanText(day.evening)}`,
        day.foodSuggestion ? `Food Suggestion: ${cleanText(day.foodSuggestion)}` : null,
      ].filter(Boolean);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      const wrappedSlots = slots.map((s) => doc.splitTextToSize(s, contentWidth - 8));
      const totalLines = wrappedSlots.reduce((acc, arr) => acc + arr.length, 0);
      const boxHeight = 14 + totalLines * 4.2 + 3;

      ensureSpace(Math.min(boxHeight, 70));

      doc.setFillColor(250, 250, 247);
      doc.setDrawColor(225, 222, 215);
      doc.setLineWidth(0.3);
      doc.roundedRect(margin, y, contentWidth, boxHeight, 2.5, 2.5, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(249, 115, 22);
      doc.text(`DAY ${day.day}`, margin + 4, y + 5.5);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(28, 25, 23);
      doc.text(cleanText(day.title || `Day ${day.day}`), margin + 18, y + 5.5);

      drawInrText(doc, day.estimatedCost || 0, margin + contentWidth - 4, y + 5.5, 8.5, [15, 118, 110], 'right');

      let lineY = y + 11.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(87, 83, 78);

      wrappedSlots.forEach((lines) => {
        lines.forEach((line) => {
          doc.text(line, margin + 4, lineY);
          lineY += 4.2;
        });
      });

      y += boxHeight + 4;
    });
  }

  // Hotel Recommendations
  if (Array.isArray(trip.hotelRecommendations) && trip.hotelRecommendations.length > 0) {
    y += 2;
    addSectionHeading('Hotel Recommendations (Estimated)');
    trip.hotelRecommendations.forEach((hotel) => {
      const details = [
        cleanText(hotel.name),
        hotel.area ? `Area: ${cleanText(hotel.area)}` : null,
        hotel.category ? cleanText(hotel.category) : null,
        hotel.estimatedPricePerNight ? cleanText(hotel.estimatedPricePerNight) : null,
      ].filter(Boolean).join('  |  ');
      addWrappedText(`- ${details}`, 8.8, [68, 64, 60], 4.6);
    });
    y += 3;
  }

  // Food Recommendations
  if (Array.isArray(trip.foodRecommendations) && trip.foodRecommendations.length > 0) {
    addSectionHeading('Food Recommendations');
    trip.foodRecommendations.forEach((food) => {
      const details = [
        cleanText(food.name),
        food.specialty ? cleanText(food.specialty) : null,
        food.estimatedCost ? cleanText(food.estimatedCost) : null,
      ].filter(Boolean).join('  |  ');
      addWrappedText(`- ${details}`, 8.8, [68, 64, 60], 4.6);
    });
    y += 3;
  }

  // Transportation Suggestions
  if (Array.isArray(trip.transportationSuggestions) && trip.transportationSuggestions.length > 0) {
    addSectionHeading('Transportation Suggestions');
    trip.transportationSuggestions.forEach((item) => {
      addWrappedText(`- ${cleanText(item)}`, 8.8, [68, 64, 60], 4.6);
    });
    y += 3;
  }

  // Hidden Gems
  if (Array.isArray(trip.hiddenGems) && trip.hiddenGems.length > 0) {
    addSectionHeading('Hidden Gems');
    trip.hiddenGems.forEach((gem) => {
      addWrappedText(`- ${cleanText(gem)}`, 8.8, [68, 64, 60], 4.6);
    });
    y += 3;
  }

  // Travel Tips
  if (Array.isArray(trip.travelTips) && trip.travelTips.length > 0) {
    addSectionHeading('Travel & Budget Tips');
    trip.travelTips.forEach((tip) => {
      addWrappedText(`- ${cleanText(tip)}`, 8.8, [68, 64, 60], 4.6);
    });
    y += 3;
  }

  // Disclaimer note
  ensureSpace(12);
  addWrappedText(
    `Note: Prices and recommendations are AI-generated estimates (Total Est.: ${formatInrAscii(estTotal)}). Verify live availability and fares before booking.`,
    7.5,
    [120, 113, 108],
    3.8,
    'italic'
  );

  // Page Footers
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setDrawColor(225, 222, 215);
    doc.setLineWidth(0.2);
    doc.line(margin, pageHeight - 11, pageWidth - margin, pageHeight - 11);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(120, 113, 108);
    doc.text('Generated by BudgetYatra - Plan Smart. Travel More.', margin, pageHeight - 6.5);
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - margin, pageHeight - 6.5, { align: 'right' });
  }

  const safeDest = cleanText(trip.destination || 'Trip').replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase();
  const filename = `BudgetYatra-${safeDest}-${trip.days || 1}days.pdf`;
  doc.save(filename);
  return filename;
};
