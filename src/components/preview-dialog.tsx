"use client";

import { Thesis } from '@/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Eye } from 'lucide-react';

interface PreviewDialogProps {
  thesis: Thesis;
}

export default function PreviewDialog({ thesis }: PreviewDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full justify-start gap-2">
          <Eye size={18} />
          Preview Skripsi
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl h-[90vh]">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Preview Skripsi</DialogTitle>
          <DialogDescription>
            Ini adalah tampilan gabungan dari semua bab yang telah Anda tulis.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-full w-full rounded-md border p-4">
            <article className="prose prose-sm dark:prose-invert max-w-none">
                <h1 className="font-headline">{thesis.title}</h1>
                <Separator className="my-6" />
                
                {thesis.chapters.map((chapter) => (
                    <section key={chapter.id} className="mb-8">
                        <h2 className="font-headline">{chapter.title}</h2>
                        <div className="whitespace-pre-wrap text-foreground/90">
                            {chapter.content || <span className="text-muted-foreground italic">[Konten belum diisi]</span>}
                        </div>
                    </section>
                ))}

                <Separator className="my-6" />
                <h2 className="font-headline">Daftar Pustaka</h2>
                <ul>
                    {thesis.references.map((ref) => (
                        <li key={ref.id}>{ref.content}</li>
                    ))}
                </ul>
            </article>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
