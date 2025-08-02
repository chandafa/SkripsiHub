// src/ai/flows/import-word-document.ts
'use server';
/**
 * @fileOverview A Genkit flow for processing text content imported from a Word document.
 *
 * - importWordDocument - A function that processes the imported text.
 * - WordImportInput - The input type for the importWordDocument function.
 * - WordImportOutput - The return type for the importWordDocument function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const WordImportInputSchema = z.object({
  textContent: z.string().describe('The raw text content extracted from the Word document.'),
});
export type WordImportInput = z.infer<typeof WordImportInputSchema>;

const WordImportOutputSchema = z.object({
  processedContent: z.string().describe('The processed text content, ready to be inserted into the editor.'),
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
  prompt: `You are an AI assistant that cleans up and formats text imported from a .docx file for a thesis.
  The user has provided the raw text content. Your task is to process it.
  -   Clean up any weird characters or formatting remnants from the import.
  -   Ensure paragraphs are separated by a single newline.
  -   Do not add any extra titles, headings, or comments. Just return the cleaned-up body of the text.

  Raw Text Content:
  ---
  {{{textContent}}}
  ---

  Provide the cleaned content in the 'processedContent' field of the JSON output.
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
            processedContent: '',
            progress: 'Import failed: The document appears to be empty.'
        }
    }
    const {output} = await prompt(input);
    return {
      processedContent: output?.processedContent ?? '',
      progress: 'Konten dari dokumen Word berhasil diimpor dan dibersihkan.',
    };
  }
);
