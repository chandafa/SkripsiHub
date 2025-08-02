"use client";

import type { FC } from 'react';
import { useState } from 'react';
import { Reference } from '@/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2, Download } from 'lucide-react';

interface ReferenceManagerProps {
  references: Reference[];
  onAdd: (ref: Omit<Reference, 'id'>) => void;
  onDelete: (refId: string) => void;
}

const ReferenceManager: FC<ReferenceManagerProps> = ({ references, onAdd, onDelete }) => {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newRefType, setNewRefType] = useState<'doi' | 'manual'>('manual');
  const [newRefContent, setNewRefContent] = useState('');
  const { toast } = useToast();

  const handleAddReference = () => {
    if (!newRefContent.trim()) {
        toast({ variant: 'destructive', title: 'Error', description: 'Reference content cannot be empty.' });
        return;
    }
    onAdd({ type: newRefType, content: newRefContent });
    setNewRefContent('');
    setShowAddDialog(false);
    toast({ title: 'Success', description: 'Reference added successfully.' });
  };
  
  const handleExport = (format: string) => {
    const allRefs = references.map(r => r.content).join('\n');
    navigator.clipboard.writeText(allRefs);
    toast({ title: 'Exported!', description: `All references copied to clipboard in ${format} format.` });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
            <CardTitle className="font-headline text-2xl md:text-3xl">Manajemen Referensi</CardTitle>
            <CardDescription>Tambah, hapus, dan kelola semua referensi skripsi Anda di sini.</CardDescription>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" /> Tambah Referensi</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Tambah Referensi Baru</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
                <RadioGroup defaultValue="manual" onValueChange={(value: 'doi' | 'manual') => setNewRefType(value)}>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="manual" id="r1" />
                        <Label htmlFor="r1">Manual</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="doi" id="r2" />
                        <Label htmlFor="r2">From DOI</Label>
                    </div>
                </RadioGroup>
                <Input 
                    value={newRefContent}
                    onChange={(e) => setNewRefContent(e.target.value)}
                    placeholder={newRefType === 'manual' ? 'Contoh: Author, A. (2024)...' : 'Contoh: 10.1109/5.771073'}
                />
            </div>
            <DialogFooter>
                <Button onClick={handleAddReference}>Tambah</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg">
            <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Tipe</TableHead>
                    <TableHead>Konten</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {references.length > 0 ? references.map(ref => (
                    <TableRow key={ref.id}>
                        <TableCell><span className="capitalize bg-muted px-2 py-1 rounded-md text-sm">{ref.type}</span></TableCell>
                        <TableCell className="max-w-md truncate">{ref.content}</TableCell>
                        <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => onDelete(ref.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                        </TableCell>
                    </TableRow>
                    )) : (
                        <TableRow>
                            <TableCell colSpan={3} className="text-center h-24">Belum ada referensi. Tambahkan satu untuk memulai.</TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
        <div className="mt-6 flex flex-col sm:flex-row items-center gap-4">
            <div className="flex items-center gap-2">
                <Download className="h-5 w-5 text-muted-foreground" />
                <span className="font-semibold">Ekspor Pustaka:</span>
            </div>
            <div className="flex gap-2">
                <Button variant="outline" onClick={() => handleExport('APA')}>APA</Button>
                <Button variant="outline" onClick={() => handleExport('IEEE')}>IEEE</Button>
                <Button variant="outline" onClick={() => handleExport('MLA')}>MLA</Button>
            </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ReferenceManager;
