"use client";

import { useState, useMemo, useEffect, useRef, useTransition } from 'react';
import { BookText, CheckCircle2, Circle, Library, Menu, Eye, Bot, ListTree, Upload, FileUp, Loader2 } from 'lucide-react';
import { Thesis, Chapter, Reference, Revision } from '@/types';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useToast } from '@/hooks/use-toast';
import ThesisEditor from '@/components/thesis-editor';
import ReferenceManager from '@/components/reference-manager';
import PreviewDialog from '@/components/preview-dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import mammoth from 'mammoth';
import { importWordDocument } from '@/ai/flows/import-word-document';
import ProjectManagementDialog from './project-management-dialog';

const initialThesis: Thesis = {
  id: 'skripsi-1',
  title: 'Peran Kecerdasan Buatan dalam Meningkatkan Kualitas Pendidikan di Indonesia',
  logo: undefined,
  chapters: [
    { id: 'cover', title: 'Halaman Sampul', content: '', status: 'completed', revisions: [] },
    { id: 'abstract', title: 'Abstrak', content: 'Abstrak penelitian ini membahas tentang bagaimana kecerdasan buatan dapat diintegrasikan ke dalam sistem pendidikan...', status: 'in-progress', revisions: [] },
    { id: 'daftar-isi', title: 'Daftar Isi', content: 'Halaman ini akan terisi otomatis.', status: 'completed', revisions: [] },
    { id: 'daftar-tabel', title: 'Daftar Tabel', content: '', status: 'empty', revisions: [] },
    { id: 'daftar-gambar', title: 'Daftar Gambar', content: '', status: 'empty', revisions: [] },
    { id: 'bab-1', title: 'BAB I: PENDAHULUAN', content: '', status: 'empty', revisions: [] },
    { id: 'bab-2', title: 'BAB II: TINJAUAN PUSTAKA', content: '', status: 'empty', revisions: [] },
    { id: 'bab-3', title: 'BAB III: METODOLOGI PENELITIAN', content: '', status: 'empty', revisions: [] },
    { id: 'bab-4', title: 'BAB IV: HASIL DAN PEMBAHASAN', content: '', status: 'empty', revisions: [] },
    { id: 'bab-5', title: 'BAB V: KESIMPULAN', content: '', status: 'empty', revisions: [] },
  ],
  references: [
    { id: 'ref-1', type: 'manual', content: 'Goodfellow, I., Bengio, Y., & Courville, A. (2016). Deep learning. MIT press.' },
    { id: 'ref-2', type: 'doi', content: '10.1109/5.771073' },
  ],
};

const createNewThesis = (title: string): Thesis => ({
  id: `skripsi-${Date.now()}`,
  title: title,
  logo: undefined,
  chapters: [
    { id: 'cover', title: 'Halaman Sampul', content: '', status: 'completed', revisions: [] },
    { id: 'abstract', title: 'Abstrak', content: '', status: 'empty', revisions: [] },
    { id: 'daftar-isi', title: 'Daftar Isi', content: 'Halaman ini akan terisi otomatis.', status: 'completed', revisions: [] },
    { id: 'daftar-tabel', title: 'Daftar Tabel', content: '', status: 'empty', revisions: [] },
    { id: 'daftar-gambar', title: 'Daftar Gambar', content: '', status: 'empty', revisions: [] },
    { id: 'bab-1', title: 'BAB I: PENDAHULUAN', content: '', status: 'empty', revisions: [] },
    { id: 'bab-2', title: 'BAB II: TINJAUAN PUSTAKA', content: '', status: 'empty', revisions: [] },
    { id: 'bab-3', title: 'BAB III: METODOLOGI PENELITIAN', content: '', status: 'empty', revisions: [] },
    { id: 'bab-4', title: 'BAB IV: HASIL DAN PEMBAHASAN', content: '', status: 'empty', revisions: [] },
    { id: 'bab-5', title: 'BAB V: KESIMPULAN', content: '', status: 'empty', revisions: [] },
  ],
  references: [],
});

type View = { type: 'chapter'; id: string } | { type: 'references' };

