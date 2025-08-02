

"use client";

import { Thesis, Chapter } from '@/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Eye, Printer, FileText } from 'lucide-react';
import { saveAs } from 'file-saver';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, ImageRun, AlignmentType } from 'docx';
import DOMPurify from 'dompurify';


interface PreviewDialogProps {
  thesis: Thesis;
}

// Function to generate table of contents
const generateTableOfContents = (chapters: Chapter[]) => {
    let toc = '';
    chapters.forEach((chapter) => {
      if (!['daftar-isi', 'cover'].includes(chapter.id)) {
        toc += `${chapter.title}\n`;
      }
    });
    return toc;
};

const dataUriToBuffer = (dataUri: string) => {
    const base64 = dataUri.split(',')[1];
    const buffer = Buffer.from(base64, 'base64');
    return buffer;
}


export default function PreviewDialog({ thesis }: PreviewDialogProps) {
  const handlePrint = () => {
    window.print();
  };

  const handleExportWord = async () => {
    const orderedChapters = [
      ...thesis.chapters.filter(c => !c.id.startsWith('bab')),
      ...thesis.chapters.filter(c => c.id.startsWith('bab')),
    ];

    const tableOfContents = orderedChapters
        .filter(c => !['daftar-isi', 'cover'].includes(c.id))
        .flatMap(c => [new Paragraph({ text: c.title, style: "Normal" })]);
    
    let logoImageRun: ImageRun | null = null;
    if (thesis.logo) {
        try {
            const imageBuffer = dataUriToBuffer(thesis.logo);
            logoImageRun = new ImageRun({
                data: imageBuffer,
                transformation: {
                    width: 100,
                    height: 100,
                },
            });
        } catch (error) {
            console.error("Error processing logo for Word export:", error);
        }
    }

    const children = [
      // Cover Page
      new Paragraph({
          children: logoImageRun ? [logoImageRun] : [],
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 },
          pageBreakBefore: false,
      }),
      new Paragraph({
        children: [new TextRun({ text: thesis.title, bold: true, size: 32 })],
        heading: HeadingLevel.TITLE,
        alignment: AlignmentType.CENTER,
        spacing: { after: 800, before: 400 },
      }),

      // Other chapters
      ...orderedChapters.flatMap(chapter => {
          if (chapter.id === 'cover') return []; // Skip cover page content
          
          const sanitizedContent = DOMPurify.sanitize(chapter.content, { ALLOWED_TAGS: ['b', 'i', 'u', 'br'] });
          const paragraphs = sanitizedContent.split('<br>').flatMap(line => {
              const parts: TextRun[] = [];
              // This is a simplified parser. For full fidelity, a proper HTML-to-docx converter is needed.
              // It currently handles simple bold, italic, underline tags.
              line.replace(/<\/?([biu])>/g, '|||$1|||').split('|||').forEach(segment => {
                  if (['b', 'i', 'u'].includes(segment)) return;
                  
                  // This logic is simplified and may not handle nested tags correctly.
                  const isBold = line.includes(`<b>${segment}</b>`);
                  const isItalic = line.includes(`<i>${segment}</i>`);
                  const isUnderline = line.includes(`<u>${segment}</u>`);

                  parts.push(new TextRun({
                      text: segment.replace(/<[a-z/][^>]*>/g, ''), // strip any remaining tags
                      bold: isBold,
                      italics: isItalic,
                      underline: {},
                  }));
              });

              if (!parts.length && line) {
                   return [new Paragraph({ 
                       children: [new TextRun(line.replace(/<[^>]+>/g, ''))],
                       alignment: AlignmentType.JUSTIFIED 
                    })];
              }

              return [new Paragraph({ children: parts, alignment: AlignmentType.JUSTIFIED })];
          });


          return [
            new Paragraph({
                children: [new TextRun({ text: chapter.title, bold: true, size: 24 })],
                heading: HeadingLevel.H2,
                spacing: { before: 400, after: 200 },
                pageBreakBefore: chapter.id.startsWith('bab-') || ['daftar-pustaka', 'abstract', 'daftar-isi', 'daftar-tabel', 'daftar-gambar'].includes(chapter.id)
            }),
            ...(chapter.id === 'daftar-isi'
            ? tableOfContents
            : chapter.content ? paragraphs : [new Paragraph({text: '[Konten belum diisi]', alignment: AlignmentType.JUSTIFIED})]
            )
        ]
      }),
      new Paragraph({
        children: [new TextRun({ text: "Daftar Pustaka", bold: true, size: 24 })],
        heading: HeadingLevel.H2,
        spacing: { before: 400, after: 200 },
        pageBreakBefore: true,
      }),
      ...thesis.references.map(ref => new Paragraph({ text: ref.content, bullet: { level: 0 }, alignment: AlignmentType.JUSTIFIED })),
    ];

    const doc = new Document({
        styles: {
            paragraphStyles: [
                {
                    id: "Normal",
                    name: "Normal",
                    basedOn: "Normal",
                    next: "Normal",
                    quickFormat: true,
                    run: {
                        font: "Times New Roman",
                        size: 24, // 12pt
                    },
                },
                 {
                    id: "h2",
                    name: "Heading 2",
                    basedOn: "Normal",
                    next: "Normal",
                    quickFormat: true,
                    run: {
                        font: "Times New Roman",
                        size: 28, // 14pt
                        bold: true,
                    },
                     paragraph: {
                         spacing: { before: 240, after: 120 },
                     }
                }
            ],
        },
        sections: [{
            properties: {
                page: {
                    margin: {
                        top: 1701,    // 3cm
                        right: 1701,  // 3cm
                        bottom: 1701, // 3cm
                        left: 2268,   // 4cm
                    },
                },
            },
            children,
        }],
    });

    try {
        const blob = await Packer.toBlob(doc);
        saveAs(blob, `${thesis.title.replace(/ /g, '_')}.docx`);
    } catch (error) {
        console.error('Error exporting to Word:', error);
    }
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
            Ini adalah tampilan gabungan dari semua bab yang telah Anda tulis. Gunakan tombol di bawah untuk mengekspor.
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 min-h-0">
          <ScrollArea className="h-full w-full rounded-md border">
              <div id="printable-area" className="p-8 printable-area">
                <article className="prose prose-sm dark:prose-invert max-w-none">
                    <div className="text-center">
                        {thesis.logo && <img src={thesis.logo} alt="Campus Logo" className="mx-auto h-24 w-24 object-contain" />}
                        <h1 className="font-headline mt-4">{thesis.title}</h1>
                    </div>
                    <Separator className="my-6" />
                    
                    {orderedChapters.map((chapter) => {
                        if (chapter.id === 'cover') return null;
                        
                        const sanitizedContent = typeof window !== 'undefined' ? DOMPurify.sanitize(chapter.content) : chapter.content;

                        return (
                            <section key={chapter.id} className="mb-8 page-break-before">
                                <h2 className="font-headline">{chapter.title}</h2>
                                <div className="text-foreground/90 text-justify">
                                    {chapter.id === 'daftar-isi' 
                                     ? <div className="whitespace-pre-wrap">{generateTableOfContents(orderedChapters)}</div>
                                     : chapter.content ? <div dangerouslySetInnerHTML={{ __html: sanitizedContent }} /> : <span className="text-muted-foreground italic">[Konten belum diisi]</span>}
                                </div>
                            </section>
                        )
                    })}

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
        <DialogFooter className="mt-4 gap-2">
          <Button onClick={handleExportWord} className="w-full sm:w-auto">
            <FileText className="mr-2 h-4 w-4" />
            Ekspor ke Word
          </Button>
          <Button onClick={handlePrint} variant="outline" className="w-full sm:w-auto">
            <Printer className="mr-2 h-4 w-4" />
            Cetak ke PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
