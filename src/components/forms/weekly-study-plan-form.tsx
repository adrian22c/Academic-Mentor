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
import { generateWeeklyStudyPlan } from '@/ai/flows/weekly-study-plan';
import { MarkdownDisplay } from '@/components/shared/markdown-display';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const formSchema = z.object({
  courses: z.string().min(1, 'Por favor, introduce al menos una materia.'),
  fixedEvents: z.string().min(1, 'Por favor, introduce al menos un evento.'),
  deadlines: z.string().min(1, 'Por favor, introduce al menos una entrega.'),
  preferences: z.string(),
});

export function WeeklyStudyPlanForm() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      courses: '',
      fixedEvents: '',
      deadlines: '',
      preferences: '',
    },
  });

  useEffect(() => {
    try {
      const savedData = localStorage.getItem('weeklyStudyPlanFormData');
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
      localStorage.setItem('weeklyStudyPlanFormData', JSON.stringify(values));
      const response = await generateWeeklyStudyPlan(values);
      setResult(response.studyPlan);
    } catch (error: any) {
      console.error(error);
      const errorMessage = error.message || 'No se pudo generar el plan de estudio. Inténtalo de nuevo.';
      toast({
        variant: 'destructive',
        title: 'Error al generar el plan',
        description: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  }

  const handleReset = () => {
    form.reset({
      courses: '',
      fixedEvents: '',
      deadlines: '',
      preferences: '',
    });
    setResult(null);
    localStorage.removeItem('weeklyStudyPlanFormData');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
      <div className="lg:col-span-2">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="courses"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>Materias</FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button type="button" onClick={(e) => e.preventDefault()}>
                              <HelpCircle className="h-4 w-4 text-muted-foreground transition-all hover:text-primary hover:scale-110" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Enumera las materias que cursas, separadas por comas.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <Input
                        placeholder="ej. Cálculo, Historia, Programación"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="preferences"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>Preferencias (Opcional)</FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button type="button" onClick={(e) => e.preventDefault()}>
                              <HelpCircle className="h-4 w-4 text-muted-foreground transition-all hover:text-primary hover:scale-110" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Indica tus hábitos de estudio. ej. Estudiar de noche, en bloques de 1h, etc.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <Input
                        placeholder="ej. Estudiar por las mañanas"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="fixedEvents"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-2">
                    <FormLabel>Eventos Fijos</FormLabel>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button type="button" onClick={(e) => e.preventDefault()}>
                            <HelpCircle className="h-4 w-4 text-muted-foreground transition-all hover:text-primary hover:scale-110" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Tus clases, citas, o compromisos con horario fijo. (Uno por línea).</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <FormControl>
                    <Textarea
                      placeholder="Añade tus clases o eventos fijos, uno por línea.
ej. Lunes 10-12h: Clase de Cálculo"
                      rows={4}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="deadlines"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-2">
                    <FormLabel>Entregas Próximas</FormLabel>
                     <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button type="button" onClick={(e) => e.preventDefault()}>
                              <HelpCircle className="h-4 w-4 text-muted-foreground transition-all hover:text-primary hover:scale-110" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Tus exámenes o entregas importantes. (Uno por línea).</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                  </div>
                  <FormControl>
                    <Textarea
                      placeholder="Añade tus exámenes o entregas importantes.
ej. Viernes: Entrega Proyecto de Historia"
                      rows={3}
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
                    Generando...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2" />
                    Generar mi Plan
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
              <CardTitle>Tu Plan de Estudio Semanal</CardTitle>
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
