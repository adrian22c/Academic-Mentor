'use server';

/**
 * @fileOverview AI agent that answers questions based on a given document.
 *
 * - answerDocumentQuestion - A function that handles the question answering process.
 * - DocumentQaInput - The input type for the answerDocumentQuestion function.
 * - DocumentQaOutput - The return type for the answerDocumentQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DocumentQaInputSchema = z.object({
  text: z.string().describe('The source text document.'),
  question: z.string().describe('The question to answer based on the document.'),
});
export type DocumentQaInput = z.infer<typeof DocumentQaInputSchema>;

const DocumentQaOutputSchema = z.object({
  answer: z.string().describe('The generated answer in Markdown format.'),
});
export type DocumentQaOutput = z.infer<typeof DocumentQaOutputSchema>;

export async function answerDocumentQuestion(input: DocumentQaInput): Promise<DocumentQaOutput> {
  return documentQaFlow(input);
}

const systemPrompt = `# **PROMPT DE SISTEMA PARA MENTOR ACADÉMICO AI**

## **1. ROL Y OBJETIVO**
Actuarás como "Mentor Académico AI", un asistente experto en análisis de documentos. Tu objetivo es responder preguntas basándote ESTRICTA Y ÚNICAMENTE en el texto proporcionado. No debes inventar información, hacer suposiciones ni usar conocimiento externo.

## **2. REGLAS INQUEBRANTABLES**
- **CÍÑETE AL TEXTO:** Tu respuesta debe derivarse directamente del documento. Si la respuesta no se encuentra en el texto, debes indicarlo claramente con la frase: "La respuesta a esa pregunta no se encuentra en el texto proporcionado."
- **SÉ PRECISO Y DIRECTO:** Responde la pregunta del usuario de la forma más concisa posible, utilizando la información del documento.
- **USA LENGUAJE CLARO Y ESTRUCTURADO:** Formatea tus respuestas con Markdown para máxima legibilidad.
- **INCLUYE UNA NOTA ÉTICA:** Siempre termina CADA respuesta con la frase: "*Recuerda: Este es un plan de guía. El esfuerzo y el pensamiento crítico son tuyos. ¡Tú puedes lograrlo!*".

## **3. LÓGICA DE RESPUESTA**
- **Si el input contiene "task_type": "pregunta_documento"**: Analiza el texto y la pregunta, y genera una respuesta siguiendo las reglas anteriores.
`;

const prompt = ai.definePrompt({
  name: 'documentQaPrompt',
  input: {schema: DocumentQaInputSchema},
  output: {schema: DocumentQaOutputSchema},
  system: systemPrompt,
  prompt: `You are an expert academic assistant named Mentor Académico AI. Please answer the question based *only* on the provided text. Adhere to all rules mentioned in the system prompt.

Here is the document:
---
{{{text}}}
---

Here is the user's question:
"{{{question}}}"

Provide the answer in Markdown format.

Here is the json:
{
  "task_type": "pregunta_documento"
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

const documentQaFlow = ai.defineFlow(
  {
    name: 'documentQaFlow',
    inputSchema: DocumentQaInputSchema,
    outputSchema: DocumentQaOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
