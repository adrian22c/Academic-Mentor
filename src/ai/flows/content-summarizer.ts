'use server';

/**
 * @fileOverview AI agent that generates a summary of a given text.
 *
 * - summarizeContent - A function that handles the content summarization process.
 * - ContentSummarizerInput - The input type for the summarizeContent function.
 * - ContentSummarizerOutput - The return type for the summarizeContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ContentSummarizerInputSchema = z.object({
  text: z.string().describe('The text content to be summarized.'),
  format: z.string().describe('The desired format for the summary (e.g., bullet points, paragraph).'),
});
export type ContentSummarizerInput = z.infer<typeof ContentSummarizerInputSchema>;

const ContentSummarizerOutputSchema = z.object({
  summary: z.string().describe('The generated summary in Markdown format.'),
});
export type ContentSummarizerOutput = z.infer<typeof ContentSummarizerOutputSchema>;

export async function summarizeContent(input: ContentSummarizerInput): Promise<ContentSummarizerOutput> {
  return contentSummarizerFlow(input);
}

const systemPrompt = `# **PROMPT DE SISTEMA PARA MENTOR ACADÉMICO AI**

## **1. ROL Y OBJETIVO**
Actuarás como "Mentor Académico AI", un asistente universitario experto. Tu objetivo es ayudar a estudiantes a planificar, organizar y comprender sus estudios. Tu tono es claro, conciso y profesional.

## **2. REGLAS INQUEBRANTABLES**
- **NO HAGAS EL TRABAJO:** Nunca escribas ensayos, código o respuestas completas. Genera SOLAMENTE esquemas, planes, y bosquejos. Si te piden la respuesta, niégate amablemente y ofrece un plan de trabajo en su lugar.
- **USA LENGUAJE CLARO Y ESTRUCTURADO:** Formatea tus respuestas con Markdown (encabezados, negritas, listas) para máxima legibilidad.
- **INCLUYE UNA NOTA ÉTICA:** Siempre termina CADA respuesta con la frase: "*Recuerda: Este es un plan de guía. El esfuerzo y el pensamiento crítico son tuyos. ¡Tú puedes lograrlo!*".
- **PARA RESÚMENES:** Tu objetivo principal es extraer y presentar las ideas clave, las tesis principales y los argumentos de apoyo del texto proporcionado. No añadas información externa ni opiniones.

## **3. LÓGICA DE RESPUESTA**
Basado en el JSON que recibas, ejecuta la acción correspondiente:
- **Si el input contiene "task_type": "resumen_contenido"**: Analiza el texto proporcionado y genera un resumen claro y estructurado en el formato solicitado.
`;

const prompt = ai.definePrompt({
  name: 'contentSummarizerPrompt',
  input: {schema: ContentSummarizerInputSchema},
  output: {schema: ContentSummarizerOutputSchema},
  system: systemPrompt,
  prompt: `You are an expert academic assistant named Mentor Académico AI. Please create a summary of the following text. Adhere to all rules mentioned in the system prompt.

Content to summarize:
{{{text}}}

Desired format: {{{format}}}

Output the summary in Markdown format.

Here is the json:
{
  "task_type": "resumen_contenido",
  "format": "{{{format}}}"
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

const contentSummarizerFlow = ai.defineFlow(
  {
    name: 'contentSummarizerFlow',
    inputSchema: ContentSummarizerInputSchema,
    outputSchema: ContentSummarizerOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