export default function AppLayout() {
  const [theses, setTheses] = useState<Thesis[]>([initialThesis]);
  const [activeThesisId, setActiveThesisId] = useState<string>(initialThesis.id);
  const [activeView, setActiveView] = useState<View>({ type: 'chapter', id: 'bab-1' });
  const [isMounted, setIsMounted] = useState(false);
  const [showProjectDialog, setShowProjectDialog] = useState(false);
  const [isImporting, startImportingTransition] = useTransition();
  const { toast } = useToast();
  const logoInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const activeThesis = useMemo(() => {
    return theses.find(t => t.id === activeThesisId) ?? theses[0];
  }, [theses, activeThesisId]);

  const updateActiveThesis = (updatedThesis: Partial<Thesis>) => {
    setTheses(prev => prev.map(t => t.id === activeThesisId ? { ...t, ...updatedThesis } : t));
  };
  
  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        updateActiveThesis({ logo: e.target?.result as string });
        toast({ title: 'Logo berhasil diunggah!' });
      };
      reader.readAsDataURL(file);
    }
  };
  
  const updateChapter = (chapterId: string, content: string, title?: string) => {
    setTheses(prev => prev.map(t =>
      t.id === activeThesisId
        ? {
            ...t,
            chapters: t.chapters.map(ch =>
              ch.id === chapterId ? { ...ch, content, title: title ?? ch.title, status: content ? 'in-progress' : 'empty' } : ch
            ),
          }
        : t
    ));
  };

  const addRevision = (chapterId: string) => {
    setTheses(prevTheses =>
      prevTheses.map(thesis => {
        if (thesis.id === activeThesisId) {
          return {
            ...thesis,
            chapters: thesis.chapters.map(ch => {
              if (ch.id === chapterId) {
                const newRevision: Revision = {
                  timestamp: new Date().toISOString(),
                  content: ch.content,
                };
                return {
                  ...ch,
                  revisions: [...(ch.revisions || []), newRevision],
                };
              }
              return ch;
            }),
          };
        }
        return thesis;
      })
    );
  };

  const addReference = (ref: Omit<Reference, 'id'>) => {
    setTheses(prev => prev.map(t =>
      t.id === activeThesisId
        ? { ...t, references: [...t.references, { ...ref, id: `ref-${Date.now()}` }] }
        : t
    ));
  };

  const deleteReference = (refId: string) => {
    setTheses(prev => prev.map(t =>
      t.id === activeThesisId
        ? { ...t, references: t.references.filter(r => r.id !== refId) }
        : t
    ));
  };

  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.docx')) {
        toast({ variant: 'destructive', title: 'Error', description: 'Hanya file .docx yang didukung.' });
        return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
        const arrayBuffer = e.target?.result;
        if (arrayBuffer) {
            startImportingTransition(async () => {
                try {
                    const { value: textContent } = await mammoth.extractRawText({ arrayBuffer: arrayBuffer as ArrayBuffer });
                    const result = await importWordDocument({ textContent });
                    
                    setTheses(prev => prev.map(t => {
                      if (t.id === activeThesisId) {
                        const updatedChapters = t.chapters.map(existingChapter => {
                          const importedChapter = result.chapters.find(c => c.id === existingChapter.id);
                          if (importedChapter) {
                            return {
                              ...existingChapter,
                              content: importedChapter.content,
                              status: importedChapter.content ? 'in-progress' : 'empty',
                            };
                          }
                          return existingChapter;
                        });
                        return { ...t, chapters: updatedChapters };
                      }
                      return t;
                    }));

                    toast({ title: 'Impor Berhasil', description: result.progress });
                } catch (error) {
                    toast({
                        variant: 'destructive',
                        title: 'Error Mengimpor File',
                        description: error instanceof Error ? error.message : 'Gagal memproses file Word.',
                    });
                } finally {
                    if (fileInputRef.current) {
                        fileInputRef.current.value = '';
                    }
                }
            });
        }
    };
    reader.readAsArrayBuffer(file);
  };
  
  const handleCreateThesis = (title: string) => {
    const newThesis = createNewThesis(title);
    setTheses(prev => [...prev, newThesis]);
    setActiveThesisId(newThesis.id);
    toast({ title: 'Proyek Skripsi Baru Dibuat!', description: `Anda sekarang mengerjakan "${title}".` });
  };
  
  const activeChapter = useMemo(() => {
    if (activeView.type === 'chapter') {
      return activeThesis.chapters.find(c => c.id === activeView.id);
    }
    return undefined;
  }, [activeView, activeThesis.chapters]);

  const chapterStatusIcon = (status: Chapter['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="text-green-500" />;
      case 'in-progress':
        return <Circle className="text-primary animate-pulse" />;
      default:
        return <Circle className="text-muted-foreground/50" />;
    }
  };

  const mainChapters = activeThesis.chapters.filter(c => c.id.startsWith('bab'));
  const preliminaryChapters = activeThesis.chapters.filter(c => !c.id.startsWith('bab'));

  const sidebarContent = (
    <div className="flex flex-col h-full bg-card text-card-foreground">
      <div className="p-4 border-b">
        <div className="flex items-center gap-2">
            <Bot size={24} className="text-primary" />
            <h1 className="text-xl font-bold font-headline">SkripsiHub</h1>
        </div>
        <p className="text-sm text-muted-foreground mt-1">Asisten skripsi berbasis AI.</p>
      </div>
      <nav className="flex-1 p-4 space-y-4 overflow-y-auto">
        <div>
          <h2 className="px-2 mb-2 text-sm font-semibold text-muted-foreground tracking-wider">PROYEK SKRIPSI</h2>
          <div className='flex items-center gap-2 text-sm font-semibold p-2'>
              <span className='flex-1 truncate'>{activeThesis.title}</span>
              <Button variant="ghost" size="icon" className='h-6 w-6' onClick={() => setShowProjectDialog(true)}>
                  <ListTree className='h-4 w-4'/>
              </Button>
          </div>
          <input type="file" ref={logoInputRef} onChange={handleLogoUpload} accept="image/*" className="hidden" />
           <Button variant="ghost" className="w-full justify-start gap-2" onClick={() => logoInputRef.current?.click()}>
            <Upload size={18} />
            Impor Logo Kampus
          </Button>
          <input type="file" ref={fileInputRef} onChange={handleFileImport} accept=".docx" className="hidden" />
          <Button variant="ghost" className="w-full justify-start gap-2" onClick={() => fileInputRef.current?.click()} disabled={isImporting}>
            {isImporting ? <Loader2 className="animate-spin" /> : <FileUp />}
            {isImporting ? 'Mengurai Dokumen...' : 'Impor dari Word'}
          </Button>
          <Button
            variant={activeView.type === 'references' ? 'secondary' : 'ghost'}
            className="w-full justify-start gap-2"
            onClick={() => setActiveView({ type: 'references' })}
          >
            <Library size={18} />
            Manajemen Referensi
          </Button>
        </div>
        <div>
          <h2 className="px-2 mb-2 text-sm font-semibold text-muted-foreground tracking-wider">DAFTAR ISI</h2>
          <div className="space-y-1">
            {preliminaryChapters.map(chapter => (
              <Button
                key={chapter.id}
                variant={activeView.type === 'chapter' && activeView.id === chapter.id ? 'secondary' : 'ghost'}
                className="w-full justify-between"
                onClick={() => setActiveView({ type: 'chapter', id: chapter.id })}
              >
                <span className="truncate">{chapter.title}</span>
                {chapterStatusIcon(chapter.status)}
              </Button>
            ))}
             {mainChapters.map(chapter => (
              <Button
                key={chapter.id}
                variant={activeView.type === 'chapter' && activeView.id === chapter.id ? 'secondary' : 'ghost'}
                className="w-full justify-between"
                onClick={() => setActiveView({ type: 'chapter', id: chapter.id })}
              >
                <span className="truncate">{chapter.title}</span>
                {chapterStatusIcon(chapter.status)}
              </Button>
            ))}
          </div>
        </div>
      </nav>
      <div className="p-4 border-t">
        <PreviewDialog thesis={activeThesis} />
      </div>

       <ProjectManagementDialog
        open={showProjectDialog}
        onOpenChange={setShowProjectDialog}
        theses={theses}
        activeThesisId={activeThesisId}
        onSwitch={setActiveThesisId}
        onCreate={handleCreateThesis}
        onUpdateTitle={(id, newTitle) => {
          setTheses(prev => prev.map(t => t.id === id ? {...t, title: newTitle} : t))
        }}
       />
    </div>
  );

  if (!isMounted) {
    return null; // or a loading spinner
  }

  return (
    <div className="flex h-screen bg-background">
      <div className="hidden md:block md:w-80 lg:w-96 border-r">
        {sidebarContent}
      </div>
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center justify-between p-4 border-b md:justify-end">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-80">
              {sidebarContent}
            </SheetContent>
          </Sheet>
          <div className="flex items-center gap-2">
            {/* Future actions can go here */}
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
            {activeView.type === 'references' && <ReferenceManager references={activeThesis.references} onAdd={addReference} onDelete={deleteReference} />}
            {activeView.type === 'chapter' && activeChapter && activeChapter.id === 'cover' && (
              <Card>
                <CardHeader>
                  <CardTitle>Halaman Sampul</CardTitle>
                  <CardDescription>
                    Halaman ini akan menampilkan logo kampus dan judul skripsi Anda. Impor logo melalui sidebar.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground italic">Tidak ada konten yang bisa diedit di sini. Preview di "Preview Skripsi".</p>
                </CardContent>
              </Card>
            )}
            {activeView.type === 'chapter' && activeChapter && activeChapter.id !== 'cover' && (
                <ThesisEditor key={activeChapter.id} chapter={activeChapter} onUpdate={updateChapter} onAddRevision={addRevision} references={activeThesis.references} />
            )}
        </div>
      </main>
    </div>
  );
}
