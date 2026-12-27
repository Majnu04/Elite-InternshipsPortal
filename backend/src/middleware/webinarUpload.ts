import multer from 'multer';
import path from 'path';
import { AppError } from '../utils/errors';

const ALLOWED_EXTENSIONS = new Set(['.xlsx', '.xls', '.csv']);
const ALLOWED_MIMES = new Set([
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
  'text/csv',
  'application/csv',
  'text/plain',
  'application/octet-stream',
]);

export const webinarSpreadsheetUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB spreadsheet limit
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIMES.has(file.mimetype)) {
      cb(
        new AppError(
          400,
          'Only Excel (.xlsx, .xls) and CSV (.csv) files are supported.',
          'INVALID_SPREADSHEET_TYPE'
        )
      );
      return;
    }
    cb(null, true);
  },
});
