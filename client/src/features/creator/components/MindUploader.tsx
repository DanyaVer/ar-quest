import { AlertCircle, FileCheck, UploadCloud } from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { getUploadSignature, uploadToCloudinary } from "../../../api/uploadApi";
import { Button } from "../../../components/ui/Button";
import { Loader } from "../../../components/ui/Loader";

// Define the possible states for the uploader
export type UploadState =
  | { status: "idle" }
  | { status: "uploading"; fileName: string }
  | { status: "success"; fileName: string; fileUrl: string }
  | { status: "error"; message: string };

// --- STYLES ---
const uploaderContainerStyles: React.CSSProperties = {
  position: "relative",
  padding: "20px",
  border: "2px dashed var(--accent-soft)",
  borderRadius: "8px",
  textAlign: "center",
  backgroundColor: "var(--bg-panel)",
  cursor: "pointer",
  minHeight: "120px",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  flexDirection: "column",
  gap: "0.5rem",
  color: "var(--text-muted)",
  transition: "border-color 0.2s, background-color 0.2s",
};

const linkStyles: React.CSSProperties = {
  color: "var(--primary)",
  textDecoration: "underline",
  cursor: "pointer",
  fontSize: "0.9rem",
};

const successCheckStyles: React.CSSProperties = {
  color: "var(--success)",
  fontSize: "1.5rem",
  fontWeight: "bold",
};

const errorTextStyles: React.CSSProperties = {
  color: "var(--danger)",
};

const fileNameStyles: React.CSSProperties = {
  color: "var(--text-main)",
  fontWeight: 500,
  wordBreak: "break-all",
};

interface ImageUploaderProps {
  initialUrl: string | null;
  onUploadComplete: (url: string) => void;
}

export const MindUploader = ({
  initialUrl,
  onUploadComplete,
}: ImageUploaderProps) => {
  const [state, setState] = useState<UploadState>({ status: "idle" });
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Set initial state if a URL is already present
  useEffect(() => {
    if (initialUrl) {
      // If we have a URL but no filename, we just show "Existing Target"
      const guessedName = initialUrl.split("/").pop() || "Existing Target";
      setState({
        status: "success",
        fileName: guessedName,
        fileUrl: initialUrl,
      });
    }
  }, [initialUrl]);

  const handleReset = () => {
    setState({ status: "idle" });
    onUploadComplete("");
  };

  const handleProcessFile = useCallback(
    async (file: File) => {
      // 1. Validate extension (MIME types for .mind are often empty or generic)
      if (!file.name.toLowerCase().endsWith(".mind")) {
        setState({ status: "error", message: "File must be a .mind file." });
        return;
      }

      try {
        // 2. Upload directly
        setState({ status: "uploading", fileName: file.name });

        const signatureData = await getUploadSignature();
        const secureUrl = await uploadToCloudinary(file, signatureData);

        // 3. Success
        setState({
          status: "success",
          fileName: file.name,
          fileUrl: secureUrl,
        });
        onUploadComplete(secureUrl);
      } catch (err) {
        setState({ status: "error", message: (err as Error).message });
      }
    },
    [onUploadComplete]
  );

  const onFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleProcessFile(e.target.files[0]);
    }
  };

  // Drag and Drop handlers
  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleProcessFile(e.dataTransfer.files[0]);
    }
  };

  const dynamicStyles: React.CSSProperties = {
    ...uploaderContainerStyles,
    borderColor: isDragging ? "var(--primary)" : "var(--accent-soft)",
    backgroundColor: isDragging ? "var(--bg-surface)" : "var(--bg-panel)",
  };

  const renderContent = () => {
    switch (state.status) {
      case "idle":
        return (
          <>
            <UploadCloud size={48} style={{ marginBottom: "10px" }} />
            <p style={{ margin: 0 }}>
              Click or drag to upload Targe (<strong>.mind</strong> file)
            </p>

            <div
              style={{ marginTop: "0.5rem", zIndex: 2 }}
              onClick={(e) => e.stopPropagation()}
            >
              <span style={{ fontSize: "0.85rem" }}>Don't have one? </span>
              <a
                href="https://hiukim.github.io/mind-ar-js-doc/tools/compile/"
                target="_blank"
                rel="noopener noreferrer"
                style={linkStyles}
              >
                Open Compiler Tool ↗
              </a>
            </div>
          </>
        );

      case "uploading":
        return (
          <>
            <Loader />
            <p>
              Uploading <strong>{state.fileName}</strong>...
            </p>
          </>
        );

      case "success":
        return (
          <>
            <FileCheck
              size={48}
              color="var(--success)"
              style={{ marginBottom: "10px" }}
            />
            <p style={successCheckStyles}>✓ Ready</p>
            <p style={fileNameStyles}>{state.fileName}</p>
            <Button
              variant="secondary"
              onClick={(e) => {
                e.stopPropagation();
                handleReset();
              }}
            >
              Replace File
            </Button>
          </>
        );

      case "error":
        return (
          <>
            <AlertCircle
              size={48}
              color="var(--danger)"
              style={{ marginBottom: "10px" }}
            />
            <p style={errorTextStyles}>Upload Failed</p>
            <small style={errorTextStyles}>{state.message}</small>
            <Button
              variant="secondary"
              style={{ marginTop: "1rem" }}
              onClick={(e) => {
                e.stopPropagation();
                handleReset();
              }}
            >
              Try Again
            </Button>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div
      style={dynamicStyles}
      onClick={() => inputRef.current?.click()}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".mind" // Enforce acceptance in system dialog
        style={{ display: "none" }}
        onChange={onFileSelected}
      />
      {renderContent()}
    </div>
  );
};
