import React from "react";
import type { IQuestSettings } from "../../../api/questApi";
import { Input as TextInput } from "../../../components/ui/Input"; // Fix import collision
import { Textarea } from "../../../components/ui/Textarea";
import { AudioUploader } from "./AudioUploader";

interface QuestSettingsProps {
  settings: IQuestSettings;
  onUpdate: (newSettings: IQuestSettings) => void;
}

const containerStyles: React.CSSProperties = {
  backgroundColor: "var(--bg-panel)",
  padding: "1.5rem",
  borderRadius: "8px",
  border: "1px solid var(--accent-soft)",
  marginBottom: "1.5rem",
};

const labelStyles: React.CSSProperties = {
  display: "block",
  marginBottom: "0.5rem",
  fontWeight: 500,
  color: "var(--text-muted)",
  marginTop: "1rem",
};

const sectionTitleStyles: React.CSSProperties = {
  marginTop: 0,
  marginBottom: "1rem",
  borderBottom: "1px solid var(--accent-soft)",
  paddingBottom: "0.5rem",
  fontSize: "1.1rem",
  color: "var(--text-main)",
};

export const QuestSettings = ({ settings, onUpdate }: QuestSettingsProps) => {
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    onUpdate({ ...settings, [name]: value });
  };

  const handleAudioUpload = (url: string) => {
    onUpdate({ ...settings, backgroundMusicUrl: url });
  };

  return (
    <div style={containerStyles}>
      <h3 style={sectionTitleStyles}>Quest Atmosphere (Intro & Outro)</h3>

      {/* Intro Section */}
      <label style={{ ...labelStyles, marginTop: 0 }}>Intro Screen Title</label>
      <TextInput
        name="introTitle"
        placeholder="e.g. Welcome to the Lost City"
        value={settings.introTitle || ""}
        onChange={handleChange}
      />

      <label style={labelStyles}>Intro Story / Briefing</label>
      <Textarea
        name="introDescription"
        placeholder="Set the scene for the player before the camera starts..."
        value={settings.introDescription || ""}
        onChange={handleChange}
        rows={3}
      />

      {/* Audio Section */}
      <label style={labelStyles}>Background Ambience</label>
      <AudioUploader
        initialUrl={settings.backgroundMusicUrl}
        onUploadComplete={handleAudioUpload}
      />

      {/* Outro Section */}
      <label style={labelStyles}>Completion Message</label>
      <Textarea
        name="outroText"
        placeholder="Displayed when the quest is finished. Default: 'Quest Complete'"
        value={settings.outroText || ""}
        onChange={handleChange}
        rows={2}
      />
    </div>
  );
};
