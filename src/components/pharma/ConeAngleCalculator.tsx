import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  CameraOff,
  ChevronRight,
  Info,
  RotateCcw,
  ShieldCheck,
  Triangle,
  Upload,
} from "lucide-react";
import { analyzeConeImage, ConeAnalysisResult } from "../../lib/api";
import { trackEvent } from "../../lib/analytics";

interface ConeAngleCalculatorProps {
  onNavigate: (path: string) => void;
}

export default function ConeAngleCalculator({ onNavigate }: ConeAngleCalculatorProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const captureCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraOn, setCameraOn] = useState(false);
  const [calibration, setCalibration] = useState("1.0");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [slowAnalysis, setSlowAnalysis] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ConeAnalysisResult | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    const overlay = overlayCanvasRef.current;
    if (overlay) {
      const ctx = overlay.getContext("2d");
      ctx?.clearRect(0, 0, overlay.width, overlay.height);
    }
    setCameraOn(false);
  }, []);

  // Stop the camera when the page is left.
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const drawGuideOverlay = useCallback(() => {
    const overlay = overlayCanvasRef.current;
    const video = videoRef.current;
    if (!overlay || !video) return;
    const width = video.clientWidth;
    const height = video.clientHeight;
    if (!width || !height) return;

    overlay.width = width;
    overlay.height = height;
    const ctx = overlay.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 15]);

    const w = width * 0.8;
    const h = height * 0.8;
    const x = (width - w) / 2;
    const y = (height - h) / 2;
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
    ctx.font = "14px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Align powder cone within the box", width / 2, Math.max(18, y - 12));
  }, []);

  // Redraw the guide when the window is resized.
  useEffect(() => {
    const handleResize = () => {
      if (streamRef.current) drawGuideOverlay();
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [drawGuideOverlay]);

  const toggleCamera = async () => {
    setError("");
    if (streamRef.current) {
      stopCamera();
      trackEvent("calculator_camera", { action: "stop" });
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setError("This browser cannot access the camera. Use the upload button instead.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onplaying = () => {
          drawGuideOverlay();
        };
      }
      setCameraOn(true);
      trackEvent("calculator_camera", { action: "start" });
    } catch (err) {
      console.error("Error accessing camera:", err);
      trackEvent("calculator_camera", { action: "error" });
      setError("Could not access the camera. Check the browser permission and try again.");
    }
  };

  const sendImageForAnalysis = async (imageBlob: Blob) => {
    setError("");
    setIsAnalyzing(true);
    setSlowAnalysis(false);
    const slowTimer = window.setTimeout(() => setSlowAnalysis(true), 4000);
    try {
      const data = await analyzeConeImage(imageBlob, calibration.trim() || "1.0", {
        onSlow: () => setSlowAnalysis(true),
        onRetry: () => setSlowAnalysis(true),
      });
      setResult(data);
      trackEvent("calculator_analysis", { status: "success" });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Analysis failed";
      setError(`Analysis failed: ${message}`);
      trackEvent("calculator_analysis", { status: "error" });
    } finally {
      window.clearTimeout(slowTimer);
      setIsAnalyzing(false);
      setSlowAnalysis(false);
    }
  };

  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = captureCanvasRef.current;
    if (!streamRef.current || !video || !canvas) return;

    setScanning(true);
    window.setTimeout(() => setScanning(false), 500);

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (blob) sendImageForAnalysis(blob);
      },
      "image/jpeg",
      0.95
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      trackEvent("calculator_upload", { file_type: file.type || "unknown" });
      sendImageForAnalysis(file);
    }
    // Allow the same file to be selected again.
    e.target.value = "";
  };

  const handleReset = () => {
    setResult(null);
    setError("");
    if (streamRef.current) {
      window.setTimeout(drawGuideOverlay, 100);
    }
  };

  return (
    <div className="bg-wise-sage text-wise-ink font-sans antialiased pb-16 min-h-screen">
      {/* ===== Hero band ===== */}
      <header className="border-b border-wise-ink/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-8 pb-10 sm:pb-12">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center flex-wrap gap-1.5 text-sm font-medium text-wise-body mb-7"
          >
            <button
              onClick={() => onNavigate("/pharma")}
              className="hover:text-wise-ink transition-colors cursor-pointer"
            >
              Pharma
            </button>
            <ChevronRight size={14} className="text-wise-mute" />
            <button
              onClick={() => onNavigate("/pharma")}
              className="hover:text-wise-ink transition-colors cursor-pointer"
            >
              Pharma &amp; Healthcare
            </button>
            <ChevronRight size={14} className="text-wise-mute" />
            <span className="text-wise-mute truncate max-w-[180px] sm:max-w-xs">
              Angle of Repose Calculator
            </span>
          </nav>

          <div className="inline-flex items-center gap-2 rounded-full bg-wise-canvas px-3.5 py-1 text-xs font-semibold tracking-[0.12em] uppercase text-wise-ink-deep mb-5">
            <span className="w-2 h-2 rounded-full bg-wise-positive" />
            Pharma tool
          </div>

          <h1 className="font-display font-black tracking-[-0.03em] text-[34px] leading-[1.02] sm:text-[52px] lg:text-[64px] text-wise-ink max-w-4xl">
            Angle of Repose Calculator
          </h1>

          <p className="mt-5 text-lg sm:text-xl leading-[1.55] text-wise-body max-w-3xl">
            Measure a powder cone angle with your camera, or upload a photo. The image is
            processed on the analysis server.
          </p>
        </div>
      </header>

      {/* ===== Main content ===== */}
      <main className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-10 sm:pt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Input card */}
        <section
          className={`lg:col-span-8 rounded-[24px] bg-wise-canvas p-5 sm:p-7 ${
            result ? "hidden" : "block"
          }`}
          aria-label="Capture or upload a powder cone image"
        >
          <div className="relative w-full max-w-[600px] mx-auto rounded-[16px] overflow-hidden bg-wise-ink aspect-[4/3] flex items-center justify-center mb-6">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            <canvas
              ref={overlayCanvasRef}
              aria-hidden="true"
              className="absolute inset-0 w-full h-full pointer-events-none"
            />
            {scanning && (
              <div
                aria-hidden="true"
                className="cone-scan-line absolute left-0 w-full h-[2px] bg-wise-green shadow-[0_0_10px_rgba(159,232,112,0.9)]"
              />
            )}
            {!cameraOn && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-wise-sage/80 px-6 text-center pointer-events-none">
                <Camera size={30} />
                <p className="text-sm">Start the camera or upload a photo of the powder cone.</p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-3 mb-6">
            <button
              type="button"
              onClick={toggleCamera}
              className={`inline-flex items-center justify-center gap-2 rounded-[24px] px-6 py-3 text-base font-semibold min-h-[48px] transition-all active:scale-[0.98] cursor-pointer ${
                cameraOn
                  ? "bg-wise-canvas border border-wise-ink text-wise-ink hover:bg-wise-green-pale"
                  : "bg-wise-green text-wise-ink hover:bg-wise-green-active"
              }`}
            >
              {cameraOn ? <CameraOff size={18} /> : <Camera size={18} />}
              {cameraOn ? "Stop Camera" : "Start Camera"}
            </button>
            <button
              type="button"
              onClick={handleCapture}
              disabled={!cameraOn}
              className="inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-ink px-6 py-3 text-base font-semibold text-wise-green min-h-[48px] transition-all active:scale-[0.98] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              <Triangle size={18} />
              Capture Cone
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-canvas border border-wise-ink px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-pale min-h-[48px] transition-all active:scale-[0.98] cursor-pointer"
            >
              <Upload size={18} />
              Upload Image
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-center gap-2 sm:gap-3 rounded-[16px] bg-wise-sage px-4 py-3">
            <label htmlFor="calibrationInput" className="text-sm font-medium text-wise-body">
              Calibration (pixels/cm) - Optional:
            </label>
            <input
              id="calibrationInput"
              type="number"
              step="0.1"
              min="0"
              value={calibration}
              onChange={(e) => setCalibration(e.target.value)}
              placeholder="1.0"
              className="w-full sm:w-28 rounded-[12px] bg-wise-canvas border border-wise-ink px-3 py-2 text-sm text-wise-ink focus:outline-none focus:ring-4 focus:ring-wise-green/60"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-[16px] bg-[#fdecec] px-4 py-3 text-sm font-medium text-wise-negative-deep"
            >
              {error}
            </p>
          )}
        </section>

        {/* Results card */}
        {result && (
          <section
            className="lg:col-span-8 rounded-[24px] bg-wise-canvas p-5 sm:p-7"
            aria-label="Analysis results"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-wise-green-pale px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-wise-positive-deep mb-3">
                  <span className="w-2 h-2 rounded-full bg-wise-positive" />
                  Analysis complete
                </div>
                <h2 className="font-display font-black tracking-[-0.02em] text-2xl sm:text-[32px] leading-[1.08] text-wise-ink">
                  Analysis Results
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="rounded-[16px] bg-wise-green-pale px-5 py-5 text-center">
                <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-wise-positive-deep mb-1">
                  Angle
                </span>
                <span className="block font-display font-black text-3xl sm:text-4xl text-wise-ink">
                  {result.angle}°
                </span>
              </div>
              <div className="rounded-[16px] bg-wise-sage px-5 py-5 text-center">
                <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-wise-mute mb-1">
                  Height
                </span>
                <span className="block font-display font-black text-3xl sm:text-4xl text-wise-ink">
                  {result.height}
                </span>
              </div>
              <div className="rounded-[16px] bg-wise-sage px-5 py-5 text-center">
                <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-wise-mute mb-1">
                  Diameter
                </span>
                <span className="block font-display font-black text-3xl sm:text-4xl text-wise-ink">
                  {result.diameter}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <figure className="rounded-[16px] bg-wise-sage p-4">
                <figcaption className="text-sm font-semibold text-wise-ink mb-3">
                  Processed Image
                </figcaption>
                <img
                  src={result.processed_image}
                  alt="Processed cone analysis result"
                  className="w-full rounded-[12px] border border-wise-ink/10 bg-wise-canvas"
                />
              </figure>
              <figure className="rounded-[16px] bg-wise-sage p-4">
                <figcaption className="text-sm font-semibold text-wise-ink mb-3">
                  Detection Mask
                </figcaption>
                <img
                  src={result.edge_image}
                  alt="Cone detection mask"
                  className="w-full rounded-[12px] border border-wise-ink/10 bg-wise-canvas"
                />
              </figure>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-green px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-active active:scale-[0.98] transition-all cursor-pointer min-h-[48px]"
              >
                <RotateCcw size={18} />
                Take Another Measurement
              </button>
              {error && (
                <p role="alert" className="text-sm font-medium text-wise-negative-deep">
                  {error}
                </p>
              )}
            </div>
          </section>
        )}

        {/* Info sidebar */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-[24px] bg-wise-ink p-6 sm:p-7 text-wise-sage">
            <div className="flex items-center gap-2 text-wise-green font-semibold mb-4">
              <Info size={18} />
              How it works
            </div>
            <ol className="space-y-3 text-sm leading-relaxed text-wise-sage/85">
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-wise-green text-xs font-bold text-wise-ink">
                  1
                </span>
                <span>Place the powder cone on a plain background with good light.</span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-wise-green text-xs font-bold text-wise-ink">
                  2
                </span>
                <span>Start the camera or upload a clear photo of the cone.</span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-wise-green text-xs font-bold text-wise-ink">
                  3
                </span>
                <span>
                  Add the calibration value in pixels per cm for real-world measurements.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-wise-green text-xs font-bold text-wise-ink">
                  4
                </span>
                <span>The server finds the cone and returns the angle, height, and diameter.</span>
              </li>
            </ol>
          </div>

          <div className="rounded-[24px] bg-wise-canvas p-6">
            <div className="flex items-center gap-2 text-wise-ink font-semibold mb-3">
              <ShieldCheck size={18} className="text-wise-positive" />
              For education and lab use
            </div>
            <p className="text-sm leading-relaxed text-wise-body">
              Results depend on lighting, camera angle, and calibration. Check important
              measurements by hand before you use them in a report or a decision.
            </p>
          </div>
        </aside>
      </main>

      {/* Hidden canvas for capturing the video frame */}
      <canvas ref={captureCanvasRef} className="hidden" aria-hidden="true" />

      {/* Loading overlay */}
      {isAnalyzing && (
        <div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-3 bg-wise-ink/90 backdrop-blur-sm"
          role="status"
          aria-live="polite"
        >
          <div className="h-12 w-12 rounded-full border-4 border-wise-green/30 border-t-wise-green animate-spin" />
          <p className="text-sm font-semibold text-wise-green">Analyzing image...</p>
          {slowAnalysis && (
            <p className="max-w-xs text-center text-xs text-wise-sage/80">
              The analysis server is waking up. This can take up to a minute on the first request.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
