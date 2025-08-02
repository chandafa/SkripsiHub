import { config } from 'dotenv';
config();

import '@/ai/flows/generate-chapter-draft.ts';
import '@/ai/flows/suggest-academic-phrasing.ts';
import '@/ai/flows/check-plagiarism.ts';
import '@/ai/flows/import-word-document.ts';
