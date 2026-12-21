import { TailoredResumeData } from '../types';
import { formatCoverLetterSpacing } from './coverLetterFormat';

const SEEKR_FOOTER_URL = 'https://seekr-v5am.onrender.com/';
const A4_WIDTH_PT = 595.28;

function slugifyFilename(value: string, fallback: string): string {
  const cleaned = String(value || '')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
  return cleaned || fallback;
}

function buildApplicationStudioFooter(horizontalMargin: number, pageWidth = A4_WIDTH_PT) {
  const contentWidth = pageWidth - horizontalMargin * 2;
  return (currentPage: number, pageCount: number) => ({
    margin: [horizontalMargin, 10, horizontalMargin, 0],
    stack: [
      {
        canvas: [
          {
            type: 'line',
            x1: 0,
            y1: 0,
            x2: contentWidth,
            y2: 0,
            lineWidth: 0.6,
            lineColor: '#E2E8F0',
          },
        ],
        margin: [0, 0, 0, 5],
      },
      {
        columns: [
          {
            text: [
              { text: 'Powered by Seekr ', color: '#64748B' },
              {
                text: SEEKR_FOOTER_URL,
                link: SEEKR_FOOTER_URL,
                color: '#64748B',
              },
            ],
            fontSize: 8,
            width: '*',
          },
          {
            text: `Page ${currentPage} of ${pageCount}`,
            alignment: 'right',
            fontSize: 8,
            color: '#64748B',
            width: 'auto',
          },
        ],
      },
    ],
  });
}

let cachedPdfMakePromise: Promise<any> | null = null;

