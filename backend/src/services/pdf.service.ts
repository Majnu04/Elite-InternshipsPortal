import fs from 'fs';
import path from 'path';
import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import { BRAND_ASSETS_BASE64 } from '../config/brandAssets';

export interface OfferLetterPdfInput {
  referenceId: string;
  companyName: string;
  companyWebsite: string;
  companyAddress: string;
  companyEmail: string;
  companyPhone: string;
  udyamRegNo: string;
  studentName: string;
  studentEmail: string;
  college: string;
  internshipRole: string;
  technologyDomain: string;
  startDate: Date;
  endDate: Date;
  durationLabel: string;
  mode: string;
  issueDate: Date;
  offerValidTill?: Date;
  engagementType?: string;
  monthlyStipend?: number;
  totalStipend?: number;
  reportingTo?: string;
  workLocation?: string;
  authorityName: string;
  authorityTitle: string;
  includeAuthorizedSignature?: boolean;
  includeCompanyStamp?: boolean;
}

export interface CertificatePdfInput {
  certificateId: string;
  companyName: string;
  companyWebsite: string;
  companyAddress?: string;
  udyamRegNo?: string;
  studentName: string;
  internCode?: string;
  internshipRole?: string;
  internshipDomain: string;
  internshipDuration: string;
  startDate?: Date;
  endDate?: Date;
  completionDate: Date;
  issuedAt: Date;
  authorityName: string;
  authorityTitle: string;
  verificationUrl: string;
}

function resolveAsset(filename: 'logo.png' | 'signature.png' | 'stamp.png'): Buffer | null {
  const staticMap: Record<'logo.png' | 'signature.png' | 'stamp.png', string[]> = {
    'logo.png': [
      path.resolve(__dirname, 'assets/logo.png'),
      path.resolve(__dirname, 'backend/assets/logo.png'),
      path.resolve(process.cwd(), 'assets/logo.png'),
      path.resolve(process.cwd(), 'backend/assets/logo.png'),
      path.resolve(__dirname, '../assets/logo.png'),
      path.resolve(__dirname, '../../assets/logo.png'),
    ],
    'signature.png': [
      path.resolve(__dirname, 'assets/signature.png'),
      path.resolve(__dirname, 'backend/assets/signature.png'),
      path.resolve(process.cwd(), 'assets/signature.png'),
      path.resolve(process.cwd(), 'backend/assets/signature.png'),
      path.resolve(__dirname, '../assets/signature.png'),
      path.resolve(__dirname, '../../assets/signature.png'),
    ],
    'stamp.png': [
      path.resolve(__dirname, 'assets/stamp.png'),
      path.resolve(__dirname, 'backend/assets/stamp.png'),
      path.resolve(process.cwd(), 'assets/stamp.png'),
      path.resolve(process.cwd(), 'backend/assets/stamp.png'),
      path.resolve(__dirname, '../assets/stamp.png'),
      path.resolve(__dirname, '../../assets/stamp.png'),
    ],
  };
  for (const p of staticMap[filename]) {
    if (fs.existsSync(p)) {
      return fs.readFileSync(p);
    }
  }
  const fallbackB64 = BRAND_ASSETS_BASE64[filename];
  return fallbackB64 ? Buffer.from(fallbackB64, 'base64') : null;
}

function formatDDMMYYYY(d: Date): string {
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return '—';
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).formatToParts(dt);
  const dd = parts.find((p) => p.type === 'day')?.value || '01';
  const mm = parts.find((p) => p.type === 'month')?.value || '01';
  const yyyy = parts.find((p) => p.type === 'year')?.value || '1970';
  return `${dd}/${mm}/${yyyy}`;
}

function formatWeekday(d: Date): string {
  return new Date(d).toLocaleDateString('en-IN', { weekday: 'long', timeZone: 'Asia/Kolkata' });
}

