"use client";

import { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Loader2, HelpCircle, XCircle, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { generateFlashcards, FlashcardGeneratorOutput } from '@/ai/flows/flashcard-generator';
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { FlashcardDisplay } from '../shared/flashcard-display';

const formSchema = z.object({
  text: z.string().min(50, 'El texto debe tener al menos 50 caracteres.'),
  topic: z.string(),
});

export function FlashcardGeneratorForm() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FlashcardGeneratorOutput['flashcards'] | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      text: '',
      topic: '',
    },
  });

  useEffect(() => {
    try {
      const savedData = localStorage.getItem('flashcardGeneratorFormData');
      if (savedData) {
        form.reset(JSON.parse(savedData));
      }
    } catch (error) {
      console.error("Failed to load data from localStorage", error);
    }
  }, [form]);

  const { isValid, isDirty } = form.formState;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    try {
      localStorage.setItem('flashcardGeneratorFormData', JSON.stringify(values));
      const response = await generateFlashcards(values);
      setResult(response.flashcards);
    } catch (error: any) {
      console.error(error);
      const errorMessage = error.message || 'No se pudieron generar las fichas. Inténtalo de nuevo.';
      toast({
        variant: 'destructive',
        title: 'Error al generar las fichas',
        description: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  }

  const handleReset = () => {
    form.reset({
      text: '',
      topic: '',
    });
    setResult(null);
    localStorage.removeItem('flashcardGeneratorFormData');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
      <div className="lg:col-span-2">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="text"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-2">
                    <FormLabel>Contenido para Estudiar</FormLabel>
                     <TooltipProvider>
                        <Tooltip>
                           <TooltipTrigger asChild>
                            <button type="button" onClick={(e) => e.preventDefault()}>
                              <HelpCircle className="h-4 w-4 text-muted-foreground transition-all hover:text-primary hover:scale-110" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Pega aquí tus apuntes o el texto que quieras convertir en fichas de estudio.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                  </div>
                  <FormControl>
                    <Textarea
                      placeholder="Pega el texto aquí..."
                      rows={12}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="topic"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-2">
                    <FormLabel>Tema (Opcional)</FormLabel>
                     <TooltipProvider>
                        <Tooltip>
                           <TooltipTrigger asChild>
                            <button type="button" onClick={(e) => e.preventDefault()}>
                              <HelpCircle className="h-4 w-4 text-muted-foreground transition-all hover:text-primary hover:scale-110" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Indica el tema general para dar más contexto a la IA.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                  </div>
                  <FormControl>
                    <Input placeholder="ej. Biología Celular" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="flex items-center gap-4">
              <Button type="submit" disabled={loading || !isValid} className="w-full md:w-auto disabled:animate-none animate-pulse">
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generando...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2" />
                    Generar Fichas
                  </>
                )}
              </Button>
               {isDirty && (
                <Button variant="ghost" type="button" onClick={handleReset}>
                  <XCircle className="mr-2" />
                  Limpiar
                </Button>
              )}
            </div>
          </form>
        </Form>
      </div>
      
      {(loading || result) && (
        <div className="lg:col-span-3">
          {loading ? (
             <div className="space-y-4 pt-2">
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-48 w-full" />
            </div>
          ) : (
            result && <FlashcardDisplay flashcards={result} />
          )}
        </div>
      )}
    </div>
  );
}
