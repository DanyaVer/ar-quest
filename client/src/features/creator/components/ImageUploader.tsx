import React, { useCallback, useEffect, useRef, useState } from "react";
import { getUploadSignature, uploadToCloudinary } from "../../../api/uploadApi";
import { Button } from "../../../components/ui/Button";
import { Loader } from "../../../components/ui/Loader";
import { compileMindTarget } from "../../../lib/compileMindTarget";

// Define the possible states for the uploader
export type UploadState =
  | { status: "idle" }
  | { status: "previewing"; file: File; imageSrc: string }
  | { status: "compiling"; imageSrc: string }
  | { status: "uploading"; imageSrc: string }
  | { status: "success"; fileName: string; fileUrl: string }
  | { status: "error"; message: string };

// --- STYLES ---
const uploaderContainerStyles: React.CSSProperties = {
  position: "relative",
  padding: "20px",
  border: "2px dashed #444",
  borderRadius: "8px",
  textAlign: "center",
  backgroundColor: "#2a2a2a",
  cursor: "pointer",
  minHeight: "100px",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  flexDirection: "column",
  gap: "0.5rem",
  color: "#aaa",
  transition: "border-color 0.2s, background-color 0.2s",
};

const imagePreviewStyles: React.CSSProperties = {
  maxWidth: "100%",
  maxHeight: "150px",
  borderRadius: "4px",
  marginBottom: "1rem",
};

const successCheckStyles: React.CSSProperties = {
  color: "#28a745",
  fontSize: "1.5rem",
  fontWeight: "bold",
};

const errorTextStyles: React.CSSProperties = {
  color: "#dc3545",
};

interface ImageUploaderProps {
  initialUrl: string | null;
  onUploadComplete: (url: string) => void;
}

// --- COMPONENT ---
export const ImageUploader = ({
  initialUrl,
  onUploadComplete,
}: ImageUploaderProps) => {
  // We will manage this state properly in the next step.
  // For now, we can manually change it to test the UI for each state.
  const [mockState, setMockState] = useState<UploadState>({ status: "idle" });
  // const mockState: UploadState = { status: 'previewing', file: new File([], "preview.jpg") };
  // const mockState: UploadState = { status: 'compiling', file: new File([], "compiling.jpg") };
  // const mockState: UploadState = { status: 'uploading', file: new File([], "uploading.jpg") };
  // const mockState: UploadState = { status: 'success', fileName: 'campus-statue.jpg', fileUrl: 'http://...' };
  // const mockState: UploadState = { status: 'error', message: 'Image must be under 5MB.' };

  const [state, setState] = useState<UploadState>({ status: "idle" });
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Set initial state if a URL is already present (e.g., when editing a quest)
  useEffect(() => {
    if (initialUrl) {
      setState({
        status: "success",
        fileName: "Existing Target",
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
      // 1. Validate file
      if (!["image/jpeg", "image/png"].includes(file.type)) {
        setState({ status: "error", message: "File must be a JPG or PNG." });
        return;
      }

      const imageSrc = URL.createObjectURL(file);
      setState({ status: "compiling", imageSrc });

      try {
        // 2. Compile the image
        const image = new Image();
        image.src = imageSrc;
        await new Promise((resolve) => {
          image.onload = resolve;
        });
        const compiledData = await compileMindTarget(image);

        // 3. Get signature and upload
        setState({ status: "uploading", imageSrc });
        const signatureData = await getUploadSignature();
        const secureUrl = await uploadToCloudinary(compiledData, signatureData);

        // 4. Success!
        setState({
          status: "success",
          fileName: file.name,
          fileUrl: secureUrl,
        });
        onUploadComplete(secureUrl); // Pass the new URL to the parent component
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

  const dynamicUploaderStyles: React.CSSProperties = {
    ...uploaderContainerStyles,
    borderColor: isDragging ? "#1a64d6" : "#444",
    backgroundColor: isDragging ? "#2c3e50" : "#2a2a2a",
  };

  const renderContent = () => {
    switch (state.status) {
      case "idle":
        return (
          <>
            <p>Click or drag to upload Target Image</p>
            <small>(JPG or PNG, high contrast recommended)</small>
          </>
        );
      case "compiling":
      case "uploading":
        return (
          <>
            <img
              src={state.imageSrc}
              alt="Preview"
              style={imagePreviewStyles}
            />
            <Loader />
            <p>
              {state.status === "compiling"
                ? "Compiling AR target..."
                : "Uploading to cloud..."}
            </p>
          </>
        );
      case "success":
        return (
          <>
            <p style={successCheckStyles}>✓ Upload Complete</p>
            <p style={{ wordBreak: "break-all" }}>{state.fileName}</p>
            <Button
              variant="secondary"
              onClick={(e) => {
                e.stopPropagation();
                handleReset();
              }}
            >
              Replace Image
            </Button>
          </>
        );
      case "error":
        return (
          <>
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
      style={dynamicUploaderStyles}
      onClick={() => inputRef.current?.click()}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/png, image/jpeg"
        style={{ display: "none" }}
        onChange={onFileSelected}
      />
      {renderContent()}
    </div>
  );
};
