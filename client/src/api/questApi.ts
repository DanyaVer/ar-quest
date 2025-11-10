import axios from 'axios';

// Interface for the full quest data we expect from the GET request
export interface IQuestData {
    _id: string;
    title: string;
    description: string;
    steps: any[]; // Using any for now
    createdAt: string;
    updatedAt: string;
  }

// Define a type for the quest creation payload.
// We can expand this from the server's IQuest model if needed.
export interface QuestCreationPayload {
  title: string;
  description: string;
  steps: any[]; // Using 'any' for now, can be replaced with a proper IStep interface
}

// Define the response type we expect from the server
interface QuestResponse {
  _id: string;
  // include other quest properties if needed
}

/**
 * Creates a new quest by sending a POST request to the server.
 * @param questData The data for the new quest.
 * @returns The created quest data, including its new ID.
 */
export const createQuest = async (questData: QuestCreationPayload): Promise<QuestResponse> => {
  try {
    const response = await axios.post<QuestResponse>('/api/quests', questData);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      // Re-throw a more specific error with the server's message
      throw new Error(error.response.data.message || 'An unexpected API error occurred.');
    }
    throw new Error('An unexpected network error occurred.');
  }
};

/**
 * Fetches a single quest by its ID.
 * @param questId The ID of the quest to fetch.
 * @returns The full quest data.
 */
export const getQuestById = async (questId: string): Promise<IQuestData> => {
  try {
    const response = await axios.get<IQuestData>(`/api/quests/${questId}`);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      const { status, data } = error.response;
      if (status === 404) {
        throw new Error('Quest not found.');
      }
      throw new Error(data.message || 'An unexpected API error occurred.');
    }
    throw new Error('An unexpected network error occurred.');
  }
};