function formatLongDate(d: Date): string {
  return new Date(d).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

function formatINR(amount: number): string {
  return amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function numberToIndianWords(num: number): string {
  const n = Math.round(num);
  if (n === 0) return 'Zero';
  const ones = [
    '',
    'One',
    'Two',
    'Three',
    'Four',
    'Five',
    'Six',
    'Seven',
    'Eight',
    'Nine',
    'Ten',
    'Eleven',
    'Twelve',
    'Thirteen',
    'Fourteen',
    'Fifteen',
    'Sixteen',
    'Seventeen',
    'Eighteen',
    'Nineteen',
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const twoDigits = (x: number): string => {
    if (x < 20) return ones[x];
    return `${tens[Math.floor(x / 10)]}${x % 10 ? ' ' + ones[x % 10] : ''}`;
  };
  const threeDigits = (x: number): string => {
    const h = Math.floor(x / 100);
    const rem = x % 100;
    return `${h ? ones[h] + ' Hundred' : ''}${h && rem ? ' ' : ''}${rem ? twoDigits(rem) : ''}`;
  };

  let val = n;
  const parts: string[] = [];
  const crore = Math.floor(val / 10000000);
  val %= 10000000;
  const lakh = Math.floor(val / 100000);
  val %= 100000;
  const thousand = Math.floor(val / 1000);
  val %= 1000;

  if (crore) parts.push(`${twoDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (val) parts.push(threeDigits(val));
  return parts.join(' ').trim();
}

function formatDurationWithMonthsAndWeeks(durationLabel: string): string {
  const clean = (durationLabel || '').trim();
  const hasMonth = /\bmonth/i.test(clean);
  const hasWeek = /\bweek/i.test(clean);
  if (hasMonth && hasWeek) return clean;
  if (hasMonth) {
    const m = clean.match(/(\d+(?:\.\d+)?)\s*month/i);
    if (m) {
      const months = Math.max(1, Math.round(parseFloat(m[1])));
      return `${months} Month${months > 1 ? 's' : ''} (${months * 4} Weeks)`;
    }
  }
  if (hasWeek) {
    const w = clean.match(/(\d+(?:\.\d+)?)\s*week/i);
    if (w) {
      const weeks = Math.max(1, Math.round(parseFloat(w[1])));
      if (weeks % 4 === 0) {
        const months = weeks / 4;
        return `${months} Month${months > 1 ? 's' : ''} (${weeks} Weeks)`;
      }
      return clean;
    }
  }
  return clean || '4 Months (16 Weeks)';
}

function estimateMonthsFromDates(start: Date, end: Date, durationLabel: string): number {
  const monthMatch = durationLabel.match(/(\d+(?:\.\d+)?)\s*m(?:onth|onths|o)?\b/i);
  if (monthMatch) return Math.max(1, Math.round(parseFloat(monthMatch[1])));
  const weekMatch = durationLabel.match(/(\d+(?:\.\d+)?)\s*w(?:eek|eeks|k)?\b/i);
  if (weekMatch) return Math.max(1, Math.round(parseFloat(weekMatch[1]) / 4));
  const diffDays = Math.max(
    1,
    Math.round((new Date(end).getTime() - new Date(start).getTime()) / (1000 * 60 * 60 * 24))
  );
  return Math.max(1, Math.round(diffDays / 30));
}

export async function generateOfferLetterPdf(input: OfferLetterPdfInput): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 120, bottom: 82, left: 48, right: 48 },
      bufferPages: true,
    });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const pageWidth = doc.page.width; // 595.28
    const left = 48;
    const contentWidth = pageWidth - left * 2; // 499.28
    const safeBottom = doc.page.height - 88; // Leave room for footer

    const startStr = formatDDMMYYYY(input.startDate);
    const endStr = formatDDMMYYYY(input.endDate);
    const issueStr = formatDDMMYYYY(input.issueDate);
    const validTillDate =
      input.offerValidTill ||
      new Date(new Date(input.startDate).getTime() - 2 * 24 * 60 * 60 * 1000);
    const validTillStr = formatDDMMYYYY(validTillDate);

    const monthlyStipend = Number(input.monthlyStipend || 0);
    const formattedDuration = formatDurationWithMonthsAndWeeks(input.durationLabel);
    const months = estimateMonthsFromDates(input.startDate, input.endDate, formattedDuration);
    const totalStipend =
      input.totalStipend !== undefined ? Number(input.totalStipend) : monthlyStipend * months;
    const workLocation = input.workLocation || 'Hyderabad';

    const engagementType =
      input.engagementType ||
      (monthlyStipend > 0 ? 'Fixed-term Internship (Stipend-based)' : 'Fixed-term Internship');

    const modeDisplay =
      input.mode === 'Hybrid'
        ? `Hybrid (Remote + On-site, ${workLocation})`
        : input.mode === 'On-site'
        ? `On-site (${workLocation})`
        : 'Remote';

    const reportingTo =
      input.reportingTo || `Management / Assigned Mentor, ${input.companyName}`;

    const ensureSpace = (needed: number) => {
      if (doc.y + needed > safeBottom) {
        doc.addPage();
        doc.y = 122;
      }
    };

    const drawSectionHeading = (title: string) => {
      ensureSpace(44);
      doc.moveDown(0.5);
      doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(11).text(title, left, doc.y);
      doc.moveDown(0.25);
    };

    const drawParagraph = (text: string) => {
      ensureSpace(32);
      doc
        .fillColor('#1F2937')
        .font('Helvetica')
        .fontSize(9.5)
        .text(text, left, doc.y, { width: contentWidth, lineGap: 2.5 });
      doc.moveDown(0.35);
    };

    const drawBullets = (items: string[]) => {
      for (const item of items) {
        ensureSpace(26);
        const startY = doc.y;
        doc.fillColor('#1F2937').font('Helvetica').fontSize(9.5).text('•', left + 8, startY);
        doc
          .fillColor('#1F2937')
          .font('Helvetica')
          .fontSize(9.5)
          .text(item, left + 22, startY, { width: contentWidth - 22, lineGap: 2 });
        doc.moveDown(0.2);
      }
      doc.moveDown(0.15);
    };

    // ================= PAGE 1 HEADER META =================
    doc.y = 122;
    const metaY = doc.y;
    doc
      .fillColor('#111827')
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .text(`Ref No: ${input.referenceId}`, left, metaY);
    doc
      .fillColor('#111827')
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .text(`Date: ${issueStr}`, left, metaY, { width: contentWidth, align: 'right' });

    doc.y = metaY + 24;
    doc
      .fillColor('#CBD5E1')
      .font('Helvetica-Bold')
      .fontSize(18)
      .text('OFFER LETTER', left, doc.y, { width: contentWidth, align: 'center' });

    doc.moveDown(0.35);
    doc
      .fillColor('#64748B')
      .font('Helvetica')
      .fontSize(8)
      .text('PRIVATE & CONFIDENTIAL', left, doc.y);

    doc.moveDown(0.3);
    doc
      .fillColor('#111827')
      .font('Helvetica-Bold')
      .fontSize(10.5)
      .text(input.studentName, left, doc.y);
    doc
      .fillColor('#374151')
      .font('Helvetica')
      .fontSize(9.5)
      .text(`Email: ${input.studentEmail}`, left, doc.y + 2);

    doc.moveDown(0.75);
    doc
      .fillColor('#111827')
      .font('Helvetica-Bold')
      .fontSize(10)
      .text(`Subject: Offer of ${input.mode} Internship as ${input.internshipRole}`, left, doc.y);

    doc.moveDown(0.5);
    doc
      .fillColor('#1F2937')
      .font('Helvetica')
      .fontSize(9.5)
      .text(`Dear ${input.studentName},`, left, doc.y);

    doc.moveDown(0.4);
    doc
      .font('Helvetica')
      .text('Congratulations! We are delighted to offer you the position of ', left, doc.y, {
        continued: true,
        width: contentWidth,
        lineGap: 2.5,
      })
      .font('Helvetica-Bold')
      .text(input.internshipRole, { continued: true })
      .font('Helvetica')
      .text(' at ', { continued: true })
      .font('Helvetica-Bold')
      .text(input.companyName, { continued: true })
      .font('Helvetica')
      .text(
        ' (“the Company”). Following our discussions, we were impressed by your skills, problem-solving ability and enthusiasm, and we are confident that you will be a valuable addition to our engineering team.'
      );

    doc.moveDown(0.45);
    const modeIntro =
      input.mode === 'Hybrid'
        ? `This is a hybrid internship, combining remote work with on-site work at our ${workLocation} office as required by the management. This letter sets out the terms and conditions of your engagement. Please read it carefully before accepting.`
        : input.mode === 'On-site'
        ? `This is an on-site internship based at our ${workLocation} office. This letter sets out the terms and conditions of your engagement. Please read it carefully before accepting.`
        : `This is a remote internship conducted online with structured mentor check-ins and reviews. This letter sets out the terms and conditions of your engagement. Please read it carefully before accepting.`;
    drawParagraph(modeIntro);

    // ================= SUMMARY TABLE =================
    const summaryRows: [string, string][] = [
      ['Designation', input.internshipRole],
      ['Engagement Type', engagementType],
      ['Date of Joining', `${startStr} (${formatWeekday(input.startDate)})`],
      ['Duration', `${formattedDuration} (${startStr} – ${endStr})`],
      ['Mode of Work', modeDisplay],
      [
        'Monthly Stipend',
        monthlyStipend > 0
          ? `Rs. ${formatINR(monthlyStipend)} (Rupees ${numberToIndianWords(monthlyStipend)} Only) per month`
          : 'Unpaid / Academic Internship',
      ],
      [
        'Total Stipend',
        monthlyStipend > 0
          ? `Rs. ${formatINR(totalStipend)} for the ${formattedDuration} period`
          : 'Not Applicable',
      ],
      ['Pre-Placement Offer', 'Eligible, based on performance (see Section 13)'],
      ['Reporting To', reportingTo],
      ['Offer Valid Till', validTillStr],
    ];

    const rowHeight = 22;
    const tableHeight = summaryRows.length * rowHeight;
    ensureSpace(tableHeight + 16);
    const tableY = doc.y + 4;

    // Gold left accent bar + rows
    summaryRows.forEach(([label, value], idx) => {
      const ry = tableY + idx * rowHeight;
      const bg = idx % 2 === 0 ? '#F3F4F6' : '#FFFFFF';
      doc.rect(left, ry, contentWidth, rowHeight).fill(bg);
      doc
        .fillColor('#111827')
        .font('Helvetica-Bold')
        .fontSize(9)
        .text(label, left + 12, ry + 6.5, { width: 155 });
      doc
        .fillColor('#1F2937')
        .font('Helvetica')
        .fontSize(9)
        .text(value, left + 172, ry + 6.5, { width: contentWidth - 180 });
    });
    doc.rect(left, tableY, 3, tableHeight).fill('#C9971A');
    doc.y = tableY + tableHeight + 10;

    // ================= SECTIONS 1 TO 17 =================
    drawSectionHeading('1. Commencement & Term');
    drawParagraph(
      `Your internship will commence on ${startStr} and continue for a fixed period of ${formattedDuration}, ending on ${endStr}, unless extended or terminated earlier in accordance with this letter. Joining instructions, onboarding schedule and access details will be shared on your registered email ID before your start date.`
    );

    drawSectionHeading('2. Role & Responsibilities');
    drawParagraph(
      `As a ${input.internshipRole} in the ${input.technologyDomain} domain, you will contribute to software engineering and product deliverables under the guidance of a mentor. Your responsibilities will include, but are not limited to:`
    );
    drawBullets([
      'Designing, developing, testing and deploying application features using the Company’s technology stack;',
      'Building responsive user interfaces and developing secure, scalable APIs and database integrations;',
      'Writing clean, documented and maintainable code, and participating in code reviews and version control workflows;',
      'Identifying, debugging and resolving defects, and supporting deployment and maintenance activities;',
      'Attending daily/weekly stand-ups, planning sessions and progress reviews, and meeting assigned deadlines;',
      'Any other technical tasks reasonably assigned by the management or your mentor.',
    ]);

    drawSectionHeading('3. Learning & Mentorship');
    drawParagraph(
      'You will be assigned a mentor who will guide you on project work, engineering best practices and professional development. You will gain hands-on exposure to real client projects, agile ways of working and industry-standard tools. A mid-term review and a final review will be conducted to share feedback on your performance and growth areas.'
    );

    drawSectionHeading('4. Work Mode, Hours & Availability');
    if (input.mode === 'Hybrid') {
      drawParagraph(
        `This is a hybrid role. You are expected to attend the ${workLocation} office on the days communicated by the management. On remote days, you must arrange your own device and a reliable internet connection, be available online during agreed working hours, and attend all scheduled meetings and reviews. Working hours and the on-site schedule will be communicated by the management and may be revised based on project needs.`
      );
    } else if (input.mode === 'On-site') {
      drawParagraph(
        `This is an on-site role at our ${workLocation} office. You are expected to attend in person during working hours communicated by management and participate in all scheduled team reviews and stand-ups.`
      );
    } else {
      drawParagraph(
        'This is a remote role. You must arrange your own device and a reliable internet connection, be available online during agreed working hours, and attend all scheduled meetings, code reviews, and progress check-ins.'
      );
    }

    drawSectionHeading('5. Stipend & Payment');
    if (monthlyStipend > 0) {
      drawParagraph(
        `You will be paid a consolidated stipend of Rs. ${formatINR(monthlyStipend)} per month (Rs. ${formatINR(totalStipend)} for the full term), subject to the following:`
      );
      drawBullets([
        'The stipend will be paid monthly, on or before the 7th of the following month, by bank transfer to the account you provide;',
        'All payments are subject to applicable statutory deductions, including TDS, as per Government norms;',
        'The stipend for any part of a month will be calculated on a pro-rata basis;',
        'This is a stipend and not a salary. You will not be entitled to Provident Fund, gratuity, bonus, insurance or other employee benefits.',
      ]);
    } else {
      drawParagraph(
        'This is an unpaid academic/training internship focused on structured mentorship, practical project execution, and skill development. No monthly stipend or salary is payable, and you will not be entitled to Provident Fund, gratuity, bonus, insurance, or employee benefits.'
      );
    }

    drawSectionHeading('6. Leave & Attendance');
    drawParagraph(
      'Regular attendance is essential. Any leave must be informed to, and approved by, your mentor or the management in advance (or at the earliest in case of emergencies). Unapproved or extended absence may result in a pro-rata stipend adjustment (if applicable) and may affect the issuance of your completion certificate. Public holidays observed by the Company will be communicated in advance.'
    );

    drawSectionHeading('7. Company Equipment, Tools & Data Security');
    drawParagraph(
      'You shall use the Company’s and clients’ systems, repositories, accounts and tools only for authorised work. You agree to:'
    );
    drawBullets([
      'Protect your login credentials and follow all information-security guidelines shared by the Company;',
      'Not copy, download, share or store project code, data or documents on personal accounts or unauthorised platforms;',
      'Use only licensed or approved software, and immediately report any suspected security incident or data breach;',
      'Return or permanently delete all Company and client materials, and surrender all access, upon completion or termination.',
    ]);

    drawSectionHeading('8. Confidentiality');
    drawParagraph(
      'During and after your internship, you shall keep strictly confidential all non-public information relating to the Company, its clients, projects, source code, designs, processes, pricing, credentials and business plans. You shall not disclose or use such information for any purpose other than the Company’s work. You may be required to sign a separate Non-Disclosure Agreement (NDA) at the time of joining.'
    );

    drawSectionHeading('9. Intellectual Property');
    drawParagraph(
      'All work product created by you in the course of the internship, including source code, designs, documentation, inventions and related materials, shall be the exclusive property of the Company or its clients, and you hereby assign all rights therein to the Company. You shall not reuse or publish such work without prior written permission. You may describe your role and learning in general terms in your resume, without disclosing confidential details.'
    );

    drawSectionHeading('10. Code of Conduct, Ethics & Equal Opportunity');
    drawParagraph(
      'You are expected to act with integrity, professionalism and respect towards colleagues, clients and partners. The Company is an equal opportunity organisation and maintains a zero-tolerance policy towards harassment, discrimination, plagiarism, misuse of resources and any form of unethical conduct, whether in the office or in remote working environments.'
    );

    drawSectionHeading('11. Other Engagements & Conflict of Interest');
    drawParagraph(
      'During the internship, you shall not undertake any engagement that conflicts with the Company’s interests or affects your commitments to the Company, including work for a competitor or for the Company’s clients on a private basis, without prior written approval.'
    );

    drawSectionHeading('12. Termination');
    drawParagraph('This engagement may be ended before the end of the term as follows:');
    drawBullets([
      'Either party may terminate by giving 15 days’ prior written notice;',
      'The Company may terminate immediately, without notice or stipend for the period after termination, in case of misconduct, breach of confidentiality or IP terms, data theft, plagiarism, fraud or serious violation of Company policy;',
      'On termination or completion, you shall promptly hand over all work, code, credentials and materials, and complete a proper knowledge transfer.',
    ]);

    drawSectionHeading('13. Completion, Certificate & Pre-Placement Offer (PPO)');
    drawParagraph(
      'On successful completion of the full term and satisfactory performance, you will receive an Internship Completion Certificate and, where merited, a letter of recommendation. You will also be eligible for a Pre-Placement Offer (PPO) for a full-time position at the Company, based on your performance during the internship and the reviews described in Section 3. The designation, compensation and date of joining for the full-time position will be set out in a separate written offer.'
    );

    drawSectionHeading('14. Nature of Engagement');
    drawParagraph(
      'This is a fixed-term internship and does not create an employer–employee relationship. Except as set out in Section 13, nothing in this letter obliges the Company to offer employment after the internship ends.'
    );

    drawSectionHeading('15. Documents Required at Joining');
    drawParagraph('Please keep the following ready and share them on or before your date of joining:');
    drawBullets([
      'Government-issued photo ID and address proof (e.g., Aadhaar, PAN);',
      'College ID card or bonafide / No-Objection certificate, if currently studying;',
      'Latest resume and educational certificates (copies);',
      ...(monthlyStipend > 0
        ? ['Bank account details (account number, IFSC, account holder name) for stipend payment;']
        : []),
      'Two recent passport-size photographs;',
      'A signed copy of this offer letter (and the NDA, if provided).',
    ]);

    drawSectionHeading('16. Governing Law & Jurisdiction');
    drawParagraph(
      `This letter shall be governed by the laws of India. Any dispute arising out of or in connection with this engagement shall be subject to the exclusive jurisdiction of the courts at ${workLocation}, Telangana.`
    );

    drawSectionHeading('17. Entire Agreement');
    drawParagraph(
      'This letter constitutes the entire understanding between you and the Company regarding the internship and supersedes all prior discussions. Any amendment must be in writing and signed by both parties.'
    );
    drawParagraph(
      `Please confirm your acceptance by signing and returning a copy of this letter on or before ${validTillStr}. This offer will lapse if not accepted by that date. If you have any questions, feel free to write to us at ${input.companyEmail} or call ${input.companyPhone}.`
    );
    drawParagraph(
      'We are excited about the skills you will bring and wish you a rewarding and successful journey with us. Welcome to the Elite Digital Solutions family!'
    );

    // ================= SIGNATORY & CANDIDATE ACCEPTANCE =================
    ensureSpace(260);
    doc.moveDown(0.5);
    doc
      .fillColor('#1F2937')
      .font('Helvetica')
      .fontSize(9.5)
      .text('Yours sincerely,', left, doc.y)
      .font('Helvetica-Bold')
      .text(`For ${input.companyName}`, left, doc.y + 2);

    const sigBlockY = doc.y + 8;
    const signaturePath = input.includeAuthorizedSignature ? resolveAsset('signature.png') : null;
    const stampPath = input.includeCompanyStamp ? resolveAsset('stamp.png') : null;

    if (signaturePath) {
      try {
        doc.image(signaturePath, left, sigBlockY + 4, { fit: [145, 48] });
      } catch {
        // Fallback if signature unreadable
      }
    }
    if (stampPath) {
      try {
        doc.image(stampPath, left + 170, sigBlockY - 10, { fit: [88, 88] });
      } catch {
        // Fallback if stamp unreadable
      }
    }

    const sigLineY = sigBlockY + 60;
    doc.moveTo(left, sigLineY).lineTo(left + 150, sigLineY).strokeColor('#374151').lineWidth(0.8).stroke();
    doc
      .fillColor('#111827')
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .text(input.authorityTitle || 'Authorised Signatory', left, sigLineY + 5)
      .font('Helvetica')
      .fontSize(9)
      .fillColor('#374151')
      .text(input.authorityName ? `${input.authorityName} | ${input.companyName}` : input.companyName)
      .text(`Date: ${issueStr}`);

    // Candidate Acceptance Box
    const acceptBannerY = doc.y + 18;
    doc.rect(left, acceptBannerY, contentWidth, 24).fill('#141414');
    doc
      .fillColor('#D4A017')
      .font('Helvetica-Bold')
      .fontSize(10)
      .text('CANDIDATE ACCEPTANCE', left + 12, acceptBannerY + 7);

    doc.y = acceptBannerY + 34;
    doc
      .fillColor('#1F2937')
      .font('Helvetica')
      .fontSize(9.5)
      .text('I, ', left, doc.y, { continued: true, width: contentWidth, lineGap: 2.5 })
      .font('Helvetica-Bold')
      .text(input.studentName, { continued: true })
      .font('Helvetica')
      .text(', have read and understood the terms and conditions of this offer letter and hereby accept the position of ', {
        continued: true,
      })
      .font('Helvetica-Bold')
      .text(input.internshipRole, { continued: true })
      .font('Helvetica')
      .text(` at ${input.companyName} on the terms stated above. I confirm that I will join on `, {
        continued: true,
      })
      .font('Helvetica-Bold')
      .text(`${startStr}.`);

    const candSigY = doc.y + 38;
    doc.moveTo(left, candSigY).lineTo(left + 220, candSigY).strokeColor('#374151').lineWidth(0.8).stroke();
    doc
      .moveTo(left + 265, candSigY)
      .lineTo(left + contentWidth, candSigY)
      .strokeColor('#374151')
      .lineWidth(0.8)
      .stroke();

    doc
      .fillColor('#111827')
      .font('Helvetica-Bold')
      .fontSize(9)
      .text('Signature', left, candSigY + 5)
      .text('Date & Place', left + 265, candSigY + 5);

    // ================= REPEATING HEADER & FOOTER ON ALL PAGES =================
    const logoPath = resolveAsset('logo.png');
    const range = doc.bufferedPageRange();
    const shortAddress = input.companyAddress.replace(/,?\s*India\s*/i, ' ').replace(/\s+/g, ' ').trim();

    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);
      const savedBottomMargin = doc.page.margins.bottom;
      const savedTopMargin = doc.page.margins.top;
      doc.page.margins.bottom = 0;
      doc.page.margins.top = 0;

      // Top dark banner + gold stripe
      doc.rect(0, 0, pageWidth, 102).fill('#141414');
      doc.rect(0, 102, pageWidth, 3.5).fill('#C9971A');

      if (logoPath) {
        try {
          doc.image(logoPath, left + 4, 8, { fit: [86, 86] });
        } catch {
          // Ignore missing image
        }
      }

      doc
        .fillColor('#FFFFFF')
        .font('Helvetica-Bold')
        .fontSize(14)
        .text(input.companyName, 200, 18, { width: pageWidth - 248, align: 'right' });
      doc
        .fillColor('#D4A017')
        .font('Helvetica-Bold')
        .fontSize(8)
        .text('Elite CareerHub · Learn. Build. Grow.', 200, 90, {
          width: pageWidth - 248,
          align: 'right',
        });
      doc
        .fillColor('#E5E7EB')
        .font('Helvetica')
        .fontSize(8.5)
        .text(`UDYAM Reg. No: ${input.udyamRegNo}`, 200, 38, {
          width: pageWidth - 248,
          align: 'right',
        })
        .text(input.companyAddress, 200, 51, { width: pageWidth - 248, align: 'right' })
        .text(`Phone: ${input.companyPhone}`, 200, 64, { width: pageWidth - 248, align: 'right' })
        .text(`Email: ${input.companyEmail}`, 200, 77, { width: pageWidth - 248, align: 'right' });

      // Footer rule + page number + dark bar
      const footerRuleY = doc.page.height - 64;
      doc
        .moveTo(left, footerRuleY)
        .lineTo(pageWidth - left, footerRuleY)
        .strokeColor('#CBD5E1')
        .lineWidth(0.7)
        .stroke();

      doc
        .fillColor('#64748B')
        .font('Helvetica')
        .fontSize(8)
        .text(`Offer Letter  |  Ref: ${input.referenceId}  |  Confidential`, left, footerRuleY + 7, {
          lineBreak: false,
        })
        .text(`Page ${i + 1}`, left, footerRuleY + 7, {
          width: contentWidth,
          align: 'right',
          lineBreak: false,
        });

      const barY = doc.page.height - 38;
      doc.rect(0, barY, pageWidth, 2.5).fill('#C9971A');
      doc.rect(0, barY + 2.5, pageWidth, 35.5).fill('#141414');
      doc
        .fillColor('#D1D5DB')
        .font('Helvetica')
        .fontSize(8)
        .text(
          `${input.companyName}  |  Elite CareerHub  |  ${shortAddress}  |  ${input.companyPhone}`,
          left,
          barY + 14,
          { width: contentWidth, align: 'center', lineBreak: false }
        );

      doc.page.margins.bottom = savedBottomMargin;
      doc.page.margins.top = savedTopMargin;
    }

    doc.end();
  });
}

export async function generateCertificatePdf(input: CertificatePdfInput): Promise<Buffer> {
  const qrDataUrl = await QRCode.toDataURL(input.verificationUrl, {
    width: 180,
    margin: 1,
    color: { dark: '#141414', light: '#FFFFFF' },
  });
  const qrBase64 = qrDataUrl.replace(/^data:image\/png;base64,/, '');
  const qrBuffer = Buffer.from(qrBase64, 'base64');

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 0 });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const w = doc.page.width; // 841.89
    const h = doc.page.height; // 595.28

    // Crisp corporate white sheet + multi-layer executive border (#141414 + #C9971A gold)
    doc.rect(0, 0, w, h).fill('#FFFFFF');
    doc.rect(18, 18, w - 36, h - 36).lineWidth(3.5).stroke('#141414');
    doc.rect(26, 26, w - 52, h - 52).lineWidth(1.5).stroke('#C9971A');
    doc.rect(31, 31, w - 62, h - 62).lineWidth(0.6).stroke('#CBD5E1');

    // Executive dark header banner matching official Offer Letter branding
    doc.rect(26, 26, w - 52, 88).fill('#141414');
    doc.rect(26, 114, w - 52, 3).fill('#C9971A');

    const logoBuf = resolveAsset('logo.png');
    if (logoBuf) {
      try {
        doc.image(logoBuf, 44, 34, { fit: [72, 72] });
      } catch {
        // Fallback if logo unreadable
      }
    }

    doc
      .fillColor('#FFFFFF')
      .font('Helvetica-Bold')
      .fontSize(20)
      .text(input.companyName.toUpperCase(), 130, 42);
    doc
      .fillColor('#E5E7EB')
      .font('Helvetica')
      .fontSize(9)
      .text(
        input.udyamRegNo
          ? `UDYAM Reg. No: ${input.udyamRegNo}  |  ${input.companyWebsite}`
          : input.companyWebsite,
        130,
        68
      );
    doc
      .fillColor('#9CA3AF')
      .font('Helvetica')
      .fontSize(8.5)
      .text(
        input.companyAddress || 'Hafeezpet, Hyderabad, Telangana, India - 500049',
        130,
        83
      );
    doc
      .fillColor('#D4A017')
      .font('Helvetica-Bold')
      .fontSize(8)
      .text('Elite CareerHub · Learn. Build. Grow.', 130, 97);

    // Top-right credential badge inside header
    doc.roundedRect(w - 226, 44, 182, 50, 6).lineWidth(1).strokeColor('#C9971A').fillAndStroke('#1E293B', '#C9971A');
    doc
      .fillColor('#D4A017')
      .font('Helvetica-Bold')
      .fontSize(8)
      .text('VERIFIED CREDENTIAL ID', w - 220, 53, { width: 170, align: 'center' });
    doc
      .fillColor('#FFFFFF')
      .font('Courier-Bold')
      .fontSize(10.5)
      .text(input.certificateId, w - 220, 69, { width: 170, align: 'center' });

    // Certificate Hero Title
    doc
      .fillColor('#C9971A')
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .text('OFFICIAL INTERNSHIP CREDENTIAL', 0, 134, {
        align: 'center',
        width: w,
        characterSpacing: 2,
      });

    doc
      .fillColor('#141414')
      .font('Helvetica-Bold')
      .fontSize(24)
      .text('CERTIFICATE OF COMPLETION', 0, 151, {
        align: 'center',
        width: w,
        characterSpacing: 1.2,
      });

    // Centered gold & charcoal decorative divider
    doc
      .moveTo(w / 2 - 140, 184)
      .lineTo(w / 2 - 34, 184)
      .strokeColor('#CBD5E1')
      .lineWidth(1)
      .stroke();
    doc
      .moveTo(w / 2 - 28, 184)
      .lineTo(w / 2 + 28, 184)
      .strokeColor('#C9971A')
      .lineWidth(2.2)
      .stroke();
    doc
      .moveTo(w / 2 + 34, 184)
      .lineTo(w / 2 + 140, 184)
      .strokeColor('#CBD5E1')
      .lineWidth(1)
      .stroke();

    doc
      .fillColor('#475569')
      .font('Helvetica')
      .fontSize(10.5)
      .text('THIS IS TO FORMALLY CERTIFY THAT', 0, 198, {
        align: 'center',
        width: w,
        characterSpacing: 1,
      });

    // Recipient Name
    doc
      .fillColor('#0F172A')
      .font('Helvetica-Bold')
      .fontSize(28)
      .text(input.studentName, 60, 217, { align: 'center', width: w - 120 });

    doc
      .moveTo(w / 2 - 165, 253)
      .lineTo(w / 2 + 165, 253)
      .strokeColor('#C9971A')
      .lineWidth(1.5)
      .stroke();

    const subIdentityParts = [
      input.internCode ? `Intern ID: ${input.internCode}` : '',
      input.internshipRole ? `Role: ${input.internshipRole}` : '',
    ].filter(Boolean);
    if (subIdentityParts.length > 0) {
      doc
        .fillColor('#2563EB')
        .font('Helvetica-Bold')
        .fontSize(9.5)
        .text(subIdentityParts.join('   •   '), 60, 261, { align: 'center', width: w - 120 });
    }

    const periodText =
      input.startDate && input.endDate
        ? ` (${formatLongDate(input.startDate)} to ${formatLongDate(input.endDate)})`
        : '';

    doc
      .fillColor('#334155')
      .font('Helvetica')
      .fontSize(11.5)
      .text(
        `has successfully completed the structured internship program in ${input.internshipDomain} with ${input.companyName} for a duration of ${input.internshipDuration}${periodText}, fulfilling all prescribed technical training modules, practical project deliverables, mentor evaluations, and completion standards as of ${formatLongDate(input.completionDate)}.`,
        86,
        subIdentityParts.length > 0 ? 282 : 270,
        { align: 'center', width: w - 172, lineGap: 4 }
      );

    // 4-Column Credential Summary Bar
    const stripY = 350;
    const stripX = 56;
    const stripW = w - 112;
    const colW = stripW / 4;
    const summaryCells = [
      { label: 'TECHNOLOGY DOMAIN', value: input.internshipDomain },
      { label: 'PROGRAM DURATION', value: input.internshipDuration },
      { label: 'COMPLETION DATE', value: formatLongDate(input.completionDate) },
      { label: 'ISSUED ON', value: formatLongDate(input.issuedAt) },
    ];

    doc.roundedRect(stripX, stripY, stripW, 42, 4).fillAndStroke('#F8FAFC', '#E2E8F0');
    summaryCells.forEach((cell, idx) => {
      const cx = stripX + idx * colW;
      if (idx > 0) {
        doc
          .moveTo(cx, stripY + 7)
          .lineTo(cx, stripY + 35)
          .strokeColor('#E2E8F0')
          .lineWidth(0.8)
          .stroke();
      }
      doc
        .fillColor('#64748B')
        .font('Helvetica-Bold')
        .fontSize(7.5)
        .text(cell.label, cx + 8, stripY + 8, { width: colW - 16, align: 'center' });
      doc
        .fillColor('#0F172A')
        .font('Helvetica-Bold')
        .fontSize(9.5)
        .text(cell.value, cx + 8, stripY + 21, {
          width: colW - 16,
          align: 'center',
          ellipsis: true,
          lineBreak: false,
        });
    });

    // Bottom Executive Signatory, Official Stamp & QR Verification Block
    const sigImgBuf = resolveAsset('signature.png');
    const stampImgBuf = resolveAsset('stamp.png');

    // Left: Authorized Signature & Authority Details
    const sigX = 56;
    if (sigImgBuf) {
      try {
        doc.image(sigImgBuf, sigX + 10, 408, { fit: [148, 48] });
      } catch {
        // Fallback if signature unreadable
      }
    }
    doc.moveTo(sigX, 464).lineTo(sigX + 195, 464).strokeColor('#141414').lineWidth(1).stroke();
    doc
      .fillColor('#111827')
      .font('Helvetica-Bold')
      .fontSize(10.5)
      .text(input.authorityName, sigX, 471);
    doc
      .fillColor('#475569')
      .font('Helvetica-Bold')
      .fontSize(9)
      .text(input.authorityTitle || 'Authorised Signatory', sigX, 486);
    doc
      .fillColor('#334155')
      .font('Helvetica')
      .fontSize(8.5)
      .text(input.companyName, sigX, 499);

    // Center: Official Company Stamp / Seal
    const stampCenterX = w / 2 - 52;
    if (stampImgBuf) {
      try {
        doc.image(stampImgBuf, stampCenterX, 404, { fit: [104, 104] });
      } catch {
        // Fallback if stamp unreadable
      }
    }
    doc
      .fillColor('#64748B')
      .font('Helvetica-Bold')
      .fontSize(7.5)
      .text('OFFICIAL COMPANY SEAL', stampCenterX - 10, 514, { width: 124, align: 'center' });

    // Right: QR Code + Public Verification Details
    const qrX = w - 146;
    const qrY = 408;
    doc.roundedRect(qrX - 4, qrY - 4, 96, 96, 4).fillAndStroke('#FFFFFF', '#CBD5E1');
    doc.image(qrBuffer, qrX, qrY, { width: 88, height: 88 });
    doc
      .fillColor('#64748B')
      .font('Helvetica')
      .fontSize(7.5)
      .text('Scan to verify', qrX - 4, 507, { width: 96, align: 'center' });

    const verifyMetaX = w - 328;
    doc
      .fillColor('#0F172A')
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .text('DIGITAL VERIFICATION', verifyMetaX, 424, { width: 170, align: 'right' });
    doc
      .fillColor('#475569')
      .font('Helvetica')
      .fontSize(8)
      .text(`Certificate ID: ${input.certificateId}`, verifyMetaX, 439, {
        width: 170,
        align: 'right',
      })
      .text('Verify authenticity online at:', verifyMetaX, 454, { width: 170, align: 'right' });
    doc
      .fillColor('#2563EB')
      .font('Helvetica')
      .fontSize(7.5)
      .text(input.verificationUrl, verifyMetaX, 467, { width: 170, align: 'right' });

    // Subtle footer line inside inner border
    doc
      .fillColor('#94A3B8')
      .font('Helvetica')
      .fontSize(7.5)
      .text(
        `${input.companyName}  •  Elite CareerHub  •  Official Internship Completion Certificate`,
        36,
        543,
        { width: w - 72, align: 'center' }
      );

    doc.end();
  });
}
