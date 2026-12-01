"use client";

export interface DownloadResult {
  mode: "shared" | "downloaded" | "cancelled";
}

function sanitizeFileName(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || "facture-faktoro";
}

function isMobileDevice(): boolean {
  if (typeof window === "undefined") return false;
  const coarsePointer =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(pointer: coarse)").matches;
  const uaMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(
    navigator.userAgent
  );
  return coarsePointer || uaMobile;
}

function triggerBlobDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/**
 * Exporte l'aperçu de la facture en image PNG haute résolution.
 * Sur mobile compatible, ouvre le partage natif pour enregistrer directement dans la galerie.
 * Sur ordinateur (ou en repli), télécharge directement le fichier PNG.
 */
export async function downloadInvoiceAsPng(
  element: HTMLElement,
  rawFileBaseName: string
): Promise<DownloadResult> {
  const { toBlob } = await import("html-to-image");
  const safeBase = sanitizeFileName(rawFileBaseName);
  const fileName = `${safeBase}.png`;

  const blob = await toBlob(element, {
    pixelRatio: 2,
    backgroundColor: "#ffffff",
    cacheBust: true,
  });

  if (!blob) {
    throw new Error("Impossible de générer l'image de la facture.");
  }

  if (isMobileDevice() && typeof navigator !== "undefined" && navigator.share) {
    const file = new File([blob], fileName, { type: "image/png" });
    const canShareFiles =
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [file] });

    if (canShareFiles) {
      try {
        await navigator.share({
          files: [file],
          title: safeBase,
          text: `Facture ${rawFileBaseName}`,
        });
        return { mode: "shared" };
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return { mode: "cancelled" };
        }
        // Repli sur le téléchargement direct en cas d'échec du partage natif
      }
    }
  }

  triggerBlobDownload(blob, fileName);
  return { mode: "downloaded" };
}

/**
 * Exporte l'aperçu de la facture en document PDF A4 téléchargé directement.
 */
export async function downloadInvoiceAsPdf(
  element: HTMLElement,
  rawFileBaseName: string
): Promise<DownloadResult> {
  const [{ toPng }, { jsPDF }] = await Promise.all([
    import("html-to-image"),
    import("jspdf"),
  ]);

  const safeBase = sanitizeFileName(rawFileBaseName);
  const fileName = `${safeBase}.pdf`;

  const dataUrl = await toPng(element, {
    pixelRatio: 2,
    backgroundColor: "#ffffff",
    cacheBust: true,
  });

  const rect = element.getBoundingClientRect();
  const imgWidthPx = Math.max(1, rect.width);
  const imgHeightPx = Math.max(1, rect.height);

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 10;
  const usableWidth = pageWidth - margin * 2;
  const usableHeight = pageHeight - margin * 2;

  const naturalHeightMm = (imgHeightPx * usableWidth) / imgWidthPx;

  if (naturalHeightMm <= usableHeight) {
    pdf.addImage(
      dataUrl,
      "PNG",
      margin,
      margin,
      usableWidth,
      naturalHeightMm,
      undefined,
      "FAST"
    );
  } else {
    // Ajuste proportionnellement pour tenir proprement sur une page A4 si légèrement plus grand,
    // ou pagine si très long
    const fitRatio = usableHeight / naturalHeightMm;
    if (fitRatio >= 0.78) {
      const scaledWidth = usableWidth * fitRatio;
      const offsetX = (pageWidth - scaledWidth) / 2;
      pdf.addImage(
        dataUrl,
        "PNG",
        offsetX,
        margin,
        scaledWidth,
        usableHeight,
        undefined,
        "FAST"
      );
    } else {
      let remainingHeight = naturalHeightMm;
      let positionY = margin;
      pdf.addImage(
        dataUrl,
        "PNG",
        margin,
        positionY,
        usableWidth,
        naturalHeightMm,
        undefined,
        "FAST"
      );
      remainingHeight -= usableHeight;
      while (remainingHeight > 0.5) {
        positionY -= usableHeight;
        pdf.addPage();
        pdf.addImage(
          dataUrl,
          "PNG",
          margin,
          positionY,
          usableWidth,
          naturalHeightMm,
          undefined,
          "FAST"
        );
        remainingHeight -= usableHeight;
      }
    }
  }

  pdf.save(fileName);
  return { mode: "downloaded" };
}
