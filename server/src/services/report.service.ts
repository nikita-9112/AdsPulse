import fs from "node:fs/promises";
import path from "node:path";
import PDFDocument from "pdfkit";
import { createWriteStream } from "node:fs";

export interface ReportRow {
  date: string;
  campaignId: string;
  campaignName: string;
  impressions: number;
  clicks: number;
  cost: number | null;
  conversions: number | null;
  conversionValue: number | null;
  ctr: number | null;
  averageCpc: number | null;
  conversionRate: number | null;
  cpa: number | null;
  roas: number | null;
}

const REPORTS_DIR = path.resolve("storage", "reports");

async function ensureReportsDirectory() {
  await fs.mkdir(REPORTS_DIR, { recursive: true });
}

function escapeCsv(value: string | number | null): string {
  if (value === null) return "";

  const text = String(value);

  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

export async function generateCsvReport(
  rows: ReportRow[],
  reportId: string
): Promise<string> {
  await ensureReportsDirectory();

  const headers = [
    "Date",
    "Campaign ID",
    "Campaign Name",
    "Impressions",
    "Clicks",
    "Cost",
    "Conversions",
    "Conversion Value",
    "CTR (%)",
    "Average CPC",
    "Conversion Rate (%)",
    "CPA",
    "ROAS",
  ];

  const csvRows = rows.map((row) =>
    [
      row.date,
      row.campaignId,
      row.campaignName,
      row.impressions,
      row.clicks,
      row.cost,
      row.conversions,
      row.conversionValue,
      row.ctr,
      row.averageCpc,
      row.conversionRate,
      row.cpa,
      row.roas,
    ]
      .map(escapeCsv)
      .join(",")
  );

  const csvContent = [headers.join(","), ...csvRows].join("\n");

  const filePath = path.join(REPORTS_DIR, `${reportId}.csv`);

  await fs.writeFile(filePath, `\uFEFF${csvContent}`, "utf-8");

  return filePath;
}

export async function generatePdfReport(
  rows: ReportRow[],
  reportId: string,
  title: string,
  dateFrom: string,
  dateTo: string,
  currencyCode: string
): Promise<string> {
  await ensureReportsDirectory();

  const filePath = path.join(REPORTS_DIR, `${reportId}.pdf`);

  return new Promise((resolve, reject) => {

    const doc = new PDFDocument({
      size: "A4",
      margin: 40,
      layout: "landscape",
    });

    const stream = createWriteStream(filePath);

    doc.pipe(stream);

    doc.fontSize(20).text("AdsPulse", { align: "center" });
    doc.moveDown(0.5); //line hight

    doc.fontSize(15).text(title, { align: "center" });
    doc.moveDown(0.5);

    doc.fontSize(10).text(`Period: ${dateFrom} to ${dateTo}`);
    doc.text(`Currency: ${currencyCode || "Not available"}`);
    doc.text(`Generated: ${new Date().toISOString()}`);

    doc.moveDown();

    const columns = [
      { label: "Date", width: 65 },
      { label: "Campaign", width: 135 },
      { label: "Impressions", width: 75 },
      { label: "Clicks", width: 55 },
      { label: "Cost", width: 65 },
      { label: "Conversions", width: 75 },
      { label: "CTR %", width: 55 },
      { label: "CPC", width: 55 },
    ];

    const startX = doc.x;
    let y = doc.y;

    function drawRow(values: string[], bold = false) {
      let x = startX;

      doc.font(bold ? "Helvetica-Bold" : "Helvetica");

      values.forEach((value, index) => {
        doc.fontSize(8).text(value, x, y, {
          width: columns[index].width - 5,
          height: 30,
          ellipsis: true,
        });

        x += columns[index].width;
      });

      y += 28;
    }

    drawRow(columns.map((column) => column.label), true);
    doc.moveTo(startX, y - 8).lineTo(800, y - 8).stroke();

    rows.forEach((row) => {
      if (y > 520) {
        doc.addPage();
        y = 40;
      }

      drawRow([
        row.date,
        row.campaignName,
        String(row.impressions),
        String(row.clicks),
        row.cost === null ? "—" : row.cost.toFixed(2),
        row.conversions === null ? "—" : String(row.conversions),
        row.ctr === null ? "—" : row.ctr.toFixed(2),
        row.averageCpc === null ? "—" : row.averageCpc.toFixed(2),
      ]);
    });

    doc.end();

    stream.on("finish", () => resolve(filePath));
    stream.on("error", reject);
    doc.on("error", reject);
  });
}