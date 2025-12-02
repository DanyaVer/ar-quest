import React from "react";

const loaderContainerStyles: React.CSSProperties = {
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  padding: "2rem",
};

const spinnerStyles: React.CSSProperties = {
  border: "4px solid var(--bg-surface)",
  borderTop: "4px solid var(--primary)",
  borderRadius: "50%",
  width: "40px",
  height: "40px",
  animation: "spin 1s linear infinite",
};

// Add keyframes for the animation to index.css
const keyframes = `
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
`;

export const Loader = () => {
  return (
    <div style={loaderContainerStyles}>
      <style>{keyframes}</style>
      <div style={spinnerStyles}></div>
    </div>
  );
};
