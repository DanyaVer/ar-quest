import { Request, Response } from "express";
import cloudinary from "../../config/cloudinary";

/**
 * Generates a secure signature for a direct client-side upload to Cloudinary.
 * @route GET /api/uploads/signature
 */
export const getUploadSignature = (req: Request, res: Response) => {
  try {
    // Generate a timestamp in seconds.
    // Cloudinary signatures are valid for 1 hour by default.
    const timestamp = Math.round(new Date().getTime() / 1000);

    // Use the Cloudinary SDK to generate a signature.
    // We are not signing any specific parameters, so we pass an empty object.
    const signature = cloudinary.utils.api_sign_request(
      { timestamp: timestamp },
      process.env.CLOUDINARY_API_SECRET!
    );

    res.status(200).json({
      timestamp,
      signature,
      apiKey: process.env.CLOUDINARY_API_KEY!,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
    });
  } catch (error) {
    console.error("Error generating Cloudinary signature:", error);
    res
      .status(500)
      .json({ message: "Server error while generating upload signature." });
  }
};
