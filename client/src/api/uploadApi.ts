import axios from "axios";

// Interface for the signature response from our backend
interface SignatureResponse {
  timestamp: number;
  signature: string;
  apiKey: string;
  cloudName: string;
}

// Interface for the success response from Cloudinary
interface CloudinaryUploadResponse {
  secure_url: string;
  public_id: string;
}

/**
 * Fetches a secure upload signature from our backend.
 */
export const getUploadSignature = async (): Promise<SignatureResponse> => {
  try {
    const response = await axios.get<SignatureResponse>(
      "/api/uploads/signature"
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(
        error.response.data.message || "Failed to get upload signature."
      );
    }
    throw new Error(
      "Could not connect to the server to get an upload signature."
    );
  }
};

/**
 * Uploads a compiled .mind file (as a Blob) directly to Cloudinary.
 * @param compiledData The compiled file data.
 * @param signatureData The secure signature data from our backend.
 * @returns The secure URL of the uploaded file.
 */
export const uploadToCloudinary = async (
  compiledData: ArrayBuffer,
  signatureData: SignatureResponse
): Promise<string> => {
  const formData = new FormData();
  const fileBlob = new Blob([compiledData]);

  formData.append("file", fileBlob, "target.mind"); // Cloudinary requires a filename
  formData.append("api_key", signatureData.apiKey);
  formData.append("timestamp", String(signatureData.timestamp));
  formData.append("signature", signatureData.signature);

  // Important: The upload is a 'resource_type: "raw"' for non-image files
  formData.append("resource_type", "raw");

  const uploadUrl = `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/raw/upload`;

  try {
    const response = await axios.post<CloudinaryUploadResponse>(
      uploadUrl,
      formData
    );
    return response.data.secure_url;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(
        error.response.data.error.message || "Cloudinary upload failed."
      );
    }
    throw new Error("An unexpected error occurred during the file upload.");
  }
};
