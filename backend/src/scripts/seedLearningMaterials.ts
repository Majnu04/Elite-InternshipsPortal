import fs from 'fs';
import path from 'path';
import PDFDocument from 'pdfkit';
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { deleteFromGridFS, uploadBufferToGridFS } from '../config/gridfs';
import { DocumentRecord } from '../models/Document';
import { User } from '../models/User';
import { LEARNING_MATERIALS, type LearningMaterialSeed } from './learningMaterials';

function resolveLogo(): Buffer | null {
  const candidates = [
    path.resolve(process.cwd(), 'assets/logo.png'),
    path.resolve(process.cwd(), 'backend/assets/logo.png'),
    path.resolve(__dirname, '../../assets/logo.png'),
    path.resolve(__dirname, '../../../backend/assets/logo.png'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return fs.readFileSync(candidate);
    }
  }
  return null;
}

function renderLearningMaterialPdf(material: LearningMaterialSeed, logo: Buffer | null): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const pdf = new PDFDocument({
      size: 'A4',
      margins: { top: 52, bottom: 62, left: 52, right: 52 },
      bufferPages: true,
      info: {
        Title: material.title,
        Author: 'Elite CareerHub by Elite Digital Solutions',
        Subject: material.description,
        Keywords: `internship, learning material, ${material.category}`,
      },
    });

    const chunks: Buffer[] = [];
    pdf.on('data', (chunk: Buffer) => chunks.push(chunk));
    pdf.on('error', reject);
    pdf.on('end', () => resolve(Buffer.concat(chunks)));

    const pageWidth = pdf.page.width;
    const left = 52;
    const contentWidth = pageWidth - left * 2;
    const bottomLimit = pdf.page.height - 76;

    const ensureSpace = (needed: number) => {
      if (pdf.y + needed > bottomLimit) {
        pdf.addPage();
      }
    };

    // Branded header
    const headerHeight = 160;
    pdf.rect(0, 0, pageWidth, headerHeight).fill('#0B1220');
    if (logo) {
      pdf.image(logo, left, 28, { fit: [38, 38] });
    }
    const brandLeft = logo ? left + 50 : left;
    pdf
      .fillColor('#93C5FD')
      .font('Helvetica-Bold')
      .fontSize(9)
      .text('ELITE CAREERHUB', brandLeft, 32, { characterSpacing: 1.1 });
    pdf
      .fillColor('#94A3B8')
      .font('Helvetica')
      .fontSize(8)
      .text('BY ELITE DIGITAL SOLUTIONS · INTERN LEARNING LIBRARY', brandLeft, 47, {
        characterSpacing: 1.1,
      });

    pdf
      .fillColor('#FFFFFF')
      .font('Helvetica-Bold')
      .fontSize(18)
      .text(material.title, left, 72, { width: contentWidth, lineGap: 1 });
    pdf
      .fillColor('#CBD5E1')
      .font('Helvetica')
      .fontSize(8.5)
      .text(
        `${material.category}  •  ${material.referenceId}  •  About ${material.estimatedMinutes} minutes`,
        left,
        126,
        { width: contentWidth }
      );

    pdf.y = headerHeight + 20;

    // Intro
    pdf
      .fillColor('#1F2937')
      .font('Helvetica')
      .fontSize(10)
      .text(material.intro, left, pdf.y, { width: contentWidth, lineGap: 3, align: 'left' });

    material.sections.forEach((section, index) => {
      ensureSpace(86);
      pdf.moveDown(0.9);
      pdf
        .fillColor('#1D4ED8')
        .font('Helvetica-Bold')
        .fontSize(12)
        .text(`${index + 1}. ${section.heading}`, left, pdf.y, { width: contentWidth });
      pdf.moveDown(0.3);

      if (section.body) {
        pdf
          .fillColor('#374151')
          .font('Helvetica')
          .fontSize(9.7)
          .text(section.body, left, pdf.y, { width: contentWidth, lineGap: 2.4 });
        pdf.moveDown(0.25);
      }

      for (const bullet of section.bullets || []) {
        ensureSpace(30);
        pdf
          .fillColor('#374151')
          .font('Helvetica')
          .fontSize(9.7)
          .text(`•  ${bullet}`, left + 8, pdf.y, {
            width: contentWidth - 8,
            indent: 8,
            lineGap: 2.2,
          });
        pdf.moveDown(0.12);
      }
    });

    // Key takeaways callout
    pdf.font('Helvetica').fontSize(9.5);
    let boxHeight = 40;
    for (const item of material.takeaways) {
      boxHeight += pdf.heightOfString(`•  ${item}`, { width: contentWidth - 32, lineGap: 2 }) + 4;
    }
    ensureSpace(boxHeight + 18);

    const boxTop = pdf.y + 12;
    pdf.roundedRect(left, boxTop, contentWidth, boxHeight, 8).fill('#ECFDF5');
    pdf
      .fillColor('#065F46')
      .font('Helvetica-Bold')
      .fontSize(11)
      .text('Key takeaways', left + 14, boxTop + 12, { width: contentWidth - 28 });

    let itemY = boxTop + 34;
    for (const item of material.takeaways) {
      pdf
        .fillColor('#065F46')
        .font('Helvetica')
        .fontSize(9.5)
        .text(`•  ${item}`, left + 14, itemY, { width: contentWidth - 28, lineGap: 2 });
      itemY = pdf.y + 3;
    }
    pdf.y = boxTop + boxHeight + 16;

    // Footer on every page
    const range = pdf.bufferedPageRange();
    for (let i = 0; i < range.count; i += 1) {
      const pageIndex = range.start + i;
      pdf.switchToPage(pageIndex);
      const originalBottomMargin = pdf.page.margins.bottom;
      pdf.page.margins.bottom = 0;
      const footerY = pdf.page.height - 36;
      pdf
        .fillColor('#94A3B8')
        .font('Helvetica')
        .fontSize(7.5)
        .text(
          'Elite CareerHub  •  By Elite Digital Solutions  •  Learn. Build. Grow.',
          left,
          footerY,
          { width: contentWidth - 100, lineBreak: false }
        );
      pdf.text(`Page ${i + 1} of ${range.count}`, pageWidth - left - 80, footerY, {
        width: 80,
        align: 'right',
        lineBreak: false,
      });
      pdf.page.margins.bottom = originalBottomMargin;
    }

    pdf.end();
  });
}

