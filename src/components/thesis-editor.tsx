"use client"

import type { FC } from 'react';
import { useState, useTransition, useEffect, useRef } from 'react';
import { Chapter, Reference, Revision } from '@/types';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { generateChapterDraft } from '@/ai/flows/generate-chapter-draft';
import { suggestAcademicPhrasing } from '@/ai/flows/suggest-academic-phrasing';
import { checkPlagiarism, PlagiarismOutput } from '@/ai/flows/check-plagiarism';
import { importWordDocument } from '@/ai/flows/import-word-document';
import { Sparkles, Loader2, Bot, Quote, ShieldCheck, History, Save, FileUp } from 'lucide-react';
import AiSuggestionDialog from './ai-suggestion-dialog';
import PlagiarismResultDialog from './plagiarism-result-dialog';
import { Label } from './ui/label';
import RevisionHistoryDialog from './revision-history-dialog';
import mammoth from 'mammoth';

interface ThesisEditorProps {
  chapter: Chapter;
  onUpdate: (chapterId: string, newContent: string, newTitle: string) => void;
  onAddRevision: (chapterId: string) => void;
  references: Reference[];
}

const ThesisEditor: FC<ThesisEditorProps> = ({ chapter, onUpdate, onAddRevision, references }) => {
  const [content, setContent] = useState(chapter.content);
  const [title, setTitle] = useState(chapter.title);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, startGeneratingTransition] = useTransition();
  const [isSuggesting, startSuggestingTransition] = useTransition();
  const [isCheckingPlagiarism, startCheckingPlagiarismTransition] = useTransition();
  const [isImporting, startImportingTransition] = useTransition();
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [plagiarismResult, setPlagiarismResult] = useState<PlagiarismOutput | null>(null);
  const [showDraftDialog, setShowDraftDialog] = useState(false);
  const [showSuggestionDialog, setShowSuggestionDialog] = useState(false);
  const [showSuggestionsResult, setShowSuggestionsResult] = useState(false);
  const [showPlagiarismResult, setShowPlagiarismResult] = useState(false);
  const [showRevisionHistory, setShowRevisionHistory] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState<'hidden' | 'visible'>('hidden');
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);


  const isReadOnly = ['daftar-isi'].includes(chapter.id);

  useEffect(() => {
    const handler = setTimeout(() => {
        if(!isReadOnly && (content !== chapter.content || title !== chapter.title)) {
            onUpdate(chapter.id, content, title);
            setAutosaveStatus('visible');
            setTimeout(() => setAutosaveStatus('hidden'), 2000);
        }
    }, 1000);

    return () => clearTimeout(handler);
  }, [content, title, chapter.id, onUpdate, chapter.content, chapter.title, isReadOnly]);
  
  useEffect(() => {
    setContent(chapter.content);
    setTitle(chapter.title);
  }, [chapter]);


  const handleGenerateDraft = async () => {
    if (!prompt) return;
    startGeneratingTransition(async () => {
      try {
        const result = await generateChapterDraft({ prompt });
        setContent(prev => `${prev ? prev + '\n\n' : ''}${result.draft}`);
        toast({
          title: "Draft Generated!",
          description: result.progress,
        });
        setShowDraftDialog(false);
        setPrompt('');
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error Generating Draft',
          description: error instanceof Error ? error.message : 'An unknown error occurred.',
        });
      }
    });
  };

  const handleSuggestPhrasing = async () => {
    if (!prompt) return;
    startSuggestingTransition(async () => {
        try {
            const result = await suggestAcademicPhrasing({ topic: prompt });
            setSuggestions(result.suggestions);
            setShowSuggestionDialog(false);
            setShowSuggestionsResult(true);
        } catch (error) {
             toast({
                variant: 'destructive',
                title: 'Error Getting Suggestions',
                description: error instanceof Error ? error.message : 'An unknown error occurred.',
            });
        }
    });
  };

  const handlePlagiarismCheck = () => {
    startCheckingPlagiarismTransition(async () => {
        try {
            const referenceContents = references.map(ref => ref.content);
            const result = await checkPlagiarism({ chapterContent: content, references: referenceContents });
            setPlagiarismResult(result);
            setShowPlagiarismResult(true);
            toast({
                title: "Analisis Selesai",
                description: result.progress,
            });
        } catch(error) {
            toast({
                variant: 'destructive',
                title: 'Error Menganalisis Plagiarisme',
                description: error instanceof Error ? error.message : 'An unknown error occurred.',
            });
        }
    });
  };
  
  const handleSaveRevision = () => {
    onAddRevision(chapter.id);
    toast({ title: 'Revisi Disimpan', description: 'Versi saat ini dari bab telah disimpan.' });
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
                    setContent(prev => `${prev ? prev + '\n\n' : ''}${result.processedContent}`);
                    toast({ title: 'Impor Berhasil', description: result.progress });
                } catch (error) {
                    toast({
                        variant: 'destructive',
                        title: 'Error Mengimpor File',
                        description: error instanceof Error ? error.message : 'Gagal memproses file Word.',
                    });
                } finally {
                    // Reset file input
                    if (fileInputRef.current) {
                        fileInputRef.current.value = '';
                    }
                }
            });
        }
    };
    reader.readAsArrayBuffer(file);
  };


  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
            <div className='space-y-1.5'>
                <Label htmlFor='chapter-title'>Judul Bab</Label>
                <Input 
                  id="chapter-title" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  className="font-headline text-2xl md:text-3xl h-auto p-0 border-0 focus-visible:ring-0 focus-visible:ring-offset-0" 
                  readOnly={isReadOnly}
                />
            </div>
          <CardDescription>
            {isReadOnly 
              ? 'Konten ini dibuat secara otomatis. Perubahan disimpan otomatis untuk bab lain.'
              : 'Tulis isi konten untuk bab ini di bawah. Perubahan akan disimpan secara otomatis.'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
               <Textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder={`Tulis konten untuk ${chapter.title} di sini...`}
                className="min-h-[60vh] text-base"
                readOnly={isReadOnly}
              />
               <p className={`text-sm text-muted-foreground transition-opacity duration-500 ${autosaveStatus === 'visible' ? 'opacity-100' : 'opacity-0'}`}>
                All changes saved.
              </p>
            </div>
            <div className="space-y-4">
                <Card className="bg-primary/5 border-primary/20">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                           <Bot size={20} className="text-primary"/> 
                           <span>Asisten AI</span>
                        </CardTitle>
                        <CardDescription>Gunakan AI untuk membantu penulisan Anda.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                         <Dialog open={showDraftDialog} onOpenChange={setShowDraftDialog}>
                            <DialogTrigger asChild>
                                <Button className="w-full justify-start gap-2" variant="outline" disabled={isReadOnly}><Sparkles size={16}/>Buat Draft Bab</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Buat Draft Bab</DialogTitle>
                                    <DialogDescription>Masukkan prompt atau topik untuk AI membuatkan draft.</DialogDescription>
                                </DialogHeader>
                                <Input value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Contoh: Latar belakang pentingnya AI dalam pendidikan" />
                                <DialogFooter>
                                    <Button onClick={handleGenerateDraft} disabled={isGenerating}>
                                        {isGenerating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Generate
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                         <Dialog open={showSuggestionDialog} onOpenChange={setShowSuggestionDialog}>
                            <DialogTrigger asChild>
                                <Button className="w-full justify-start gap-2" variant="outline" disabled={isReadOnly}><Quote size={16}/>Saran Kalimat Akademik</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Saran Kalimat Akademik</DialogTitle>
                                      <DialogDescription>Masukkan topik untuk mendapatkan saran kalimat atau kutipan relevan.</DialogDescription>
                                    </DialogHeader> 
                                <Input value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Contoh: Etika penggunaan AI" />
                                <DialogFooter>
                                    <Button onClick={handleSuggestPhrasing} disabled={isSuggesting}>
                                        {isSuggesting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Get Suggestions
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                         <Button className="w-full justify-start gap-2" variant="outline" disabled={isReadOnly || isCheckingPlagiarism} onClick={handlePlagiarismCheck}>
                            {isCheckingPlagiarism ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
                            {isCheckingPlagiarism ? 'Menganalisis...' : 'Analisis Plagiarisme'}
                        </Button>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                           <History size={18}/> 
                           <span>Revisi & Riwayat</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <Button className="w-full justify-start gap-2" variant="outline" onClick={handleSaveRevision} disabled={isReadOnly}>
                            <Save size={16}/>Simpan Versi
                        </Button>
                         <Button className="w-full justify-start gap-2" variant="outline" onClick={() => setShowRevisionHistory(true)} disabled={isReadOnly}>
                            <History size={16}/>Lihat Riwayat
                        </Button>
                        <input type="file" ref={fileInputRef} onChange={handleFileImport} accept=".docx" className="hidden" />
                        <Button className="w-full justify-start gap-2" variant="outline" onClick={() => fileInputRef.current?.click()} disabled={isReadOnly || isImporting}>
                            {isImporting ? <Loader2 size={16} className="animate-spin"/> : <FileUp size={16}/>}
                            {isImporting ? 'Mengimpor...' : 'Impor dari Word'}
                        </Button>
                    </CardContent>
                </Card>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <AiSuggestionDialog open={showSuggestionsResult} onOpenChange={setShowSuggestionsResult} suggestions={suggestions} originalPrompt={prompt} />
      <PlagiarismResultDialog open={showPlagiarismResult} onOpenChange={setShowPlagiarismResult} result={plagiarismResult} />
      <RevisionHistoryDialog open={showRevisionHistory} onOpenChange={setShowRevisionHistory} chapter={chapter} />
    </div>
  );
};

export default ThesisEditor;
