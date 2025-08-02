// src/ai/flows/suggest-academic-phrasing.ts
'use server';
/**
 * @fileOverview This file defines a Genkit flow for suggesting academic phrases or citations related to a given topic.
 *
 * - suggestAcademicPhrasing - A function that suggests academic phrases or citations.
 * - SuggestAcademicPhrasingInput - The input type for the suggestAcademicPhrasing function.
 * - SuggestAcademicPhrasingOutput - The return type for the suggestAcademicPhrasing function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestAcademicPhrasingInputSchema = z.object({
  topic: z.string().describe('The topic for which to suggest academic phrases or citations.'),
});
export type SuggestAcademicPhrasingInput = z.infer<typeof SuggestAcademicPhrasingInputSchema>;

const SuggestAcademicPhrasingOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('An array of suggested academic phrases or citations.'),
  progress: z.string().describe('A short summary of what was generated.')
});
export type SuggestAcademicPhrasingOutput = z.infer<typeof SuggestAcademicPhrasingOutputSchema>;

export async function suggestAcademicPhrasing(input: SuggestAcademicPhrasingInput): Promise<SuggestAcademicPhrasingOutput> {
  return suggestAcademicPhrasingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestAcademicPhrasingPrompt',
  input: {schema: SuggestAcademicPhrasingInputSchema},
  output: {schema: SuggestAcademicPhrasingOutputSchema},
  prompt: `You are an AI assistant designed to suggest academic phrases or citations related to a given topic.

  Topic: {{{topic}}}

  Please provide a list of academic phrases or citations that would be relevant to this topic.
  Format the output as a JSON array of strings.
  `,
});

const suggestAcademicPhrasingFlow = ai.defineFlow(
  {
    name: 'suggestAcademicPhrasingFlow',
    inputSchema: SuggestAcademicPhrasingInputSchema,
    outputSchema: SuggestAcademicPhrasingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return {
      suggestions: output?.suggestions ?? [],
      progress: 'Generated academic phrases or citations related to the topic provided by the user.'
    };
  }
);