export async function runSeedLearningMaterials(ownerUserId?: mongoose.Types.ObjectId) {
  if (mongoose.connection.readyState === 0) {
    await connectDatabase();
  }

  let resolvedOwnerId = ownerUserId;
  if (!resolvedOwnerId) {
    const adminUser =
      (await User.findOne({ role: 'SUPER_ADMIN', isActive: true })) ||
      (await User.findOne({ role: 'ADMIN', isActive: true }));
    if (!adminUser) {
      throw new Error('No SUPER_ADMIN or ADMIN user found to own learning materials.');
    }
    resolvedOwnerId = adminUser._id;
  }

  const logo = resolveLogo();
  const summary: Array<{
    referenceId: string;
    title: string;
    category: string;
    pagesBytes: number;
    updated: boolean;
  }> = [];

  for (const material of LEARNING_MATERIALS) {
    const pdfBuffer = await renderLearningMaterialPdf(material, logo);
    const existing = await DocumentRecord.findOne({ referenceId: material.referenceId });
    const gridFsFileId = await uploadBufferToGridFS(
      pdfBuffer,
      material.fileName,
      'application/pdf',
      {
        uploadedBy: String(resolvedOwnerId),
        category: material.category,
        referenceId: material.referenceId,
        seeded: true,
      }
    );

    try {
      if (existing) {
        const previousGridFsFileId = existing.gridFsFileId;
        existing.set({
          title: material.title,
          description: material.description,
          category: material.category,
          fileName: material.fileName,
          mimeType: 'application/pdf',
          sizeBytes: pdfBuffer.length,
          gridFsFileId,
          accessScope: 'ALL_INTERNS',
          uploadedBy: resolvedOwnerId,
          version: (existing.version || 1) + 1,
        });
        await existing.save();
        await deleteFromGridFS(previousGridFsFileId).catch(() => undefined);
      } else {
        await DocumentRecord.create({
          title: material.title,
          description: material.description,
          category: material.category,
          fileName: material.fileName,
          mimeType: 'application/pdf',
          sizeBytes: pdfBuffer.length,
          gridFsFileId,
          accessScope: 'ALL_INTERNS',
          referenceId: material.referenceId,
          uploadedBy: resolvedOwnerId,
          version: 1,
        });
      }
    } catch (error) {
      await deleteFromGridFS(gridFsFileId).catch(() => undefined);
      throw error;
    }

    summary.push({
      referenceId: material.referenceId,
      title: material.title,
      category: material.category,
      pagesBytes: pdfBuffer.length,
      updated: Boolean(existing),
    });
  }

  return {
    materialsSeeded: summary.length,
    materials: summary,
  };
}

if (require.main === module) {
  runSeedLearningMaterials()
    .then(async (result) => {
      console.log(JSON.stringify(result, null, 2));
      await disconnectDatabase();
      process.exit(0);
    })
    .catch(async (error) => {
      console.error('Failed to seed learning materials:', error);
      await disconnectDatabase();
      process.exit(1);
    });
}
