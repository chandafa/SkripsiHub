"use client";

import { useState } from 'react';
import { Thesis } from '@/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus, Edit } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ProjectManagementDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    theses: Thesis[];
    activeThesisId: string;
    onSwitch: (id: string) => void;
    onCreate: (title: string) => void;
    onUpdateTitle: (id: string, newTitle: string) => void;
}

export default function ProjectManagementDialog({
    open,
    onOpenChange,
    theses,
    activeThesisId,
    onSwitch,
    onCreate,
    onUpdateTitle,
}: ProjectManagementDialogProps) {
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [newThesisTitle, setNewThesisTitle] = useState('');
    const [editingThesisId, setEditingThesisId] = useState<string | null>(null);
    const [editingTitle, setEditingTitle] = useState('');
    const { toast } = useToast();

    const handleCreate = () => {
        if (newThesisTitle.trim()) {
            onCreate(newThesisTitle.trim());
            setNewThesisTitle('');
            setShowCreateForm(false);
        } else {
            toast({ variant: 'destructive', title: 'Judul tidak boleh kosong' });
        }
    };
    
    const handleSwitch = (id: string) => {
        if (id !== activeThesisId) {
            onSwitch(id);
            onOpenChange(false);
            const switchedThesis = theses.find(t => t.id === id);
            toast({ title: 'Proyek Diganti', description: `Anda sekarang beralih ke "${switchedThesis?.title}".` });
        }
    }

    const handleStartEditing = (thesis: Thesis) => {
        setEditingThesisId(thesis.id);
        setEditingTitle(thesis.title);
    };

    const handleSaveTitle = () => {
        if (editingThesisId && editingTitle.trim()) {
            onUpdateTitle(editingThesisId, editingTitle.trim());
            toast({ title: 'Judul berhasil diperbarui!' });
            setEditingThesisId(null);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-xl">
                <DialogHeader>
                    <DialogTitle>Manajemen Proyek Skripsi</DialogTitle>
                    <DialogDescription>
                        Beralih antar proyek skripsi atau buat yang baru.
                    </DialogDescription>
                </DialogHeader>

                {!showCreateForm ? (
                    <>
                        <ScrollArea className="h-64 my-4">
                            <RadioGroup value={activeThesisId} onValueChange={handleSwitch} className="p-1">
                                {theses.map((thesis) => (
                                    <div key={thesis.id} className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50">
                                        {editingThesisId === thesis.id ? (
                                             <Input
                                                value={editingTitle}
                                                onChange={(e) => setEditingTitle(e.target.value)}
                                                onBlur={handleSaveTitle}
                                                onKeyDown={(e) => e.key === 'Enter' && handleSaveTitle()}
                                                className="h-8 flex-1 mr-2"
                                                autoFocus
                                            />
                                        ) : (
                                            <div className="flex items-center gap-2 flex-1">
                                                <RadioGroupItem value={thesis.id} id={thesis.id} />
                                                <Label htmlFor={thesis.id} className="flex-1 cursor-pointer">{thesis.title}</Label>
                                            </div>
                                        )}
                                        
                                        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => handleStartEditing(thesis)}>
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))}
                            </RadioGroup>
                        </ScrollArea>
                        <DialogFooter className="border-t pt-4">
                            <Button onClick={() => setShowCreateForm(true)}>
                                <Plus className="mr-2" /> Buat Proyek Baru
                            </Button>
                        </DialogFooter>
                    </>
                ) : (
                    <div className="py-4">
                        <Label htmlFor="new-title">Judul Skripsi Baru</Label>
                        <Input
                            id="new-title"
                            value={newThesisTitle}
                            onChange={(e) => setNewThesisTitle(e.target.value)}
                            placeholder="Contoh: Analisis Sentimen pada Media Sosial..."
                            autoFocus
                        />
                         <DialogFooter className="mt-4">
                             <Button variant="ghost" onClick={() => setShowCreateForm(false)}>Batal</Button>
                             <Button onClick={handleCreate}>Simpan Proyek</Button>
                         </DialogFooter>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
