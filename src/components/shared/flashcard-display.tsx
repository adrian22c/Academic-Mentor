'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy } from 'lucide-react';
import { Button } from '../ui/button';
import { useToast } from '@/hooks/use-toast';

interface Flashcard {
  question: string;
  answer: string;
}

export const FlashcardDisplay = ({ flashcards }: { flashcards: Flashcard[] }) => {
  const [flipped, setFlipped] = useState<number[]>([]);
  const { toast } = useToast();

  const handleFlip = (index: number) => {
    setFlipped(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const handleCopy = (text: string, type: 'question' | 'answer') => {
    navigator.clipboard.writeText(text);
    toast({
        title: `Copiado al portapapeles`,
        description: `La ${type === 'question' ? 'pregunta' : 'respuesta'} ha sido copiada.`,
    })
  };

  if (!flashcards || flashcards.length === 0) {
    return (
      <div className="text-center text-muted-foreground bg-card/60 backdrop-blur-sm p-8 rounded-xl">
        <p>No se han podido generar fichas a partir del texto proporcionado.</p>
        <p className="text-sm mt-2">Intenta con un texto diferente o más específico.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {flashcards.map((card, index) => (
        <div
          key={index}
          className="perspective-[1000px] min-h-[12rem] block"
          onClick={() => handleFlip(index)}
        >
          <motion.div
            className="relative w-full h-[12rem] cursor-pointer [transform-style:preserve-3d]"
            animate={{ rotateY: flipped.includes(index) ? 180 : 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Front of Card */}
            <div className="absolute w-full h-full flex flex-col justify-between rounded-xl bg-card/60 backdrop-blur-sm border border-border/50 [backface-visibility:hidden]">
              <div className="p-6 pb-2 overflow-y-auto h-full">
                <p className="text-xs font-semibold text-primary uppercase tracking-wider">Pregunta</p>
                <p className="mt-2 text-lg text-card-foreground">{card.question}</p>
              </div>
              <div className="w-full flex justify-between items-center p-4 pt-0 border-t border-transparent">
                <p className="text-xs text-muted-foreground">Haz clic para ver la respuesta</p>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); handleCopy(card.question, 'question'); }}>
                  <Copy className="h-4 w-4"/>
                </Button>
              </div>
            </div>

            {/* Back of Card */}
            <div className="absolute w-full h-full flex flex-col justify-between rounded-xl bg-primary/10 backdrop-blur-sm border border-primary/20 [transform:rotateY(180deg)] [backface-visibility:hidden]">
              <div className="p-6 pb-2 overflow-y-auto h-full">
                <p className="text-xs font-semibold text-primary uppercase tracking-wider">Respuesta</p>
                <p className="mt-2 text-lg text-accent-foreground">{card.answer}</p>
              </div>
              <div className="w-full flex justify-between items-center p-4 pt-0 border-t border-transparent">
                <p className="text-xs text-muted-foreground">Haz clic para volver a la pregunta</p>
                 <Button variant="ghost" size="icon" className="h-8 w-8 text-primary" onClick={(e) => { e.stopPropagation(); handleCopy(card.answer, 'answer'); }}>
                  <Copy className="h-4 w-4"/>
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      ))}
      <p className="text-sm text-muted-foreground italic mt-10 border-t border-border/50 pt-4 text-center">*Recuerda: Este es un plan de guía. El esfuerzo y el pensamiento crítico son tuyos. ¡Tú puedes lograrlo!*</p>
    </div>
  );
};
