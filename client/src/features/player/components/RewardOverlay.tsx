import { Button } from "../../../components/ui/Button";

interface RewardOverlayProps {
  rewardText: string;
  onNext: () => void;
}
const RewardOverlay: React.FC<RewardOverlayProps> = ({
  rewardText,
  onNext,
}) => (
  <div
    style={{
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      width: "clamp(300px, 90%, 500px)",
      backgroundColor: "rgba(26, 26, 26, 0.95)",
      border: "2px solid #28a745",
      borderRadius: "12px",
      padding: "2rem",
      textAlign: "center",
      color: "white",
      boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5)",
      backdropFilter: "blur(10px)",
      zIndex: 20,
    }}
  >
    <h2 style={{ color: "#28a745", marginTop: 0 }}>Correct!</h2>
    <p style={{ fontSize: "1.2rem", lineHeight: 1.5, marginBottom: "2rem" }}>
      {rewardText}
    </p>
    <Button onClick={onNext}>Next Step</Button>
  </div>
);
