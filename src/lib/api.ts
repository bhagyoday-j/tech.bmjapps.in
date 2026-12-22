const rawBaseUrl =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ||
  "https://cone-angle-calculator.onrender.com";

export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

export function apiUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalized}`;
}

export interface ConeAnalysisResult {
  angle: number;
  height: number;
  diameter: number;
  processed_image: string;
  edge_image: string;
}

export async function analyzeConeImage(
  image: Blob,
  pixelsPerCm: string | number
): Promise<ConeAnalysisResult> {
  const formData = new FormData();
  formData.append("image", image, "capture.jpg");
  formData.append("pixels_per_cm", String(pixelsPerCm));

  const response = await fetch(apiUrl("/analyze"), {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    let message = `Server error (${response.status})`;
    try {
      const errData = await response.json();
      if (errData?.error) message = String(errData.error);
    } catch {
      // Keep the status based message when the body is not JSON.
    }
    throw new Error(message);
  }

  return (await response.json()) as ConeAnalysisResult;
}
