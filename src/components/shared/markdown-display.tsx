'use client';

import React from 'react';

// This is a simplified Markdown processor.
// For full Markdown support, a library like 'react-markdown' would be recommended.
export const MarkdownDisplay = ({ content }: { content: string }) => {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let listItems: string[] = [];

  const processInline = (line: string): React.ReactNode => {
    // This regex handles multiple bold/italic sections in a single line
    const parts = line.split(/(\*\*.*?\*\*|\*.*?\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return <em key={i}>{part.slice(1, -1)}</em>;
      }
      return part;
    });
  };

  const flushList = () => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={`ul-${elements.length}`} className="list-disc space-y-2.5 my-5 pl-6">
          {listItems.map((item, index) => (
            <li key={index}>{processInline(item)}</li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((line, index) => {
    const trimmedLine = line.trim();
    if (trimmedLine.startsWith('* ') || trimmedLine.startsWith('- ')) {
      listItems.push(trimmedLine.replace(/^\s*[-*]\s*/, ''));
    } else {
      flushList();
      if (trimmedLine.startsWith('### ')) {
        elements.push(<h3 key={index} className="text-xl font-semibold mt-6 mb-2">{processInline(trimmedLine.substring(4))}</h3>);
      } else if (trimmedLine.startsWith('## ')) {
        elements.push(<h2 key={index} className="text-2xl font-bold mt-8 mb-3 border-b pb-2">{processInline(trimmedLine.substring(3))}</h2>);
      } else if (trimmedLine.startsWith('# ')) {
        elements.push(<h1 key={index} className="text-3xl font-bold mt-10 mb-4 border-b-2 pb-3">{processInline(trimmedLine.substring(2))}</h1>);
      } else if (trimmedLine) { // Any other non-empty line is a paragraph
         // Special handling for the ethical note
        if (trimmedLine.includes('Recuerda: Este es un plan de guía.')) {
           elements.push(<p key={index} className="text-sm text-muted-foreground italic mt-10 border-t border-border/50 pt-4">{processInline(trimmedLine)}</p>);
        } else {
           elements.push(<p key={index} className="my-4 leading-relaxed">{processInline(trimmedLine)}</p>);
        }
      }
    }
  });

  flushList();

  return <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none">{elements}</div>;
};
