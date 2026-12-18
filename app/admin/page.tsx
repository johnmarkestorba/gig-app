'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { supabase } from '../supabase';

type ToastType = 'success' | 'error' | 'info';
type Toast = { id: number; type: ToastType; message: string };
type ConfirmState = { open: boolean; title: string; message: string; confirmLabel?: string; destructive?: boolean; onConfirm?: () => void };
type AuditFilter = 'all' | 'approved' | 'rejected' | 'revoked' | 'direct_grant' | 'admin_added' | 'admin_removed' | 'admin_password_set';

export default function AdminPage() {
  const [session, setSession] = useState<any>(null);
  const [userRole, setUserRole] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isVerifyingPassword, setIsVerifyingPassword] = useState(false);

  const [requests, setRequests] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [workers, setWorkers] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'pending' | 'verified' | 'admins' | 'audit'>('pending');
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [signedUrls, setSignedUrls] = useState<{ id_front?: string; id_back?: string; selfie?: string }>({});
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [adminNotes, setAdminNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectionText, setRejectionText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [newAdminUserId, setNewAdminUserId] = useState('');
  const [grantUserId, setGrantUserId] = useState('');
  const [grantSearch, setGrantSearch] = useState('');
  const [isGranting, setIsGranting] = useState(false);
  const [previewVideo, setPreviewVideo] = useState<any>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [pendingSearch, setPendingSearch] = useState('');

  const [passwordForUserId, setPasswordForUserId] = useState<string | null>(null);
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [isSettingPassword, setIsSettingPassword] = useState(false);

  // --- NEW FEATURES STATE ---
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmState>({ open: false, title: '', message: '' });
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [bulkProcessing, setBulkProcessing] = useState(false);
  const [auditFilter, setAuditFilter] = useState<AuditFilter>('all');
  const [auditSearch, setAuditSearch] = useState('');
  const [auditLimit, setAuditLimit] = useState(50);
  const [verifiedSort, setVerifiedSort] = useState<'name' | 'recent'>('recent');
  const [verifiedFilter, setVerifiedFilter] = useState('');
  const [workerPreview, setWorkerPreview] = useState<any>(null);
  const [lastActivity, setLastActivity] = useState<number | null>(null);
  const [sessionSecondsLeft, setSessionSecondsLeft] = useState(15 * 60);

  const toastIdRef = useRef(1);
  const unlockedAtRef = useRef<number>(0);

  // --- TOAST HELPER ---
  const showToast = (message: string, type: ToastType = 'success') => {
    const id = toastIdRef.current++;
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  // --- CONFIRM HELPER ---
  const askConfirm = (opts: { title: string; message: string; confirmLabel?: string; destructive?: boolean; onConfirm: () => void }) => {
    setConfirmState({ open: true, ...opts });
  };

  // --- SESSION TIMEOUT + ACTIVITY TRACKER ---
  useEffect(() => {
  if (!unlocked) return;
  unlockedAtRef.current = Date.now();
  setLastActivity(Date.now());
  const touch = () => setLastActivity(Date.now());
  const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
  events.forEach(e => window.addEventListener(e, touch));
  return () => {
    events.forEach(e => window.removeEventListener(e, touch));
  };
}, [unlocked]);

  // --- INITIAL SESSION ---
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) resolveRole(session);
      else setLoading(false);
    });
  }, []);

  // --- REAL-TIME SUBSCRIPTION ---
  useEffect(() => {
    if (!unlocked) return;
    const channel = supabase
      .channel('admin_verification_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'verification_requests' }, (payload: any) => {
        if (payload.eventType === 'INSERT') {
          const newReq: any = payload.new;
          setRequests(prev => {
            if (prev.some(r => r.id === newReq.id)) return prev;
            return [newReq, ...prev];
          });
          showToast(`New verification request from ${newReq.full_name || 'a worker'}`, 'info');
        } else if (payload.eventType === 'UPDATE') {
          const upd: any = payload.new;
          setRequests(prev => prev.map(r => r.id === upd.id ? { ...r, ...upd } : r));
        } else if (payload.eventType === 'DELETE') {
          const del: any = payload.old;
          setRequests(prev => prev.filter(r => r.id !== del.id));
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [unlocked]);

  const resolveRole = async (sess: any) => {
    const metaRole = sess?.user?.user_metadata?.role || '';
    if (metaRole === 'admin' || metaRole === 'super_admin') {
      setUserRole(metaRole);
      await fetchAll();
      setLoading(false);
      return;
    }
    const { data: userRow } = await supabase.from('users').select('role').eq('id', sess.user.id).maybeSingle();
    const dbRole = userRow?.role || '';
    if (dbRole === 'admin' || dbRole === 'super_admin') {
      setUserRole(dbRole);
      await fetchAll();
    }
    setLoading(false);
  };

  const fetchAll = async () => {
    const [reqRes, usersRes, workersRes, profilesRes, auditRes] = await Promise.all([
      supabase.from('verification_requests').select('*').order('created_at', { ascending: false }),
      supabase.from('users').select('*'),
      supabase.from('workers').select('*'),
      supabase.from('profiles').select('*'),
      supabase.from('verification_audit_log').select('*').order('created_at', { ascending: false }).limit(300),
    ]);
    setRequests(reqRes.data || []);
    setUsers(usersRes.data || []);
    setWorkers(workersRes.data || []);
    setProfiles(profilesRes.data || []);
    setAuditLogs(auditRes.data || []);
  };

  const verifyAdminPassword = async () => {
    if (!passwordInput.trim()) { setPasswordError('Please enter the admin password.'); return; }
    setIsVerifyingPassword(true);
    setPasswordError('');
    const { data, error } = await supabase.rpc('verify_admin_password', {
      p_user_id: session.user.id, p_password: passwordInput,
    });
    if (error) {
      setPasswordError(error.message || 'Verification failed. Try again.');
      setIsVerifyingPassword(false);
      return;
    }
    if (data === true) {
      setUnlocked(true);
      setPasswordInput('');
      showToast('Admin panel unlocked', 'success');
    } else {
      setPasswordError('Incorrect password.');
    }
    setIsVerifyingPassword(false);
  };

  const lockSession = () => {
    askConfirm({
      title: 'Lock admin panel?',
      message: 'You will need to re-enter your password to continue.',
      confirmLabel: 'Lock',
      destructive: true,
      onConfirm: () => {
        setUnlocked(false);
        setSelectedRequest(null);
        showToast('Panel locked', 'info');
      },
    });
  };

  const getUserById = (id: string) => users.find(u => u.id === id);
  const getWorkersByUserId = (userId: string) => workers.filter(w => w.user_id === userId);
  const getAvatarForUser = (userId: string) => {
    const p = profiles.find(x => x.id === userId);
    const w = workers.find(x => x.user_id === userId);
    return p?.avatar_url || w?.avatar_url || '';
  };

  const getBadgeRoleForUser = (userId: string): 'worker' | 'admin' | 'super_admin' => {
    const u = users.find(x => x.id === userId);
    if (u?.role === 'super_admin') return 'super_admin';
    if (u?.role === 'admin') return 'admin';
    return 'worker';
  };

  const Badge = ({ role, size = 14 }: { role: 'worker' | 'admin' | 'super_admin'; size?: number }) => {
    const colors = { worker: '#3B82F6', admin: '#8B5CF6', super_admin: '#FBBF24' };
    const color = colors[role];
    return (
      <span className="inline-flex items-center ml-1 relative" style={{ width: size, height: size }}>
        {role === 'super_admin' && (
          <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="#FBBF24" className="absolute -top-1.5 left-1/2 -translate-x-1/2">
            <path d="M2 18h20l-2-10-5 4-3-6-3 6-5-4z" />
          </svg>
        )}
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" fill={color} />
          <path d="M8 12l3 3 5-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    );
  };

  const formatRelative = (iso?: string) => {
    if (!iso) return '';
    const d = new Date(iso).getTime();
    const diff = Date.now() - d;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(iso).toLocaleDateString();
  };

  const formatCountdown = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  // --- OPEN REQUEST DETAIL ---
  const openRequestDetail = async (req: any) => {
    setSelectedRequest(req);
    setAdminNotes(req.admin_notes || '');
    setRejectionReason(req.rejection_reason || '');
    setRejectionText('');
    setChecklist({});
    setSignedUrls({});
    const urls: any = {};
    for (const [key, path] of [['id_front', req.id_front_url], ['id_back', req.id_back_url], ['selfie', req.selfie_url]]) {
      if (path) {
        const { data } = await supabase.storage.from('verification-docs').createSignedUrl(path, 300);
        if (data?.signedUrl) urls[key] = data.signedUrl;
      }
    }
    setSignedUrls(urls);
  };

  // --- KEYBOARD SHORTCUTS IN MODAL ---
  useEffect(() => {
    if (!selectedRequest) return;
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') return;
      if (e.key === 'Escape') { setSelectedRequest(null); }
      else if (e.key.toLowerCase() === 'a' && !isProcessing) { handleApprove(); }
      else if (e.key.toLowerCase() === 'r' && !isProcessing) { handleReject(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [selectedRequest, isProcessing, checklist, rejectionReason, rejectionText, adminNotes]);

  // --- ACTIONS ---
  const handleApprove = async () => {
    if (!selectedRequest) return;
    const allChecked = Object.values(checklist).every(Boolean) && Object.keys(checklist).length === 8;
    if (!allChecked) return showToast('Complete all 8 checklist items before approving.', 'error');
    setIsProcessing(true);

    const { error: reqErr } = await supabase.from('verification_requests').update({
      status: 'approved', reviewed_by: session.user.id, reviewed_at: new Date().toISOString(), admin_notes: adminNotes,
    }).eq('id', selectedRequest.id);
    if (reqErr) { showToast(`Failed to update request: ${reqErr.message}`, 'error'); setIsProcessing(false); return; }

    const { error: workerErr } = await supabase.from('workers').update({
      is_verified: true, verified_at: new Date().toISOString(), verified_by: session.user.id,
      verified_source: 'request', granted_by: session.user.id,
    }).eq('user_id', selectedRequest.user_id);
    if (workerErr) { showToast(`Failed to update worker badge: ${workerErr.message}`, 'error'); setIsProcessing(false); return; }

    await supabase.from('verification_audit_log').insert([{
      request_id: selectedRequest.id, action: 'approved', actor_id: session.user.id, notes: adminNotes,
    }]);
    await supabase.from('notifications').insert([{
      user_id: selectedRequest.user_id,
      message: '__VERIFY_APPROVED__:Your verification request has been approved! Your badge is now active.',
      from_user_id: session.user.id,
    }]);

    showToast('Request approved!', 'success');
    setSelectedRequest(null);
    await fetchAll();
    setIsProcessing(false);
  };

  const handleReject = async () => {
    if (!selectedRequest) return;
    if (!rejectionReason) return showToast('Select a rejection reason.', 'error');
    const baseReason = rejectionReason === 'other' ? '' : rejectionReason;
    const extra = rejectionText.trim();
    const reason = [baseReason, extra].filter(Boolean).join(' — ');
    if (!reason) return showToast('Please provide a reason.', 'error');
    setIsProcessing(true);

    const { error } = await supabase.from('verification_requests').update({
      status: 'rejected', reviewed_by: session.user.id, reviewed_at: new Date().toISOString(),
      rejection_reason: reason, admin_notes: adminNotes,
    }).eq('id', selectedRequest.id);
    if (error) { showToast(error.message, 'error'); setIsProcessing(false); return; }

    await supabase.from('verification_audit_log').insert([{
      request_id: selectedRequest.id, action: 'rejected', actor_id: session.user.id, notes: reason,
    }]);
    await supabase.from('notifications').insert([{
      user_id: selectedRequest.user_id,
      message: `__VERIFY_REJECTED__:Your verification request was rejected. Reason: ${reason}. You can re-apply after fixing the issue.`,
      from_user_id: session.user.id,
    }]);

    showToast('Request rejected', 'success');
    setSelectedRequest(null);
    await fetchAll();
    setIsProcessing(false);
  };

  const handleRevoke = (worker: any) => {
    const uid = worker.user_id;
    if (!uid) return;
    askConfirm({
      title: 'Revoke verification?',
      message: `Remove the verified badge from ${worker.name}? They will need to re-apply.`,
      confirmLabel: 'Revoke',
      destructive: true,
      onConfirm: async () => {
        setConfirmState({ open: false, title: '', message: '' });
        const { error } = await supabase.from('workers').update({
          is_verified: false, verified_at: null, verified_by: null, verified_source: null, granted_by: null,
        }).eq('user_id', uid);
        if (error) return showToast(`Failed to revoke: ${error.message}`, 'error');

        await supabase.from('verification_audit_log').insert([{
          action: 'revoked', actor_id: session.user.id, notes: `Revoked verification for user ${uid} (all posts)`,
        }]);
        await supabase.from('notifications').insert([{
          user_id: uid,
          message: '__VERIFY_REVOKED__:Your verification badge has been revoked. Please contact support for more information.',
          from_user_id: session.user.id,
        }]);
        showToast(`${worker.name} verification revoked`, 'success');
        await fetchAll();
      },
    });
  };

  const handleAddAdmin = () => {
    if (!newAdminUserId.trim()) return showToast('Enter a user UUID.', 'error');
    const uid = newAdminUserId.trim();
    askConfirm({
      title: 'Add new admin?',
      message: `Grant admin role to user ${uid}? They will be auto-verified.`,
      confirmLabel: 'Add Admin',
      onConfirm: async () => {
        setConfirmState({ open: false, title: '', message: '' });
        const { error: roleErr } = await supabase.from('users').update({ role: 'admin' }).eq('id', uid);
        if (roleErr) return showToast(`Role update failed: ${roleErr.message}`, 'error');

        await supabase.from('workers').update({
          is_verified: true, verified_at: new Date().toISOString(), verified_by: session.user.id,
          verified_source: 'admin_role', granted_by: session.user.id,
        }).eq('user_id', uid);

        await supabase.from('verification_audit_log').insert([{
          action: 'admin_added', actor_id: session.user.id, notes: `Added admin ${uid} (auto-verified)`,
        }]);
        await supabase.from('notifications').insert([{
          user_id: uid,
          message: '__VERIFY_APPROVED__:You have been added as an admin. Your verified badge is now active.',
          from_user_id: session.user.id,
        }]);

        setNewAdminUserId('');
        await fetchAll();
        showToast('Admin added and auto-verified', 'success');
      },
    });
  };

  const handleRemoveAdmin = (userId: string) => {
    askConfirm({
      title: 'Remove admin role?',
      message: `Demote this user back to worker?`,
      confirmLabel: 'Remove Admin',
      destructive: true,
      onConfirm: async () => {
        setConfirmState({ open: false, title: '', message: '' });
        const { error } = await supabase.from('users').update({ role: 'worker' }).eq('id', userId);
        if (error) return showToast(error.message, 'error');

        await supabase.from('verification_audit_log').insert([{
          action: 'admin_removed', actor_id: session.user.id, notes: `Removed admin ${userId}`,
        }]);
        await fetchAll();
        showToast('Admin removed', 'success');
      },
    });
  };

  const handleSetAdminPassword = async (userId: string) => {
    if (!newAdminPassword.trim() || newAdminPassword.length < 6) return showToast('Password must be at least 6 characters.', 'error');
    setIsSettingPassword(true);
    const { error } = await supabase.rpc('set_admin_password', { p_user_id: userId, p_password: newAdminPassword });
    if (error) { showToast(`Failed to set password: ${error.message}`, 'error'); setIsSettingPassword(false); return; }
    await supabase.from('verification_audit_log').insert([{
      action: 'admin_password_set', actor_id: session.user.id, notes: `Set admin password for ${userId}`,
    }]);
    showToast('Admin password set!', 'success');
    setNewAdminPassword('');
    setPasswordForUserId(null);
    setIsSettingPassword(false);
    await fetchAll();
  };

  const handleDirectGrant = () => {
    if (!grantUserId.trim()) return showToast('Select a user first.', 'error');
    const workerRows = workers.filter(w => w.user_id === grantUserId.trim());
    if (workerRows.length === 0) return showToast('This user has no posts. Ask them to upload a video first.', 'error');
    askConfirm({
      title: 'Grant verified badge?',
      message: `Bypass request flow and grant badge to ${grantUserId.trim()}?`,
      confirmLabel: 'Grant Badge',
      onConfirm: async () => {
        setConfirmState({ open: false, title: '', message: '' });
        setIsGranting(true);
        const { error: updateErr } = await supabase.from('workers').update({
          is_verified: true, verified_at: new Date().toISOString(), verified_by: session.user.id,
          verified_source: 'direct_grant', granted_by: session.user.id,
        }).eq('user_id', grantUserId.trim());
        if (updateErr) { showToast(`Failed to update badge: ${updateErr.message}`, 'error'); setIsGranting(false); return; }

        await supabase.from('verification_audit_log').insert([{
          action: 'direct_grant', actor_id: session.user.id, notes: `Direct grant to user ${grantUserId.trim()}`,
        }]);
        await supabase.from('notifications').insert([{
          user_id: grantUserId.trim(),
          message: '__VERIFY_APPROVED__:Your verified badge has been granted by the Super Admin. Your badge is now active.',
          from_user_id: session.user.id,
        }]);

        setGrantUserId('');
        setGrantSearch('');
        await fetchAll();
        showToast('Badge granted!', 'success');
        setIsGranting(false);
      },
    });
  };

  // --- BULK ACTIONS ---
  const toggleSelect = (id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = (ids: number[]) => {
    setSelectedIds(prev => {
      if (ids.every(id => prev.has(id))) {
        const next = new Set(prev);
        ids.forEach(id => next.delete(id));
        return next;
      } else {
        return new Set([...prev, ...ids]);
      }
    });
  };

  const handleBulkApprove = () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    askConfirm({
      title: `Approve ${ids.length} requests?`,
      message: 'Bulk approve selected requests. Note: checklist is not verified in bulk mode.',
      confirmLabel: 'Approve All',
      destructive: false,
      onConfirm: async () => {
        setConfirmState({ open: false, title: '', message: '' });
        setBulkProcessing(true);
        let success = 0;
        for (const id of ids) {
          const req = requests.find(r => r.id === id);
          if (!req) continue;
          const { error: reqErr } = await supabase.from('verification_requests').update({
            status: 'approved', reviewed_by: session.user.id, reviewed_at: new Date().toISOString(),
          }).eq('id', id);
          if (reqErr) continue;
          await supabase.from('workers').update({
            is_verified: true, verified_at: new Date().toISOString(), verified_by: session.user.id,
            verified_source: 'request', granted_by: session.user.id,
          }).eq('user_id', req.user_id);
          await supabase.from('verification_audit_log').insert([{
            request_id: id, action: 'approved', actor_id: session.user.id, notes: 'Bulk approved',
          }]);
          await supabase.from('notifications').insert([{
            user_id: req.user_id,
            message: '__VERIFY_APPROVED__:Your verification request has been approved! Your badge is now active.',
            from_user_id: session.user.id,
          }]);
          success++;
        }
        setSelectedIds(new Set());
        await fetchAll();
        setBulkProcessing(false);
        showToast(`Approved ${success} of ${ids.length} requests`, 'success');
      },
    });
  };

  const handleBulkReject = () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    askConfirm({
      title: `Reject ${ids.length} requests?`,
      message: 'Bulk reject selected requests with reason "Rejected in bulk".',
      confirmLabel: 'Reject All',
      destructive: true,
      onConfirm: async () => {
        setConfirmState({ open: false, title: '', message: '' });
        setBulkProcessing(true);
        let success = 0;
        for (const id of ids) {
          const req = requests.find(r => r.id === id);
          if (!req) continue;
          const { error } = await supabase.from('verification_requests').update({
            status: 'rejected', reviewed_by: session.user.id, reviewed_at: new Date().toISOString(),
            rejection_reason: 'Rejected in bulk',
          }).eq('id', id);
          if (error) continue;
          await supabase.from('verification_audit_log').insert([{
            request_id: id, action: 'rejected', actor_id: session.user.id, notes: 'Bulk rejected',
          }]);
          await supabase.from('notifications').insert([{
            user_id: req.user_id,
            message: '__VERIFY_REJECTED__:Your verification request was rejected in bulk. Please re-apply with clearer documents.',
            from_user_id: session.user.id,
          }]);
          success++;
        }
        setSelectedIds(new Set());
        await fetchAll();
        setBulkProcessing(false);
        showToast(`Rejected ${success} of ${ids.length} requests`, 'success');
      },
    });
  };

  // --- LOADING & ACCESS ---
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          <p className="text-white/40 text-xs">Loading...</p>
        </div>
      </div>
    );
  }

  if (!session || (userRole !== 'admin' && userRole !== 'super_admin')) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white gap-4 p-6">
        <div className="w-14 h-14 rounded-full border border-white/10 flex items-center justify-center">
          <svg className="w-6 h-6 text-white/60" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <p className="text-base font-semibold">Access Denied</p>
        <p className="text-white/40 text-xs text-center max-w-sm">Your account does not have administrator privileges.</p>
        <a href="/" className="bg-white text-black px-5 py-2.5 rounded-full text-xs font-semibold hover:bg-white/90 transition">Back to App</a>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.05),transparent_50%)]" />
        <div className="w-full max-w-[380px] relative">
          <div className="flex flex-col items-center mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h1 className="text-white text-2xl font-semibold tracking-tight">Gig Admin</h1>
            <p className="text-white/40 text-[10px] uppercase tracking-[0.25em] mt-1.5">Verification Console</p>
          </div>

          <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-7">
            <div className="flex flex-col items-center mb-6">
              <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-3">
                <svg className="w-4 h-4 text-white/70" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h2 className="text-white font-semibold text-sm">Admin Panel Locked</h2>
              <p className="text-white/40 text-[11px] mt-1 text-center">Enter your admin password to continue</p>
            </div>

            <input
              type="password"
              value={passwordInput}
              onChange={(e) => { setPasswordInput(e.target.value); setPasswordError(''); }}
              onKeyDown={(e) => { if (e.key === 'Enter') verifyAdminPassword(); }}
              placeholder="Admin password"
              className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-white/30 transition-colors placeholder-white/30 mb-3"
              autoFocus
            />

            {passwordError && (
              <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2.5 mb-3">
                <svg className="w-3.5 h-3.5 text-red-400 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-red-400 text-[11px]">{passwordError}</p>
              </div>
            )}

            <button
              onClick={verifyAdminPassword}
              disabled={isVerifyingPassword || !passwordInput.trim()}
              className="w-full bg-white text-black font-semibold py-3 rounded-xl text-sm hover:bg-white/90 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isVerifyingPassword ? (
                <><div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />Verifying...</>
              ) : 'Unlock'}
            </button>
          </div>

          <div className="text-center mt-6">
            <a href="/" className="text-white/40 text-[11px] hover:text-white transition">← Back to App</a>
          </div>
        </div>
      </div>
    );
  }

  // --- DATA COMPUTATIONS ---
  const pendingRequests = requests.filter(r => r.status === 'pending');
  const filteredPending = pendingRequests.filter(r => {
    if (!pendingSearch.trim()) return true;
    const q = pendingSearch.toLowerCase();
    return (r.full_name || '').toLowerCase().includes(q) || (r.id_type || '').toLowerCase().includes(q);
  });

  const verifiedWorkersRaw = workers.filter(w => w.is_verified);
  const seenUserIds = new Set<string>();
  let verifiedWorkers = verifiedWorkersRaw.filter(w => {
    if (!w.user_id || seenUserIds.has(w.user_id)) return false;
    seenUserIds.add(w.user_id);
    return true;
  });

  // Priority 2: Sort & filter verified
  if (verifiedFilter.trim()) {
    const q = verifiedFilter.toLowerCase();
    verifiedWorkers = verifiedWorkers.filter(w =>
      (w.name || '').toLowerCase().includes(q) ||
      (w.username || '').toLowerCase().includes(q) ||
      (w.skill || '').toLowerCase().includes(q)
    );
  }
  if (verifiedSort === 'name') {
    verifiedWorkers = [...verifiedWorkers].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  } else {
    verifiedWorkers = [...verifiedWorkers].sort((a, b) =>
      new Date(b.verified_at || 0).getTime() - new Date(a.verified_at || 0).getTime()
    );
  }

  const admins = users.filter(u => u.role === 'admin' || u.role === 'super_admin');

  const workerUsers = Array.from(new Set(workers.map(w => w.user_id)))
    .map(uid => {
      const u = users.find(x => x.id === uid);
      const w = workers.find(x => x.user_id === uid);
      return { user: u || null, worker: w, user_id: uid };
    })
    .filter(x => x.worker && x.user_id);

  const filteredGrantUsers = workerUsers.filter(({ user, worker }) => {
    if (!grantSearch.trim()) return true;
    const q = grantSearch.toLowerCase().replace(/^@/, '').trim();
    const name = (worker?.name || `${user?.first_name || ''} ${user?.last_name || ''}`).toLowerCase();
    const username = (worker?.username || '').toLowerCase().replace(/^@/, '');
    const skill = (worker?.skill || '').toLowerCase();
    return name.includes(q) || username.includes(q) || skill.includes(q);
  });

  const checklistItems = [
    'ID is valid and not expired',
    'ID is not fake or edited',
    'Selfie matches ID photo',
    'Full name matches ID',
    'Video shows real person (not AI)',
    'Worker has at least 1 post',
    'Skill matches video content',
    'Consent was given',
  ];
  const checklistDone = checklistItems.filter(item => checklist[item]).length;

  // --- STATS DASHBOARD ---
  const now = Date.now();
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
  const weekStart = new Date(now - 7 * 24 * 60 * 60 * 1000);

  const todaysRequests = requests.filter(r => new Date(r.created_at).getTime() >= todayStart.getTime()).length;
  const weekApprovals = requests.filter(r => r.status === 'approved' && r.reviewed_at && new Date(r.reviewed_at).getTime() >= weekStart.getTime()).length;
  const reviewedReqs = requests.filter(r => r.reviewed_at && r.created_at);
  const avgReviewMins = reviewedReqs.length > 0
    ? Math.round(reviewedReqs.reduce((sum, r) => sum + (new Date(r.reviewed_at).getTime() - new Date(r.created_at).getTime()), 0) / reviewedReqs.length / 60000)
    : 0;
  const totalReviewed = requests.filter(r => r.status === 'approved' || r.status === 'rejected').length;
  const rejectedCount = requests.filter(r => r.status === 'rejected').length;
  const rejectionRate = totalReviewed > 0 ? Math.round((rejectedCount / totalReviewed) * 100) : 0;

  // --- AUDIT FILTER + PAGINATION ---
  const filteredAuditLogs = auditLogs
    .filter(l => auditFilter === 'all' || l.action === auditFilter)
    .filter(l => {
      if (!auditSearch.trim()) return true;
      const q = auditSearch.toLowerCase();
      const actor = getUserById(l.actor_id);
      const actorName = actor ? `${actor.first_name || ''} ${actor.last_name || ''}`.toLowerCase() : '';
      return (l.notes || '').toLowerCase().includes(q) || actorName.includes(q) || (l.action || '').toLowerCase().includes(q);
    });
  const visibleAuditLogs = filteredAuditLogs.slice(0, auditLimit);

  const NOTES_TEMPLATES = [
    'ID verified successfully',
    'Selfie matches ID',
    'Video content verified',
    'Clear and valid documents',
    'Please re-upload clearer ID',
    'Selfie is blurry, please retake',
    'ID appears expired',
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Sticky Header */}
      <div className="border-b border-white/10 bg-black/80 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-semibold tracking-tight">Gig Admin</h1>
              <p className="text-white/40 text-[9px] uppercase tracking-[0.2em]">Verification Console</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-white/40 font-mono hidden sm:inline">Lock in {formatCountdown(sessionSecondsLeft)}</span>
            <span className={`text-[10px] px-2.5 py-1 rounded-full border font-medium capitalize flex items-center gap-1.5 ${
              userRole === 'super_admin' ? 'text-yellow-400 border-yellow-400/30 bg-yellow-400/5' : 'text-purple-400 border-purple-400/30 bg-purple-400/5'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${userRole === 'super_admin' ? 'bg-yellow-400' : 'bg-purple-400'}`} />
              {userRole.replace('_', ' ')}
            </span>
            <button onClick={lockSession} className="text-[11px] font-medium text-white/60 hover:text-white transition px-2.5 py-1.5 rounded-lg hover:bg-white/5">
              Lock
            </button>
            <a href="/" className="text-[11px] font-medium text-white/60 hover:text-white transition flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-white/5">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
              Back
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-5 py-6">
        {/* STATS DASHBOARD */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
          {[
            { label: 'Pending', value: pendingRequests.length },
            { label: 'Verified', value: verifiedWorkers.length },
            { label: 'Admins', value: admins.length },
            { label: 'Audit', value: auditLogs.length },
          ].map(s => (
            <div key={s.label} className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-4">
              <p className="text-white/40 text-[10px] uppercase font-medium tracking-wider mb-1.5">{s.label}</p>
              <p className="text-2xl font-semibold tracking-tight">{s.value}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6">
          {[
            { label: "Today's Requests", value: todaysRequests },
            { label: 'This Week Approved', value: weekApprovals },
            { label: 'Avg Review Time', value: `${avgReviewMins}m` },
            { label: 'Rejection Rate', value: `${rejectionRate}%` },
          ].map(s => (
            <div key={s.label} className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-3">
              <p className="text-white/30 text-[9px] uppercase font-medium tracking-wider mb-1">{s.label}</p>
              <p className="text-lg font-semibold tracking-tight text-white/90">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 border-b border-white/10 overflow-x-auto hide-scrollbar">
          {[
            { key: 'pending', label: 'Pending', count: pendingRequests.length },
            { key: 'verified', label: 'Verified', count: verifiedWorkers.length },
            ...(userRole === 'super_admin' ? [{ key: 'admins', label: 'Admins', count: admins.length }] : []),
            { key: 'audit', label: 'Audit Log', count: auditLogs.length },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 -mb-px whitespace-nowrap flex items-center gap-2 ${
                activeTab === tab.key
                  ? 'text-white border-white'
                  : 'text-white/40 border-transparent hover:text-white/70'
              }`}
            >
              {tab.label}
              <span className="text-[11px] text-white/30">{tab.count}</span>
            </button>
          ))}
        </div>

        {/* PENDING TAB */}
        {activeTab === 'pending' && (
          <div className="space-y-3">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search requests by name or ID type..."
                  value={pendingSearch}
                  onChange={(e) => setPendingSearch(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-white/10 rounded-full pl-9 pr-4 py-2.5 text-white text-sm outline-none focus:border-white/30 placeholder-white/30"
                />
              </div>
            </div>

            {/* BULK ACTIONS BAR */}
            {filteredPending.length > 0 && (
              <div className="flex items-center justify-between bg-[#0a0a0a] border border-white/10 rounded-2xl px-4 py-3">
                <label className="flex items-center gap-2 text-xs text-white/70 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filteredPending.length > 0 && filteredPending.every(r => selectedIds.has(r.id))}
                    onChange={() => toggleSelectAll(filteredPending.map(r => r.id))}
                    className="accent-white w-4 h-4"
                  />
                  Select All ({filteredPending.length})
                </label>
                {selectedIds.size > 0 && (
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-white/40">{selectedIds.size} selected</span>
                    <button
                      onClick={handleBulkApprove}
                      disabled={bulkProcessing}
                      className="bg-white text-black px-3.5 py-1.5 rounded-full text-[11px] font-semibold hover:bg-white/90 transition disabled:opacity-40"
                    >
                      {bulkProcessing ? '...' : 'Approve All'}
                    </button>
                    <button
                      onClick={handleBulkReject}
                      disabled={bulkProcessing}
                      className="border border-red-500/30 text-red-400 px-3.5 py-1.5 rounded-full text-[11px] font-semibold hover:bg-red-500/10 transition disabled:opacity-40"
                    >
                      Reject All
                    </button>
                  </div>
                )}
              </div>
            )}

            {filteredPending.length === 0 ? (
              <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-12 text-center">
                <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-3">
                  <svg className="w-5 h-5 text-white/40" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="text-white/70 text-sm font-medium">All caught up</p>
                <p className="text-white/30 text-xs mt-1">{pendingSearch ? 'No requests match your search.' : 'No pending verification requests.'}</p>
              </div>
            ) : filteredPending.map(req => {
              const workerRows = getWorkersByUserId(req.user_id);
              const avatar = getAvatarForUser(req.user_id);
              const isSelected = selectedIds.has(req.id);
              return (
                <div key={req.id} className={`bg-[#0a0a0a] border rounded-2xl p-4 transition-all group ${isSelected ? 'border-white/40' : 'border-white/10 hover:border-white/20'}`}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(req.id)}
                        className="accent-white w-4 h-4 shrink-0"
                      />
                      {avatar ? (
                        <img src={avatar} alt="avatar" className="w-11 h-11 rounded-full object-cover border border-white/10 shrink-0" />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                          <span className="text-white/70 font-medium text-sm">{(req.full_name?.[0] || '?').toUpperCase()}</span>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-semibold text-sm truncate">{req.full_name}</p>
                        <p className="text-white/40 text-[11px] truncate mt-0.5">
                          {req.id_type} · {workerRows.length} post{workerRows.length !== 1 ? 's' : ''} · {formatRelative(req.created_at)}
                        </p>
                      </div>
                    </div>
                    <button onClick={() => openRequestDetail(req)} className="bg-white text-black px-4 py-2 rounded-full text-xs font-semibold hover:bg-white/90 transition shrink-0">
                      Review
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* VERIFIED TAB */}
        {activeTab === 'verified' && (
          <div className="space-y-3">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search verified workers..."
                  value={verifiedFilter}
                  onChange={(e) => setVerifiedFilter(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-white/10 rounded-full pl-9 pr-4 py-2.5 text-white text-sm outline-none focus:border-white/30 placeholder-white/30"
                />
              </div>
              <select
                value={verifiedSort}
                onChange={(e) => setVerifiedSort(e.target.value as any)}
                className="bg-[#0a0a0a] border border-white/10 rounded-full px-4 py-2.5 text-white text-xs outline-none focus:border-white/30"
              >
                <option value="recent">Recent</option>
                <option value="name">Name A–Z</option>
              </select>
            </div>

            {verifiedWorkers.length === 0 ? (
              <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-12 text-center">
                <p className="text-white/70 text-sm font-medium">No verified workers</p>
                <p className="text-white/30 text-xs mt-1">{verifiedFilter ? 'No matches for your search.' : 'Approve a request to see it here.'}</p>
              </div>
            ) : verifiedWorkers.map(w => {
              const avatar = w.avatar_url || getAvatarForUser(w.user_id);
              const badgeRole = getBadgeRoleForUser(w.user_id);
              return (
                <div key={w.id} className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    {avatar ? (
                      <img src={avatar} alt="avatar" className="w-10 h-10 rounded-full object-cover border border-white/10 shrink-0" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                        <span className="text-white/70 font-medium text-sm">{(w.name?.[0] || '?').toUpperCase()}</span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-semibold text-sm flex items-center truncate">
                        {w.name}
                        <Badge role={badgeRole} size={14} />
                      </p>
                      <p className="text-white/40 text-[11px] truncate mt-0.5">{w.username} · {w.skill}</p>
                    </div>
                  </div>
                  <button onClick={() => handleRevoke(w)} className="text-white/40 hover:text-red-400 text-[11px] font-medium px-3 py-1.5 rounded-full border border-white/10 hover:border-red-500/30 transition shrink-0">
                    Revoke
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* ADMINS TAB */}
        {activeTab === 'admins' && userRole === 'super_admin' && (
          <div className="space-y-6">
            <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <h2 className="text-white font-semibold text-sm">Grant Verified Badge</h2>
                <span className="text-[9px] bg-yellow-400/10 text-yellow-400 px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider border border-yellow-400/20">Super Admin</span>
              </div>
              <p className="text-white/40 text-xs mb-4">Bypass request flow. Select a worker or paste UUID.</p>
              <input type="text" placeholder="Search worker by name, username, or skill..." value={grantSearch} onChange={(e) => setGrantSearch(e.target.value)} className="w-full bg-black border border-white/10 rounded-xl p-3 text-white text-xs outline-none focus:border-white/30 mb-2" />
              <div className="max-h-[200px] overflow-y-auto bg-black border border-white/10 rounded-xl mb-3 hide-scrollbar">
                {filteredGrantUsers.length === 0 ? (
                  <p className="text-white/30 text-xs p-4 text-center">{grantSearch.trim() ? 'No workers match.' : 'No workers found.'}</p>
                ) : filteredGrantUsers.map(({ user, worker, user_id }) => {
                  const alreadyVerified = worker?.is_verified;
                  const avatar = worker?.avatar_url || getAvatarForUser(user_id);
                  return (
                    <button key={user_id} onClick={() => setGrantUserId(user_id)} className={`w-full flex items-center gap-3 p-3 hover:bg-white/5 transition border-b border-white/5 last:border-b-0 text-left ${grantUserId === user_id ? 'bg-white/5' : ''}`}>
                      {avatar ? (
                        <img src={avatar} alt="avatar" className="w-8 h-8 rounded-full object-cover border border-white/10 shrink-0" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[11px] font-medium shrink-0">{(worker?.name?.[0] || '?').toUpperCase()}</div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-xs font-medium truncate">{worker?.name || `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || 'Unknown'}</p>
                        <p className="text-white/40 text-[10px] truncate mt-0.5">{worker?.username} · {worker?.skill}</p>
                      </div>
                      {alreadyVerified && <span className="text-[9px] text-white/40 px-2 py-0.5 rounded-full border border-white/10">Verified</span>}
                      {grantUserId === user_id && <span className="text-white text-sm">✓</span>}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <input type="text" placeholder="Or paste user UUID..." value={grantUserId} onChange={(e) => setGrantUserId(e.target.value)} className="flex-1 bg-black border border-white/10 rounded-xl p-3 text-white text-xs outline-none focus:border-white/30" />
                <button onClick={handleDirectGrant} disabled={isGranting || !grantUserId.trim()} className="bg-white text-black px-5 py-3 rounded-xl text-xs font-semibold hover:bg-white/90 transition disabled:opacity-40 shrink-0">
                  {isGranting ? 'Granting...' : 'Grant'}
                </button>
              </div>
            </div>

            <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-5">
              <h2 className="text-white font-semibold text-sm mb-3">Add Admin</h2>
              <div className="flex gap-2">
                <input type="text" placeholder="User ID (UUID)" value={newAdminUserId} onChange={e => setNewAdminUserId(e.target.value)} className="flex-1 bg-black border border-white/10 rounded-xl p-3 text-white text-xs outline-none focus:border-white/30" />
                <button onClick={handleAddAdmin} className="bg-white text-black px-5 py-3 rounded-xl text-xs font-semibold hover:bg-white/90 transition">Add</button>
              </div>
              <p className="text-white/30 text-[10px] mt-2.5">Find user ID in Supabase Auth. New admin is auto-verified.</p>
            </div>

            <div className="space-y-3">
              <h3 className="text-white/40 text-[10px] uppercase font-semibold tracking-wider px-1">Current Admins</h3>
              {admins.map(a => {
                const avatar = getAvatarForUser(a.id);
                const hasPassword = !!a.admin_password_hash;
                const badgeRole = getBadgeRoleForUser(a.id);
                return (
                  <div key={a.id} className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-4 space-y-3">
                    <div className="flex justify-between items-center gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {avatar ? (
                          <img src={avatar} alt="avatar" className="w-9 h-9 rounded-full object-cover border border-white/10" />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[11px] font-medium">{(a.first_name?.[0] || '?').toUpperCase()}</div>
                        )}
                        <div className="min-w-0">
                          <p className="text-white font-semibold text-xs flex items-center">
                            {a.first_name} {a.last_name}
                            <Badge role={badgeRole} size={13} />
                          </p>
                          <p className="text-white/40 text-[10px] capitalize flex items-center gap-2 mt-0.5">
                            {a.role.replace('_', ' ')}
                            <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium ${hasPassword ? 'text-green-400 border border-green-400/30 bg-green-400/5' : 'text-white/40 border border-white/10'}`}>
                              {hasPassword ? 'password set' : 'no password'}
                            </span>
                          </p>
                        </div>
                      </div>
                      {a.role === 'admin' && (
                        <button onClick={() => handleRemoveAdmin(a.id)} className="text-white/40 hover:text-red-400 text-[10px] font-medium px-3 py-1.5 rounded-full border border-white/10 hover:border-red-500/30 transition shrink-0">Remove</button>
                      )}
                    </div>

                    <div>
                      {passwordForUserId === a.id ? (
                        <div className="flex gap-2">
                          <input type="text" placeholder="New password (min 6)" value={newAdminPassword} onChange={(e) => setNewAdminPassword(e.target.value)} className="flex-1 bg-black border border-white/10 rounded-xl p-2.5 text-white text-[11px] outline-none focus:border-white/30" autoFocus />
                          <button onClick={() => handleSetAdminPassword(a.id)} disabled={isSettingPassword} className="bg-white text-black px-4 py-2.5 rounded-xl text-[11px] font-semibold hover:bg-white/90 transition disabled:opacity-40">{isSettingPassword ? 'Saving...' : 'Save'}</button>
                          <button onClick={() => { setPasswordForUserId(null); setNewAdminPassword(''); }} className="border border-white/10 text-white/50 px-3 py-2.5 rounded-xl text-[11px] hover:bg-white/5 transition">Cancel</button>
                        </div>
                      ) : (
                        <button onClick={() => { setPasswordForUserId(a.id); setNewAdminPassword(''); }} className="w-full border border-white/10 text-white/60 px-3 py-2 rounded-xl text-[11px] hover:bg-white/5 hover:text-white transition">
                          {hasPassword ? 'Change' : 'Set'} password
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* AUDIT TAB */}
        {activeTab === 'audit' && (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search audit logs by actor or notes..."
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-white/10 rounded-full pl-9 pr-4 py-2.5 text-white text-sm outline-none focus:border-white/30 placeholder-white/30"
                />
              </div>
              <select
                value={auditFilter}
                onChange={(e) => setAuditFilter(e.target.value as AuditFilter)}
                className="bg-[#0a0a0a] border border-white/10 rounded-full px-4 py-2.5 text-white text-xs outline-none focus:border-white/30"
              >
                <option value="all">All actions</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="revoked">Revoked</option>
                <option value="direct_grant">Direct Grant</option>
                <option value="admin_added">Admin Added</option>
                <option value="admin_removed">Admin Removed</option>
                <option value="admin_password_set">Password Set</option>
              </select>
            </div>

            <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl divide-y divide-white/5 overflow-hidden">
              {visibleAuditLogs.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="text-white/70 text-sm font-medium">No audit logs</p>
                  <p className="text-white/30 text-xs mt-1">Try changing filters.</p>
                </div>
              ) : visibleAuditLogs.map(log => {
                const actor = getUserById(log.actor_id);
                const actorFullName = actor ? `${actor.first_name || ''} ${actor.last_name || ''}`.trim() || log.actor_id : log.actor_id;
                const actorBadgeRole = log.actor_id ? getBadgeRoleForUser(log.actor_id) : 'worker';
                const actorLabel = actorBadgeRole === 'super_admin' ? 'Super Admin' : actorBadgeRole === 'admin' ? 'Admin' : 'Worker';
                const actionColors: Record<string, string> = {
                  approved: 'text-green-400 bg-green-400/10 border-green-400/20',
                  rejected: 'text-red-400 bg-red-400/10 border-red-400/20',
                  revoked: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
                  direct_grant: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
                  admin_added: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
                  admin_removed: 'text-white/50 bg-white/5 border-white/10',
                  admin_password_set: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
                };
                const pillClass = actionColors[log.action] || 'text-white/50 bg-white/5 border-white/10';
                return (
                  <div key={log.id} className="p-4 text-[11px] flex items-center gap-3 flex-wrap hover:bg-white/[0.02] transition">
                    <span className="text-white/30 font-mono text-[10px]">{new Date(log.created_at).toLocaleString()}</span>
                    <span className={`font-semibold px-2 py-0.5 rounded-full border text-[10px] ${pillClass}`}>{log.action.replace(/_/g, ' ')}</span>
                    <span className="text-white/40">{actorLabel}: <span className="text-white/70">{actorFullName}</span></span>
                    {log.notes && <span className="text-white/30">· {log.notes}</span>}
                  </div>
                );
              })}
            </div>

            {filteredAuditLogs.length > auditLimit && (
              <div className="text-center pt-2">
                <button
                  onClick={() => setAuditLimit(l => l + 50)}
                  className="border border-white/10 text-white/60 px-5 py-2 rounded-full text-xs font-medium hover:bg-white/5 hover:text-white transition"
                >
                  Load More ({filteredAuditLogs.length - auditLimit} remaining)
                </button>
              </div>
            )}
          </div>
        )}

        {/* REQUEST DETAIL MODAL */}
        {selectedRequest && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#0a0a0a] w-full max-w-2xl rounded-3xl border border-white/10 shadow-2xl max-h-[92vh] overflow-y-auto p-6 hide-scrollbar">
              <div className="flex justify-between items-center mb-5 sticky top-0 bg-[#0a0a0a] pb-3 -mt-1">
                <div>
                  <h2 className="text-white font-semibold text-lg tracking-tight">Review Verification Request</h2>
                  <p className="text-white/40 text-[10px] mt-0.5">Shortcuts: A = Approve · R = Reject · Esc = Close</p>
                </div>
                <button onClick={() => setSelectedRequest(null)} className="text-white/40 hover:text-white w-8 h-8 rounded-full hover:bg-white/5 flex items-center justify-center transition">✕</button>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="bg-black border border-white/10 rounded-xl p-3">
                  <p className="text-white/40 text-[10px] uppercase tracking-wider mb-1">Full Name</p>
                  <p className="text-white text-sm font-medium">{selectedRequest.full_name}</p>
                </div>
                <div className="bg-black border border-white/10 rounded-xl p-3">
                  <p className="text-white/40 text-[10px] uppercase tracking-wider mb-1">ID Type</p>
                  <p className="text-white text-sm font-medium">{selectedRequest.id_type}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
                {signedUrls.id_front && (
                  <div>
                    <p className="text-white/40 text-[10px] uppercase tracking-wider mb-1.5">ID Front</p>
                    <img src={signedUrls.id_front} className="w-full h-32 object-cover rounded-xl border border-white/10 cursor-pointer hover:opacity-90 transition" onClick={() => setPreviewImage(signedUrls.id_front || null)} />
                  </div>
                )}
                {signedUrls.id_back && (
                  <div>
                    <p className="text-white/40 text-[10px] uppercase tracking-wider mb-1.5">ID Back</p>
                    <img src={signedUrls.id_back} className="w-full h-32 object-cover rounded-xl border border-white/10 cursor-pointer hover:opacity-90 transition" onClick={() => setPreviewImage(signedUrls.id_back || null)} />
                  </div>
                )}
                {signedUrls.selfie && (
                  <div>
                    <p className="text-white/40 text-[10px] uppercase tracking-wider mb-1.5">Selfie with ID</p>
                    <img src={signedUrls.selfie} className="w-full h-32 object-cover rounded-xl border border-white/10 cursor-pointer hover:opacity-90 transition" onClick={() => setPreviewImage(signedUrls.selfie || null)} />
                  </div>
                )}
              </div>

              <div className="mb-5">
                <p className="text-white/40 text-[10px] uppercase tracking-wider mb-2">Worker Posts</p>
                <div className="flex gap-2 flex-wrap">
                  {getWorkersByUserId(selectedRequest.user_id).map(w => (
                    <button key={w.id} onClick={() => setPreviewVideo(w)} className="relative w-20 h-28 rounded-xl border border-white/10 overflow-hidden hover:border-white/40 transition group">
                      <video src={w.video_url} className="w-full h-full object-cover" muted />
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 flex items-center justify-center transition">
                        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-5">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-white/40 text-[10px] uppercase tracking-wider">Checklist</p>
                  <span className="text-[10px] text-white/50 font-medium">{checklistDone}/8 completed</span>
                </div>
                <div className="bg-black border border-white/10 rounded-xl p-3 space-y-1">
                  {checklistItems.map((item, idx) => (
                    <label key={idx} className="flex items-center gap-2.5 text-xs text-white/70 cursor-pointer hover:text-white transition py-1">
                      <input
                        type="checkbox"
                        checked={!!checklist[item]}
                        onChange={e => setChecklist({ ...checklist, [item]: e.target.checked })}
                        className="accent-white w-4 h-4"
                      />
                      {item}
                    </label>
                  ))}
                </div>
              </div>

              <div className="mb-5">
                <p className="text-white/40 text-[10px] uppercase tracking-wider mb-1.5">Admin Notes</p>
                <div className="flex gap-2 mb-2 overflow-x-auto hide-scrollbar pb-1">
                  {NOTES_TEMPLATES.map(tpl => (
                    <button
                      key={tpl}
                      onClick={() => setAdminNotes(prev => prev ? `${prev} ${tpl}` : tpl)}
                      className="text-[10px] px-2.5 py-1 rounded-full border border-white/10 text-white/60 hover:bg-white/5 hover:text-white transition whitespace-nowrap"
                    >
                      + {tpl}
                    </button>
                  ))}
                </div>
                <textarea value={adminNotes} onChange={e => setAdminNotes(e.target.value)} rows={2} placeholder="Optional notes..." className="w-full bg-black border border-white/10 rounded-xl p-3 text-white text-xs outline-none focus:border-white/30 resize-none placeholder-white/30" />
              </div>

              <div className="mb-5">
                <p className="text-white/40 text-[10px] uppercase tracking-wider mb-1.5">Rejection Reason</p>
                <select value={rejectionReason} onChange={e => setRejectionReason(e.target.value)} className="w-full bg-black border border-white/10 rounded-xl p-3 text-white text-xs outline-none mb-2 focus:border-white/30">
                  <option value="">Select reason...</option>
                  <option value="Invalid ID">Invalid ID</option>
                  <option value="Expired ID">Expired ID</option>
                  <option value="Selfie does not match ID">Selfie does not match ID</option>
                  <option value="Name does not match ID">Name does not match ID</option>
                  <option value="Video is AI-generated">Video is AI-generated</option>
                  <option value="No posts">No posts</option>
                  <option value="other">Other</option>
                </select>
                <textarea
                  value={rejectionText}
                  onChange={e => setRejectionText(e.target.value)}
                  placeholder="Additional context (optional)..."
                  rows={2}
                  className="w-full bg-black border border-white/10 rounded-xl p-3 text-white text-xs outline-none focus:border-white/30 resize-none placeholder-white/30"
                />
              </div>

              <div className="flex gap-2 sticky bottom-0 bg-[#0a0a0a] pt-3 -mb-1">
                <button onClick={handleApprove} disabled={isProcessing} className="flex-1 bg-white text-black font-semibold py-3 rounded-xl text-xs hover:bg-white/90 transition disabled:opacity-50 flex items-center justify-center gap-2">
                  {isProcessing ? <><div className="w-3.5 h-3.5 border-2 border-black/30 border-t-black rounded-full animate-spin" />Processing...</> : 'Approve (A)'}
                </button>
                <button onClick={handleReject} disabled={isProcessing} className="flex-1 border border-white/15 text-white/70 font-semibold py-3 rounded-xl text-xs hover:bg-white/5 transition disabled:opacity-50">
                  Reject (R)
                </button>
              </div>
            </div>
          </div>
        )}

        {previewImage && (
          <div className="fixed inset-0 bg-black/95 z-[60] flex items-center justify-center p-4" onClick={() => setPreviewImage(null)}>
            <button onClick={() => setPreviewImage(null)} className="absolute top-6 right-6 text-white bg-white/10 rounded-full w-10 h-10 hover:bg-white/20 flex items-center justify-center transition">✕</button>
            <img src={previewImage} className="max-w-full max-h-full object-contain rounded-2xl" onClick={(e) => e.stopPropagation()} />
          </div>
        )}

        {previewVideo && (
          <div className="fixed inset-0 bg-black/95 z-[60] flex items-center justify-center p-4" onClick={() => setPreviewVideo(null)}>
            <button onClick={() => setPreviewVideo(null)} className="absolute top-6 right-6 text-white bg-white/10 rounded-full w-10 h-10 hover:bg-white/20 flex items-center justify-center transition">✕</button>
            <div className="max-w-[400px] w-full" onClick={(e) => e.stopPropagation()}>
              <video src={previewVideo.video_url} controls autoPlay className="w-full rounded-2xl" />
              <div className="mt-4 text-center">
                <p className="text-white font-semibold text-sm">{previewVideo.name}</p>
                <p className="text-white/40 text-xs mt-0.5">{previewVideo.skill} · {previewVideo.price_range}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* TOASTS */}
      <div className="fixed bottom-6 right-6 z-[200] flex flex-col gap-2 items-end">
        {toasts.map(t => {
          const colors = {
            success: 'bg-green-500/10 border-green-500/30 text-green-300',
            error: 'bg-red-500/10 border-red-500/30 text-red-300',
            info: 'bg-white/10 border-white/20 text-white',
          };
          return (
            <div key={t.id} className={`px-4 py-2.5 rounded-xl border backdrop-blur-xl text-xs font-medium shadow-2xl animate-[slideIn_0.2s_ease-out] ${colors[t.type]}`}>
              {t.message}
            </div>
          );
        })}
      </div>

      {/* CUSTOM CONFIRM DIALOG */}
      {confirmState.open && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-[250] flex items-center justify-center p-4">
          <div className="bg-[#0a0a0a] w-full max-w-[380px] rounded-2xl border border-white/10 shadow-2xl p-6">
            <h3 className="text-white font-semibold text-base mb-2">{confirmState.title}</h3>
            <p className="text-white/50 text-xs leading-relaxed mb-5">{confirmState.message}</p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmState({ open: false, title: '', message: '' })}
                className="flex-1 border border-white/15 text-white/70 font-semibold py-2.5 rounded-xl text-xs hover:bg-white/5 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => confirmState.onConfirm?.()}
                className={`flex-1 font-semibold py-2.5 rounded-xl text-xs transition ${
                  confirmState.destructive
                    ? 'bg-red-500 text-white hover:bg-red-400'
                    : 'bg-white text-black hover:bg-white/90'
                }`}
              >
                {confirmState.confirmLabel || 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}