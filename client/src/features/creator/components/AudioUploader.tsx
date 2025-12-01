import { AlertCircle, FileAudio, Music, UploadCloud } from "lucide-react"; // Icons
import React, { useCallback, useEffect, useRef, useState } from "react";
import { getUploadSignature, uploadToCloudinary } from "../../../api/uploadApi";
import { Button } from "../../../components/ui/Button";
import { Loader } from "../../../components/ui/Loader";

export type UploadState =
  | { status: "idle" }
  | { status: "uploading"; fileName: string }
  | { status: "success"; fileName: string; fileUrl: string }
  | { status: "error"; message: string };

const containerStyles: React.CSSProperties = {
  position: "relative",
  padding: "15px",
  border: "1px solid #444",
  borderRadius: "8px",
  backgroundColor: "#2a2a2a",
  display: "flex",
  alignItems: "center",
  gap: "1rem",
  minHeight: "80px",
};

interface AudioUploaderProps {
  initialUrl?: string;
  onUploadComplete: (url: string) => void;
}

export const AudioUploader = ({
  initialUrl,
  onUploadComplete,
}: AudioUploaderProps) => {
  const [state, setState] = useState<UploadState>({ status: "idle" });
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialUrl) {
      const name = initialUrl.split("/").pop() || "Background Music";
      setState({ status: "success", fileName: name, fileUrl: initialUrl });
    }
  }, [initialUrl]);

  const handleProcessFile = useCallback(
    async (file: File) => {
      // Validate Audio Type
      if (!file.type.startsWith("audio/")) {
        setState({
          status: "error",
          message: "File must be an audio file (MP3, WAV).",
        });
        return;
      }

      try {
        setState({ status: "uploading", fileName: file.name });
        const signatureData = await getUploadSignature();
        // Use existing upload logic (Cloudinary handles audio fine as raw/video resource)
        const secureUrl = await uploadToCloudinary(file, signatureData);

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

  // Render Logic
  const renderContent = () => {
    switch (state.status) {
      case "idle":
        return (
          <>
            <div
              style={{
                background: "#333",
                padding: "10px",
                borderRadius: "50%",
              }}
            >
              <Music size={24} color="#aaa" />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontWeight: 500 }}>
                Upload Background Music
              </p>
              <small style={{ color: "#888" }}>MP3 or WAV recommended</small>
            </div>
            <Button
              variant="secondary"
              onClick={() => inputRef.current?.click()}
              icon={<UploadCloud size={16} />}
            >
              Select
            </Button>
          </>
        );
      case "uploading":
        return (
          <>
            <Loader />
            <span style={{ flex: 1 }}>Uploading {state.fileName}...</span>
          </>
        );
      case "success":
        return (
          <>
            <div
              style={{
                background: "rgba(40, 167, 69, 0.2)",
                padding: "10px",
                borderRadius: "50%",
              }}
            >
              <FileAudio size={24} color="#28a745" />
            </div>
            <div style={{ flex: 1, overflow: "hidden" }}>
              <p style={{ margin: 0, fontWeight: 500, color: "#28a745" }}>
                Music Ready
              </p>
              <p
                style={{
                  margin: 0,
                  fontSize: "0.8rem",
                  color: "#aaa",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {state.fileName}
              </p>
            </div>
            <Button
              variant="ghost"
              onClick={() => setState({ status: "idle" })}
            >
              Change
            </Button>
          </>
        );
      case "error":
        return (
          <>
            <AlertCircle size={24} color="#dc3545" />
            <span style={{ flex: 1, color: "#dc3545" }}>{state.message}</span>
            <Button
              variant="ghost"
              onClick={() => setState({ status: "idle" })}
            >
              Retry
            </Button>
          </>
        );
    }
  };

  return (
    <div style={containerStyles}>
      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        style={{ display: "none" }}
        onChange={onFileSelected}
      />
      {renderContent()}
    </div>
  );
};
