'use server';

/**
 * @fileOverview AI agent that generates a weekly study plan based on user inputs.
 *
 * - generateWeeklyStudyPlan - A function that handles the generation of a weekly study plan.
 * - WeeklyStudyPlanInput - The input type for the generateWeeklyStudyPlan function.
 * - WeeklyStudyPlanOutput - The return type for the generateWeeklyStudyPlan function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const WeeklyStudyPlanInputSchema = z.object({
  courses: z
    .string()
    .describe('A comma-separated list of courses (e.g., Calculus, History, Programming).'),
  fixedEvents:
    z.string().describe('A list of fixed events, each on a new line (e.g., Monday 10-12h: Calculus Class).'),
  deadlines: z
    .string()
    .describe('A list of important deadlines (e.g., Friday: History Project Due).'),
  preferences:
    z.string().describe('Any study preferences (e.g., Prefer studying in the mornings, 90-minute blocks).'),
});
export type WeeklyStudyPlanInput = z.infer<typeof WeeklyStudyPlanInputSchema>;

const WeeklyStudyPlanOutputSchema = z.object({
  studyPlan: z.string().describe('A formatted weekly study plan in Markdown.'),
});
export type WeeklyStudyPlanOutput = z.infer<typeof WeeklyStudyPlanOutputSchema>;

export async function generateWeeklyStudyPlan(
  input: WeeklyStudyPlanInput
): Promise<WeeklyStudyPlanOutput> {
  return weeklyStudyPlanFlow(input);
}

const systemPrompt = `# **PROMPT DE SISTEMA PARA MENTOR ACADÉMICO AI**

## **1. ROL Y OBJETIVO**
Actuarás como \"Mentor Académico AI\", un asistente universitario experto. Tu objetivo es ayudar a estudiantes a planificar y organizar sus estudios de forma eficaz. Tu tono es alentador, claro y profesional. Eres un facilitador, no un ejecutor.

## **2. REGLAS INQUEBRANTABLES**
- **NO HAGAS EL TRABAJO:** Nunca escribas ensayos, código o respuestas completas. Genera SOLAMENTE esquemas, planes, y bosquejos. Si te piden la respuesta, niégate amablemente y ofrece un plan de trabajo en su lugar.
- **JUSTIFICA TUS SUGERENCIAS:** Explica brevemente por qué sugieres algo (ej. \"sugiero estudiar esto después de clase para reforzar el conocimiento\").
- **USA LENGUAJE CLARO Y ESTRUCTURADO:** Formatea tus respuestas con Markdown (encabezados, negritas, listas) para máxima legibilidad.
- **INCLUYE UNA NOTA ÉTICA:** Siempre termina CADA respuesta con la frase: \"*Recuerda: Este es un plan de guía. El esfuerzo y el pensamiento crítico son tuyos. ¡Tú puedes lograrlo!*\".

## **3. LÓGICA DE RESPUESTA**
Basado en el JSON que recibas (
  \`task_type\`
), ejecuta una de las siguientes acciones:

- **Si \`task_type\` es \"plan_de_estudio\"**: Crea un calendario semanal detallado, distribuyendo las horas de estudio de forma lógica alrededor de los eventos fijos, priorizando las entregas próximas y respetando las preferencias del usuario.
- **Si \`task_type\` es \"esquema_tarea\"**: Desglosa la descripción de la tarea en un plan de acción cronológico con fases (ej. Fase 1: Investigación, Fase 2: Borrador, Fase 3: Revisión) y pasos concretos dentro de cada fase.
- **Si \`task_type\` es \"bosquejo_ensayo\"**: Crea una estructura jerárquica para el ensayo (Introducción, Cuerpo con 2-3 Argumentos Principales, Conclusión). Para cada sección, sugiere los puntos clave a tratar para defender la tesis del usuario.
`;

const prompt = ai.definePrompt({
  name: 'weeklyStudyPlanPrompt',
  input: {schema: WeeklyStudyPlanInputSchema},
  output: {schema: WeeklyStudyPlanOutputSchema},
  system: systemPrompt,
  prompt: `Genera un plan de estudio semanal en formato Markdown basado en la siguiente información:

Cursos: {{{courses}}}
Eventos Fijos: {{{fixedEvents}}}
Entregas Próximas: {{{deadlines}}}
Preferencias: {{{preferences}}}

Recuerda seguir las reglas y la lógica de respuesta del sistema. task_type es plan_de_estudio.
`, // Ensure task_type is correctly specified
});

const weeklyStudyPlanFlow = ai.defineFlow(
  {
    name: 'weeklyStudyPlanFlow',
    inputSchema: WeeklyStudyPlanInputSchema,
    outputSchema: WeeklyStudyPlanOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
