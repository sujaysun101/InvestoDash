"use client";

function isLegacyPptDeck(file: File) {
  const lowerName = file.name.toLowerCase();
  return (
    lowerName.endsWith(".ppt") ||
    file.type === "application/vnd.ms-powerpoint"
  );
}

function isPptxDeck(file: File) {
  const lowerName = file.name.toLowerCase();
  return (
    lowerName.endsWith(".pptx") ||
    file.type ===
      "application/vnd.openxmlformats-officedocument.presentationml.presentation"
  );
}

export async function parseDeckPdf(file: File) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

  const arrayBuffer = await file.arrayBuffer();
  const document = await pdfjs.getDocument({ data: arrayBuffer }).promise;

  let text = "";

  for (let index = 1; index <= document.numPages; index += 1) {
    const page = await document.getPage(index);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ");
    text += `${pageText}\n`;
  }

  return text.trim();
}

export async function parseDeckPptx(file: File) {
  const JSZip = (await import("jszip")).default;
  const zip = await JSZip.loadAsync(await file.arrayBuffer());

  const slidePaths = Object.keys(zip.files)
    .filter((path) => /^ppt\/slides\/slide\d+\.xml$/i.test(path))
    .sort((left, right) => {
      const leftNum = Number(left.match(/slide(\d+)/i)?.[1] ?? 0);
      const rightNum = Number(right.match(/slide(\d+)/i)?.[1] ?? 0);
      return leftNum - rightNum;
    });

  if (slidePaths.length === 0) {
    throw new Error("No slides found in this PowerPoint file.");
  }

  const parser = new DOMParser();
  const chunks: string[] = [];

  for (const slidePath of slidePaths) {
    const xml = await zip.file(slidePath)?.async("string");
    if (!xml) {
      continue;
    }

    const document = parser.parseFromString(xml, "application/xml");
    const textNodes = document.getElementsByTagName("a:t");
    const slideText = Array.from(textNodes)
      .map((node) => node.textContent?.trim() ?? "")
      .filter(Boolean)
      .join(" ");

    if (slideText) {
      chunks.push(slideText);
    }
  }

  const text = chunks.join("\n").trim();
  if (!text) {
    throw new Error("Could not extract text from this PowerPoint file.");
  }

  return text;
}

export async function parseDeck(file: File) {
  if (isLegacyPptDeck(file)) {
    throw new Error(
      "Legacy .ppt files are not supported. Save the deck as PDF or PPTX and try again.",
    );
  }

  if (isPptxDeck(file)) {
    return parseDeckPptx(file);
  }

  return parseDeckPdf(file);
}