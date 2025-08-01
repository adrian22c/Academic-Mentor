'use client';

import { useState, useEffect } from 'react';
import { WeeklyStudyPlanForm } from '@/components/forms/weekly-study-plan-form';
import { TaskOutlinerForm } from '@/components/forms/task-outliner-form';
import { EssayArchitectForm } from '@/components/forms/essay-architect-form';
import { ContentSummarizerForm } from '@/components/forms/content-summarizer-form';
import { FlashcardGeneratorForm } from '@/components/forms/flashcard-generator-form';
import { DocumentQaForm } from '@/components/forms/document-qa-form';

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { CalendarDays, ListChecks, FilePenLine, ArrowLeft, BookText, Layers, MessageCircleQuestion } from 'lucide-react';
import { ULeadLogo } from '@/components/shared/ulead-logo';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/shared/theme-toggle';

type View = 'dashboard' | 'study-plan' | 'task-outline' | 'essay-outline' | 'content-summarizer' | 'flashcard-generator' | 'document-qa';

const ToolCard = ({
  icon,
  title,
  description,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
}) => (
  <Card
    className="cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 bg-card/60 backdrop-blur-sm"
    onClick={onClick}
  >
    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
      <div className="rounded-lg bg-primary/10 p-3 text-primary">{icon}</div>
      <div>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </div>
    </CardHeader>
  </Card>
);

export default function Home() {
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [title, setTitle] = useState('Mentor Académico');

  useEffect(() => {
    let newTitle = 'Mentor Académico | ';
    switch (activeView) {
      case 'study-plan':
        newTitle += 'Planificador Semanal';
        break;
      case 'task-outline':
        newTitle += 'Desglosador de Tareas';
        break;
      case 'essay-outline':
        newTitle += 'Asistente de Ensayos';
        break;
      case 'content-summarizer':
        newTitle += 'Resumidor de Contenido';
        break;
      case 'flashcard-generator':
        newTitle += 'Generador de Fichas de Estudio';
        break;
      case 'document-qa':
        newTitle += 'Preguntas sobre Documentos';
        break;
      default:
        newTitle += 'Panel Principal';
        break;
    }
    document.title = newTitle;
    setTitle(getTitle(activeView));
  }, [activeView]);

  const getTitle = (view: View) => {
    switch (view) {
      case 'study-plan':
        return 'Planificador Semanal Inteligente';
      case 'task-outline':
        return 'Desglosador de Tareas';
      case 'essay-outline':
        return 'Asistente de Ensayos';
      case 'content-summarizer':
        return 'Resumidor de Contenido';
      case 'flashcard-generator':
        return 'Generador de Fichas de Estudio';
       case 'document-qa':
        return 'Pregúntale a tus Documentos';
      default:
        return 'Mentor Académico';
    }
  };

  const getDescription = () => {
    switch (activeView) {
      case 'study-plan':
        return 'Organiza tu semana de estudio de forma eficiente.';
      case 'task-outline':
        return 'Transforma tareas en un plan de acción claro.';
      case 'essay-outline':
        return 'Crea un bosquejo sólido para tu próximo ensayo.';
      case 'content-summarizer':
        return 'Extrae las ideas clave de textos largos.';
       case 'flashcard-generator':
        return 'Crea fichas de estudio interactivas a partir de tus apuntes.';
       case 'document-qa':
        return 'Obtén respuestas a tus preguntas basadas en un texto.';
      default:
        return 'Tu asistente personal para el éxito universitario.';
    }
  };

  const renderContent = () => {
    switch (activeView) {
      case 'study-plan':
        return <WeeklyStudyPlanForm />;
      case 'task-outline':
        return <TaskOutlinerForm />;
      case 'essay-outline':
        return <EssayArchitectForm />;
      case 'content-summarizer':
        return <ContentSummarizerForm />;
      case 'flashcard-generator':
        return <FlashcardGeneratorForm />;
      case 'document-qa':
        return <DocumentQaForm />;
      default:
        return (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <ToolCard
              icon={<CalendarDays className="h-8 w-8" />}
              title="Crear Plan de Estudio"
              description="Organiza tu semana de forma inteligente."
              onClick={() => setActiveView('study-plan')}
            />
            <ToolCard
              icon={<ListChecks className="h-8 w-8" />}
              title="Generar Esquema de Tarea"
              description="Desglosa trabajos complejos en pasos."
              onClick={() => setActiveView('task-outline')}
            />
            <ToolCard
              icon={<FilePenLine className="h-8 w-8" />}
              title="Diseñar Bosquejo de Ensayo"
              description="Estructura tus ideas para un texto sólido."
              onClick={() => setActiveView('essay-outline')}
            />
            <ToolCard
              icon={<BookText className="h-8 w-8" />}
              title="Resumir Contenido"
              description="Extrae las ideas clave de cualquier texto."
              onClick={() => setActiveView('content-summarizer')}
            />
            <ToolCard
              icon={<Layers className="h-8 w-8" />}
              title="Generar Fichas de Estudio"
              description="Crea tarjetas de memoria (flashcards) para estudiar."
              onClick={() => setActiveView('flashcard-generator')}
            />
             <ToolCard
              icon={<MessageCircleQuestion className="h-8 w-8" />}
              title="Pregúntale a tus Documentos"
              description="Obtén respuestas basadas en tus apuntes."
              onClick={() => setActiveView('document-qa')}
            />
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-secondary">
       {/* Background decorative elements */}
      <div className="absolute inset-0 -z-10 h-full w-full bg-secondary bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]">
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-primary/20 opacity-20 blur-[100px]"></div>
      </div>
      
      <div className="fixed left-0 top-0 h-20 w-full border-b bg-background/80 backdrop-blur-sm z-10">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6">
          <div
            className="flex cursor-pointer items-center gap-4"
            onClick={() => setActiveView('dashboard')}
          >
            <ULeadLogo className="h-8 w-auto text-foreground" />
          </div>
          <ThemeToggle />
        </div>
      </div>

      <main className="flex-1 pt-20">
        <div className="p-6 sm:p-10 max-w-7xl mx-auto">
          <header className="mb-10">
            {activeView !== 'dashboard' && (
              <div className="mb-6">
                <Button
                  variant="ghost"
                  onClick={() => setActiveView('dashboard')}
                  className="pl-1"
                >
                  <ArrowLeft className="mr-2" />
                  Volver al panel
                </Button>
              </div>
            )}
            <h1 className="text-4xl font-bold text-foreground md:text-5xl">
              {title}
            </h1>
            <p className="mt-3 text-lg text-muted-foreground md:text-xl">
              {getDescription()}
            </p>
          </header>
          <div className="relative z-10">{renderContent()}</div>
        </div>
      </main>
    </div>
  );
}
