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
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { summarizeContent } from '@/ai/flows/content-summarizer';
import { MarkdownDisplay } from '@/components/shared/markdown-display';
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from '@/components/ui/tooltip';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

const formSchema = z.object({
  text: z.string().min(50, 'El texto debe tener al menos 50 caracteres.'),
  format: z.string().min(1, 'Por favor, selecciona un formato.'),
});

export function ContentSummarizerForm() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      text: '',
      format: 'Puntos Clave',
    },
  });

  useEffect(() => {
    try {
      const savedData = localStorage.getItem('contentSummarizerFormData');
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
      localStorage.setItem('contentSummarizerFormData', JSON.stringify(values));
      const response = await summarizeContent(values);
      setResult(response.summary);
    } catch (error: any) {
      console.error(error);
      const errorMessage = error.message || 'No se pudo generar el resumen. Inténtalo de nuevo.';
      toast({
        variant: 'destructive',
        title: 'Error al generar el resumen',
        description: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  }

  const handleReset = () => {
    form.reset({
      text: '',
      format: 'Puntos Clave',
    });
    setResult(null);
    localStorage.removeItem('contentSummarizerFormData');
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
                    <FormLabel>Texto a Resumir</FormLabel>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button type="button" onClick={(e) => e.preventDefault()}>
                            <HelpCircle className="h-4 w-4 text-muted-foreground transition-all hover:text-primary hover:scale-110" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Pega aquí el artículo, capítulo o apuntes que necesites resumir.</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <FormControl>
                    <Textarea
                      placeholder="Pega el texto aquí..."
                      rows={10}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="format"
              render={({ field }) => (
                <FormItem>
                   <div className="flex items-center gap-2">
                    <FormLabel>Formato del Resumen</FormLabel>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button type="button" onClick={(e) => e.preventDefault()}>
                            <HelpCircle className="h-4 w-4 text-muted-foreground transition-all hover:text-primary hover:scale-110" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Elige cómo quieres que se estructure el resumen.</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona un formato" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Puntos Clave">Puntos Clave (Viñetas)</SelectItem>
                      <SelectItem value="Párrafo Conciso">Párrafo Conciso</SelectItem>
                      <SelectItem value="Resumen Detallado">Resumen Detallado (varios párrafos)</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="flex items-center gap-4">
              <Button type="submit" disabled={loading || !isValid} className="w-full md:w-auto disabled:animate-none animate-pulse">
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Resumiendo...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2" />
                    Generar Resumen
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
              <CardTitle>Resumen del Contenido</CardTitle>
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
