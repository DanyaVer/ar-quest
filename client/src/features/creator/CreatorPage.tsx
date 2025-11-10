import React from 'react';
import { QuestForm } from './components/QuestForm';

const pageStyles: React.CSSProperties = {
  maxWidth: '800px',
  margin: '0 auto',
};

export const CreatorPage = () => {
  return (
    <div style={pageStyles}>
      <h1>Create a New Quest</h1>
      <p style={{ marginBottom: '2rem' }}>
        Fill in the details below to build your AR quest. Add steps, define triggers, and set up puzzles for your players.
      </p>
      <QuestForm />
    </div>
  );
};