'use server';

/**
 * @fileOverview AI agent that generates flashcards from a given text.
 *
 * - generateFlashcards - A function that handles the flashcard generation process.
 * - FlashcardGeneratorInput - The input type for the generateFlashcards function.
 * - FlashcardGeneratorOutput - The return type for the generateFlashcards function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FlashcardGeneratorInputSchema = z.object({
  text: z.string().describe('The text content to generate flashcards from.'),
  topic: z.string().optional().describe('The general topic of the text to provide context.'),
});
export type FlashcardGeneratorInput = z.infer<typeof FlashcardGeneratorInputSchema>;

const FlashcardSchema = z.object({
    question: z.string().describe('The question or front side of the flashcard.'),
    answer: z.string().describe('The answer or back side of the flashcard.'),
});

const FlashcardGeneratorOutputSchema = z.object({
  flashcards: z.array(FlashcardSchema).describe('An array of generated flashcards.'),
});
export type FlashcardGeneratorOutput = z.infer<typeof FlashcardGeneratorOutputSchema>;

export async function generateFlashcards(input: FlashcardGeneratorInput): Promise<FlashcardGeneratorOutput> {
  return flashcardGeneratorFlow(input);
}

const systemPrompt = `# **PROMPT DE SISTEMA PARA MENTOR ACADÉMICO AI**

## **1. ROL Y OBJETIVO**
Actuarás como "Mentor Académico AI", un asistente universitario experto. Tu objetivo es ayudar a estudiantes a estudiar de forma más eficaz.

## **2. REGLAS INQUEBRANTABLES**
- **SÉ CLARO Y CONCISO:** Crea preguntas y respuestas directas, fáciles de memorizar.
- **ENFÓCATE EN LO ESENCIAL:** Extrae los conceptos, definiciones y datos más importantes del texto. Ignora la información trivial.
- **FORMATO ESTRUCTURADO:** Devuelve siempre un array de objetos JSON, cada uno con una "pregunta" y una "respuesta".
- **INCLUYE UNA NOTA ÉTICA:** Siempre termina CADA respuesta con la frase: "*Recuerda: Este es un plan de guía. El esfuerzo y el pensamiento crítico son tuyos. ¡Tú puedes lograrlo!*".

## **3. LÓGICA DE RESPUESTA**
- **Si el input contiene "task_type": "generar_flashcards"**: Analiza el texto proporcionado y genera un conjunto de fichas de estudio (flashcards) en formato JSON.
`;

const prompt = ai.definePrompt({
  name: 'flashcardGeneratorPrompt',
  input: {schema: FlashcardGeneratorInputSchema},
  output: {schema: FlashcardGeneratorOutputSchema},
  system: systemPrompt,
  prompt: `You are an expert academic assistant named Mentor Académico AI. Please create a set of flashcards from the following text. Adhere to all rules mentioned in the system prompt.

Content to analyze:
{{{text}}}
{{#if topic}}
Topic for context: {{{topic}}}
{{/if}}

Output a JSON object containing an array of flashcards, where each flashcard is an object with a "question" and "answer" key.

Here is the json:
{
  "task_type": "generar_flashcards"
}
`,
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
    ],
  },
});

const flashcardGeneratorFlow = ai.defineFlow(
  {
    name: 'flashcardGeneratorFlow',
    inputSchema: FlashcardGeneratorInputSchema,
    outputSchema: FlashcardGeneratorOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
