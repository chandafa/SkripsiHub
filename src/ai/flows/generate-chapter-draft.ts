// A Genkit Flow for generating thesis chapter drafts based on user prompts.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateChapterDraftInputSchema = z.object({
  prompt: z.string().describe('The prompt to use for generating the chapter draft.'),
});

export type GenerateChapterDraftInput = z.infer<typeof GenerateChapterDraftInputSchema>;

const GenerateChapterDraftOutputSchema = z.object({
  draft: z.string().describe('The generated chapter draft.'),
  progress: z.string().describe('A short summary of what was generated.'),
});

export type GenerateChapterDraftOutput = z.infer<typeof GenerateChapterDraftOutputSchema>;

export async function generateChapterDraft(input: GenerateChapterDraftInput): Promise<GenerateChapterDraftOutput> {
  return generateChapterDraftFlow(input);
}

const generateChapterDraftPrompt = ai.definePrompt({
  name: 'generateChapterDraftPrompt',
  input: {schema: GenerateChapterDraftInputSchema},
  output: {schema: GenerateChapterDraftOutputSchema},
  prompt: `Generate a draft for a thesis chapter based on the following prompt:\n\n{{prompt}}`,
});

const generateChapterDraftFlow = ai.defineFlow(
  {
    name: 'generateChapterDraftFlow',
    inputSchema: GenerateChapterDraftInputSchema,
    outputSchema: GenerateChapterDraftOutputSchema,
  },
  async input => {
    const {output} = await generateChapterDraftPrompt(input);
    return {
      draft: output?.draft ?? '',
      progress: 'Generated a draft of the chapter based on the user provided prompt.',
    };
  }
);
