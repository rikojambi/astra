import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export interface ReportSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export function buildPdfReport(filename: string, title: string, sections: ReportSection[]): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  let y = 20;
  const margin = 18;
  const width = 210 - margin * 2;

  doc.setFillColor(8, 18, 38);
  doc.rect(0, 0, 210, 42, 'F');
  doc.setTextColor(246, 223, 160);
  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  doc.text('ASTRA NUSANTARA', margin, 18);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Laporan refleksi budaya - bukan ramalan ilmiah', margin, 28);
  doc.setTextColor(20, 30, 48);
  y = 52;

  doc.setFont('times', 'bold');
  doc.setFontSize(17);
  y += doc.splitTextToSize(title, width).length * 7;
  doc.text(doc.splitTextToSize(title, width), margin, y - 6);
  y += 4;

  for (const section of sections) {
    if (y > 255) {
      doc.addPage();
      y = 22;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(109, 40, 217);
    doc.text(section.heading, margin, y);
    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(25, 35, 55);
    for (const paragraph of section.paragraphs) {
      const lines = doc.splitTextToSize(paragraph, width) as string[];
      for (const line of lines) {
        if (y > 275) {
          doc.addPage();
          y = 22;
        }
        doc.text(line, margin, y);
        y += 5;
      }
      y += 2;
    }
    for (const bullet of section.bullets ?? []) {
      const lines = doc.splitTextToSize(`- ${bullet}`, width) as string[];
      for (const line of lines) {
        if (y > 275) {
          doc.addPage();
          y = 22;
        }
        doc.text(line, margin + 2, y);
        y += 5;
      }
    }
    y += 5;
  }

  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    doc.setPage(page);
    doc.setFontSize(8);
    doc.setTextColor(110, 110, 120);
    doc.text(`ASTRA NUSANTARA | Halaman ${page}/${pages}`, margin, 288);
  }
  doc.save(filename);
}

export async function exportElementAsPng(element: HTMLElement, filename: string): Promise<void> {
  const canvas = await html2canvas(element, { backgroundColor: '#081226', scale: 2, useCORS: true });
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
