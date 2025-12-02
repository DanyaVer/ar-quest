import { Button } from "../../../components/ui/Button";

export const PlayerErrorDisplay = ({
  pageStyles,
  errorStyles,
  error,
}: {
  pageStyles: React.CSSProperties;
  errorStyles: React.CSSProperties;
  error: string;
}) => {
  return (
    <div
      style={{
        ...pageStyles,
        flexDirection: "column",
        gap: "1rem",
        padding: "2rem",
        textAlign: "center",
      }}
    >
      <h2 style={{ color: "var(--danger)" }}>An Error Occurred</h2>
      <p style={errorStyles}>{error}</p>
      <p>
        Your game session could not be loaded. Please check the link or try
        starting a new game.
      </p>
      <Button onClick={() => (window.location.href = "/")}>Back to Home</Button>
    </div>
  );
};
