"use client";

import { useMemo } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Revision } from '@/types';
import { DiffMatchPatch } from 'diff-match-patch';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import DOMPurify from 'dompurify';

interface RevisionCompareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  revision: Revision;
  currentContent: string;
}

const renderDiff = (diffs: [number, string][]) => {
  const diffHtml = diffs.map(([type, text], index) => {
    const cleanText = DOMPurify.sanitize(text, { ALLOWED_TAGS: [] }); // Sanitize to plain text for diff
    const color = type === 1 ? 'bg-green-500/20' : type === -1 ? 'bg-red-500/20' : 'bg-transparent';
    // Replace newline characters with <br> for HTML rendering
    const htmlText = cleanText.replace(/\n/g, '<br>');
    return `<span key="${index}" class="px-1 rounded ${color}">${htmlText}</span>`;
  }).join('');

  return <div dangerouslySetInnerHTML={{ __html: diffHtml }} />;
};


export default function RevisionCompareDialog({ open, onOpenChange, revision, currentContent }: RevisionCompareDialogProps) {
  const diffs = useMemo(() => {
    if (!revision) return null;
    const dmp = new DiffMatchPatch();
    // Sanitize both contents to plain text before diffing
    const plainRevisionContent = DOMPurify.sanitize(revision.content, { ALLOWED_TAGS: [] });
    const plainCurrentContent = DOMPurify.sanitize(currentContent, { ALLOWED_TAGS: [] });
    return dmp.diff_main(plainRevisionContent, plainCurrentContent);
  }, [revision, currentContent]);

  if (!revision) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Bandingkan Revisi</DialogTitle>
          <DialogDescription>
            Membandingkan revisi dari <span className="font-bold">{format(new Date(revision.timestamp), "d MMMM yyyy, HH:mm", { locale: id })}</span> dengan versi saat ini.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 flex-1 min-h-0">
          <div className="flex flex-col gap-2">
            <h3 className="font-semibold text-center">Versi Tersimpan</h3>
             <ScrollArea className="h-full w-full rounded-md border p-4">
                <div className="whitespace-pre-wrap text-sm">{renderDiff(diffs?.filter(d => d[0] !== 1) || [])}</div>
            </ScrollArea>
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="font-semibold text-center">Versi Saat Ini</h3>
            <ScrollArea className="h-full w-full rounded-md border p-4">
                <div className="whitespace-pre-wrap text-sm">{renderDiff(diffs?.filter(d => d[0] !== -1) || [])}</div>
            </ScrollArea>
          </div>
        </div>
        
        <DialogFooter className="mt-4">
            <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2"><span className="w-4 h-4 rounded bg-green-500/20"></span><span>Ditambahkan</span></div>
                <div className="flex items-center gap-2"><span className="w-4 h-4 rounded bg-red-500/20"></span><span>Dihapus</span></div>
            </div>
            <Button onClick={() => onOpenChange(false)}>Tutup</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
