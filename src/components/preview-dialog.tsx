"use client";

import { Thesis, Chapter } from '@/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Eye, Printer } from 'lucide-react';

interface PreviewDialogProps {
  thesis: Thesis;
}

// Function to generate table of contents
const generateTableOfContents = (chapters: Chapter[]) => {
    let toc = '';
    chapters.forEach((chapter, index) => {
      // We'll use a placeholder for page numbers
      const pageNumber = (index * 5) + 1; // simple placeholder logic
      if (chapter.id !== 'daftar-isi') {
        toc += `${chapter.title.padEnd(60, '.')} ${pageNumber}\n`;
      }
    });
    return toc;
};

export default function PreviewDialog({ thesis }: PreviewDialogProps) {
  const handlePrint = () => {
    window.print();
  };
  
  const orderedChapters = [
      ...thesis.chapters.filter(c => !c.id.startsWith('bab')),
      ...thesis.chapters.filter(c => c.id.startsWith('bab')),
  ];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full justify-start gap-2">
          <Eye size={18} />
          Preview Skripsi
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Preview Skripsi</DialogTitle>
          <DialogDescription>
            Ini adalah tampilan gabungan dari semua bab yang telah Anda tulis. Gunakan tombol 'Cetak' untuk menyimpan sebagai PDF.
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 min-h-0">
          <ScrollArea className="h-full w-full rounded-md border">
              <div id="printable-area" className="p-8 printable-area">
                <article className="prose prose-sm dark:prose-invert max-w-none">
                    <h1 className="font-headline">{thesis.title}</h1>
                    <Separator className="my-6" />
                    
                    {orderedChapters.map((chapter) => (
                        <section key={chapter.id} className="mb-8 page-break-before">
                            <h2 className="font-headline">{chapter.title}</h2>
                            <div className="whitespace-pre-wrap text-foreground/90">
                                {chapter.id === 'daftar-isi' 
                                 ? generateTableOfContents(orderedChapters)
                                 : chapter.content || <span className="text-muted-foreground italic">[Konten belum diisi]</span>}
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
              </div>
          </ScrollArea>
        </div>
        <DialogFooter className="mt-4">
          <Button onClick={handlePrint} className="w-full sm:w-auto">
            <Printer className="mr-2 h-4 w-4" />
            Cetak
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
