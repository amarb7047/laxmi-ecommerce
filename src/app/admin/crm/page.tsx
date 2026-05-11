'use client';

import { useEffect, useState } from 'react';
import { Send, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

interface CrmNote {
  id: string;
  note: string;
  createdAt: string;
  user: { name: string; email: string };
}

interface UserOption {
  id: string;
  name: string;
  email: string;
}

export default function AdminCrmPage() {
  const [notes, setNotes] = useState<CrmNote[]>([]);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/crm/notes').then((r) => r.json()),
      fetch('/api/admin/users?limit=100').then((r) => r.json()),
    ])
      .then(([notesData, usersData]) => {
        setNotes(notesData.notes || []);
        setUsers(usersData.users || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const addNote = async () => {
    if (!selectedUser || !note.trim()) {
      toast.error('Select a user and enter a note');
      return;
    }
    try {
      const res = await fetch('/api/admin/crm/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: selectedUser, note: note.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        setNotes([data.note, ...notes]);
        setNote('');
        toast.success('Note added');
      }
    } catch { toast.error('Failed to add note'); }
  };

  const filterByUser = async (userId: string) => {
    setSelectedUser(userId === 'all' ? '' : userId);
    const params = userId && userId !== 'all' ? `?userId=${userId}` : '';
    const res = await fetch(`/api/admin/crm/notes${params}`);
    const data = await res.json();
    setNotes(data.notes || []);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold flex items-center gap-2"><MessageSquare className="h-8 w-8 text-[var(--gold)]" /> CRM</h1>

      <Card>
        <CardHeader><CardTitle>Add Note</CardTitle></CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Select value={selectedUser || 'all'} onValueChange={filterByUser}>
              <SelectTrigger className="w-64"><SelectValue placeholder="Select customer" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Customers</SelectItem>
                {users.map((u) => <SelectItem key={u.id} value={u.id}>{u.name} ({u.email})</SelectItem>)}
              </SelectContent>
            </Select>
            <Input placeholder="Add a CRM note..." value={note} onChange={(e) => setNote(e.target.value)} className="flex-1" onKeyDown={(e) => e.key === 'Enter' && addNote()} />
            <Button onClick={addNote} className="bg-[var(--gold)] text-[var(--gold-foreground)]"><Send className="mr-2 h-4 w-4" /> Add</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>CRM Notes</CardTitle></CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-16 bg-muted animate-pulse rounded" />)}</div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto custom-scrollbar">
              {notes.map((n) => (
                <div key={n.id} className="p-4 border border-border/50 rounded-lg hover:bg-accent/30 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm">{n.user.name}</span>
                    <span className="text-xs text-muted-foreground">{n.user.email}</span>
                  </div>
                  <p className="text-sm">{n.note}</p>
                  <p className="text-xs text-muted-foreground mt-2">{new Date(n.createdAt).toLocaleString('en-IN')}</p>
                </div>
              ))}
              {notes.length === 0 && <p className="text-center text-muted-foreground py-8">No CRM notes yet</p>}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
