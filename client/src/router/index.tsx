import { Routes, Route } from 'react-router-dom';
import { PageWrapper } from '../components/layout/PageWrapper';
import { CreatorPage } from '../features/creator/CreatorPage';
import { QuestLandingPage } from '../features/landing/QuestLandingPage';
import { PlayerPage } from '../features/player/PlayerPage';

const HomePage = () => (
  <div>
    <h1>Welcome to AR-Quest</h1>
    <p>Create or play an augmented reality quest.</p>
  </div>
);

export const AppRouter = () => {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <PageWrapper>
            <HomePage />
          </PageWrapper>
        }
      />
      <Route
        path="/create"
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
    </Routes>
  );
};