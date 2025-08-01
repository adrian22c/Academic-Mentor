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
import { essayArchitect } from '@/ai/flows/essay-architect';
import { MarkdownDisplay } from '@/components/shared/markdown-display';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const formSchema = z.object({
  topic: z.string().min(1, 'Por favor, introduce el tema del ensayo.'),
  length: z.string().min(1, 'Por favor, especifica la longitud.'),
  thesis: z.string(),
});

export function EssayArchitectForm() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: '',
      length: '',
      thesis: '',
    },
  });

  useEffect(() => {
    try {
      const savedData = localStorage.getItem('essayArchitectFormData');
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
      localStorage.setItem('essayArchitectFormData', JSON.stringify(values));
      const response = await essayArchitect(values);
      setResult(response.outline);
    } catch (error: any) {
      console.error(error);
      const errorMessage = error.message || 'No se pudo diseñar el bosquejo. Inténtalo de nuevo.';
      toast({
        variant: 'destructive',
        title: 'Error al generar el bosquejo',
        description: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  }

  const handleReset = () => {
    form.reset({
      topic: '',
      length: '',
      thesis: '',
    });
    setResult(null);
    localStorage.removeItem('essayArchitectFormData');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
      <div className="lg:col-span-2">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="topic"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>Tema Principal</FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button type="button" onClick={(e) => e.preventDefault()}>
                              <HelpCircle className="h-4 w-4 text-muted-foreground transition-all hover:text-primary hover:scale-110" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>El tema central sobre el que tratará tu ensayo.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <Input placeholder="ej. El impacto de la IA..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="length"
                render={({ field }) => (
                  <FormItem>
                     <div className="flex items-center gap-2">
                        <FormLabel>Longitud</FormLabel>
                        <TooltipProvider>
                          <Tooltip>
                             <TooltipTrigger asChild>
                              <button type="button" onClick={(e) => e.preventDefault()}>
                                <HelpCircle className="h-4 w-4 text-muted-foreground transition-all hover:text-primary hover:scale-110" />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>La extensión deseada para el ensayo (ej. 2000 palabras, 5 páginas).</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    <FormControl>
                      <Input placeholder="ej. 2000 palabras" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="thesis"
              render={({ field }) => (
                <FormItem>
                   <div className="flex items-center gap-2">
                      <FormLabel>Tesis Provisional (Opcional)</FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                           <TooltipTrigger asChild>
                            <button type="button" onClick={(e) => e.preventDefault()}>
                              <HelpCircle className="h-4 w-4 text-muted-foreground transition-all hover:text-primary hover:scale-110" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>La idea o argumento principal que quieres defender en tu ensayo.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  <FormControl>
                    <Textarea
                      placeholder="Escribe tu idea o tesis principal, si ya la tienes."
                      rows={4}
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
                    Diseñando...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2" />
                    Diseñar Bosquejo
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
              <CardTitle>Bosquejo de tu Ensayo</CardTitle>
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