async function getPdfMake(): Promise<any> {
  if (!cachedPdfMakePromise) {
    cachedPdfMakePromise = (async () => {
      const [pdfMakeMod, pdfFontsMod]: any[] = await Promise.all([
        import('pdfmake/build/pdfmake'),
        import('pdfmake/build/vfs_fonts'),
      ]);

      const pdfMake = pdfMakeMod?.default ?? pdfMakeMod;
      const vfs =
        pdfFontsMod?.default?.pdfMake?.vfs ||
        pdfFontsMod?.pdfMake?.vfs ||
        pdfFontsMod?.default?.vfs ||
        pdfFontsMod?.default ||
        pdfFontsMod;

      if (pdfMake && vfs) {
        if (typeof pdfMake.addVirtualFileSystem === 'function') {
          pdfMake.addVirtualFileSystem(vfs);
        } else if (pdfMake.virtualfs && typeof pdfMake.virtualfs.storage === 'object') {
          pdfMake.virtualfs.storage = { ...vfs };
        } else {
          pdfMake.vfs = vfs;
        }
      }

      return pdfMake;
    })().catch((err) => {
      cachedPdfMakePromise = null;
      throw err;
    });
  }
  return cachedPdfMakePromise;
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function triggerPdfDownload(docDefinition: any, filename: string): Promise<void> {
  const pdfMake = await getPdfMake();
  const docRef = pdfMake.createPdf(docDefinition);

  if (typeof docRef.getBlob === 'function') {
    const blob = await new Promise<Blob>((resolve, reject) => {
      try {
        const result = docRef.getBlob((cbBlob: Blob) => {
          if (cbBlob instanceof Blob) resolve(cbBlob);
        });
        if (result && typeof result.then === 'function') {
          result.then(resolve, reject);
        }
      } catch (err) {
        reject(err);
      }
    });
    downloadBlob(blob, filename);
    return;
  }

  if (typeof docRef.download === 'function') {
    await docRef.download(filename);
    return;
  }

  throw new Error('PDF download method unavailable in this browser.');
}

function buildSectionHeader(label: string) {
  return {
    stack: [
      {
        text: label.toUpperCase(),
        fontSize: 8.5,
        bold: true,
        color: '#0068F9',
        characterSpacing: 0.8,
        margin: [0, 12, 0, 3],
      },
      {
        canvas: [
          {
            type: 'line',
            x1: 0,
            y1: 0,
            x2: 515.28,
            y2: 0,
            lineWidth: 0.6,
            lineColor: '#E2E8F0',
          },
        ],
        margin: [0, 0, 0, 6],
      },
    ],
  };
}

export async function downloadTailoredCvPdf(
  resume: TailoredResumeData,
  companyName: string,
  roleTitle?: string
): Promise<string> {
  const safeApplicant = slugifyFilename(resume.fullName, 'Candidate');
  const safeCompany = slugifyFilename(companyName, 'Company');
  const filename = `${safeApplicant}_${safeCompany}_CV.pdf`;

  const contactParts = [
    resume.contact?.email,
    resume.contact?.phone,
    resume.contact?.location,
    resume.contact?.linkedin,
    resume.contact?.github,
    resume.contact?.website,
  ]
    .map((part) => (part || '').trim())
    .filter(Boolean);

  const content: any[] = [
    {
      text: resume.fullName || 'Candidate',
      fontSize: 20,
      bold: true,
      color: '#121722',
      margin: [0, 0, 0, 2],
    },
    {
      text: resume.title || roleTitle || '',
      fontSize: 11,
      color: '#3B4252',
      margin: [0, 0, 0, 4],
    },
  ];

  if (contactParts.length > 0) {
    content.push({
      text: contactParts.join('  ·  '),
      fontSize: 8.5,
      color: '#64748B',
      margin: [0, 0, 0, 6],
    });
  }

  if (resume.summary?.trim()) {
    content.push(buildSectionHeader('Summary'));
    content.push({
      text: resume.summary.trim(),
      fontSize: 9.5,
      lineHeight: 1.35,
      color: '#1E293B',
    });
  }

  const skillGroups = [
    { label: 'Technical', items: resume.skills?.technical || [] },
    { label: 'Tools & Platforms', items: resume.skills?.tools || [] },
    { label: 'Domain', items: resume.skills?.domain || [] },
  ].filter((g) => g.items.length > 0);

  if (skillGroups.length > 0) {
    content.push(buildSectionHeader('Skills'));
    for (const group of skillGroups) {
      content.push({
        text: [
          { text: `${group.label}: `, bold: true, color: '#121722' },
          { text: group.items.join(', '), color: '#334155' },
        ],
        fontSize: 9,
        lineHeight: 1.35,
        margin: [0, 0, 0, 2.5],
      });
    }
  }

  if (Array.isArray(resume.experience) && resume.experience.length > 0) {
    content.push(buildSectionHeader('Experience'));
    for (const exp of resume.experience) {
      content.push({
        columns: [
          {
            text: [
              { text: exp.role || '', bold: true, color: '#121722' },
              exp.company ? { text: `  ·  ${exp.company}`, color: '#334155' } : '',
            ],
            fontSize: 9.8,
          },
          {
            text: [exp.period, exp.location].filter(Boolean).join('  ·  '),
            alignment: 'right',
            fontSize: 8.5,
            color: '#64748B',
            width: 'auto',
          },
        ],
        margin: [0, 4, 0, 2],
      });

      const bullets = (exp.bullets || []).filter((b) => String(b || '').trim());
      if (bullets.length > 0) {
        content.push({
          ul: bullets.map((b) => ({
            text: b.trim(),
            fontSize: 9,
            lineHeight: 1.35,
            color: '#1E293B',
            margin: [0, 0, 0, 2],
          })),
          margin: [2, 0, 0, 4],
        });
      }
    }
  }

  if (Array.isArray(resume.projects) && resume.projects.length > 0) {
    content.push(buildSectionHeader('Selected Projects'));
    for (const proj of resume.projects) {
      content.push({
        text: [
          { text: proj.name || '', bold: true, color: '#121722' },
          proj.link ? { text: `  (${proj.link})`, color: '#64748B', fontSize: 8.5 } : '',
        ],
        fontSize: 9.5,
        margin: [0, 3, 0, 1],
      });
      if (proj.description?.trim()) {
        content.push({
          text: proj.description.trim(),
          fontSize: 9,
          lineHeight: 1.3,
          color: '#334155',
          margin: [0, 0, 0, 3],
        });
      }
    }
  }

  if (Array.isArray(resume.education) && resume.education.length > 0) {
    content.push(buildSectionHeader('Education'));
    for (const edu of resume.education) {
      content.push({
        columns: [
          {
            text: [
              { text: edu.degree || '', bold: true, color: '#121722' },
              edu.institution ? { text: `  ·  ${edu.institution}`, color: '#334155' } : '',
            ],
            fontSize: 9.5,
          },
          {
            text: edu.year || '',
            alignment: 'right',
            fontSize: 8.5,
            color: '#64748B',
            width: 'auto',
          },
        ],
        margin: [0, 3, 0, 1],
      });
      if (edu.details?.trim()) {
        content.push({
          text: edu.details.trim(),
          fontSize: 8.5,
          color: '#64748B',
          margin: [0, 0, 0, 2],
        });
      }
    }
  }

  const docDefinition = {
    pageSize: 'A4',
    pageMargins: [40, 38, 40, 50],
    defaultStyle: {
      font: 'Roboto',
    },
    footer: buildApplicationStudioFooter(40),
    content,
  };

  await triggerPdfDownload(docDefinition, filename);
  return filename;
}

export async function downloadCoverLetterPdf(
  coverLetter: string,
  header: {
    fullName?: string;
    email?: string;
    phone?: string;
    location?: string;
  },
  companyName: string,
  roleTitle: string
): Promise<string> {
  const safeApplicant = slugifyFilename(header.fullName || '', 'Candidate');
  const safeCompany = slugifyFilename(companyName, 'Company');
  const filename = `${safeApplicant}_${safeCompany}_Cover_Letter.pdf`;

  const contactParts = [header.email, header.phone, header.location]
    .map((p) => (p || '').trim())
    .filter(Boolean);

  const paragraphs = formatCoverLetterSpacing(coverLetter)
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const todayStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const content: any[] = [
    {
      text: header.fullName || 'Candidate',
      fontSize: 18,
      bold: true,
      color: '#121722',
      margin: [0, 0, 0, 2],
    },
    ...(contactParts.length > 0
      ? [
          {
            text: contactParts.join('  ·  '),
            fontSize: 9,
            color: '#64748B',
            margin: [0, 0, 0, 14],
          },
        ]
      : [{ text: '', margin: [0, 0, 0, 10] }]),
    {
      canvas: [
        {
          type: 'line',
          x1: 0,
          y1: 0,
          x2: 499.28,
          y2: 0,
          lineWidth: 0.75,
          lineColor: '#E2E8F0',
        },
      ],
      margin: [0, 0, 0, 16],
    },
    {
      text: todayStr,
      fontSize: 9.5,
      color: '#64748B',
      margin: [0, 0, 0, 8],
    },
    {
      text: `Re: ${roleTitle} — ${companyName}`,
      fontSize: 10,
      bold: true,
      color: '#121722',
      margin: [0, 0, 0, 14],
    },
    ...paragraphs.map((p) => ({
      text: p,
      fontSize: 10,
      lineHeight: 1.5,
      color: '#1E293B',
      margin: [0, 0, 0, 11],
    })),
  ];

  const docDefinition = {
    pageSize: 'A4',
    pageMargins: [48, 46, 48, 54],
    defaultStyle: {
      font: 'Roboto',
    },
    footer: buildApplicationStudioFooter(48),
    content,
  };

  await triggerPdfDownload(docDefinition, filename);
  return filename;
}
