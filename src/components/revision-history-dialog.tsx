"use client";

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Chapter, Revision } from '@/types';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { GitCompareArrows } from 'lucide-react';
import RevisionCompareDialog from './revision-compare-dialog';

interface RevisionHistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chapter: Chapter;
}

export default function RevisionHistoryDialog({ open, onOpenChange, chapter }: RevisionHistoryDialogProps) {
  const [selectedRevision, setSelectedRevision] = useState<Revision | null>(null);
  const [showCompareDialog, setShowCompareDialog] = useState(false);

  const handleCompare = (revision: Revision) => {
    setSelectedRevision(revision);
    setShowCompareDialog(true);
  };
  
  const sortedRevisions = chapter.revisions?.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()) || [];

  return (
    <>
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                <DialogTitle>Riwayat Revisi untuk "{chapter.title}"</DialogTitle>
                <DialogDescription>
                    Berikut adalah daftar versi yang telah Anda simpan untuk bab ini.
                </DialogDescription>
                </DialogHeader>
                <div className="border rounded-lg max-h-96">
                    <ScrollArea className="h-full">
                        <Table>
                            <TableHeader className="sticky top-0 bg-card">
                                <TableRow>
                                <TableHead>Tanggal & Waktu</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sortedRevisions.length > 0 ? (
                                    sortedRevisions.map((revision) => (
                                    <TableRow key={revision.timestamp}>
                                        <TableCell className="font-medium">
                                        {format(new Date(revision.timestamp), "d MMMM yyyy, HH:mm", { locale: id })}
                                        </TableCell>
                                        <TableCell className="text-right">
                                        <Button variant="outline" size="sm" onClick={() => handleCompare(revision)}>
                                            <GitCompareArrows className="mr-2 h-4 w-4" />
                                            Bandingkan
                                        </Button>
                                        </TableCell>
                                    </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={2} className="text-center h-24">
                                            Belum ada riwayat revisi.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </ScrollArea>
                </div>
                <DialogFooter>
                    <Button onClick={() => onOpenChange(false)}>Tutup</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

        {selectedRevision && (
            <RevisionCompareDialog 
                open={showCompareDialog} 
                onOpenChange={setShowCompareDialog}
                revision={selectedRevision}
                currentContent={chapter.content}
            />
        )}
    </>
  );
}
