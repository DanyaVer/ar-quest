import { Router } from 'express';
import { getUploadSignature } from '../controllers/upload.controller';

const router = Router();

// Note: Using GET as we are not sending a body, just requesting data.
router.get("/signature", getUploadSignature);

export default router;
