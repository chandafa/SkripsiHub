// src/ai/flows/check-plagiarism.ts
'use server';
/**
 * @fileOverview A Genkit flow for checking plagiarism in a thesis chapter against a list of references.
 *
 * - checkPlagiarism - A function that analyzes a chapter for plagiarism.
 * - PlagiarismInput - The input type for the checkPlagiarism function.
 * - PlagiarismOutput - The return type for the checkPlagiarism function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PlagiarismInputSchema = z.object({
  chapterContent: z.string().describe('The full text content of the thesis chapter to be checked.'),
  references: z.array(z.string()).describe('A list of references to check against.'),
});
export type PlagiarismInput = z.infer<typeof PlagiarismInputSchema>;

const PlagiarismOutputSchema = z.object({
  similarityScore: z.number().min(0).max(100).describe('The overall similarity score as a percentage (0-100).'),
  analysis: z.string().describe('A brief summary of the plagiarism analysis findings.'),
  plagiarizedSentences: z.array(z.object({
    sentence: z.string().describe('The sentence from the chapter that is considered plagiarized or too similar.'),
    suggestion: z.string().describe('A suggestion on how to rephrase the sentence to avoid plagiarism.'),
    referenceMatch: z.string().describe('The specific reference that the sentence is similar to.'),
  })).describe('A list of sentences identified as potentially plagiarized.'),
  progress: z.string().describe('A short summary of what was generated.'),
});
export type PlagiarismOutput = z.infer<typeof PlagiarismOutputSchema>;

export async function checkPlagiarism(input: PlagiarismInput): Promise<PlagiarismOutput> {
  return checkPlagiarismFlow(input);
}

const prompt = ai.definePrompt({
  name: 'checkPlagiarismPrompt',
  input: {schema: PlagiarismInputSchema},
  output: {schema: PlagiarismOutputSchema},
  prompt: `You are an AI assistant designed to detect plagiarism in academic writing.
  Your task is to analyze the provided chapter content and compare it against the given list of references.

  Instructions:
  1.  Read the chapter content carefully.
  2.  Compare the sentences and phrases in the chapter with the content of the references.
  3.  Identify sentences that are directly copied, very similar, or poorly paraphrased from the references.
  4.  Calculate an overall similarity score as a percentage. A higher score means more similarity and a higher risk of plagiarism. 0% means no plagiarism detected, 100% means the entire text is copied.
  5.  For each identified sentence, provide the original sentence, a suggestion for rephrasing it in an academic tone, and the reference it matches.
  6.  Provide a brief, overall analysis of the findings.
  7.  If no plagiarism is found, the similarityScore should be 0 and the plagiarizedSentences array should be empty.

  Chapter Content:
  ---
  {{{chapterContent}}}
  ---

  References:
  ---
  {{#each references}}
  - {{{this}}}
  {{/each}}
  ---

  Provide your analysis in the specified JSON format.
  `,
});

const checkPlagiarismFlow = ai.defineFlow(
  {
    name: 'checkPlagiarismFlow',
    inputSchema: PlagiarismInputSchema,
    outputSchema: PlagiarismOutputSchema,
  },
  async input => {
    if (!input.chapterContent.trim() || input.references.length === 0) {
      return {
        similarityScore: 0,
        analysis: 'Konten bab atau daftar referensi kosong. Tidak ada yang bisa dianalisis.',
        plagiarizedSentences: [],
        progress: 'Analisis dilewati karena input kosong.'
      };
    }

    const {output} = await prompt(input);
    return {
      similarityScore: output?.similarityScore ?? 0,
      analysis: output?.analysis ?? 'Gagal melakukan analisis.',
      plagiarizedSentences: output?.plagiarizedSentences ?? [],
      progress: 'Analisis plagiarisme selesai.'
    };
  }
);
