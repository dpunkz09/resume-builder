"use client";

import { useState } from "react";
import { FileText } from "lucide-react";

type ExportButtonProps = {
  resumeId: string;
  onBeforeExport?: () => Promise<void>;
};

export function ExportButton({ resumeId, onBeforeExport }: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExport = async () => {
    setIsExporting(true);
    setError(null);

    try {
      if (onBeforeExport) {
        await onBeforeExport();
      }

      const endpoint = `/api/resumes/${resumeId}/export`;
      const response = await fetch(endpoint);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Export failed' }));
        const errorMsg = errorData.details 
          ? `${errorData.error}: ${errorData.details}` 
          : errorData.error || "Export failed";
        throw new Error(errorMsg);
      }

      // Extract filename from Content-Disposition header
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = `resume-${Date.now()}.pdf`; // fallback
      
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/);
        if (filenameMatch) {
          filename = filenameMatch[1];
        }
      }

      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to export PDF. Please try again.";
      setError(errorMessage);
      console.error("Export error:", err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={handleExport}
        disabled={isExporting}
        className="flex min-h-11 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        {isExporting ? (
          <>
            <FileText className="h-4 w-4 animate-pulse" />
            Exporting...
          </>
        ) : (
          <>
            <FileText className="h-4 w-4" />
            Export PDF
          </>
        )}
      </button>

      {error && (
        <div className="absolute right-0 top-full mt-2 w-64 max-w-[90vw] p-3 bg-red-50 border border-red-200 rounded-lg shadow-sm">
          <p className="text-sm text-red-800 leading-relaxed">{error}</p>
        </div>
      )}
    </div>
  );
}
