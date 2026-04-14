// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdfParse = require("pdf-parse") as (buffer: Buffer) => Promise<{ text: string; numpages: number }>;

export async function extractTextFromPDF(buffer: Buffer): Promise<{ text: string; pageCount: number }> {
  try {
    const data = await pdfParse(buffer);
    return {
      text: data.text || "",
      pageCount: data.numpages || 0,
    };
  } catch (error) {
    console.error("PDF extraction error:", error);
    return { text: "", pageCount: 0 };
  }
}
