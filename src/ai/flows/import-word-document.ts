// src/ai/flows/import-word-document.ts
'use server';
/**
 * @fileOverview A Genkit flow for parsing an entire thesis from a Word document's text content.
 *
 * - importWordDocument - A function that parses the text into chapters.
 * - WordImportInput - The input type for the importWordDocument function.
 * - WordImportOutput - The return type for the importWordDocument function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const WordImportInputSchema = z.object({
  textContent: z.string().describe('The raw text content extracted from the Word document.'),
});
export type WordImportInput = z.infer<typeof WordImportInputSchema>;

const ParsedChapterSchema = z.object({
    id: z.string().describe('The chapter ID, e.g., "abstract", "bab-1", "bab-2".'),
    content: z.string().describe('The full text content of that specific chapter.'),
});

const WordImportOutputSchema = z.object({
  chapters: z.array(ParsedChapterSchema).describe('An array of parsed chapters.'),
  progress: z.string().describe('A short summary of what was generated.'),
});
export type WordImportOutput = z.infer<typeof WordImportOutputSchema>;

export async function importWordDocument(input: WordImportInput): Promise<WordImportOutput> {
  return importWordDocumentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'importWordDocumentPrompt',
  input: {schema: WordImportInputSchema},
  output: {schema: WordImportOutputSchema},
  prompt: `You are an expert AI assistant for academic writing. Your task is to parse the raw text content of a thesis document and structure it into chapters.

  Analyze the provided text and identify the different sections based on common thesis headings.
  The valid chapter IDs are: "cover", "abstract", "daftar-isi", "daftar-tabel", "daftar-gambar", "bab-1", "bab-2", "bab-3", "bab-4", "bab-5", "daftar-pustaka".

  Instructions:
  1.  Read the entire text content.
  2.  Identify the start of each chapter or section (e.g., "BAB I", "BAB 1", "PENDAHULUAN", "ABSTRACT", "DAFTAR PUSTAKA", etc.).
  3.  Map the identified section to its corresponding ID from the valid ID list. For example, a section starting with "BAB I PENDAHULUAN" should be mapped to the ID "bab-1". The content for "daftar-pustaka" is usually at the very end.
  4.  Extract all text belonging to that chapter until the next chapter heading begins.
  5.  Clean up any weird characters or formatting remnants. Ensure paragraphs are separated by a single newline.
  6.  Return an array of objects, where each object contains the 'id' and its 'content'.
  7.  If a section is not found in the document, do not include it in the output array.

  Raw Text Content:
  ---
  {{{textContent}}}
  ---

  Provide the parsed chapters in the 'chapters' field of the JSON output.
  `,
});

const importWordDocumentFlow = ai.defineFlow(
  {
    name: 'importWordDocumentFlow',
    inputSchema: WordImportInputSchema,
    outputSchema: WordImportOutputSchema,
  },
  async input => {
    if (!input.textContent.trim()) {
        return {
            chapters: [],
            progress: 'Import failed: The document appears to be empty.'
        }
    }
    const {output} = await prompt(input);
    return {
      chapters: output?.chapters ?? [],
      progress: 'Dokumen berhasil diurai dan konten skripsi telah diimpor.',
    };
  }
);
