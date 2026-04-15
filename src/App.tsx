/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  format, 
  startOfMonth, 
  parseISO, 
  isSameMonth, 
  eachMonthOfInterval, 
  subMonths, 
  addMonths 
} from 'date-fns';
import { 
  LayoutDashboard, 
  Calendar, 
  BarChart3, 
  ExternalLink, 
  Image as ImageIcon,
  Youtube,
  Facebook,
  Linkedin,
  Twitter,
  Video,
  FileText,
  Plus,
  Filter,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Trash2,
  Save,
  X as CloseIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';

import { SocialMediaPost, MonthlySummary, ContentType } from './types';
import { SAMPLE_POSTS, CONTENT_TYPES } from './constants';

export default function App() {
  const [posts, setPosts] = useState<SocialMediaPost[]>(SAMPLE_POSTS);
  const [selectedMonth, setSelectedMonth] = useState<Date>(startOfMonth(new Date('2026-04-01')));
  const [useCurrentMonth, setUseCurrentMonth] = useState(false);
  
  // Dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Partial<SocialMediaPost> | null>(null);

  // Effective month logic
  const effectiveMonth = useMemo(() => {
    return useCurrentMonth ? startOfMonth(new Date()) : selectedMonth;
  }, [useCurrentMonth, selectedMonth]);

  // Available months for dropdown (from posts data)
  const availableMonths = useMemo(() => {
    const months = posts.map(p => startOfMonth(parseISO(p.postDate)));
    const uniqueMonths = Array.from(new Set(months.map(m => m.getTime())))
      .map((t: number) => new Date(t))
      .sort((a, b) => b.getTime() - a.getTime());
    
    // Add current month if not present
    const current = startOfMonth(new Date());
    if (!uniqueMonths.some(m => isSameMonth(m, current))) {
      uniqueMonths.push(current);
      uniqueMonths.sort((a, b) => b.getTime() - a.getTime());
    }
    
    return uniqueMonths;
  }, [posts]);

  // Filtered posts
  const filteredPosts = useMemo(() => {
    return posts
      .filter(p => isSameMonth(parseISO(p.postDate), effectiveMonth))
      .sort((a, b) => parseISO(b.postDate).getTime() - parseISO(a.postDate).getTime());
  }, [posts, effectiveMonth]);

  // Summary metrics
  const summary = useMemo<MonthlySummary>(() => {
    return filteredPosts.reduce((acc, p) => ({
      totalPosts: acc.totalPosts + 1,
      fbViews: acc.fbViews + p.fbViews,
      fbReach: acc.fbReach + p.fbReach,
      ytViews: acc.ytViews + p.ytViews,
      tiktokViews: acc.tiktokViews + p.tiktokViews,
    }), {
      totalPosts: 0,
      fbViews: 0,
      fbReach: 0,
      ytViews: 0,
      tiktokViews: 0,
    });
  }, [filteredPosts]);

  const handleMonthChange = (value: string) => {
    const timestamp = parseInt(value, 10);
    if (!isNaN(timestamp)) {
      setSelectedMonth(new Date(timestamp));
      setUseCurrentMonth(false);
    }
  };

  const openAddDialog = () => {
    setEditingPost({
      postDate: format(new Date(), 'yyyy-MM-dd'),
      postTime: format(new Date(), 'HH:mm'),
      contentType: 'Post',
      contentName: '',
      driveLink: '',
      thumbnailUrl: '',
      youtubeUrl: '',
      facebookUrl: '',
      linkedInUrl: '',
      tiktokUrl: '',
      xUrl: '',
      fbViews: 0,
      fbReach: 0,
      ytViews: 0,
      tiktokViews: 0,
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (post: SocialMediaPost) => {
    setEditingPost({ ...post });
    setIsDialogOpen(true);
  };

  const handleDeletePost = (id: string) => {
    if (confirm('Are you sure you want to delete this post?')) {
      setPosts(posts.filter(p => p.id !== id));
    }
  };

  const handleSavePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;

    const postToSave = {
      ...editingPost,
      id: editingPost.id || Math.random().toString(36).substr(2, 9),
      monthKey: format(startOfMonth(parseISO(editingPost.postDate!)), 'yyyy-MM-dd'),
    } as SocialMediaPost;

    if (editingPost.id) {
      setPosts(posts.map(p => p.id === editingPost.id ? postToSave : p));
    } else {
      setPosts([postToSave, ...posts]);
    }

    setIsDialogOpen(false);
    setEditingPost(null);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-blue-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 pt-12 pb-6 flex items-end justify-between max-w-7xl mx-auto w-full">
        <div className="title-group">
          <p className="text-[#64748B] text-sm uppercase tracking-[1px] font-semibold mb-1">Performance Report</p>
          <h1 className="text-[42px] font-[800] tracking-[-1.5px] leading-none text-[#111111]">Social Content Hub</h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="month-selector bg-white border-2 border-[#111111] px-5 py-3 flex items-center gap-3 cursor-pointer relative group">
            <Select value={selectedMonth.getTime().toString()} onValueChange={handleMonthChange}>
              <SelectTrigger className="border-none p-0 h-auto focus:ring-0 shadow-none bg-transparent">
                <span className="font-bold text-lg text-[#111111]">
                  {format(effectiveMonth, 'MMMM yyyy')}
                </span>
              </SelectTrigger>
              <SelectContent className="rounded-none border-2 border-[#111111]">
                {availableMonths.map(month => (
                  <SelectItem key={month.getTime()} value={month.getTime().toString()} className="font-bold">
                    {format(month, 'MMMM yyyy')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[6px] border-t-[#111111]"></div>
          </div>
          <Button 
            onClick={openAddDialog}
            className="bg-[#111111] hover:bg-gray-800 text-white font-bold rounded-none h-[52px] px-6"
          >
            <Plus size={18} className="mr-2" />
            NEW POST
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-8">
        {/* Controls Section */}
        <section className="flex items-center gap-4">
          <div className="flex items-center space-x-3 h-11 px-4 bg-white rounded-none border border-[#E2E8F0] shadow-[4px_4px_0px_#E2E8F0]">
            <Checkbox 
              id="current-month" 
              checked={useCurrentMonth} 
              onCheckedChange={(checked) => setUseCurrentMonth(!!checked)}
              className="rounded-none border-2 border-[#111111] data-[state=checked]:bg-[#111111] data-[state=checked]:text-white"
            />
            <Label htmlFor="current-month" className="text-xs font-bold uppercase tracking-wider cursor-pointer">Use Current Month Automatically</Label>
          </div>

          <div className="ml-auto flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-widest text-[#64748B]">
            <Filter size={14} />
            <span>{filteredPosts.length} POSTS FOR {format(effectiveMonth, 'MMMM yyyy')}</span>
          </div>
        </section>

        {/* Summary Metrics */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <MetricCard 
            title="Total Posts" 
            value={summary.totalPosts} 
            icon={<FileText className="text-blue-500" />} 
            color="blue"
          />
          <MetricCard 
            title="FB Views" 
            value={summary.fbViews.toLocaleString()} 
            icon={<Facebook className="text-indigo-600" />} 
            color="indigo"
          />
          <MetricCard 
            title="FB Reach" 
            value={summary.fbReach.toLocaleString()} 
            icon={<BarChart3 className="text-purple-500" />} 
            color="purple"
          />
          <MetricCard 
            title="YT Views" 
            value={summary.ytViews.toLocaleString()} 
            icon={<Youtube className="text-red-600" />} 
            color="red"
          />
          <MetricCard 
            title="TikTok Views" 
            value={summary.tiktokViews.toLocaleString()} 
            icon={<Video className="text-pink-600" />} 
            color="pink"
          />
        </section>

        {/* Data Table */}
        <section className="bg-white rounded-none border border-[#E2E8F0] flex flex-col">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-[#F8F9FA]">
                <TableRow className="hover:bg-transparent border-b border-[#E2E8F0]">
                  <TableHead className="w-[100px] font-[800] text-[#64748B] uppercase text-[10px] tracking-[0.5px] px-4 py-3">Date</TableHead>
                  <TableHead className="w-[100px] font-[800] text-[#64748B] uppercase text-[10px] tracking-[0.5px] px-4 py-3">Time</TableHead>
                  <TableHead className="w-[100px] font-[800] text-[#64748B] uppercase text-[10px] tracking-[0.5px] px-4 py-3">Type</TableHead>
                  <TableHead className="min-w-[200px] font-[800] text-[#64748B] uppercase text-[10px] tracking-[0.5px] px-4 py-3">Content Name</TableHead>
                  <TableHead className="w-[100px] font-[800] text-[#64748B] uppercase text-[10px] tracking-[0.5px] px-4 py-3">Link</TableHead>
                  <TableHead className="w-[100px] font-[800] text-[#64748B] uppercase text-[10px] tracking-[0.5px] px-4 py-3">Thumb</TableHead>
                  <TableHead className="w-[150px] font-[800] text-[#64748B] uppercase text-[10px] tracking-[0.5px] px-4 py-3">Platforms</TableHead>
                  <TableHead className="font-[800] text-[#64748B] uppercase text-[10px] tracking-[0.5px] px-4 py-3">Performance Stats</TableHead>
                  <TableHead className="w-[80px] font-[800] text-[#64748B] uppercase text-[10px] tracking-[0.5px] px-4 py-3 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <AnimatePresence mode="popLayout">
                  {filteredPosts.length > 0 ? (
                    filteredPosts.map((post) => (
                      <motion.tr 
                        key={post.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="group hover:bg-[#F1F5F9] transition-colors border-b border-[#E2E8F0]"
                      >
                        <TableCell className="text-[13px] px-4 py-3">{format(parseISO(post.postDate), 'MMM dd')}</TableCell>
                        <TableCell className="text-[13px] px-4 py-3">{post.postTime}</TableCell>
                        <TableCell className="px-4 py-3">
                          <div className={`px-2 py-1 rounded-[4px] text-[10px] font-bold uppercase w-fit ${
                            post.contentType === 'Reel' ? 'bg-[#DBEAFE] text-[#1E40AF]' :
                            post.contentType === 'Shorts' ? 'bg-[#FEE2E2] text-[#991B1B]' :
                            post.contentType === 'Carousel' ? 'bg-[#FEF3C7] text-[#92400E]' :
                            'bg-[#E2E8F0] text-[#475569]'
                          }`}>
                            {post.contentType}
                          </div>
                        </TableCell>
                        <TableCell className="text-[13px] font-bold px-4 py-3">{post.contentName}</TableCell>
                        <TableCell className="px-4 py-3">
                          <a href={post.driveLink} target="_blank" rel="noreferrer" className="text-[#2563EB] font-bold text-[13px] hover:underline">[D]</a>
                        </TableCell>
                        <TableCell className="px-4 py-3">
                          <div className="w-[50px] h-[28px] bg-[#CBD5E1] rounded-[2px] overflow-hidden">
                            {post.thumbnailUrl && <img src={post.thumbnailUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" />}
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-3">
                          <div className="flex gap-2">
                            {post.facebookUrl && <div className="w-[18px] h-[18px] bg-[#1877F2] text-white text-[10px] font-black flex items-center justify-center rounded-[3px]">f</div>}
                            {post.youtubeUrl && <div className="w-[18px] h-[18px] bg-[#FF0000] text-white text-[10px] font-black flex items-center justify-center rounded-[3px]">yt</div>}
                            {post.tiktokUrl && <div className="w-[18px] h-[18px] bg-[#000000] text-white text-[10px] font-black flex items-center justify-center rounded-[3px]">tk</div>}
                            {post.linkedInUrl && <div className="w-[18px] h-[18px] bg-[#0A66C2] text-white text-[10px] font-black flex items-center justify-center rounded-[3px]">in</div>}
                            {post.xUrl && <div className="w-[18px] h-[18px] bg-[#000000] text-white text-[10px] font-black flex items-center justify-center rounded-[3px]">x</div>}
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-3">
                          <div className="flex gap-3 font-mono font-bold text-[11px]">
                            {post.fbViews > 0 && <div className="flex gap-1"><span className="text-[#64748B]">FB:</span>{post.fbViews.toLocaleString()}</div>}
                            {post.ytViews > 0 && <div className="flex gap-1"><span className="text-[#64748B]">YT:</span>{post.ytViews.toLocaleString()}</div>}
                            {post.tiktokViews > 0 && <div className="flex gap-1"><span className="text-[#64748B]">TT:</span>{post.tiktokViews.toLocaleString()}</div>}
                            {post.fbReach > 0 && <div className="flex gap-1"><span className="text-[#64748B]">RCH:</span>{post.fbReach.toLocaleString()}</div>}
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-[#111111]" onClick={() => openEditDialog(post)}>
                              <Edit2 size={14} />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-red-600" onClick={() => handleDeletePost(post.id)}>
                              <Trash2 size={14} />
                            </Button>
                          </div>
                        </TableCell>
                      </motion.tr>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={9} className="h-48 text-center text-[#64748B] font-bold uppercase tracking-widest text-xs">
                        No posts for the selected month.
                      </TableCell>
                    </TableRow>
                  )}
                </AnimatePresence>
              </TableBody>
            </Table>
          </div>
        </section>
      </main>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl rounded-none border-2 border-[#111111] p-0 overflow-hidden">
          <form onSubmit={handleSavePost}>
            <DialogHeader className="bg-[#111111] text-white p-6">
              <DialogTitle className="text-2xl font-black tracking-tight uppercase">
                {editingPost?.id ? 'Edit Post' : 'Add New Post'}
              </DialogTitle>
              <DialogDescription className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">
                Fill in the details below to track your content performance.
              </DialogDescription>
            </DialogHeader>
            
            <div className="p-6 grid grid-cols-2 gap-6 max-h-[60vh] overflow-y-auto">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Content Name</Label>
                  <Input 
                    required
                    value={editingPost?.contentName || ''} 
                    onChange={e => setEditingPost(prev => ({ ...prev!, contentName: e.target.value }))}
                    className="rounded-none border-gray-200 focus:border-[#111111] focus:ring-0"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Date</Label>
                    <Input 
                      type="date"
                      required
                      value={editingPost?.postDate || ''} 
                      onChange={e => setEditingPost(prev => ({ ...prev!, postDate: e.target.value }))}
                      className="rounded-none border-gray-200 focus:border-[#111111] focus:ring-0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Time</Label>
                    <Input 
                      type="time"
                      required
                      value={editingPost?.postTime || ''} 
                      onChange={e => setEditingPost(prev => ({ ...prev!, postTime: e.target.value }))}
                      className="rounded-none border-gray-200 focus:border-[#111111] focus:ring-0"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Content Type</Label>
                  <Select 
                    value={editingPost?.contentType} 
                    onValueChange={(v: ContentType) => setEditingPost(prev => ({ ...prev!, contentType: v }))}
                  >
                    <SelectTrigger className="rounded-none border-gray-200 focus:ring-0">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-none border-2 border-[#111111]">
                      {CONTENT_TYPES.map(type => (
                        <SelectItem key={type} value={type} className="font-bold">{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Drive Link</Label>
                  <Input 
                    value={editingPost?.driveLink || ''} 
                    onChange={e => setEditingPost(prev => ({ ...prev!, driveLink: e.target.value }))}
                    className="rounded-none border-gray-200 focus:border-[#111111] focus:ring-0"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Thumbnail URL</Label>
                  <Input 
                    value={editingPost?.thumbnailUrl || ''} 
                    onChange={e => setEditingPost(prev => ({ ...prev!, thumbnailUrl: e.target.value }))}
                    className="rounded-none border-gray-200 focus:border-[#111111] focus:ring-0"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">FB Views</Label>
                    <Input 
                      type="number"
                      value={editingPost?.fbViews || 0} 
                      onChange={e => setEditingPost(prev => ({ ...prev!, fbViews: parseInt(e.target.value) || 0 }))}
                      className="rounded-none border-gray-200 focus:border-[#111111] focus:ring-0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">FB Reach</Label>
                    <Input 
                      type="number"
                      value={editingPost?.fbReach || 0} 
                      onChange={e => setEditingPost(prev => ({ ...prev!, fbReach: parseInt(e.target.value) || 0 }))}
                      className="rounded-none border-gray-200 focus:border-[#111111] focus:ring-0"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">YT Views</Label>
                    <Input 
                      type="number"
                      value={editingPost?.ytViews || 0} 
                      onChange={e => setEditingPost(prev => ({ ...prev!, ytViews: parseInt(e.target.value) || 0 }))}
                      className="rounded-none border-gray-200 focus:border-[#111111] focus:ring-0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">TT Views</Label>
                    <Input 
                      type="number"
                      value={editingPost?.tiktokViews || 0} 
                      onChange={e => setEditingPost(prev => ({ ...prev!, tiktokViews: parseInt(e.target.value) || 0 }))}
                      className="rounded-none border-gray-200 focus:border-[#111111] focus:ring-0"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">YouTube URL</Label>
                  <Input 
                    value={editingPost?.youtubeUrl || ''} 
                    onChange={e => setEditingPost(prev => ({ ...prev!, youtubeUrl: e.target.value }))}
                    className="rounded-none border-gray-200 focus:border-[#111111] focus:ring-0"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Facebook URL</Label>
                  <Input 
                    value={editingPost?.facebookUrl || ''} 
                    onChange={e => setEditingPost(prev => ({ ...prev!, facebookUrl: e.target.value }))}
                    className="rounded-none border-gray-200 focus:border-[#111111] focus:ring-0"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">TikTok URL</Label>
                  <Input 
                    value={editingPost?.tiktokUrl || ''} 
                    onChange={e => setEditingPost(prev => ({ ...prev!, tiktokUrl: e.target.value }))}
                    className="rounded-none border-gray-200 focus:border-[#111111] focus:ring-0"
                  />
                </div>
              </div>
            </div>

            <DialogFooter className="p-6 bg-gray-50 border-t border-gray-200">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="rounded-none border-2 border-[#111111] font-bold">
                CANCEL
              </Button>
              <Button type="submit" className="bg-[#111111] hover:bg-gray-800 text-white font-bold rounded-none px-8">
                <Save size={18} className="mr-2" />
                SAVE POST
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <footer className="max-w-7xl mx-auto p-6 text-center text-gray-400 text-xs border-t border-gray-100 mt-12">
        <p>© 2026 Social Media Tracker • Built for Performance</p>
      </footer>
    </div>
  );
}

function MetricCard({ title, value, icon, color }: { title: string, value: string | number, icon: React.ReactNode, color: string }) {
  return (
    <Card className="bg-white p-5 rounded-none border border-[#E2E8F0] shadow-[4px_4px_0px_#E2E8F0] transition-transform hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_#E2E8F0]">
      <div className="stat-label text-[11px] uppercase tracking-[1px] text-[#64748B] font-bold mb-2">{title}</div>
      <div className="stat-value text-[28px] font-[800] tracking-[-1px] text-[#111111]">{value}</div>
    </Card>
  );
}

function LinkIcon({ href, icon, label, color }: { href: string, icon: React.ReactNode, label: string, color: string }) {
  const colorMap: Record<string, string> = {
    blue: 'hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200',
    red: 'hover:bg-red-50 hover:text-red-600 hover:border-red-200',
    indigo: 'hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200',
    pink: 'hover:bg-pink-50 hover:text-pink-600 hover:border-pink-200',
    gray: 'hover:bg-gray-100 hover:text-gray-900 hover:border-gray-300',
  };

  return (
    <a 
      href={href} 
      target="_blank" 
      rel="noopener noreferrer"
      className={`w-8 h-8 flex items-center justify-center rounded-md border border-gray-100 text-gray-400 transition-all ${colorMap[color]}`}
      title={label}
    >
      {icon}
    </a>
  );
}
