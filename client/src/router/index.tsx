import { Route, Routes } from "react-router-dom";
import { PageWrapper } from "../components/layout/PageWrapper";
import { ActiveSessionsPage } from "../features/admin/ActiveSessionsPage";
import { CreatorPage } from "../features/creator/CreatorPage";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { QuestLandingPage } from "../features/landing/QuestLandingPage";
import { PlayerPage } from "../features/player/PlayerPage";

const HomePage = () => (
  <div>
    <h1>Welcome to AR-Quest</h1>
    <p>Create or play an augmented reality quest.</p>
  </div>
);

export const AppRouter = () => {
  return (
    <Routes>
      {/* Dashboard is now Home */}
      <Route
        path="/"
        element={
          <PageWrapper>
            <DashboardPage />
          </PageWrapper>
        }
      />

      {/* Create Mode */}
      <Route
        path="/create"
        element={
          <PageWrapper>
            <CreatorPage />
          </PageWrapper>
        }
      />

      {/* Edit Mode */}
      <Route
        path="/edit/:questId"
        element={
          <PageWrapper>
            <CreatorPage />
          </PageWrapper>
        }
      />

      <Route
        path="/quest/:questId"
        element={
          <PageWrapper>
            <QuestLandingPage />
          </PageWrapper>
        }
      />

      <Route path="/play/session/:sessionId" element={<PlayerPage />} />

      <Route
        path="/admin/sessions"
        element={
          <PageWrapper>
            <ActiveSessionsPage />
          </PageWrapper>
        }
      />
    </Routes>
  );
};
