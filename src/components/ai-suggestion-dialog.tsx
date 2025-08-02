"use client";

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Copy } from 'lucide-react';

interface AiSuggestionDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    suggestions: string[];
    originalPrompt: string;
}

export default function AiSuggestionDialog({ open, onOpenChange, suggestions, originalPrompt }: AiSuggestionDialogProps) {
    const { toast } = useToast();

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({ title: 'Copied to clipboard!' });
    };
    
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Saran Kalimat Akademik</DialogTitle>
                    <DialogDescription>
                        Berikut adalah saran yang dihasilkan AI untuk topik: <span className="font-semibold text-primary">{originalPrompt}</span>
                    </DialogDescription>
                </DialogHeader>
                <ScrollArea className="h-96">
                    <div className="space-y-4 pr-6">
                        {suggestions.map((suggestion, index) => (
                            <div key={index} className="flex items-start gap-4 p-4 border rounded-lg bg-card">
                                <p className="flex-1 text-sm">{suggestion}</p>
                                <Button size="icon" variant="ghost" onClick={() => handleCopy(suggestion)}>
                                    <Copy className="w-4 h-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}
