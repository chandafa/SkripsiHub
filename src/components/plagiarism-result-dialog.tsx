// src/components/plagiarism-result-dialog.tsx
"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import type { PlagiarismOutput } from '@/ai/flows/check-plagiarism';
import { Badge } from './ui/badge';
import { ArrowRight } from 'lucide-react';

interface PlagiarismResultDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    result: PlagiarismOutput | null;
}

export default function PlagiarismResultDialog({ open, onOpenChange, result }: PlagiarismResultDialogProps) {
    if (!result) return null;

    const getScoreColor = (score: number) => {
        if (score > 40) return 'bg-destructive';
        if (score > 15) return 'bg-yellow-500';
        return 'bg-green-500';
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Hasil Analisis Plagiarisme</DialogTitle>
                    <DialogDescription>{result.analysis}</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-medium text-foreground">Skor Kemiripan</span>
                            <span className={`font-bold text-lg ${result.similarityScore > 40 ? 'text-destructive' : result.similarityScore > 15 ? 'text-yellow-500' : 'text-green-500'}`}>
                                {result.similarityScore.toFixed(2)}%
                            </span>
                        </div>
                        <Progress value={result.similarityScore} className="h-3 [&>div]:bg-green-500" />
                    </div>

                    {result.plagiarizedSentences.length > 0 && (
                        <div>
                             <h3 className="text-lg font-semibold mb-2">Kalimat Terdeteksi ({result.plagiarizedSentences.length})</h3>
                            <ScrollArea className="h-72 border rounded-md p-4">
                                <Accordion type="single" collapsible className="w-full">
                                    {result.plagiarizedSentences.map((item, index) => (
                                        <AccordionItem key={index} value={`item-${index}`}>
                                            <AccordionTrigger>
                                                <p className="flex-1 text-left text-sm truncate pr-4">
                                                   "{item.sentence}"
                                                </p>
                                            </AccordionTrigger>
                                            <AccordionContent className="space-y-3">
                                                <div className="p-3 rounded-md bg-muted/50 border">
                                                    <p className="text-xs text-muted-foreground mb-1">Kalimat Asli:</p>
                                                    <p className="text-sm italic">"{item.sentence}"</p>
                                                </div>
                                                 <div className="p-3 rounded-md bg-primary/10 border border-primary/20">
                                                    <p className="text-xs text-primary mb-1">Saran Perbaikan:</p>
                                                    <p className="text-sm font-medium">"{item.suggestion}"</p>
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    <span className="font-semibold">Mirip dengan referensi:</span> {item.referenceMatch}
                                                </div>
                                            </AccordionContent>
                                        </AccordionItem>
                                    ))}
                                </Accordion>
                            </ScrollArea>
                        </div>
                    )}
                </div>
                 <DialogFooter>
                    <Button onClick={() => onOpenChange(false)}>Tutup</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
