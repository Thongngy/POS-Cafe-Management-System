import express from 'express';
import multer from 'multer';
import path from 'path';
import { getSetting, updateSetting, uploadSettingImage } from '../controllers/settings.controller';

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../public/uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ storage: storage });

router.get('/:key', getSetting);
router.put('/:key', updateSetting);
router.post('/:key/upload', upload.single('image'), uploadSettingImage);

export default router;
