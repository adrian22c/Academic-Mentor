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
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { taskOutliner } from '@/ai/flows/task-outliner';
import { MarkdownDisplay } from '@/components/shared/markdown-display';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const formSchema = z.object({
  subject: z.string().min(1, 'Por favor, introduce la materia.'),
  taskDescription: z
    .string()
    .min(10, 'La descripción debe tener al menos 10 caracteres.'),
  deadline: z.string().min(1, 'Por favor, introduce la fecha de entrega.'),
});

export function TaskOutlinerForm() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      subject: '',
      taskDescription: '',
      deadline: '',
    },
  });

  useEffect(() => {
    try {
      const savedData = localStorage.getItem('taskOutlinerFormData');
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
      localStorage.setItem('taskOutlinerFormData', JSON.stringify(values));
      const response = await taskOutliner(values);
      setResult(response.outline);
    } catch (error: any) {
      console.error(error);
      const errorMessage = error.message || 'No se pudo generar el esquema de tarea. Inténtalo de nuevo.';
      toast({
        variant: 'destructive',
        title: 'Error al generar el esquema',
        description: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  }
  
  const handleReset = () => {
    form.reset({
      subject: '',
      taskDescription: '',
      deadline: '',
    });
    setResult(null);
    localStorage.removeItem('taskOutlinerFormData');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
      <div className="lg:col-span-2">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>Materia</FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button type="button" onClick={(e) => e.preventDefault()}>
                              <HelpCircle className="h-4 w-4 text-muted-foreground transition-all hover:text-primary hover:scale-110" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>La materia o curso al que pertenece la tarea.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <Input placeholder="ej. Física Cuántica" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="deadline"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>Fecha de Entrega</FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button type="button" onClick={(e) => e.preventDefault()}>
                              <HelpCircle className="h-4 w-4 text-muted-foreground transition-all hover:text-primary hover:scale-110" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>La fecha límite para completar la tarea.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <Input placeholder="ej. en 2 semanas" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="taskDescription"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-2">
                    <FormLabel>Descripción de la Tarea</FormLabel>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button type="button" onClick={(e) => e.preventDefault()}>
                            <HelpCircle className="h-4 w-4 text-muted-foreground transition-all hover:text-primary hover:scale-110" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Pega aquí las instrucciones completas de la tarea o proyecto.</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <FormControl>
                    <Textarea
                      placeholder="Pega aquí la descripción completa de la tarea."
                      rows={6}
                      {...field}
                    />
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
                    Creando esquema...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2" />
                    Crear Esquema de Tarea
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
          <Card className="bg-card/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Tu Plan de Tarea</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                 <div className="space-y-4 pt-2">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/6" />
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
