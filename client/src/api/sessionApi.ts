import axios from "axios";

// The data we need to send to create a session
interface SessionCreationPayload {
  questId: string;
}

// The response we expect from the server for session-related requests
export interface ISessionData {
  _id: string;
  questId: string;
  currentStep: number;
  unlockedSteps: number[];
  createdAt: string;
  updatedAt: string;
}

/**
 * Creates a new play session for a given quest.
 * @param questId The ID of the quest to start a session for.
 * @returns The newly created session data.
 */
export const createSession = async (questId: string): Promise<ISessionData> => {
  try {
    const payload: SessionCreationPayload = { questId };
    const response = await axios.post<ISessionData>("/api/sessions", payload);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(
        error.response.data.message || "Failed to create a new session."
      );
    }
    throw new Error(
      "An unexpected network error occurred while creating the session."
    );
  }
};

/**
 * Fetches a single play session by its ID.
 * @param sessionId The ID of the session to fetch.
 * @returns The session data.
 */
export const getSessionById = async (
  sessionId: string
): Promise<ISessionData> => {
  try {
    const response = await axios.get<ISessionData>(
      `/api/sessions/${sessionId}`
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      const { status, data } = error.response;
      if (status === 404) {
        throw new Error("Game session not found.");
      }
      throw new Error(data.message || "An unexpected API error occurred.");
    }
    throw new Error("An unexpected network error occurred.");
  }
};

// Interface for the progress update payload
interface ProgressUpdatePayload {
  currentStep: number;
  unlockedSteps: number[];
}

/**
 * Updates the progress of a given session.
 * @param sessionId The ID of the session to update.
 * @param progress The new progress data.
 * @returns The updated session data from the server.
 */
export const updateSessionProgress = async (
  sessionId: string,
  progress: ProgressUpdatePayload
): Promise<ISessionData> => {
  try {
    const response = await axios.put<ISessionData>(
      `/api/sessions/${sessionId}/progress`,
      progress
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(
        error.response.data.message || "Failed to update session progress."
      );
    }
    throw new Error(
      "An unexpected network error occurred while updating progress."
    );
  }
};
