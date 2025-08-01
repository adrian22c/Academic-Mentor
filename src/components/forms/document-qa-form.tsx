"use client";

import { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Loader2, HelpCircle, XCircle, Sparkles, ArrowRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { answerDocumentQuestion } from '@/ai/flows/document-qa';
import { MarkdownDisplay } from '@/components/shared/markdown-display';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const formSchema = z.object({
  text: z.string().min(50, 'El texto debe tener al menos 50 caracteres.'),
  question: z.string().min(5, 'La pregunta debe tener al menos 5 caracteres.'),
});

export function DocumentQaForm() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [documentSubmitted, setDocumentSubmitted] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      text: '',
      question: '',
    },
  });

   useEffect(() => {
    try {
      const savedData = localStorage.getItem('documentQaFormData');
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        form.reset(parsedData);
        if (parsedData.text) {
          setDocumentSubmitted(true);
        }
      }
    } catch (error) {
      console.error("Failed to load data from localStorage", error);
    }
  }, [form]);


  const { isValid } = form.formState;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    try {
      localStorage.setItem('documentQaFormData', JSON.stringify(values));
      const response = await answerDocumentQuestion(values);
      setResult(response.answer);
    } catch (error: any) {
      console.error(error);
      const errorMessage = error.message || 'No se pudo generar la respuesta. Inténtalo de nuevo.';
      toast({
        variant: 'destructive',
        title: 'Error al generar la respuesta',
        description: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  }

  const handleDocumentSubmit = () => {
    form.trigger('text').then(isValid => {
        if (isValid) {
            setDocumentSubmitted(true);
            const currentValues = form.getValues();
            localStorage.setItem('documentQaFormData', JSON.stringify(currentValues));
        }
    })
  };
  
  const handleReset = () => {
    form.reset({
      text: '',
      question: '',
    });
    setResult(null);
    setDocumentSubmitted(false);
    localStorage.removeItem('documentQaFormData');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
      <div className="lg:col-span-2">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {!documentSubmitted ? (
              <FormField
                control={form.control}
                name="text"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>Paso 1: Pega tu documento</FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button type="button" onClick={(e) => e.preventDefault()}>
                              <HelpCircle className="h-4 w-4 text-muted-foreground transition-all hover:text-primary hover:scale-110" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Pega aquí el artículo, paper o apuntes a los que quieras hacer preguntas.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <Textarea
                        placeholder="Pega el texto aquí..."
                        rows={15}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : (
                <>
                <FormField
                    control={form.control}
                    name="question"
                    render={({ field }) => (
                    <FormItem>
                        <div className="flex items-center gap-2">
                        <FormLabel>Paso 2: Haz tu pregunta</FormLabel>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                                <button type="button" onClick={(e) => e.preventDefault()}>
                                <HelpCircle className="h-4 w-4 text-muted-foreground transition-all hover:text-primary hover:scale-110" />
                                </button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Escribe la pregunta que tengas sobre el texto que pegaste.</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                        </div>
                        <FormControl>
                        <Textarea
                            placeholder="ej. ¿Cuál es la idea principal del segundo párrafo?"
                            rows={4}
                            {...field}
                        />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                 <Card className="bg-muted/50 p-4 text-sm text-muted-foreground">
                    <p className="font-bold mb-2">Documento cargado:</p>
                    <p className="line-clamp-3">{form.getValues('text')}</p>
                 </Card>
                </>
            )}

            <div className="flex items-center gap-4">
              {!documentSubmitted ? (
                <Button type="button" onClick={handleDocumentSubmit}>
                  Siguiente: Hacer Pregunta <ArrowRight className="ml-2" />
                </Button>
              ) : (
                <Button type="submit" disabled={loading || !form.formState.isValid} className="w-full md:w-auto disabled:animate-none animate-pulse">
                    {loading ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Buscando respuesta...
                    </>
                    ) : (
                    <>
                        <Sparkles className="mr-2" />
                        Obtener Respuesta
                    </>
                    )}
                </Button>
              )}
               {(documentSubmitted || form.formState.isDirty) && (
                <Button variant="ghost" type="button" onClick={handleReset}>
                  <XCircle className="mr-2" />
                  Empezar de Nuevo
                </Button>
              )}
            </div>
          </form>
        </Form>
      </div>
      
      {(loading || result) && (
        <div className="lg:col-span-3">
           <Card className="bg-card/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Respuesta</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4 pt-2">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                </div>
              ) : (
                result && <MarkdownDisplay content={result} />
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
