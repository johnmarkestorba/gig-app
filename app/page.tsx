'use client';

import React, { useState, useEffect, useRef } from 'react';
import { supabase } from './supabase';

export default function Home() {
  const [session, setSession] = useState<any>(null);
  const [isSignUp, setIsSignUp] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [location, setLocation] = useState('');
  const [mobile, setMobile] = useState('');
  const [role, setRole] = useState('client');

  // Inline error + custom feedback modal (replaces toast)
  const [inlineError, setInlineError] = useState('');
  const [feedbackModal, setFeedbackModal] = useState<{ title: string; message: string; type?: 'success' | 'error' | 'info' } | null>(null);
  const showFeedback = (title: string, message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setFeedbackModal({ title, message, type });
  };

  const [activeTab, setActiveTab] = useState('feed');
  const [feedSubTab, setFeedSubTab] = useState<'foryou' | 'available' | 'search'>('foryou');
  const [availableCategory, setAvailableCategory] = useState('All');
  const [availableSearch, setAvailableSearch] = useState('');
  const [availableSort, setAvailableSort] = useState<'recent' | 'rating' | 'price'>('recent');
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return localStorage.getItem('gig_pref_sound') !== 'true';
  });
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isEditInfoOpen, setIsEditInfoOpen] = useState(false);
  const [isAvatarPreviewOpen, setIsAvatarPreviewOpen] = useState(false);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [isChangeEmailOpen, setIsChangeEmailOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isFaqOpen, setIsFaqOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ newPassword: '', confirmPassword: '' });
  const [emailForm, setEmailForm] = useState({ newEmail: '' });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [isUpdatingEmail, setIsUpdatingEmail] = useState(false);

  const [prefSoundOn, setPrefSoundOn] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('gig_pref_sound') === 'true';
  });
  const [prefAutoplay, setPrefAutoplay] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return localStorage.getItem('gig_pref_autoplay') !== 'false';
  });
  const [prefNotifyLikes, setPrefNotifyLikes] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return localStorage.getItem('gig_pref_notify_likes') !== 'false';
  });
  const [prefNotifyComments, setPrefNotifyComments] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return localStorage.getItem('gig_pref_notify_comments') !== 'false';
  });
  const [prefNotifyBookings, setPrefNotifyBookings] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return localStorage.getItem('gig_pref_notify_bookings') !== 'false';
  });
  const [prefNotifyReviews, setPrefNotifyReviews] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return localStorage.getItem('gig_pref_notify_reviews') !== 'false';
  });

  const [quickReaction, setQuickReaction] = useState<string>(() => {
    if (typeof window === 'undefined') return '❤️';
    return localStorage.getItem('gig_quick_reaction') || '❤️';
  });

  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [selectedBookingForReview, setSelectedBookingForReview] = useState<any>(null);
  const [reviewForm, setReviewForm] = useState({
    rating_quality: 0,
    rating_punctuality: 0,
    rating_communication: 0,
    like_or_dislike: 'like' as 'like' | 'dislike',
    written_text: ''
  });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [isPublicProfileOpen, setIsPublicProfileOpen] = useState(false);
  const [publicProfileWorker, setPublicProfileWorker] = useState<any>(null);

  const [fullscreenWorker, setFullscreenWorker] = useState<any>(null);
  const [manageWorker, setManageWorker] = useState<any>(null);
  const [manageCaption, setManageCaption] = useState('');
  const [managePrice, setManagePrice] = useState('');
  const [manageLocation, setManageLocation] = useState('');
  const [isManagingSaving, setIsManagingSaving] = useState(false);

  const [isClientInfoOpen, setIsClientInfoOpen] = useState(false);
  const [clientInfoUser, setClientInfoUser] = useState<any>(null);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeChatUser, setActiveChatUser] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [chatList, setChatList] = useState<any[]>([]);
  const [chatSearch, setChatSearch] = useState('');
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const [unreadBySender, setUnreadBySender] = useState<Record<string, number>>({});
  const [lastMessageByUser, setLastMessageByUser] = useState<Record<string, any>>({});
  const [lastActiveByUser, setLastActiveByUser] = useState<Record<string, string>>({});

  const [isEmojiOpen, setIsEmojiOpen] = useState(false);

  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imagePreviewFile, setImagePreviewFile] = useState<File | null>(null);
  const [imageCaption, setImageCaption] = useState('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const [replyToMessage, setReplyToMessage] = useState<any>(null);
  const [longPressMessage, setLongPressMessage] = useState<any>(null);
  const [longPressPosition, setLongPressPosition] = useState({ x: 0, y: 0 });
  const [isReactionPickerOpen, setIsReactionPickerOpen] = useState(false);
  const [reactionTargetMsgId, setReactionTargetMsgId] = useState<any>(null);
  const [reactionsPopupMsg, setReactionsPopupMsg] = useState<any>(null);

  const [isMediaGalleryOpen, setIsMediaGalleryOpen] = useState(false);
  const [mediaPreviewUrl, setMediaPreviewUrl] = useState<string | null>(null);

  const lastTapRef = useRef<{ id: any; time: number } | null>(null);

  const [typingUsers, setTypingUsers] = useState<Record<string, boolean>>({});
  const typingChannelRef = useRef<any>(null);
  const typingTimeoutRef = useRef<any>(null);

  const [isChatSettingsOpen, setIsChatSettingsOpen] = useState(false);
  const [chatSettings, setChatSettings] = useState<any>(null);
  const [nicknameInput, setNicknameInput] = useState('');
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const globalChannelRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const longPressTimerRef = useRef<any>(null);

  const [workers, setWorkers] = useState<any[]>([]);
  const [myWorkers, setMyWorkers] = useState<any[]>([]);
  const [availableUserIds, setAvailableUserIds] = useState<string[]>([]);
  const [likesList, setLikesList] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [profileMap, setProfileMap] = useState<Record<string, string>>({});
  const [userRoleMap, setUserRoleMap] = useState<Record<string, string>>({});
  const [dataLoading, setDataLoading] = useState(true);

  const [selectedWorker, setSelectedWorker] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [bookingForm, setBookingForm] = useState({ date: '', location: '', budget: '', paymentMethod: 'GCash' });
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadSkill, setUploadSkill] = useState('Musician');
  const [uploadCaption, setUploadCaption] = useState('');
  const [uploadPrice, setUploadPrice] = useState('');
  const [uploadLocation, setUploadLocation] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [newAvatar, setNewAvatar] = useState<File | null>(null);
  const [isUpdatingInfo, setIsUpdatingInfo] = useState(false);

  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editRole, setEditRole] = useState('client');

  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [commentsWorker, setCommentsWorker] = useState<any>(null);
  const [commentsList, setCommentsList] = useState<any[]>([]);
  const [commentInput, setCommentInput] = useState('');
  const [replyingToComment, setReplyingToComment] = useState<any>(null);
  const [isPostingComment, setIsPostingComment] = useState(false);
  const [commentsCounts, setCommentsCounts] = useState<Record<number, number>>({});
  const [commentsFetchKey, setCommentsFetchKey] = useState(0);

  const videoRefs = useRef<Record<number, HTMLVideoElement | null>>({});
  const messageInputRef = useRef<HTMLInputElement>(null);

  const [userRole, setUserRole] = useState<string>('');
  const [myVerificationRequest, setMyVerificationRequest] = useState<any>(null);
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
  const [verificationForm, setVerificationForm] = useState({
    idType: 'PhilSys / National ID',
    fullName: '',
    idFrontFile: null as File | null,
    idBackFile: null as File | null,
    selfieFile: null as File | null,
    consent: false,
  });
  const [isSubmittingVerification, setIsSubmittingVerification] = useState(false);
  const [verificationMail, setVerificationMail] = useState<any>(null);
  const [isGuidelinesOpen, setIsGuidelinesOpen] = useState(false);

  const SKILL_CATEGORIES = ['Musician', 'Singer', 'Dancer', 'Guitarist', 'DJ', 'Host', 'IT', 'Photographer', 'Videographer', 'Artist', 'Other'];

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const video = entry.target as HTMLVideoElement;
        if (entry.isIntersecting) {
          if (!video.dataset.hovered) video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    }, { threshold: 0.5 });

    const videos = document.querySelectorAll('video[data-autoplay]');
    videos.forEach(v => observer.observe(v));
    return () => observer.disconnect();
  }, [workers, feedSubTab, activeTab]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    if (activeTab !== 'feed' || feedSubTab !== 'foryou') return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const video = entry.target as HTMLVideoElement;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
          if (prefAutoplay) {
            video.muted = isMuted;
            video.play().catch(() => {});
          }
        } else {
          video.pause();
          try { video.currentTime = 0; } catch (e) {}
        }
      });
    }, { threshold: [0, 0.5, 1] });

    const feedVideos = Object.values(videoRefs.current).filter(Boolean) as HTMLVideoElement[];
    feedVideos.forEach(v => observer.observe(v));
    return () => observer.disconnect();
  }, [workers, activeTab, feedSubTab, isMuted, prefAutoplay]);

  useEffect(() => {
    if (activeTab !== 'feed' || feedSubTab !== 'foryou') return;
    if (!prefAutoplay) {
      Object.values(videoRefs.current).forEach((v) => { if (v) v.pause(); });
    }
  }, [prefAutoplay, activeTab, feedSubTab, workers]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  const currentRole = userRole || session?.user?.user_metadata?.role || 'client';
  const userFirstName = session?.user?.user_metadata?.first_name || '';
  const userLastName = session?.user?.user_metadata?.last_name || '';
  const userLocation = session?.user?.user_metadata?.location || '';
  const userFullName = `${userFirstName} ${userLastName}`.trim() || session?.user?.email || 'User';
  const userUsernameHandle = `@${session?.user?.email?.split('@')[0] || 'user'}`;

  const isSuperAdmin = currentRole === 'super_admin';
  const canUploadVideo = currentRole === 'worker' || isSuperAdmin;
  const canBook = currentRole === 'client' || isSuperAdmin;
  const canToggleAvailable = currentRole === 'worker' || isSuperAdmin;
  const canRequestVerification = currentRole === 'worker' || isSuperAdmin;
  const canChangeRole = currentRole === 'client' || currentRole === 'worker';

  useEffect(() => {
    Object.values(videoRefs.current).forEach((el) => {
      if (!el) return;
      el.muted = isMuted;
      el.volume = 1;
    });
  }, [isMuted, workers, activeTab, feedSubTab]);

  const fetchData = async () => {
    const userId = session?.user?.id;
    if (!userId) return;
    setDataLoading(true);

    const { data: userRow } = await supabase.from('users').select('role').eq('id', userId).maybeSingle();
    if (userRow) setUserRole(userRow.role);

    const { data: vReq } = await supabase
      .from('verification_requests').select('*').eq('user_id', userId)
      .order('id', { ascending: false }).limit(1).maybeSingle();
    setMyVerificationRequest(vReq || null);

    const { data: profileData } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    if (profileData) setProfile(profileData);
    else setProfile({ id: userId, avatar_url: '', available_now: false });

    const { data: allProfilesData } = await supabase.from('profiles').select('*');
    const pMap: Record<string, string> = {};
    const availIds: string[] = [];
    if (allProfilesData) {
      allProfilesData.forEach((p: any) => {
        if (p.id && p.avatar_url) pMap[p.id] = p.avatar_url;
        if (p.id && p.available_now) availIds.push(p.id);
      });
      setProfileMap(pMap);
      setAvailableUserIds(availIds);
    }

    const { data: allUsersData } = await supabase.from('users').select('id, role');
    if (allUsersData && allUsersData.length > 0) {
      const rMap: Record<string, string> = {};
      allUsersData.forEach((u: any) => { rMap[u.id] = u.role; });
      setUserRoleMap(rMap);
    } else {
      const ownRole = userRow?.role || session?.user?.user_metadata?.role || 'client';
      setUserRoleMap({ [userId]: ownRole });
    }

    const { data: workersData } = await supabase.from('workers').select('*').order('id', { ascending: false });

    const verifiedSet = new Set<string>();
    if (workersData) {
      workersData.forEach((w: any) => {
        if (w.is_verified && w.user_id) verifiedSet.add(w.user_id);
      });
    }

    if (workersData) {
      const workersWithAvatars = workersData.map((w: any) => ({
        ...w,
        likes_count: Number(w.likes_count) || 0,
        available_now: availIds.includes(w.user_id),
        avatar_url: w.avatar_url || pMap[w.user_id] || '',
        caption: w.caption || '',
        is_verified: verifiedSet.has(w.user_id) || !!w.is_verified,
      }));
      setWorkers(workersWithAvatars);

      const { data: allComments } = await supabase.from('comments').select('worker_id');
      if (allComments) {
        const counts: Record<number, number> = {};
        allComments.forEach((c: any) => { counts[c.worker_id] = (counts[c.worker_id] || 0) + 1; });
        setCommentsCounts(counts);
      }
    }

    const { data: likesData } = await supabase.from('likes').select('*');
    if (likesData) setLikesList(likesData);

    const { data: myWorkersData } = await supabase.from('workers').select('*').eq('user_id', userId);
    if (myWorkersData) {
      const myVerified = verifiedSet.has(userId);
      setMyWorkers(myWorkersData.map((w: any) => ({
        ...w,
        likes_count: Number(w.likes_count) || 0,
        caption: w.caption || '',
        is_verified: myVerified || !!w.is_verified,
        avatar_url: w.avatar_url || profileData?.avatar_url || pMap[userId] || '',
      })));
    }

    const { data: bookingsData } = await supabase
      .from('bookings').select('*')
      .or(`client_id.eq.${userId},user_id.eq.${userId}`)
      .order('id', { ascending: false });
    if (bookingsData) setBookings(bookingsData);

    const { data: notifsData } = await supabase
      .from('notifications').select('*').eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (notifsData) setNotifications(notifsData);

    const { data: reviewsData } = await supabase.from('reviews').select('*').order('id', { ascending: false });
    if (reviewsData) setReviews(reviewsData);

    const { data: myMessagesData } = await supabase
      .from('messages').select('*')
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order('id', { ascending: false });

    if (myMessagesData) {
      const bySender: Record<string, number> = {};
      const lastMsgMap: Record<string, any> = {};
      const lastActiveMap: Record<string, string> = {};
      let totalUnread = 0;
      const messageOtherIds = new Set<string>();

      myMessagesData.forEach((m: any) => {
        const otherId = m.sender_id === userId ? m.receiver_id : m.sender_id;
        if (otherId) messageOtherIds.add(otherId);
        if (m.receiver_id === userId && m.is_read === false && !(m.message || '').startsWith('__SYSTEM__:')) {
          bySender[m.sender_id] = (bySender[m.sender_id] || 0) + 1;
          totalUnread++;
        }
        if (otherId && !lastMsgMap[otherId]) lastMsgMap[otherId] = m;
        if (otherId && m.created_at) {
          if (!lastActiveMap[otherId] || new Date(m.created_at) > new Date(lastActiveMap[otherId])) {
            lastActiveMap[otherId] = m.created_at;
          }
        }
      });
      setUnreadBySender(bySender);
      setUnreadMessagesCount(totalUnread);
      setLastMessageByUser(lastMsgMap);
      setLastActiveByUser(lastActiveMap);

      const contactsMap: Record<string, any> = {};
      if (workersData) {
        workersData.forEach((w: any) => {
          if (w.user_id && w.user_id !== userId) {
            contactsMap[w.user_id] = {
              user_id: w.user_id, name: w.name,
              avatar_url: w.avatar_url || pMap[w.user_id] || '',
              skill: w.skill, role: 'worker', is_verified: verifiedSet.has(w.user_id) || !!w.is_verified,
            };
          }
        });
      }
      if (bookingsData) {
        bookingsData.forEach((b: any) => {
          if (b.client_id === userId && b.user_id && b.user_id !== userId) {
            if (!contactsMap[b.user_id]) {
              contactsMap[b.user_id] = { user_id: b.user_id, name: 'Worker', avatar_url: pMap[b.user_id] || '', skill: 'Worker', role: 'worker' };
            }
          }
          if (b.user_id === userId && b.client_id && b.client_id !== userId) {
            if (!contactsMap[b.client_id]) {
              contactsMap[b.client_id] = { user_id: b.client_id, name: b.client_name || 'Client', avatar_url: pMap[b.client_id] || '', skill: 'Client', role: 'client' };
            }
          }
        });
      }
      messageOtherIds.forEach((otherId) => {
        if (!contactsMap[otherId] && otherId !== userId) {
          const workerRow = (workersData || []).find((w: any) => w.user_id === otherId);
          const bookingRow = (bookingsData || []).find((b: any) => b.client_id === otherId || b.user_id === otherId);
          contactsMap[otherId] = {
            user_id: otherId,
            name: workerRow?.name || (bookingRow?.client_id === otherId ? bookingRow?.client_name : '') || 'User',
            avatar_url: pMap[otherId] || '',
            skill: workerRow?.skill || 'User',
            role: workerRow ? 'worker' : 'client',
            is_verified: workerRow ? (verifiedSet.has(otherId) || !!workerRow.is_verified) : false,
          };
        }
      });
      setChatList(Object.values(contactsMap));
    } else {
      setChatList([]);
      setUnreadBySender({});
      setUnreadMessagesCount(0);
      setLastMessageByUser({});
      setLastActiveByUser({});
    }

    setDataLoading(false);
  };

  useEffect(() => { if (session) fetchData(); }, [session]);

  useEffect(() => {
    if (!session?.user?.id) return;
    const myId = session.user.id;
    if (globalChannelRef.current) supabase.removeChannel(globalChannelRef.current);

    const channel = supabase.channel(`global_messages_${myId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, payload => {
        const newMsg: any = payload.new;
        const isMine = newMsg.sender_id === myId;
        const isToMe = newMsg.receiver_id === myId;
        const otherId = isMine ? newMsg.receiver_id : newMsg.sender_id;
        const isSystem = (newMsg.message || '').startsWith('__SYSTEM__:');

        if (otherId) {
          setLastMessageByUser(prev => ({ ...prev, [otherId]: newMsg }));
          setLastActiveByUser(prev => ({ ...prev, [otherId]: newMsg.created_at || new Date().toISOString() }));
        }

        if (activeChatUser) {
          const activeId = activeChatUser.user_id;
          if ((newMsg.sender_id === myId && newMsg.receiver_id === activeId) || (newMsg.sender_id === activeId && newMsg.receiver_id === myId)) {
            setMessages(prev => {
              if (prev.some(m => m.id === newMsg.id)) return prev;
              const filtered = isMine && newMsg.message
                ? prev.filter(m => !(m.id < 0 && m.message === newMsg.message && m.sender_id === myId))
                : prev;
              return [...filtered, newMsg];
            });
            if (isToMe) supabase.from('messages').update({ is_read: true }).eq('id', newMsg.id);
            return;
          }
        }

        if (isToMe && !isSystem) {
          setUnreadBySender(prev => ({ ...prev, [newMsg.sender_id]: (prev[newMsg.sender_id] || 0) + 1 }));
          setUnreadMessagesCount(prev => prev + 1);
        }
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'messages' }, payload => {
        const updated: any = payload.new;
        setMessages(prev => prev.map(m => m.id === updated.id ? { ...m, ...updated } : m));
        const otherId2 = updated.sender_id === myId ? updated.receiver_id : updated.sender_id;
        if (otherId2) {
          setLastMessageByUser(prev => prev[otherId2]?.id === updated.id ? { ...prev, [otherId2]: updated } : prev);
        }
      })
      .subscribe();

    globalChannelRef.current = channel;
    return () => { supabase.removeChannel(channel); globalChannelRef.current = null; };
  }, [session, activeChatUser, isChatOpen]);

  useEffect(() => {
    if (!activeChatUser || !session?.user?.id) return;
    const myId = session.user.id;
    const roomId = `typing_${[myId, activeChatUser.user_id].sort().join('_')}`;
    if (typingChannelRef.current) supabase.removeChannel(typingChannelRef.current);

    const channel = supabase.channel(roomId, { config: { presence: { key: myId } } });
    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const others: Record<string, boolean> = {};
        Object.keys(state).forEach((key) => {
          if (key !== myId) {
            const presences = state[key] as any[];
            if (presences && presences.some((p: any) => p.typing)) others[key] = true;
          }
        });
        setTypingUsers(others);
      })
      .subscribe(async (status) => { if (status === 'SUBSCRIBED') await channel.track({ typing: false }); });

    typingChannelRef.current = channel;
    return () => { supabase.removeChannel(channel); typingChannelRef.current = null; };
  }, [activeChatUser, session]);

  useEffect(() => {
    if (!activeChatUser || !session?.user?.id) return;
    const myId = session.user.id;
    const otherId = activeChatUser.user_id;

    const fetchMessages = async () => {
      const { data } = await supabase
        .from('messages').select('*')
        .or(`and(sender_id.eq.${myId},receiver_id.eq.${otherId}),and(sender_id.eq.${otherId},receiver_id.eq.${myId})`)
        .order('id', { ascending: true });
      if (data) setMessages(data);
      await supabase.from('messages').update({ is_read: true }).eq('receiver_id', myId).eq('sender_id', otherId).eq('is_read', false);
      setUnreadBySender(prev => { const copy = { ...prev }; delete copy[otherId]; return copy; });
    };

    const fetchSettings = async () => {
      const { data } = await supabase.from('chat_settings').select('*')
        .eq('user_id', myId).eq('other_user_id', otherId).maybeSingle();
      if (data) {
        setChatSettings(data); setNicknameInput(data.nickname || '');
      } else {
        setChatSettings(null); setNicknameInput('');
      }
    };

    fetchMessages();
    fetchSettings();
  }, [activeChatUser, session]);

  useEffect(() => {
    const total = Object.values(unreadBySender).reduce((sum, n) => sum + n, 0);
    setUnreadMessagesCount(total);
  }, [unreadBySender]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  useEffect(() => {
    if (workers.length === 0 || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const profileId = params.get('profile');
    if (!profileId) return;
    const found = workers.find(w => w.user_id === profileId);
    if (found) { setPublicProfileWorker(found); setIsPublicProfileOpen(true); }
  }, [workers]);

  useEffect(() => {
    if (!commentsWorker) return;
    const wid = commentsWorker.id;
    const fetchComments = async () => {
      const { data } = await supabase.from('comments').select('*').eq('worker_id', wid).order('id', { ascending: true });
      if (data) setCommentsList(data);
    };
    fetchComments();

    const channel = supabase.channel(`comments_${wid}_${commentsFetchKey}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'comments' }, payload => {
        const c: any = payload.new;
        if (c.worker_id === wid) {
          setCommentsList(prev => prev.some(x => x.id === c.id) ? prev : [...prev, c]);
          setCommentsCounts(prev => ({ ...prev, [wid]: (prev[wid] || 0) + 1 }));
        }
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'comments' }, payload => {
        const c: any = payload.old;
        if (c.worker_id === wid) {
          setCommentsList(prev => prev.filter(x => x.id !== c.id));
          setCommentsCounts(prev => ({ ...prev, [wid]: Math.max(0, (prev[wid] || 1) - 1) }));
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [commentsWorker, commentsFetchKey]);

  const handleOpenComments = (worker: any) => {
    setCommentsList([]); setCommentsWorker(worker); setCommentInput(''); setReplyingToComment(null);
    setCommentsFetchKey(prev => prev + 1); setIsCommentsOpen(true);
  };

  const handlePostComment = async () => {
    if (!commentInput.trim() || !commentsWorker || !session?.user?.id) return;
    setIsPostingComment(true);
    const text = commentInput.trim();
    setCommentInput('');
    const payload: any = {
      worker_id: commentsWorker.id, user_id: session.user.id,
      user_name: userFullName, user_avatar: profile?.avatar_url || '',
      text, parent_id: replyingToComment?.id || null,
    };
    const { error } = await supabase.from('comments').insert([payload]);
    if (error) {
      setInlineError("Failed to post comment: " + error.message);
    } else {
      setReplyingToComment(null);
      if (commentsWorker.user_id && commentsWorker.user_id !== session.user.id) {
        const shortText = text.length > 80 ? text.slice(0, 80) + '…' : text;
        await supabase.from('notifications').insert([{
          user_id: commentsWorker.user_id,
          message: `${userFullName} commented on your ${commentsWorker.skill || 'post'}: "${shortText}"`,
          from_user_id: session.user.id
        }]);
      }
    }
    setIsPostingComment(false);
  };
  const handleDeleteComment = async (commentId: number) => {
    if (!confirm('Delete this comment?')) return;
    const { error } = await supabase.from('comments').delete().eq('id', commentId);
    if (error) {
      setInlineError('Error deleting comment: ' + error.message);
    } else {
      setCommentsList(prev => prev.filter(x => x.id !== commentId && x.parent_id !== commentId));
      setCommentsCounts(prev => {
        if (commentsWorker) {
          const removedCount = commentsList.filter(x => x.id === commentId || x.parent_id === commentId).length;
          return { ...prev, [commentsWorker.id]: Math.max(0, (prev[commentsWorker.id] || removedCount) - removedCount) };
        }
        return prev;
      });
    }
  };

  const handleShareWorker = async (worker: any) => {
    const url = `${window.location.origin}/?profile=${worker.user_id}`;
    const shareData = { title: `Gig. — ${worker.name}`, text: `Check out ${worker.name} (${worker.skill}) on Gig.!`, url };
    if (typeof navigator !== 'undefined' && (navigator as any).share) {
      try { await (navigator as any).share(shareData); return; } catch (err) {}
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => showFeedback('Link Copied', 'Profile link has been copied to clipboard.', 'success')).catch(() => prompt("Copy this link:", url));
    } else prompt("Copy this link:", url);
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    if (val.trim().length > 0) setFeedSubTab('search');
  };

  const handleInputChange = async (value: string) => {
    setNewMessage(value);
    if (!typingChannelRef.current) return;
    await typingChannelRef.current.track({ typing: value.length > 0 });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(async () => {
      if (typingChannelRef.current) await typingChannelRef.current.track({ typing: false });
    }, 2000);
  };

  const sendMessageText = async (text: string, replyId: number | null = null) => {
    if (!activeChatUser || !session?.user?.id || !text.trim()) return;
    const tempId = -Date.now();
    const optimisticMsg = {
      id: tempId, sender_id: session.user.id, receiver_id: activeChatUser.user_id,
      message: text, is_read: false, reply_to_id: replyId,
      image_url: null, reactions: {}, deleted_at: null, created_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, optimisticMsg]);

    const { data, error } = await supabase.from('messages').insert([{
      sender_id: session.user.id, receiver_id: activeChatUser.user_id,
      message: text, is_read: false, reply_to_id: replyId
    }]).select();

    if (!error && data && data[0]) {
      setMessages(prev => {
        const withoutTemp = prev.filter(m => m.id !== tempId);
        if (withoutTemp.some(m => m.id === data[0].id)) return withoutTemp;
        return [...withoutTemp, data[0]];
      });
    }
    if (typingChannelRef.current) await typingChannelRef.current.track({ typing: false });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChatUser || !session?.user?.id) return;
    const text = newMessage;
    setNewMessage(''); setIsEmojiOpen(false);
    const replyId = replyToMessage?.id || null;
    setReplyToMessage(null);
    await sendMessageText(text, replyId);
  };

  const handleQuickReaction = async () => {
    if (!activeChatUser || !session?.user?.id) return;
    await sendMessageText(quickReaction, null);
  };

  const handleSetQuickReaction = (emoji: string) => {
    setQuickReaction(emoji);
    localStorage.setItem('gig_quick_reaction', emoji);
  };

  const handleInsertEmoji = (emoji: string) => {
    setNewMessage(prev => prev + emoji);
    messageInputRef.current?.focus();
  };

  const handleImagePick = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImagePreviewUrl(reader.result as string);
      setImagePreviewFile(file);
      setImageCaption('');
    };
    reader.readAsDataURL(file);
  };

  const cancelImagePreview = () => {
    setImagePreviewUrl(null); setImagePreviewFile(null); setImageCaption('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSendImage = async () => {
    if (!imagePreviewFile || !activeChatUser || !session?.user?.id) return;
    setIsUploadingImage(true);
    const fileExt = imagePreviewFile.name.split('.').pop() || 'jpg';
    const fileName = `${session.user.id}-${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage.from('chat-images').upload(fileName, imagePreviewFile);
    if (uploadError) {
      setInlineError("Error uploading image: " + uploadError.message);
      setIsUploadingImage(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage.from('chat-images').getPublicUrl(fileName);
    const caption = imageCaption.trim() || '';
    const tempId = -Date.now();
    const optimisticMsg = {
      id: tempId, sender_id: session.user.id, receiver_id: activeChatUser.user_id,
      message: caption, is_read: false, reply_to_id: null, image_url: publicUrl,
      reactions: {}, deleted_at: null, created_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, optimisticMsg]);

    const { data, error } = await supabase.from('messages').insert([{
      sender_id: session.user.id, receiver_id: activeChatUser.user_id,
      message: caption, is_read: false, image_url: publicUrl
    }]).select();

    if (error) setInlineError("Error sending image: " + error.message);
    else if (data && data[0]) {
      setMessages(prev => {
        const withoutTemp = prev.filter(m => m.id !== tempId);
        if (withoutTemp.some(m => m.id === data[0].id)) return withoutTemp;
        return [...withoutTemp, data[0]];
      });
    }
    cancelImagePreview();
    setIsUploadingImage(false);
  };

  const startLongPress = (e: React.MouseEvent | React.TouchEvent, msg: any) => {
    if (msg.id < 0) return;
    const startX = (e as any).touches ? (e as any).touches[0].clientX : (e as any).clientX;
    const startY = (e as any).touches ? (e as any).touches[0].clientY : (e as any).clientY;
    longPressTimerRef.current = setTimeout(() => {
      setLongPressMessage(msg);
      setLongPressPosition({ x: startX, y: startY });
      if (navigator.vibrate) navigator.vibrate(20);
    }, 450);
  };
  const cancelLongPress = () => {
    if (longPressTimerRef.current) { clearTimeout(longPressTimerRef.current); longPressTimerRef.current = null; }
  };
  const closeLongPressMenu = () => {
    setLongPressMessage(null); setIsReactionPickerOpen(false); setReactionTargetMsgId(null);
  };
  const handleLongPressReply = () => {
    if (!longPressMessage) return;
    setReplyToMessage(longPressMessage); closeLongPressMenu(); messageInputRef.current?.focus();
  };
  const handleLongPressDelete = async () => {
    if (!longPressMessage) return;
    const target = longPressMessage; closeLongPressMenu();
    const { error } = await supabase.from('messages').update({ deleted_at: new Date().toISOString() }).eq('id', target.id);
    if (error) setInlineError("Error deleting: " + error.message);
    else setMessages(prev => prev.map(m => m.id === target.id ? { ...m, deleted_at: new Date().toISOString() } : m));
  };
  const applyUserReaction = async (msg: any, emoji: string | null) => {
    if (!session?.user?.id || msg.id < 0 || msg.deleted_at) return;
    const myId = session.user.id;
    const current: Record<string, any> = msg.reactions || {};
    const newReactions: Record<string, string[]> = {};
    Object.keys(current).forEach((k) => {
      const arr = Array.isArray(current[k]) ? current[k] : [];
      const filtered = arr.filter((u: string) => u !== myId);
      if (filtered.length > 0) newReactions[k] = filtered;
    });
    if (emoji) newReactions[emoji] = [...(newReactions[emoji] || []), myId];
    const { error } = await supabase.from('messages').update({ reactions: newReactions }).eq('id', msg.id);
    if (!error) setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, reactions: newReactions } : m));
  };
  const handleReactToMessage = async (emoji: string) => {
    if (!longPressMessage) return;
    const target = longPressMessage; const myId = session?.user?.id;
    const current: Record<string, any> = target.reactions || {};
    const arr = Array.isArray(current[emoji]) ? current[emoji] : [];
    await applyUserReaction(target, arr.includes(myId) ? null : emoji);
    closeLongPressMenu();
  };
  const handleDoubleTap = async (msg: any) => {
    if (!session?.user?.id || msg.id < 0 || msg.deleted_at) return;
    const myId = session.user.id;
    const current: Record<string, any> = msg.reactions || {};
    const arr = Array.isArray(current['❤️']) ? current['❤️'] : [];
    await applyUserReaction(msg, arr.includes(myId) ? null : '❤️');
  };
  const handleMessageTap = (msg: any) => {
    const now = Date.now();
    if (lastTapRef.current && lastTapRef.current.id === msg.id && now - lastTapRef.current.time < 350) {
      handleDoubleTap(msg); lastTapRef.current = null;
    } else lastTapRef.current = { id: msg.id, time: now };
  };
  const handleOpenChatSettings = () => setIsChatSettingsOpen(true);

  const handleSaveChatSettings = async () => {
    if (!activeChatUser || !session?.user?.id) return;
    setIsSavingSettings(true);
    const oldNickname = chatSettings?.nickname || '';
    const newNickname = nicknameInput.trim();
    const payload = {
      user_id: session.user.id, other_user_id: activeChatUser.user_id,
      nickname: newNickname || null, theme: 'default', updated_at: new Date().toISOString()
    };
    const { error } = await supabase.from('chat_settings').upsert(payload, { onConflict: 'user_id,other_user_id' });
    if (error) { setInlineError("Error saving settings: " + error.message); setIsSavingSettings(false); return; }
    setChatSettings(payload); setIsChatSettingsOpen(false);

    if (oldNickname !== newNickname) {
      const sysText = `__SYSTEM__:${userFullName} ${newNickname ? `set nickname to "${newNickname}"` : 'cleared nickname'}`;
      const tempId = -Date.now();
      setMessages(prev => [...prev, { id: tempId, sender_id: session.user.id, receiver_id: activeChatUser.user_id, message: sysText, is_read: false, created_at: new Date().toISOString() }]);
      const { data } = await supabase.from('messages').insert([{ sender_id: session.user.id, receiver_id: activeChatUser.user_id, message: sysText, is_read: false }]).select();
      if (data && data[0]) {
        setMessages(prev => {
          const withoutTemp = prev.filter(m => m.id !== tempId);
          if (withoutTemp.some(m => m.id === data[0].id)) return withoutTemp;
          return [...withoutTemp, data[0]];
        });
      }
    }
    setIsSavingSettings(false);
  };

  const sendSystemMessage = async (senderId: string, receiverId: string, text: string) => {
    if (!senderId || !receiverId) return;
    const sysText = text.startsWith('__SYSTEM__:') ? text : `__SYSTEM__:${text}`;
    await supabase.from('messages').insert([{ sender_id: senderId, receiver_id: receiverId, message: sysText, is_read: false }]);
  };

  const openChatWith = (userId: string, name: string, avatar_url: string, role: string) => {
    setActiveChatUser({ user_id: userId, name, avatar_url, role }); setIsChatOpen(true);
  };

  const handleToggleLike = async (worker: any) => {
    if (!session?.user?.id) return;
    const userId = session.user.id;
    const alreadyLiked = likesList.some(l => l.worker_id === worker.id && l.user_id === userId);
    const currentCount = Number(worker.likes_count) || 0;
    if (alreadyLiked) {
      const { error } = await supabase.from('likes').delete().eq('worker_id', worker.id).eq('user_id', userId);
      if (!error) {
        const newCount = Math.max(0, currentCount - 1);
        await supabase.from('workers').update({ likes_count: newCount }).eq('id', worker.id);
        setLikesList(prev => prev.filter(l => !(l.worker_id === worker.id && l.user_id === userId)));
        setWorkers(prev => prev.map(w => w.id === worker.id ? { ...w, likes_count: newCount } : w));
        setMyWorkers(prev => prev.map(w => w.id === worker.id ? { ...w, likes_count: newCount } : w));
      }
    } else {
      const { error } = await supabase.from('likes').insert([{ worker_id: worker.id, user_id: userId }]);
      if (!error) {
        const newCount = currentCount + 1;
        await supabase.from('workers').update({ likes_count: newCount }).eq('id', worker.id);
        setLikesList(prev => [...prev, { worker_id: worker.id, user_id: userId }]);
        setWorkers(prev => prev.map(w => w.id === worker.id ? { ...w, likes_count: newCount } : w));
        setMyWorkers(prev => prev.map(w => w.id === worker.id ? { ...w, likes_count: newCount } : w));
        if (worker.user_id !== userId) {
          await supabase.from('notifications').insert([{
            user_id: worker.user_id,
            message: `${userFullName} liked your ${worker.skill || 'video'} post!`,
            from_user_id: userId
          }]);
        }
      }
    }
  };

  const handleToggleAvailableNow = async () => {
    if (!session?.user?.id) return;
    const myId = session.user.id;
    const newVal = !profile?.available_now;
    const { error } = await supabase.from('profiles').upsert({ id: myId, available_now: newVal, updated_at: new Date().toISOString() });
    if (error) { setInlineError("Error updating availability: " + error.message); return; }
    setProfile((prev: any) => ({ ...(prev || {}), id: myId, available_now: newVal }));
    setAvailableUserIds(prev => newVal ? [...new Set([...prev, myId])] : prev.filter(id => id !== myId));
    setWorkers(prev => prev.map(w => w.user_id === myId ? { ...w, available_now: newVal } : w));
    setMyWorkers(prev => prev.map(w => ({ ...w, available_now: newVal })));
  };

  const openManageModal = (worker: any) => {
    setManageWorker(worker);
    setManageCaption(worker.caption || '');
    setManagePrice((worker.price_range || '').replace(/[^0-9]/g, ''));
    setManageLocation(worker.location || '');
  };

  const handleSaveManage = async () => {
    if (!manageWorker) return;
    setIsManagingSaving(true);
    const newPrice = `₱${managePrice || 0}`;
    const { error } = await supabase.from('workers').update({
      caption: manageCaption.trim(), price_range: newPrice, location: manageLocation.trim() || 'Manila'
    }).eq('id', manageWorker.id);
    if (error) setInlineError("Error saving: " + error.message);
    else { setManageWorker(null); fetchData(); }
    setIsManagingSaving(false);
  };

  const handleDeletePost = async () => {
    if (!manageWorker) return;
    if (!confirm(`Delete this post (${manageWorker.caption || manageWorker.skill})? This cannot be undone.`)) return;
    const { error } = await supabase.from('workers').delete().eq('id', manageWorker.id);
    if (error) setInlineError("Error deleting: " + error.message);
    else { setManageWorker(null); fetchData(); }
  };

  const getBookingReview = (bookingId: number) => reviews.find(r => r.booking_id === bookingId);

  const openReviewModal = (booking: any) => {
    const existing = getBookingReview(booking.id);
    setSelectedBookingForReview(booking);
    if (existing) {
      setReviewForm({
        rating_quality: existing.rating_quality || 0,
        rating_punctuality: existing.rating_punctuality || 0,
        rating_communication: existing.rating_communication || 0,
        like_or_dislike: existing.like_or_dislike === 'dislike' ? 'dislike' : 'like',
        written_text: existing.written_text || ''
      });
    } else {
      setReviewForm({ rating_quality: 0, rating_punctuality: 0, rating_communication: 0, like_or_dislike: 'like', written_text: '' });
    }
    setIsReviewOpen(true);
  };

  const handleSubmitReview = async () => {
    if (!selectedBookingForReview) return;
    if (reviewForm.rating_quality === 0 || reviewForm.rating_punctuality === 0 || reviewForm.rating_communication === 0) {
      setInlineError("Please give all 3 ratings first."); return;
    }
    setIsSubmittingReview(true);
    const existing = getBookingReview(selectedBookingForReview.id);
    const clientName = userFullName;
    if (existing) {
      const { error } = await supabase.from('reviews').update({
        rating_quality: reviewForm.rating_quality, rating_punctuality: reviewForm.rating_punctuality,
        rating_communication: reviewForm.rating_communication, like_or_dislike: reviewForm.like_or_dislike,
        written_text: reviewForm.written_text, client_name: clientName
      }).eq('id', existing.id);
      if (error) { setInlineError("Error updating review: " + error.message); setIsSubmittingReview(false); return; }
    } else {
      const { error } = await supabase.from('reviews').insert([{
        booking_id: selectedBookingForReview.id, worker_id: selectedBookingForReview.user_id,
        client_id: selectedBookingForReview.client_id, client_name: clientName,
        rating_quality: reviewForm.rating_quality, rating_punctuality: reviewForm.rating_punctuality,
        rating_communication: reviewForm.rating_communication, like_or_dislike: reviewForm.like_or_dislike,
        written_text: reviewForm.written_text
      }]);
      if (error) { setInlineError("Error saving review: " + error.message); setIsSubmittingReview(false); return; }
      await supabase.from('notifications').insert([{
        user_id: selectedBookingForReview.user_id,
        message: `${clientName} left you a ${reviewForm.rating_quality}-star review!`,
        from_user_id: session?.user?.id
      }]);
    }
    setIsReviewOpen(false); setSelectedBookingForReview(null); setIsSubmittingReview(false); fetchData();
  };

  const computeWorkerStats = (workerUserId: string) => {
    const workerReviews = reviews.filter(r => r.worker_id === workerUserId);
    const count = workerReviews.length;
    if (count === 0) return { count: 0, overall: 0, q: 0, p: 0, c: 0, likePct: 0 };
    const sumQ = workerReviews.reduce((s, r) => s + (Number(r.rating_quality) || 0), 0);
    const sumP = workerReviews.reduce((s, r) => s + (Number(r.rating_punctuality) || 0), 0);
    const sumC = workerReviews.reduce((s, r) => s + (Number(r.rating_communication) || 0), 0);
    const q = sumQ / count, p = sumP / count, c = sumC / count;
    const overall = (q + p + c) / 3;
    const likes = workerReviews.filter(r => r.like_or_dislike === 'like').length;
    return { count, overall, q, p, c, likePct: Math.round((likes / count) * 100) };
  };

  const computeLevel = (completedGigs: number, avgRating: number) => {
    if (completedGigs >= 10 && avgRating >= 4.5) return 'Expert';
    if (completedGigs >= 3 && avgRating >= 3.5) return 'Intermediate';
    return 'Beginner';
  };

  const filteredWorkers = workers.filter(w => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    const cleanUsername = (w.username && w.username !== '@' ? w.username : (w.name || '')).toLowerCase();
    return (
      (w.skill && w.skill.toLowerCase().includes(q)) ||
      (w.caption && w.caption.toLowerCase().includes(q)) ||
      (w.name && w.name.toLowerCase().includes(q)) ||
      cleanUsername.includes(q) ||
      (w.location && w.location.toLowerCase().includes(q))
    );
  });

  const searchMatchedWorkers = Array.from(new Set(filteredWorkers.map(w => w.user_id)))
    .map(uid => filteredWorkers.find(w => w.user_id === uid)).filter(Boolean);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setInlineError('');
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      setInlineError(error.message);
    }
    setAuthLoading(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setInlineError('');
    const { error } = await supabase.auth.signUp({
      email: email.trim(), password,
      options: { data: { first_name: firstName, last_name: lastName, role: role, birthdate: birthdate, location: location } }
    });
    if (error) setInlineError(error.message);
    else { setPassword(''); setIsSignUp(false); showFeedback('Sign Up Successful', 'Please check your email to verify your account, then log in.', 'success'); }
    setAuthLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setWorkers([]); setMyWorkers([]); setBookings([]); setNotifications([]); setReviews([]); setProfile(null);
    setChatList([]); setLikesList([]); setUnreadBySender({}); setUnreadMessagesCount(0);
    setLastMessageByUser({}); setLastActiveByUser({});
  };

  const handleBookClick = (worker: any) => { setSelectedWorker(worker); setIsBookingOpen(true); };

  const handleSendBooking = async () => {
    if (!bookingForm.date || !bookingForm.location) return setInlineError("Please fill in date and location");
    const selectedDate = new Date(bookingForm.date);
    if (selectedDate.getTime() < Date.now() - 60 * 1000) return setInlineError("Please select a future date and time.");
    const { error } = await supabase.from('bookings').insert([{
      worker_id: selectedWorker.id, user_id: selectedWorker.user_id,
      client_id: session?.user?.id, client_name: userFullName,
      event_date: bookingForm.date, location: bookingForm.location,
      budget: parseInt(bookingForm.budget) || 0, status: 'pending',
      payment_method: bookingForm.paymentMethod
    }]);
    if (!error) {
      await supabase.from('notifications').insert([{
        user_id: selectedWorker.user_id,
        message: `${userFullName} wants to book you for an event on ${bookingForm.date}.`,
        from_user_id: session?.user?.id
      }]);
      showFeedback('Booking Sent', 'Your booking request has been sent successfully.', 'success');
      setIsBookingOpen(false);
      setBookingForm({ date: '', location: '', budget: '', paymentMethod: 'GCash' });
      fetchData();
    } else setInlineError("Error: " + error.message);
  };

  const handleUpdateStatus = async (booking: any, newStatus: string) => {
    const { error } = await supabase.from('bookings').update({ status: newStatus }).eq('id', booking.id);
    if (!error) {
      const workerId = booking.user_id; const clientId = booking.client_id;
      if (workerId && clientId) {
        if (newStatus === 'accepted') {
          await sendSystemMessage(workerId, clientId, `Booking accepted. Hi ${booking.client_name || 'there'}, let's discuss the details here.`);
          await supabase.from('notifications').insert([{ user_id: clientId, message: `Your booking request was accepted by the worker.`, from_user_id: workerId }]);
        } else if (newStatus === 'declined') {
          await sendSystemMessage(workerId, clientId, `Booking declined. Sorry, I'm not available for that date.`);
          await supabase.from('notifications').insert([{ user_id: clientId, message: `Your booking request was declined by the worker.`, from_user_id: workerId }]);
        } else if (newStatus === 'completed') {
          await sendSystemMessage(clientId, workerId, `Booking completed. Don't forget to leave a review.`);
          await supabase.from('notifications').insert([{ user_id: workerId, message: `Your booking was marked as completed by the client.`, from_user_id: clientId }]);
        }
      }
      fetchData();
    } else setInlineError('Error updating booking: ' + error.message);
  };

  const handleUpload = async () => {
    if (!uploadFile) return setInlineError("Please select a video file first.");
    setIsUploading(true);
    const fileExt = uploadFile.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const { error: uploadError } = await supabase.storage.from('videos').upload(fileName, uploadFile);
    if (uploadError) { setIsUploading(false); return setInlineError("Error uploading video: " + uploadError.message); }
    const { data: { publicUrl } } = supabase.storage.from('videos').getPublicUrl(fileName);
    const emailPrefix = session?.user?.email?.split('@')[0] || 'user';
    const displayName = `${userFirstName} ${userLastName}`.trim() || emailPrefix;
    const completedGigs = bookings.filter(b => b.user_id === session?.user?.id && b.status === 'completed').length;
    const avgRating = computeWorkerStats(session?.user?.id).overall;
    const autoLevel = computeLevel(completedGigs, avgRating);
    const { error: dbError } = await supabase.from('workers').insert([{
      user_id: session?.user?.id, name: displayName, username: `@${emailPrefix}`,
      skill: uploadSkill || "Musician", caption: uploadCaption.trim(), level: autoLevel,
      price_range: `₱${uploadPrice || 1000}`, video_url: publicUrl,
      location: uploadLocation || userLocation || "Manila", likes_count: 0,
      avatar_url: profile?.avatar_url || '', is_verified: false
    }]);
    if (!dbError) {
      showFeedback('Uploaded', 'Your video has been posted to your portfolio.', 'success');
      setIsCreateOpen(false);
      setUploadFile(null); setUploadSkill('Musician'); setUploadCaption(''); setUploadPrice(''); setUploadLocation('');
      fetchData();
    } else setInlineError("Error saving to database: " + dbError.message);
    setIsUploading(false);
  };

  const handleSaveProfileAndInfo = async () => {
    const { data: { session: currentSession }, error: sessErr } = await supabase.auth.getSession();
    if (sessErr || !currentSession?.user?.id) {
      setInlineError('Session expired. Please log in again.');
      return;
    }
    const uid = currentSession.user.id;
    setIsUpdatingInfo(true);
    setInlineError('');

    if (newAvatar) {
      if (newAvatar.size > 2 * 1024 * 1024) {
        setInlineError("Avatar image is too large. Max 2MB.");
        setIsUpdatingInfo(false);
        return;
      }
      const fileExt = newAvatar.name.split('.').pop() || 'jpg';
      const fileName = `${uid}-${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('avatars').upload(fileName, newAvatar, { upsert: true });
      if (uploadError) {
        setInlineError(`Error uploading avatar: ${uploadError.message}`);
        setIsUpdatingInfo(false);
        return;
      }
      const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(fileName);
      const { error: profileErr } = await supabase.from('profiles').upsert({
        id: uid, avatar_url: publicUrl, updated_at: new Date().toISOString()
      });
      if (profileErr) {
        setInlineError(`Error saving avatar: ${profileErr.message}`);
        setIsUpdatingInfo(false);
        return;
      }
      await supabase.from('workers').update({ avatar_url: publicUrl }).eq('user_id', uid);

      setProfile((prev: any) => ({ ...(prev || {}), id: uid, avatar_url: publicUrl }));
      setProfileMap(prev => ({ ...prev, [uid]: publicUrl }));
      setWorkers(prev => prev.map(w => w.user_id === uid ? { ...w, avatar_url: publicUrl } : w));
      setMyWorkers(prev => prev.map(w => ({ ...w, avatar_url: publicUrl })));
    }

    const { error } = await supabase.auth.updateUser({
      data: { first_name: editFirstName, last_name: editLastName, location: editLocation }
    });

    if (!error) {
      if (canChangeRole && (editRole === 'client' || editRole === 'worker')) {
        await supabase.from('users').update({ role: editRole }).eq('id', uid);
        await supabase.auth.updateUser({ data: { role: editRole } });
      }
      setIsEditInfoOpen(false);
      setNewAvatar(null);
      const { data: { session: newSession } } = await supabase.auth.getSession();
      setSession(newSession);
      fetchData();
    } else {
      setInlineError("Error: " + error.message);
    }
    setIsUpdatingInfo(false);
  };

  const handleChangePassword = async () => {
    setInlineError('');
    if (!passwordForm.newPassword || passwordForm.newPassword.length < 6) return setInlineError("Password must be at least 6 characters.");
    if (passwordForm.newPassword !== passwordForm.confirmPassword) return setInlineError("Passwords don't match.");
    setIsUpdatingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: passwordForm.newPassword });
    if (error) setInlineError("Error: " + error.message);
    else { showFeedback('Password Updated', 'Your password has been changed successfully.', 'success'); setIsChangePasswordOpen(false); setPasswordForm({ newPassword: '', confirmPassword: '' }); }
    setIsUpdatingPassword(false);
  };

  const handleChangeEmail = async () => {
    setInlineError('');
    if (!emailForm.newEmail) return setInlineError("Please enter new email.");
    if (!emailForm.newEmail.includes('@')) return setInlineError("Please enter a valid email.");
    setIsUpdatingEmail(true);
    const { error } = await supabase.auth.updateUser({ email: emailForm.newEmail });
    if (error) setInlineError("Error: " + error.message);
    else { showFeedback('Confirm Email', 'Check your new email inbox to confirm the change.', 'info'); setIsChangeEmailOpen(false); setEmailForm({ newEmail: '' }); }
    setIsUpdatingEmail(false);
  };

  const togglePrefSound = () => { const v = !prefSoundOn; setPrefSoundOn(v); localStorage.setItem('gig_pref_sound', String(v)); setIsMuted(!v); };
  const togglePrefAutoplay = () => { const v = !prefAutoplay; setPrefAutoplay(v); localStorage.setItem('gig_pref_autoplay', String(v)); };
  const togglePrefNotifyLikes = () => { const v = !prefNotifyLikes; setPrefNotifyLikes(v); localStorage.setItem('gig_pref_notify_likes', String(v)); };
  const togglePrefNotifyComments = () => { const v = !prefNotifyComments; setPrefNotifyComments(v); localStorage.setItem('gig_pref_notify_comments', String(v)); };
  const togglePrefNotifyBookings = () => { const v = !prefNotifyBookings; setPrefNotifyBookings(v); localStorage.setItem('gig_pref_notify_bookings', String(v)); };
  const togglePrefNotifyReviews = () => { const v = !prefNotifyReviews; setPrefNotifyReviews(v); localStorage.setItem('gig_pref_notify_reviews', String(v)); };

  const findMyPostFromNotif = (notif: any) => {
    const msg = notif.message || '';
    const skillMatch = msg.match(/your (.+?)(?::| post|$)/i);
    const targetSkill = skillMatch ? skillMatch[1].trim().toLowerCase() : '';
    if (targetSkill) {
      const found = myWorkers.find(w => (w.skill || '').toLowerCase() === targetSkill || (w.caption || '').toLowerCase() === targetSkill);
      if (found) return found;
    }
    return myWorkers[0] || null;
  };

  const displayNotifMessage = (msg: string) => {
    if (msg.startsWith('__VERIFY_APPROVED__:')) return 'Verification approved';
    if (msg.startsWith('__VERIFY_REJECTED__:')) return 'Verification rejected — tap to view reason';
    if (msg.startsWith('__VERIFY_REVOKED__:')) return 'Verification revoked — tap to view details';
    return msg;
  };

  const handleNotificationClick = async (notif: any) => {
    if (!notif.is_read) {
      const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', notif.id);
      if (!error) setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, is_read: true } : n));
    }
    const msg = notif.message || '';
    setIsNotifOpen(false);
    if (msg.startsWith('__VERIFY_APPROVED__:')) { setVerificationMail({ subject: 'Verification Approved', body: msg.replace('__VERIFY_APPROVED__:', '').trim(), status: 'approved' }); return; }
    if (msg.startsWith('__VERIFY_REJECTED__:')) { setVerificationMail({ subject: 'Verification Rejected', body: msg.replace('__VERIFY_REJECTED__:', '').trim(), status: 'rejected' }); return; }
    if (msg.startsWith('__VERIFY_REVOKED__:')) { setVerificationMail({ subject: 'Verification Revoked', body: msg.replace('__VERIFY_REVOKED__:', '').trim(), status: 'revoked' }); return; }
    const lower = msg.toLowerCase();
    if (lower.includes('commented on')) { const myRow = findMyPostFromNotif(notif); if (myRow) setTimeout(() => handleOpenComments(myRow), 200); return; }
    if (lower.includes('liked your')) { const myRow = findMyPostFromNotif(notif); if (myRow) setTimeout(() => { setPublicProfileWorker(myRow); setIsPublicProfileOpen(true); }, 200); return; }
    if (lower.includes('wants to book') || lower.includes('booking request') || lower.includes('request was')) setActiveTab('bookings');
    else if (lower.includes('review')) setActiveTab('profile');
  };

  const markAllNotificationsRead = async () => {
    if (!session?.user?.id) return;
    const unreadIds = notifications.filter(n => !n.is_read).map(n => n.id);
    if (unreadIds.length === 0) return;
    const { error } = await supabase.from('notifications').update({ is_read: true }).in('id', unreadIds);
    if (!error) {
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    }
  };

  const handleChatHeaderClick = () => {
    if (!activeChatUser) return;
    const workerRow = workers.find(w => w.user_id === activeChatUser.user_id);
    if (workerRow) { setIsChatOpen(false); setPublicProfileWorker(workerRow); setIsPublicProfileOpen(true); }
    else { setClientInfoUser(activeChatUser); setIsClientInfoOpen(true); }
  };

  const handleCopyProfileLink = (worker: any) => {
    const url = `${window.location.origin}/?profile=${worker.user_id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => showFeedback('Link Copied', 'Profile link copied to clipboard.', 'success')).catch(() => prompt("Copy this link:", url));
    } else prompt("Copy this link:", url);
  };

  const uploadVerificationFile = async (file: File, name: string) => {
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `${session.user.id}/${name}_${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from('verification-docs').upload(path, file);
    if (error) throw error;
    return path;
  };

  const handleSubmitVerification = async () => {
    setInlineError('');
    if (!verificationForm.idFrontFile || !verificationForm.selfieFile || !verificationForm.fullName.trim() || !verificationForm.consent) {
      setInlineError('Please fill all required fields and consent.');
      return;
    }
    setIsSubmittingVerification(true);
    try {
      let idFrontPath: string;
      try { idFrontPath = await uploadVerificationFile(verificationForm.idFrontFile, 'id_front'); }
      catch (e: any) { throw new Error(`ID Front upload failed: ${e.message}`); }
      let idBackPath: string | null = null;
      if (verificationForm.idBackFile) {
        try { idBackPath = await uploadVerificationFile(verificationForm.idBackFile, 'id_back'); }
        catch (e: any) { throw new Error(`ID Back upload failed: ${e.message}`); }
      }
      let selfiePath: string;
      try { selfiePath = await uploadVerificationFile(verificationForm.selfieFile, 'selfie'); }
      catch (e: any) { throw new Error(`Selfie upload failed: ${e.message}`); }
      const { error } = await supabase.from('verification_requests').insert([{
        user_id: session.user.id, full_name: verificationForm.fullName.trim(),
        id_type: verificationForm.idType, id_front_url: idFrontPath,
        id_back_url: idBackPath, selfie_url: selfiePath, status: 'pending',
        consent_given: true, consent_at: new Date().toISOString(),
      }]);
      if (error) throw new Error(`DB insert failed: ${error.message}`);
      setIsVerificationModalOpen(false);
      setVerificationForm({ idType: 'PhilSys / National ID', fullName: '', idFrontFile: null, idBackFile: null, selfieFile: null, consent: false });
      fetchData();
      showFeedback('Submitted', 'Verification request submitted. Review takes 24–48 hours.', 'success');
    } catch (err: any) {
      setInlineError('Error: ' + err.message);
    }
    setIsSubmittingVerification(false);
  };

  // === END OF PART 1 ===
  // I-paste ang PART 2 dito sa ibaba
    if (authLoading) return (
    <div className="flex items-center justify-center min-h-screen bg-black text-white">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
        <p className="text-white/40 text-sm">Loading Gig...</p>
      </div>
    </div>
  );

  if (!session) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-black font-sans antialiased p-4">
        <div className="w-full max-w-[400px] bg-[#0a0a0a] rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
          <div className="p-8 pb-4 text-center">
            <div className="w-12 h-12 mx-auto mb-4 rounded-2xl bg-white flex items-center justify-center">
              <span className="text-black text-2xl font-black">G</span>
            </div>
            <h1 className="text-white text-3xl font-semibold mb-1 tracking-tight">Gig.</h1>
            <p className="text-white/40 text-sm">Find your gig. Show your skill.</p>
          </div>
          <div className="p-8 pt-0 overflow-y-auto hide-scrollbar">
            {inlineError && (
              <div className="mb-4 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2.5">
                <p className="text-red-300 text-xs leading-snug">{inlineError}</p>
              </div>
            )}
            {isSignUp ? (
              <form onSubmit={handleSignUp} className="space-y-4">
                <div className="flex gap-2 mb-4">
                  <button type="button" onClick={() => setRole('client')} className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors ${role === 'client' ? 'bg-white text-black' : 'bg-white/5 text-white/50 border border-white/10'}`}>Client</button>
                  <button type="button" onClick={() => setRole('worker')} className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors ${role === 'worker' ? 'bg-white text-black' : 'bg-white/5 text-white/50 border border-white/10'}`}>Worker</button>
                </div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">First Name</label>
                    <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} required className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors" />
                  </div>
                  <div className="flex-1">
                    <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Last Name</label>
                    <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} required className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors" />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Birthdate</label>
                  <input type="date" value={birthdate} onChange={(e) => setBirthdate(e.target.value)} required className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors" />
                </div>
                <div>
                  <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors" />
                </div>
                <div>
                  <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Password</label>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors" />
                </div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Location</label>
                    <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Manila" className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors" />
                  </div>
                  <div className="flex-1">
                    <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Mobile</label>
                    <input type="tel" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="09XX..." className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors" />
                  </div>
                </div>
                <button type="submit" className="w-full bg-white text-black font-semibold py-3.5 rounded-xl text-sm hover:bg-white/90 transition-colors mt-2 active:scale-[0.98]">Sign Up</button>
                <div className="text-center mt-4">
                  <button type="button" onClick={() => { setIsSignUp(false); setInlineError(''); }} className="text-white/40 text-xs hover:text-white transition">Already have an account? Log in</button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors" />
                </div>
                <div>
                  <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Password</label>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors" />
                </div>
                <button type="submit" className="w-full bg-white text-black font-semibold py-3.5 rounded-xl text-sm hover:bg-white/90 transition-colors mt-2 active:scale-[0.98]">Log In</button>
                <div className="text-center mt-6">
                  <button type="button" onClick={() => { setIsSignUp(true); setInlineError(''); }} className="text-white/40 text-xs hover:text-white transition">Don't have an account? Sign up</button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  const categorizeNotif = (notif: any): string => {
    const msg = (notif.message || '').toLowerCase();
    if (msg.includes('liked your')) return 'likes';
    if (msg.includes('commented on')) return 'comments';
    if (msg.includes('wants to book') || msg.includes('booking request') || msg.includes('request was') || msg.includes('marked as completed')) return 'bookings';
    if (msg.includes('left you a') && msg.includes('review')) return 'reviews';
    if (notif.message?.startsWith('__VERIFY_')) return 'verification';
    return 'other';
  };

  const visibleNotifications = notifications.filter(n => {
    const cat = categorizeNotif(n);
    if (cat === 'likes') return prefNotifyLikes;
    if (cat === 'comments') return prefNotifyComments;
    if (cat === 'bookings') return prefNotifyBookings;
    if (cat === 'reviews') return prefNotifyReviews;
    return true;
  });

  const unreadNotifs = visibleNotifications.filter(n => !n.is_read).length;
  const totalGigs = bookings.filter(b => b.status === 'completed').length;
  const totalLikes = myWorkers.reduce((sum, w) => sum + (Number(w.likes_count) || 0), 0);
  const myStats = computeWorkerStats(session.user.id);
  const iAmAvailable = !!profile?.available_now;

  const verifiedUserIds = new Set(workers.filter(w => w.is_verified).map(w => w.user_id));
  const iAmRoleVerified = currentRole === 'super_admin' || currentRole === 'admin';
  const iAmPostVerified = myWorkers.some(w => w.is_verified);
  const iAmRequestApproved = myVerificationRequest?.status === 'approved';
  const isVerified = iAmRoleVerified || iAmPostVerified || iAmRequestApproved;
  const verificationStatusLabel = isVerified
    ? 'Verified'
    : myVerificationRequest?.status === 'pending'
      ? 'Pending'
      : myVerificationRequest?.status === 'rejected'
        ? 'Rejected'
        : 'Not verified';

  const renderStars = (n: number, size = 'text-sm') => {
    const full = Math.round(n);
    return <span className={`${size} text-yellow-500/80 tracking-tight`}>{'★'.repeat(full)}{'☆'.repeat(5 - full)}</span>;
  };

  const getBadgeRole = (userId: string): 'worker' | 'admin' | 'super_admin' | null => {
    const role = userRoleMap[userId] || (userId === session?.user?.id ? currentRole : null);
    if (role === 'super_admin') return 'super_admin';
    if (role === 'admin') return 'admin';
    if (verifiedUserIds.has(userId)) return 'worker';
    return null;
  };

  const Badge = ({ role, size = 14 }: { role: 'worker' | 'admin' | 'super_admin'; size?: number }) => {
    const colors = { worker: '#60A5FA', admin: '#A78BFA', super_admin: '#FBBF24' };
    const color = colors[role];
    return (
      <span className="inline-flex items-center ml-1 relative opacity-90" style={{ width: size, height: size }}>
        {role === 'super_admin' && (
          <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="#FBBF24" className="absolute -top-1.5 left-1/2 -translate-x-1/2 opacity-80">
            <path d="M2 18h20l-2-10-5 4-3-6-3 6-5-4z" />
          </svg>
        )}
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" fill={color} fillOpacity="0.9" />
          <path d="M8 12l3 3 5-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    );
  };

  const UnverifiedBadge = ({ size = 16, onClick }: { size?: number; onClick?: () => void }) => (
    <button onClick={onClick} className="inline-block ml-1 text-white/30 hover:text-white/60 transition" title="Get Verified">
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="12" r="10" />
        <path d="M8 12l3 3 5-6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );

  const getAvatarForUser = (userId: string, name: string) => {
    const url = profileMap[userId];
    if (url) return <img src={url} alt={name} className="w-8 h-8 rounded-full object-cover border border-white/10" />;
    return (
      <div className="w-8 h-8 bg-white/5 rounded-full border border-white/10 flex items-center justify-center text-white/70 text-xs font-semibold">
        {(name?.[0] || 'U').toUpperCase()}
      </div>
    );
  };

  const formatRelativeTime = (iso?: string) => {
    if (!iso) return '';
    const d = new Date(iso); const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'now';
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h`;
    const days = Math.floor(hrs / 24);
    if (days === 1) return '1d';
    if (days < 7) return `${days}d`;
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  const isUploadNew = (iso?: string) => iso ? (Date.now() - new Date(iso).getTime()) < 24 * 60 * 60 * 1000 : false;
  const isActiveNow = (iso?: string) => iso ? (Date.now() - new Date(iso).getTime()) < 5 * 60 * 1000 : false;
  const activeLabel = (iso?: string) => { if (!iso) return ''; return isActiveNow(iso) ? 'Active now' : `Active ${formatRelativeTime(iso)} ago`; };
  const formatMessageTime = (iso?: string) => !iso ? '' : new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const formatDateSeparator = (iso?: string) => {
    if (!iso) return '';
    const d = new Date(iso); const now = new Date();
    const startOfDay = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diffDays = Math.round((startOfDay(now) - startOfDay(d)) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return d.toLocaleDateString(undefined, { weekday: 'long' });
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined });
  };

  const sortedAndFilteredChatList = [...chatList]
    .filter(u => !chatSearch.trim() || (u.name || '').toLowerCase().includes(chatSearch.toLowerCase().trim()))
    .sort((a, b) => {
      const aLast = lastActiveByUser[a.user_id]; const bLast = lastActiveByUser[b.user_id];
      if (!aLast && !bLast) return 0; if (!aLast) return 1; if (!bLast) return -1;
      return new Date(bLast).getTime() - new Date(aLast).getTime();
    });

  const EMOJIS = ['😀', '😂', '❤️', '👍', '🎉', '🔥', '😮', '😢', '🙏', '💯'];
  const REACTION_EMOJIS = ['❤️', '👍', '😂', '😮', '😢', '🙏'];
  const QUICK_REACTIONS = ['❤️', '👍', '😂', '😮', '🙏', '🔥'];

  const activeTheme = { me: 'bg-white', meText: 'text-black', other: 'bg-white/10', otherText: 'text-white' };
  const displayChatName = chatSettings?.nickname || activeChatUser?.name || '';
  const mediaMessages = messages.filter(m => m.image_url && !m.deleted_at);

  const getSkillCategory = (skill?: string) => (skill || '').trim().split(/\s+/)[0] || '';
  const availableWorkers = workers.filter(w => availableUserIds.includes(w.user_id));
  const uniqueAvailableWorkers = Array.from(new Set(availableWorkers.map(w => w.user_id)))
    .map(uid => availableWorkers.find(w => w.user_id === uid)).filter(Boolean);
  const categories = ['All', ...Array.from(new Set(uniqueAvailableWorkers.map((w: any) => getSkillCategory(w.skill)).filter(Boolean)))];
  let filteredAvailable: any[] = uniqueAvailableWorkers.filter((w: any) => {
    if (availableCategory !== 'All' && getSkillCategory(w.skill) !== availableCategory) return false;
    if (availableSearch.trim()) {
      const q = availableSearch.toLowerCase().trim();
      return (
        (w.name || '').toLowerCase().includes(q) ||
        (w.skill || '').toLowerCase().includes(q) ||
        (w.caption || '').toLowerCase().includes(q) ||
        (w.username || '').toLowerCase().includes(q) ||
        (w.location || '').toLowerCase().includes(q)
      );
    }
    return true;
  });
  if (availableSort === 'rating') {
    filteredAvailable = [...filteredAvailable].sort((a: any, b: any) => {
      const sa = computeWorkerStats(a.user_id).overall;
      const sb = computeWorkerStats(b.user_id).overall;
      return sb - sa;
    });
  } else if (availableSort === 'price') {
    filteredAvailable = [...filteredAvailable].sort((a: any, b: any) => {
      const pa = parseInt((a.price_range || '0').replace(/[^0-9]/g, '')) || 0;
      const pb = parseInt((b.price_range || '0').replace(/[^0-9]/g, '')) || 0;
      return pa - pb;
    });
  }

  const renderFeed = () => {
    if (dataLoading) return (
      <div className="flex h-full items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          <p className="text-white/40 text-sm">Loading feed...</p>
        </div>
      </div>
    );
    if (filteredWorkers.length === 0) return (
      <div className="flex h-full flex-col items-center justify-center text-white px-8 text-center">
        <div className="w-14 h-14 bg-white/5 rounded-full flex items-center justify-center mb-4">
          <svg className="w-7 h-7 text-white/30" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
        </div>
        <p className="font-semibold mb-1 text-sm">No videos yet</p>
        <p className="text-white/40 text-xs mb-4">{searchQuery.trim() ? 'Try a different search.' : 'Be the first to upload.'}</p>
        {searchQuery.trim() && (
          <button onClick={() => { setSearchQuery(''); setFeedSubTab('foryou'); }} className="bg-white text-black text-xs font-semibold px-4 py-2 rounded-full active:scale-95">
            Clear search
          </button>
        )}
      </div>
    );

    return (
      <div className="h-full w-full overflow-y-scroll snap-y snap-mandatory hide-scrollbar">
        {filteredWorkers.map((worker) => {
          const isLiked = likesList.some(l => l.worker_id === worker.id && l.user_id === session?.user?.id);
          const cleanUsername = worker.username && worker.username !== '@'
            ? worker.username
            : `@${(worker.name || 'user').toLowerCase().replace(/\s+/g, '')}`;
          const wStats = computeWorkerStats(worker.user_id);
          const cCount = commentsCounts[worker.id] || 0;
          const badgeRole = getBadgeRole(worker.user_id);

          return (
            <div key={worker.id} className="relative w-full h-full snap-start bg-black">
              <video
                ref={(el) => { videoRefs.current[worker.id] = el; }}
                src={worker.video_url || "/performance1.mp4"}
                autoPlay={prefAutoplay}
                loop
                playsInline
                preload="auto"
                data-feed-video="true"
                onLoadedMetadata={(e) => {
                  const el = e.currentTarget;
                  el.muted = isMuted;
                  el.volume = 1;
                }}
                onClick={() => {
                  setIsMuted(!isMuted);
                  const el = videoRefs.current[worker.id];
                  if (el && el.paused) el.play().catch(() => {});
                }}
                className="absolute inset-0 w-full h-full object-cover sm:object-contain bg-black cursor-pointer"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/90 pointer-events-none" />

              <div className="absolute top-[calc(6rem+env(safe-area-inset-top))] sm:top-32 left-3 flex flex-col gap-1 z-20">
                {worker.available_now && (
                  <div className="bg-white/15 backdrop-blur-md text-white text-[10px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5 border border-white/20">
                    <span className="w-1.5 h-1.5 bg-white rounded-full" />
                    Available Now
                  </div>
                )}
                <button
                  onClick={(e) => { e.stopPropagation(); setIsMuted(!isMuted); }}
                  className="bg-black/50 backdrop-blur-md border border-white/15 text-white text-[10px] font-medium px-2.5 py-1 rounded-full flex items-center gap-1.5 self-start"
                >
                  {isMuted ? 'Muted' : 'Sound'}
                </button>
              </div>

              <div className="absolute top-[calc(6rem+env(safe-area-inset-top))] sm:top-32 right-3 border border-white/20 backdrop-blur-md px-2.5 py-0.5 rounded-md z-10 bg-black/30">
                <span className="text-[9px] font-semibold text-white/90 tracking-wider uppercase">{worker.level}</span>
              </div>

              <div className="absolute bottom-[calc(4.5rem+env(safe-area-inset-bottom))] sm:bottom-20 left-3 right-20 z-10">
                <button
                  onClick={() => { setPublicProfileWorker(worker); setIsPublicProfileOpen(true); }}
                  className="flex items-center gap-2.5 mb-1.5 text-left"
                >
                  {worker.avatar_url ? (
                    <img src={worker.avatar_url} alt="avatar" className="w-10 h-10 rounded-full object-cover border border-white/30 shrink-0" />
                  ) : (
                    <div className="w-10 h-10 bg-white/10 rounded-full border border-white/20 flex items-center justify-center text-white text-sm font-semibold shrink-0">
                      {(worker.name?.[0] || 'U').toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h2 className="text-white font-semibold text-[14px] truncate leading-tight flex items-center">
                      {cleanUsername}
                      {badgeRole && <Badge role={badgeRole} size={13} />}
                    </h2>
                  </div>
                </button>
                {worker.caption ? (
                  <p className="text-white/90 text-[12px] mb-1 line-clamp-2">{worker.caption}</p>
                ) : null}
                <p className="text-white/80 text-[11px] mb-1 truncate">
                  <span className="text-white/70">{worker.skill}</span>
                  <span className="text-white/40"> · </span>
                  <span>📍 {worker.location}</span>
                </p>
                {wStats.count > 0 && (
                  <p className="text-yellow-500/80 text-[11px] mb-1.5">
                    ★ <span className="text-white font-semibold">{wStats.overall.toFixed(1)}</span> <span className="text-white/50">({wStats.count})</span>
                  </p>
                )}
                
              </div>

              <div className="absolute right-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] sm:bottom-24 z-20 flex flex-col items-end gap-2 sm:gap-4">
                <button onClick={() => handleToggleLike(worker)} className={`flex flex-col items-center transition-transform active:scale-90 ${isLiked ? 'text-white' : 'text-white/80'}`}>
                  <svg className="w-8 h-8 drop-shadow-lg" fill={isLiked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  <span className="text-[10px] mt-0.5 font-semibold drop-shadow-md">{worker.likes_count || 0}</span>
                </button>

                <button onClick={() => handleOpenComments(worker)} className="flex flex-col items-center text-white/80 transition-transform active:scale-90">
                  <svg className="w-8 h-8 drop-shadow-lg" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <span className="text-[10px] mt-0.5 font-semibold drop-shadow-md">{cCount}</span>
                </button>

                <button onClick={() => handleShareWorker(worker)} className="flex flex-col items-center text-white/80 transition-transform active:scale-90">
                  <svg className="w-8 h-8 drop-shadow-lg" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                  <span className="text-[10px] mt-0.5 font-semibold drop-shadow-md">Share</span>
                </button>

                {worker.user_id === session?.user?.id ? (
                  <button onClick={() => openManageModal(worker)} className="bg-white/15 backdrop-blur-md border border-white/25 text-white text-[10px] font-semibold px-2 py-1.5 rounded-lg shadow-lg">Manage</button>
                ) : (
                  <button onClick={() => handleBookClick(worker)} className="bg-white text-black text-[10px] font-semibold px-2.5 py-1.5 rounded-lg shadow-lg active:scale-95 transition-transform">
                    {worker.available_now ? 'Book Now' : 'Book'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderAvailableNow = () => {
    if (dataLoading) return (
      <div className="flex h-full items-center justify-center text-white">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );

    return (
      <div className="h-full flex flex-col bg-black">
        <div className="px-5 pt-24 pb-3">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-lg font-semibold text-white tracking-tight">Available Now</h2>
              <p className="text-white/40 text-[11px]">{uniqueAvailableWorkers.length} worker{uniqueAvailableWorkers.length !== 1 ? 's' : ''} ready to be booked</p>
            </div>
          </div>

          <div className="relative mb-3">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input type="text" placeholder="Search name, skill, or location..." value={availableSearch} onChange={(e) => setAvailableSearch(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-full pl-9 pr-4 py-2.5 text-white text-sm outline-none focus:border-white/30 transition-colors placeholder-white/30" />
          </div>

          <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1 mb-2">
            {categories.map((cat: any) => (
              <button key={cat} onClick={() => setAvailableCategory(cat)} className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors ${availableCategory === cat ? 'bg-white text-black' : 'bg-white/5 text-white/50 border border-white/10'}`}>{cat}</button>
            ))}
          </div>

          <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1">
            {[
              { key: 'recent', label: 'Recent' },
              { key: 'rating', label: 'Top Rated' },
              { key: 'price', label: 'Low Price' },
            ].map(s => (
              <button key={s.key} onClick={() => setAvailableSort(s.key as any)} className={`px-3 py-1 rounded-full text-[10px] font-semibold whitespace-nowrap transition-colors ${availableSort === s.key ? 'bg-white/15 text-white border border-white/25' : 'bg-transparent text-white/40 border border-white/10'}`}>{s.label}</button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pb-24 hide-scrollbar">
          {filteredAvailable.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-8">
              <div className="w-14 h-14 bg-white/5 rounded-full flex items-center justify-center mb-4">
                <svg className="w-7 h-7 text-white/30" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <p className="text-white font-semibold mb-1 text-sm">
                {availableSearch.trim() || availableCategory !== 'All' ? 'No matches found' : 'No available workers right now'}
              </p>
              <p className="text-white/40 text-xs">
                {availableSearch.trim() || availableCategory !== 'All' ? 'Try a different search or category.' : 'Check back later or browse For You.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 px-4">
              {filteredAvailable.map((w: any) => {
                const wStats = computeWorkerStats(w.user_id);
                const isMine = w.user_id === session?.user?.id;
                const isNew = isUploadNew(w.created_at);
                const isTopRated = wStats.count > 0 && wStats.overall >= 4.5;
                const badgeRole = getBadgeRole(w.user_id);
                return (
                  <div key={w.id} className="relative bg-[#0a0a0a] border border-white/8 rounded-2xl overflow-hidden">
                    <div className="relative aspect-[3/4] bg-gray-900">
                      <video
                        src={w.video_url || "/performance1.mp4"}
                        muted loop playsInline data-autoplay="true"
                        onMouseEnter={(e) => { e.currentTarget.dataset.hovered = 'true'; e.currentTarget.play().catch(() => {}); }}
                        onMouseLeave={(e) => { delete e.currentTarget.dataset.hovered; e.currentTarget.pause(); }}
                        className="w-full h-full object-cover cursor-pointer"
                        onClick={() => setFullscreenWorker(w)}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                      <div className="absolute top-2 left-2 flex flex-col gap-1">
                        <span className="bg-white/20 backdrop-blur-md text-white text-[8px] font-semibold px-1.5 py-0.5 rounded-full border border-white/20">NOW</span>
                        {isNew && <span className="bg-white/15 backdrop-blur-md text-white text-[8px] font-semibold px-1.5 py-0.5 rounded-full border border-white/15">NEW</span>}
                        {isTopRated && <span className="bg-yellow-500/20 backdrop-blur-md text-yellow-300 text-[8px] font-semibold px-1.5 py-0.5 rounded-full border border-yellow-500/30">★ TOP</span>}
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); setFullscreenWorker(w); }} className="absolute inset-0 w-full h-full" aria-label="Play video" />
                      <div className="absolute bottom-2 left-2 right-2">
                        <button onClick={(e) => { e.stopPropagation(); setPublicProfileWorker(w); setIsPublicProfileOpen(true); }} className="flex items-center gap-1.5 text-left">
                          {w.avatar_url ? (
                            <img src={w.avatar_url} alt="avatar" className="w-6 h-6 rounded-full object-cover border border-white/30" />
                          ) : (
                            <div className="w-6 h-6 bg-white/10 rounded-full border border-white/20 flex items-center justify-center text-white text-[10px] font-semibold">{(w.name?.[0] || 'U').toUpperCase()}</div>
                          )}
                          <span className="text-white text-[11px] font-semibold truncate flex items-center">
                            {w.name}
                            {badgeRole && <Badge role={badgeRole} size={11} />}
                          </span>
                        </button>
                      </div>
                    </div>
                    <div className="p-2.5">
                      {w.caption ? <p className="text-white text-[11px] font-medium truncate mb-0.5">{w.caption}</p> : null}
                      <p className="text-white/50 text-[10px] truncate">{w.skill} · {w.level}</p>
                      <p className="text-white/40 text-[10px] truncate">📍 {w.location}</p>
                      <div className="flex items-center justify-between mt-1.5">
                        <p className="text-white text-xs font-semibold">{w.price_range}</p>
                        <p className="text-white/50 text-[10px]">♥ {w.likes_count || 0}</p>
                      </div>
                      <div className="flex items-center justify-between mt-0.5">
                        {wStats.count > 0 ? <p className="text-yellow-500/80 text-[10px]">★ {wStats.overall.toFixed(1)}</p> : <span />}
                        {w.created_at && <p className="text-white/30 text-[10px]">{formatRelativeTime(w.created_at)}</p>}
                      </div>
                      {isMine ? (
                        <button onClick={(e) => { e.stopPropagation(); openManageModal(w); }} className="w-full mt-2 border border-white/15 text-white/80 text-[10px] font-semibold py-1.5 rounded-lg hover:bg-white/5 transition">Manage</button>
                      ) : (
                        <button onClick={(e) => { e.stopPropagation(); handleBookClick(w); }} className="w-full mt-2 bg-white text-black text-[10px] font-semibold py-1.5 rounded-lg hover:bg-white/90 active:scale-95 transition-transform">Book Now</button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderSearchResults = () => {
    if (dataLoading) return <div className="flex h-full items-center justify-center text-white"><div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" /></div>;
    const hasQuery = searchQuery.trim().length > 0;
    return (
      <div className="h-full flex flex-col bg-black">
        <div className="px-5 pt-24 pb-3">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-white tracking-tight">Search Results</h2>
            <button onClick={() => { setSearchQuery(''); setFeedSubTab('foryou'); }} className="text-[11px] text-white/50 hover:text-white border border-white/15 px-3 py-1.5 rounded-full transition">Back to For You</button>
          </div>
          <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input type="text" placeholder="Search caption, skill, name, location..." value={searchQuery} onChange={(e) => handleSearchChange(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-full pl-9 pr-10 py-2.5 text-white text-sm outline-none focus:border-white/30 transition-colors placeholder-white/30" />
            {searchQuery.trim() && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white" aria-label="Clear search">✕</button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pb-24 hide-scrollbar px-4">
          {!hasQuery ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <p className="text-white/40 text-sm">Type something to search.</p>
            </div>
          ) : (searchMatchedWorkers.length === 0 && filteredWorkers.length === 0) ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-6">
              <div className="w-14 h-14 bg-white/5 rounded-full flex items-center justify-center mb-4">
                <svg className="w-7 h-7 text-white/30" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </div>
              <p className="text-white font-semibold mb-2 text-sm">No results for "{searchQuery}"</p>
              <p className="text-white/40 text-xs mb-4">Try a different keyword.</p>
              <button onClick={() => setSearchQuery('')} className="bg-white text-black text-xs font-semibold px-4 py-2 rounded-full active:scale-95">Clear search</button>
            </div>
          ) : (
            <div className="space-y-6">
              {searchMatchedWorkers.length > 0 && (
                <div>
                  <h3 className="text-white/40 text-[11px] font-semibold mb-2 uppercase tracking-wider">Workers ({searchMatchedWorkers.length})</h3>
                  <div className="space-y-2">
                    {searchMatchedWorkers.map((w: any) => {
                      const wStats = computeWorkerStats(w.user_id);
                      const badgeRole = getBadgeRole(w.user_id);
                      return (
                        <button key={w.id} onClick={() => { setPublicProfileWorker(w); setIsPublicProfileOpen(true); }} className="w-full flex items-center gap-3 p-3 bg-[#0a0a0a] border border-white/8 rounded-2xl text-left hover:bg-white/5 transition">
                          {w.avatar_url ? (
                            <img src={w.avatar_url} className="w-11 h-11 rounded-full object-cover border border-white/10" />
                          ) : (
                            <div className="w-11 h-11 bg-white/5 rounded-full flex items-center justify-center text-white/70 font-semibold">{(w.name?.[0] || 'U').toUpperCase()}</div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-white font-semibold text-sm truncate flex items-center">
                              {w.name}
                              {badgeRole && <Badge role={badgeRole} size={13} />}
                            </p>
                            <p className="text-white/50 text-xs truncate">{w.skill} · {w.level}</p>
                            <p className="text-white/40 text-[10px] truncate">📍 {w.location} · {w.price_range}</p>
                          </div>
                          {wStats.count > 0 && <span className="text-yellow-500/80 text-xs">★ {wStats.overall.toFixed(1)}</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {filteredWorkers.length > 0 && (
                <div>
                  <h3 className="text-[11px] font-semibold mb-2 uppercase tracking-wider text-white/40">Posts ({filteredWorkers.length})</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {filteredWorkers.map((w: any) => (
                      <div key={w.id} className="relative bg-[#0a0a0a] border border-white/8 rounded-2xl overflow-hidden">
                        <div className="relative aspect-[3/4] bg-gray-900">
                          <video
                            src={w.video_url || "/performance1.mp4"}
                            muted loop playsInline data-autoplay="true"
                            onMouseEnter={(e) => { e.currentTarget.play().catch(() => {}); }}
                            onMouseLeave={(e) => { e.currentTarget.pause(); }}
                            onClick={() => setFullscreenWorker(w)}
                            className="w-full h-full object-cover cursor-pointer"
                          />
                        </div>
                        <div className="p-2">
                          {w.caption ? <p className="text-white text-[11px] truncate">{w.caption}</p> : null}
                          <p className="text-white/50 text-[10px] truncate">{w.skill} · {w.price_range}</p>
                          <button onClick={() => setFullscreenWorker(w)} className="w-full mt-1.5 bg-white text-black text-[10px] font-semibold py-1 rounded-lg active:scale-95 transition-transform">View Post</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  // === END OF PART 2 ===
  // I-paste ang PART 3 dito sa ibaba
    const renderBookings = () => (
    <div className="p-6 pt-12 h-full overflow-y-auto pb-24 bg-black hide-scrollbar">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-white tracking-tight">Bookings</h1>
        <span className="text-xs text-white/40">{bookings.length} total</span>
      </div>
      {bookings.length === 0 ? (
        <div className="bg-[#0a0a0a] border border-white/8 rounded-2xl p-10 text-center mt-12">
          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
            <svg className="w-6 h-6 text-white/30" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-white font-semibold text-sm">No bookings yet</p>
          <p className="text-white/40 text-xs mt-1">Book a worker from the feed to get started.</p>
        </div>
      ) : bookings.map((booking) => {
        const existingReview = getBookingReview(booking.id);
        const isClient = booking.client_id === session?.user?.id;
        const otherUserId = isClient ? booking.user_id : booking.client_id;
        const otherName = isClient ? 'Worker' : (booking.client_name || 'Client');
        const otherAvatar = otherUserId ? profileMap[otherUserId] : '';
        const statusStyles = booking.status === 'pending'
          ? 'text-amber-300/90 bg-amber-500/10 border-amber-500/20'
          : booking.status === 'accepted'
            ? 'text-emerald-300/90 bg-emerald-500/10 border-emerald-500/20'
            : booking.status === 'completed'
              ? 'text-sky-300/90 bg-sky-500/10 border-sky-500/20'
              : 'text-rose-300/90 bg-rose-500/10 border-rose-500/20';

        return (
          <div key={booking.id} className="border border-white/8 rounded-2xl p-4 mb-3 bg-[#0a0a0a] space-y-3">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2.5 min-w-0">
                {otherAvatar ? (
                  <img src={otherAvatar} alt={booking.client_name || 'user'} className="w-9 h-9 rounded-full object-cover border border-white/10 shrink-0" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                    <span className="text-white/70 font-semibold text-xs">{(booking.client_name?.[0] || 'C').toUpperCase()}</span>
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="text-white font-semibold text-sm truncate">{booking.client_name || 'Client'}</h3>
                  <p className="text-white/40 text-[10px]">Booking #{booking.id}</p>
                </div>
              </div>
              <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border capitalize shrink-0 ${statusStyles}`}>
                {booking.status}
              </span>
            </div>

            <div className="bg-white/[0.03] border border-white/5 rounded-xl p-3 space-y-1.5">
              <p className="text-white/60 text-xs">Date: {booking.event_date}</p>
              <p className="text-white/60 text-xs">Location: {booking.location}</p>
              <p className="text-white/60 text-xs">Payment: {booking.payment_method || 'GCash'}</p>
              <p className="text-white text-sm font-semibold pt-1">₱{booking.budget}</p>
            </div>

            {booking.status === 'pending' && (currentRole === 'worker' || isSuperAdmin) && (
              <div className="flex gap-2 pt-1">
                <button onClick={() => handleUpdateStatus(booking, 'accepted')} className="flex-1 bg-white text-black font-semibold text-xs py-2.5 rounded-xl hover:bg-white/90 active:scale-95 transition-transform">Accept</button>
                <button onClick={() => handleUpdateStatus(booking, 'declined')} className="flex-1 border border-rose-500/30 text-rose-300/90 font-semibold text-xs py-2.5 rounded-xl hover:bg-rose-500/10 active:scale-95 transition-transform">Decline</button>
              </div>
            )}
            {booking.status === 'accepted' && (currentRole === 'client' || isSuperAdmin) && (
              <button onClick={() => handleUpdateStatus(booking, 'completed')} className="w-full bg-white text-black font-semibold text-xs py-2.5 rounded-xl hover:bg-white/90 active:scale-95 transition-transform">
                Mark as Completed
              </button>
            )}
            {booking.status === 'completed' && (currentRole === 'client' || isSuperAdmin) && (
              <div className="pt-1">
                {existingReview ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between bg-white/[0.03] rounded-xl px-3 py-2 border border-white/5">
                      <span className="text-white/50 text-xs">Your rating</span>
                      <span>{renderStars(existingReview.rating_quality, 'text-xs')}</span>
                    </div>
                    <button onClick={() => openReviewModal(booking)} className="w-full border border-white/15 text-white/80 font-semibold text-xs py-2 rounded-xl hover:bg-white/5 active:scale-95 transition-transform">Edit Review</button>
                  </div>
                ) : (
                  <button onClick={() => openReviewModal(booking)} className="w-full bg-white text-black font-semibold text-xs py-2.5 rounded-xl hover:bg-white/90 active:scale-95 transition-transform">Leave Review</button>
                )}
              </div>
            )}
            {otherUserId && (
              <button
                onClick={() => openChatWith(otherUserId, otherName, profileMap[otherUserId] || '', isClient ? 'worker' : 'client')}
                className="w-full border border-white/10 text-white/70 font-semibold text-xs py-2 rounded-xl hover:bg-white/5 flex items-center justify-center gap-2 active:scale-95 transition-transform"
              >
                Message
              </button>
            )}
          </div>
        );
      })}
    </div>
  );

      const renderProfile = () => {
    const myBadgeRole = getBadgeRole(session.user.id);
    const roleLabel = currentRole === 'super_admin' ? 'Super Admin' : currentRole === 'admin' ? 'Admin' : currentRole === 'worker' ? 'Worker' : 'Client';
    const roleColor = currentRole === 'super_admin'
      ? 'text-yellow-300/90 bg-yellow-500/10 border-yellow-500/20'
      : currentRole === 'admin'
        ? 'text-violet-300/90 bg-violet-500/10 border-violet-500/20'
        : currentRole === 'worker'
          ? 'text-sky-300/90 bg-sky-500/10 border-sky-500/20'
          : 'text-white/50 bg-white/5 border-white/10';

    return (
      <div className="p-6 pt-12 h-full overflow-y-auto pb-24 bg-black hide-scrollbar">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-white/5 rounded-full border border-white/10 flex items-center justify-center overflow-hidden relative group cursor-pointer shrink-0" onClick={() => setIsAvatarPreviewOpen(true)}>
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} className="w-full h-full object-cover" />
            ) : (
              <span className="text-white/70 text-xl font-semibold">{userFirstName?.[0]?.toUpperCase() || session?.user?.email?.[0].toUpperCase()}</span>
            )}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="text-base font-semibold text-white flex items-center truncate tracking-tight">
              {userFirstName ? `${userFirstName} ${userLastName}` : `@${session?.user?.email?.split('@')[0]}`}
              {myBadgeRole ? (
                <Badge role={myBadgeRole} size={16} />
              ) : (
                canRequestVerification && <UnverifiedBadge size={16} onClick={() => setIsGuidelinesOpen(true)} />
              )}
            </h1>
            <p className="text-white/40 text-xs mt-0.5">{userUsernameHandle}</p>
            <span className={`inline-block mt-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-full border capitalize ${roleColor}`}>
              {roleLabel}
            </span>
            {currentRole === 'worker' && (
              <p className="text-[10px] text-white/40 mt-1">
                {isVerified ? 'Verified' : myVerificationRequest?.status === 'pending' ? 'Verification pending' : myVerificationRequest?.status === 'rejected' ? 'Verification rejected' : 'Not verified'}
              </p>
            )}
          </div>
          <button onClick={() => setIsSettingsOpen(true)} className="text-white/40 hover:text-white p-2 shrink-0 transition" aria-label="Settings">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
        {canToggleAvailable && (
          <div className="mb-6 bg-[#0a0a0a] border border-white/8 rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1 pr-3">
                <p className="text-white text-sm font-semibold flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${iAmAvailable ? 'bg-white' : 'bg-white/30'}`} />
                  Available Now
                </p>
                <p className="text-white/40 text-[11px] mt-0.5">
                  {myWorkers.length === 0
                    ? 'Upload a video to enable availability'
                    : iAmAvailable
                      ? 'You are visible in Available Now tab'
                      : 'Turn on to appear in Available Now'}
                </p>
              </div>
              <button
                onClick={handleToggleAvailableNow}
                disabled={myWorkers.length === 0}
                className={`relative w-14 h-8 rounded-full transition-colors shrink-0 ${iAmAvailable ? 'bg-white' : 'bg-white/15'} ${myWorkers.length === 0 ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                <span className={`absolute top-1 w-6 h-6 rounded-full transition-all shadow ${iAmAvailable ? 'right-1 left-auto bg-black' : 'left-1 right-auto bg-white'}`} />
              </button>
            </div>
          </div>
        )}

        <button
          onClick={() => {
            setEditFirstName(userFirstName);
            setEditLastName(userLastName);
            setEditLocation(userLocation);
            setEditRole(canChangeRole ? currentRole : (currentRole === 'worker' ? 'worker' : 'client'));
            setNewAvatar(null);
            setInlineError('');
            setIsEditInfoOpen(true);
          }}
          className="w-full mb-6 bg-white/5 border border-white/10 text-white text-xs font-semibold py-2.5 rounded-xl hover:bg-white/10 transition flex items-center justify-center gap-2 active:scale-95"
        >
          Edit Profile Info
        </button>

        <div className="grid grid-cols-3 gap-2 mb-6">
          <div className="bg-[#0a0a0a] border border-white/8 rounded-2xl p-3 text-center">
            <p className="text-white font-semibold text-lg">{totalGigs}</p>
            <p className="text-white/40 text-[9px] uppercase tracking-wider mt-0.5">Gigs</p>
          </div>
          <div className="bg-[#0a0a0a] border border-white/8 rounded-2xl p-3 text-center">
            <p className="text-white font-semibold text-lg">{myStats.count > 0 ? myStats.overall.toFixed(1) : '0.0'}</p>
            <p className="text-white/40 text-[9px] uppercase tracking-wider mt-0.5">Rating</p>
          </div>
          <div className="bg-[#0a0a0a] border border-white/8 rounded-2xl p-3 text-center">
            <p className="text-white font-semibold text-lg">{totalLikes}</p>
            <p className="text-white/40 text-[9px] uppercase tracking-wider mt-0.5">Likes</p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-3">
          <h2 className="text-white text-sm font-semibold">Portfolio</h2>
          <span className="text-white/40 text-[11px]">{myWorkers.length} post{myWorkers.length !== 1 ? 's' : ''}</span>
        </div>
        {myWorkers.length === 0 ? (
          <div className="bg-[#0a0a0a] border border-white/8 rounded-2xl p-6 text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-white/5 flex items-center justify-center">
              <svg className="w-6 h-6 text-white/30" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
            </div>
            <p className="text-white font-semibold text-sm">No portfolio yet</p>
            <p className="text-white/40 text-xs mt-1">Tap + to upload your first video.</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1.5">
            {myWorkers.map(w => (
              <div key={w.id} className="relative group rounded-xl overflow-hidden border border-white/5">
                <video src={w.video_url || "/performance1.mp4"} className="bg-gray-900 aspect-[3/4] object-cover w-full h-full" muted />
                <div className="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                  ♥ {Number(w.likes_count) || 0}
                </div>
                {iAmAvailable && <div className="absolute top-1 left-1 bg-white/20 backdrop-blur-md text-white text-[7px] font-semibold px-1.5 py-0.5 rounded-full border border-white/20">NOW</div>}
                {isVerified && <div className="absolute top-1 right-1"><Badge role={myBadgeRole || 'worker'} size={10} /></div>}
                <button
                  onClick={(e) => { e.stopPropagation(); openManageModal(w); }}
                  className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                >
                  <span className="text-white text-[10px] font-semibold bg-white/15 px-2 py-1 rounded-full">Manage</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderChatList = () => (
    <div className="h-full flex flex-col bg-black">
      <div className="p-6 pt-12 pb-3">
        <h1 className="text-xl font-semibold text-white mb-4 tracking-tight">Messages</h1>
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input type="text" placeholder="Search contacts..." value={chatSearch} onChange={(e) => setChatSearch(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-full pl-9 pr-4 py-2.5 text-white text-sm outline-none focus:border-white/30 transition-colors placeholder-white/30" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-24 hide-scrollbar">
        {sortedAndFilteredChatList.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-8">
            <div className="w-14 h-14 bg-white/5 rounded-full flex items-center justify-center mb-4">
              <svg className="w-7 h-7 text-white/30" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
            </div>
            <p className="text-white font-semibold mb-1 text-sm">{chatSearch.trim() ? 'No contacts found' : 'No conversations yet'}</p>
            <p className="text-white/40 text-xs">{chatSearch.trim() ? 'Try a different name.' : 'Book a worker or get booked to start chatting.'}</p>
          </div>
        ) : sortedAndFilteredChatList.map(user => {
          const hasUnread = (unreadBySender[user.user_id] || 0) > 0;
          const lastMsg = lastMessageByUser[user.user_id];
          const lastActiveIso = lastActiveByUser[user.user_id];
          const online = isActiveNow(lastActiveIso);
          const badgeRole = getBadgeRole(user.user_id);
          let previewText = `${user.role} · ${user.skill}`;
          if (lastMsg) {
            if ((lastMsg.message || '').startsWith('__SYSTEM__:')) {
              previewText = lastMsg.message.replace('__SYSTEM__:', '');
            } else {
              const prefix = lastMsg.sender_id === session?.user?.id ? 'You: ' : '';
              if (lastMsg.deleted_at) previewText = `${prefix}Message deleted`;
              else if (lastMsg.image_url && !lastMsg.message) previewText = `${prefix}Photo`;
              else if (lastMsg.image_url && lastMsg.message) previewText = `${prefix}${lastMsg.message}`;
              else previewText = `${prefix}${lastMsg.message}`;
            }
          }

          return (
            <div
              key={user.user_id}
              className={`flex items-center gap-3 px-5 py-3 cursor-pointer transition-colors ${hasUnread ? 'bg-white/[0.04] hover:bg-white/10' : 'hover:bg-white/5'}`}
              onClick={() => { setActiveChatUser(user); setIsChatOpen(true); }}
            >
              <div className="relative shrink-0">
                {user.avatar_url ? (
                  <img src={user.avatar_url} className="w-11 h-11 rounded-full object-cover border border-white/10" />
                ) : (
                  <div className="w-11 h-11 bg-white/5 rounded-full flex items-center justify-center text-white/70 font-semibold text-base border border-white/10">{user.name?.[0] || '?'}</div>
                )}
                {online && <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-white border-2 border-black" />}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <h3 className={`text-sm truncate flex items-center ${hasUnread ? 'text-white font-semibold' : 'text-white/90 font-medium'}`}>
                    {user.name}
                    {badgeRole && <Badge role={badgeRole} size={12} />}
                  </h3>
                  <span className={`text-[10px] shrink-0 ${hasUnread ? 'text-white font-semibold' : 'text-white/40'}`}>{formatRelativeTime(lastActiveIso)}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <p className={`text-xs truncate ${hasUnread ? 'text-white/80 font-medium' : 'text-white/40'}`}>{previewText}</p>
                  {hasUnread && <span className="w-2 h-2 rounded-full bg-white shrink-0" />}
                </div>
                <p className="text-[10px] text-white/30 mt-0.5 truncate">
                  {online ? <span className="text-white/70 font-medium">Active now</span> : lastActiveIso ? <span>{activeLabel(lastActiveIso)}</span> : <span className="capitalize">{user.role} · {user.skill}</span>}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderPublicProfile = () => {
    if (!publicProfileWorker) return null;
    const w = publicProfileWorker;
    const wStats = computeWorkerStats(w.user_id);
    const workerReviews = reviews.filter(r => r.worker_id === w.user_id);
    const workerVideos = workers.filter(x => x.user_id === w.user_id);
    const cleanUsername = w.username && w.username !== '@' ? w.username : `@${(w.name || 'user').toLowerCase().replace(/s+/g, '')}`;
    const badgeRole = getBadgeRole(w.user_id);

    return (
      <div className="absolute inset-0 bg-black z-[110] flex flex-col">
        <div className="flex items-center gap-3 p-4 border-b border-white/8 bg-black">
          <button onClick={() => setIsPublicProfileOpen(false)} className="text-white p-1">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <h2 className="text-white font-semibold flex-1 truncate">{cleanUsername}</h2>
          <button onClick={() => handleCopyProfileLink(w)} className="text-white/50 hover:text-white flex items-center gap-1.5 text-xs border border-white/10 rounded-full px-3 py-1.5 transition" aria-label="Copy link">
            Share
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pb-24 hide-scrollbar">
          <div className="p-5">
            <div className="flex items-center gap-4 mb-4">
              {w.avatar_url ? (
                <img src={w.avatar_url} className="w-16 h-16 rounded-full object-cover border border-white/10 shrink-0" />
              ) : (
                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center text-white/70 text-xl font-semibold border border-white/10 shrink-0">{(w.name?.[0] || 'U').toUpperCase()}</div>
              )}
              <div className="flex-1 min-w-0">
                <h1 className="text-white font-semibold text-base flex items-center truncate">
                  {w.name}
                  {badgeRole && <Badge role={badgeRole} size={15} />}
                </h1>
                <p className="text-white/50 text-xs mt-0.5 capitalize">{w.skill} · {w.level}</p>
                <p className="text-white/40 text-xs mt-0.5">📍 {w.location}</p>
                {w.available_now && (
                  <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] bg-white/10 text-white border border-white/20 font-semibold px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 bg-white rounded-full" />
                    Available Now
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 mb-4 pb-4 border-b border-white/5">
              {wStats.count > 0 ? (
                <div className="flex items-center gap-2">
                  <span className="text-yellow-500/80 text-sm">★</span>
                  <span className="text-white font-semibold text-sm">{wStats.overall.toFixed(1)}</span>
                  <span className="text-white/40 text-[11px]">({wStats.count} review{wStats.count > 1 ? 's' : ''})</span>
                  <span className="text-white/30">·</span>
                  <span className="text-white/50 text-[11px]">{wStats.likePct}% liked</span>
                </div>
              ) : (
                <span className="text-white/40 text-[11px]">No reviews yet</span>
              )}
              <div className="text-right shrink-0">
                <span className="text-white font-semibold text-sm">{w.price_range}</span>
                <span className="text-white/40 text-[10px] ml-1">starting</span>
              </div>
            </div>

            {wStats.count > 0 && (
              <div className="space-y-2 mb-5">
                <div>
                  <div className="flex justify-between text-[10px] text-white/50 mb-1"><span>Quality</span><span>{wStats.q.toFixed(1)}</span></div>
                  <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden"><div className="h-full bg-white/70 rounded-full" style={{ width: `${(wStats.q / 5) * 100}%` }} /></div>
                </div>
                <div>
                  <div className="flex justify-between text-[10px] text-white/50 mb-1"><span>Punctuality</span><span>{wStats.p.toFixed(1)}</span></div>
                  <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden"><div className="h-full bg-white/70 rounded-full" style={{ width: `${(wStats.p / 5) * 100}%` }} /></div>
                </div>
                <div>
                  <div className="flex justify-between text-[10px] text-white/50 mb-1"><span>Communication</span><span>{wStats.c.toFixed(1)}</span></div>
                  <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden"><div className="h-full bg-white/70 rounded-full" style={{ width: `${(wStats.c / 5) * 100}%` }} /></div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-white/50 text-[11px] font-semibold uppercase tracking-wider">Portfolio</h3>
              <span className="text-white/30 text-[10px]">{workerVideos.length} post{workerVideos.length !== 1 ? 's' : ''}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 mb-6">
              {workerVideos.map(v => (
                <video key={v.id} src={v.video_url || "/performance1.mp4"} className="aspect-[3/4] w-full object-cover rounded-xl border border-white/5 bg-gray-900" muted />
              ))}
            </div>

            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-white/50">Reviews</h3>
              <span className="text-white/30 text-[10px]">{workerReviews.length}</span>
            </div>
            {workerReviews.length === 0 ? (
              <div className="bg-[#0a0a0a] border border-white/8 rounded-2xl p-5 text-center">
                <p className="text-white/40 text-xs">No reviews yet.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {workerReviews.map(r => (
                  <div key={r.id} className="bg-[#0a0a0a] border border-white/8 rounded-2xl p-3.5">
                    <div className="flex justify-between items-center mb-1">
                      <p className="text-white text-xs font-semibold">{r.client_name || 'Client'}</p>
                      <span className="text-[10px] text-white/40">{r.like_or_dislike === 'like' ? 'Recommends' : 'Does not recommend'}</span>
                    </div>
                    <p className="text-white/40 text-[10px] mb-1.5">
                      Q {renderStars(r.rating_quality, 'text-[10px]')} · P {renderStars(r.rating_punctuality, 'text-[10px]')} · C {renderStars(r.rating_communication, 'text-[10px]')}
                    </p>
                    {r.written_text && <p className="text-white/80 text-xs leading-relaxed break-words">{r.written_text}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-4 bg-black/90 backdrop-blur-md border-t border-white/8">
          {w.user_id === session?.user?.id ? (
            <button onClick={() => { setIsPublicProfileOpen(false); openManageModal(w); }} className="w-full bg-white/10 border border-white/15 text-white font-semibold py-2.5 rounded-xl text-sm hover:bg-white/15 active:scale-95 transition-transform">Manage Post</button>
          ) : (
            <button onClick={() => { setIsPublicProfileOpen(false); handleBookClick(w); }} className="w-full bg-white text-black font-semibold py-2.5 rounded-xl text-sm hover:bg-white/90 active:scale-95 transition-transform">Book {w.name}</button>
          )}
        </div>
      </div>
    );
  };

  const renderChatRoomMessages = () => {
    const items: any[] = [];
    let lastDateLabel = '';
    messages.forEach((msg, idx) => {
      const dateLabel = formatDateSeparator(msg.created_at);
      if (dateLabel && dateLabel !== lastDateLabel) {
        items.push({ type: 'date', label: dateLabel, key: `date-${idx}` });
        lastDateLabel = dateLabel;
      }
      items.push({ type: 'msg', msg, key: `msg-${msg.id}` });
    });

    const filteredItems = items.filter((item, i, arr) => {
      if (item.type !== 'msg') return true;
      const isSys = (item.msg.message || '').startsWith('__SYSTEM__:');
      if (!isSys) return true;
      for (let j = i - 1; j >= 0; j--) {
        if (arr[j].type !== 'msg') continue;
        const prevSys = (arr[j].msg.message || '').startsWith('__SYSTEM__:');
        if (!prevSys) break;
        if (arr[j].msg.message === item.msg.message) return false;
      }
      return true;
    });

    const lastMyMsgIndex = [...messages].reverse().findIndex(m => m.sender_id === session.user.id && !m.deleted_at && !(m.message || '').startsWith('__SYSTEM__:'));
    const lastMyMsgId = lastMyMsgIndex >= 0 ? messages[messages.length - 1 - lastMyMsgIndex].id : null;

    return (
      <>
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center mb-3">
              <svg className="w-6 h-6 text-white/30" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
            </div>
            <p className="text-white/40 text-xs">No messages yet. Say hi.</p>
          </div>
        )}
        {filteredItems.map((item) => {
          if (item.type === 'date') {
            return (
              <div key={item.key} className="flex justify-center my-4">
                <span className="text-[10px] text-white/30 bg-white/5 border border-white/8 px-3 py-1 rounded-full">{item.label}</span>
              </div>
            );
          }
          const msg = item.msg;
          const isMe = msg.sender_id === session.user.id;

          if ((msg.message || '').startsWith('__SYSTEM__:')) {
            return (
              <div key={item.key} className="flex justify-center my-3">
                <div className="bg-white/[0.04] border border-white/8 text-white/50 text-[11px] px-3.5 py-1.5 rounded-full text-center max-w-[85%] break-words">
                  {msg.message.replace('__SYSTEM__:', '').trim()}
                </div>
              </div>
            );
          }

          const isLastMyMsg = msg.id === lastMyMsgId;
          const showSeenAvatar = isMe && isLastMyMsg && msg.is_read === true && !msg.deleted_at;
          const isDeleted = !!msg.deleted_at;
          const replyTarget = msg.reply_to_id ? messages.find(m => m.id === msg.reply_to_id) : null;

          return (
            <div key={item.key} className="flex flex-col">
              <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className="relative max-w-[78%]">
                  <div
                    onMouseDown={(e) => startLongPress(e, msg)}
                    onMouseUp={cancelLongPress}
                    onMouseLeave={cancelLongPress}
                    onTouchStart={(e) => startLongPress(e, msg)}
                    onTouchEnd={cancelLongPress}
                    onTouchCancel={cancelLongPress}
                    onClick={() => handleMessageTap(msg)}
                    className={`px-4 py-2.5 text-sm leading-relaxed select-none cursor-pointer break-words ${
                      isDeleted
                        ? 'bg-transparent border border-white/10 text-white/30 italic'
                        : isMe
                          ? 'bg-white text-black rounded-3xl rounded-br-md'
                          : 'bg-white/10 text-white rounded-3xl rounded-bl-md border border-white/8'
                    }`}
                  >
                    {isDeleted ? (
                      <span>Message deleted</span>
                    ) : (
                      <>
                        {replyTarget && (
                          <div className={`mb-1.5 pl-2 border-l-2 ${isMe ? 'border-black/20' : 'border-white/20'} opacity-80`}>
                            <p className={`text-[10px] font-semibold ${isMe ? 'text-black/60' : 'text-white/60'}`}>
                              {replyTarget.sender_id === session.user.id ? 'You' : displayChatName}
                            </p>
                            <p className={`text-[11px] truncate ${isMe ? 'text-black/50' : 'text-white/50'}`}>
                              {replyTarget.deleted_at ? 'Deleted' : replyTarget.image_url && !replyTarget.message ? 'Photo' : replyTarget.message}
                            </p>
                          </div>
                        )}
                        {msg.image_url && (
                          <img src={msg.image_url} alt="attachment" className="rounded-xl mb-1 max-w-[220px] max-h-[260px] object-cover" />
                        )}
                        {msg.message && <span>{msg.message}</span>}
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className={`flex items-center gap-1 mt-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                <span className="text-[9px] text-white/30">{formatMessageTime(msg.created_at)}</span>
              </div>
              {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                <div className={`flex ${isMe ? 'justify-end' : 'justify-start'} mt-0.5`}>
                  <button onClick={() => setReactionsPopupMsg(msg)} className="flex gap-1 bg-white/5 border border-white/8 rounded-full px-2 py-0.5 hover:bg-white/10 transition">
                    {Object.entries(msg.reactions).map(([emoji, users]: any) => (
                      <span key={emoji} className="text-xs">
                        {emoji}{Array.isArray(users) && users.length > 1 ? ` ${users.length}` : ''}
                      </span>
                    ))}
                  </button>
                </div>
              )}
              {showSeenAvatar && (
                <div className="flex justify-end mt-1 pr-1">
                  {activeChatUser.avatar_url ? (
                    <img src={activeChatUser.avatar_url} alt="seen" className="w-[16px] h-[16px] rounded-full object-cover border border-white/10" />
                  ) : (
                    <div className="w-[16px] h-[16px] bg-white/10 rounded-full flex items-center justify-center text-white/60 text-[8px] font-semibold border border-white/10">
                      {(activeChatUser.name?.[0] || '?').toUpperCase()}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </>
    );
  };

  const renderFullscreenVideo = () => {
    if (!fullscreenWorker) return null;
    const w = fullscreenWorker;
    const wStats = computeWorkerStats(w.user_id);
    const isLiked = likesList.some(l => l.worker_id === w.id && l.user_id === session?.user?.id);
    const isMine = w.user_id === session?.user?.id;
    const cCount = commentsCounts[w.id] || 0;
    const badgeRole = getBadgeRole(w.user_id);

    return (
      <div className="absolute inset-0 bg-black z-[160] flex flex-col">
        <div className="relative flex-1 bg-black">
          <video src={w.video_url || "/performance1.mp4"} autoPlay loop playsInline muted={isMuted} className="w-full h-full object-contain bg-black" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/80 pointer-events-none" />

          <button onClick={() => setFullscreenWorker(null)} className="absolute top-10 left-4 text-white bg-black/50 backdrop-blur-md rounded-full p-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>

          <div className="absolute top-10 right-4 flex items-center gap-2">
            <button onClick={() => handleCopyProfileLink(w)} className="bg-black/50 backdrop-blur-md border border-white/15 text-white text-[11px] font-medium px-3 py-1.5 rounded-full" aria-label="Copy link">
              Share
            </button>
            <button onClick={() => setIsMuted(!isMuted)} className="bg-black/50 backdrop-blur-md border border-white/15 text-white p-2 rounded-full">
              {isMuted ? '🔇' : '🔊'}
            </button>
          </div>

          <div className="absolute bottom-4 left-4 right-4">
            <div className="flex items-end justify-between gap-3 mb-3">
              <div className="flex-1 min-w-0">
                <button onClick={() => { setFullscreenWorker(null); setPublicProfileWorker(w); setIsPublicProfileOpen(true); }} className="flex items-center gap-3 text-left mb-2">
                  {w.avatar_url ? (
                    <img src={w.avatar_url} alt="avatar" className="w-10 h-10 rounded-full object-cover border border-white/30 shrink-0" />
                  ) : (
                    <div className="w-10 h-10 bg-white/10 rounded-full border border-white/20 flex items-center justify-center text-white text-sm font-semibold shrink-0">{(w.name?.[0] || 'U').toUpperCase()}</div>
                  )}
                  <div className="min-w-0">
                    <h2 className="text-white font-semibold text-sm truncate flex items-center">
                      {w.name}
                      {badgeRole && <Badge role={badgeRole} size={13} />}
                    </h2>
                  </div>
                </button>
                {w.caption ? <p className="text-white/90 text-xs mb-1 line-clamp-2">{w.caption}</p> : null}
                <p className="text-white/60 text-[11px] mb-1 truncate">
                  <span>{w.skill}</span>
                  <span className="text-white/30"> · </span>
                  <span>📍 {w.location}</span>
                </p>
                {wStats.count > 0 && (
                  <p className="text-yellow-500/80 text-[11px] mb-1">
                    ★ <span className="text-white font-semibold">{wStats.overall.toFixed(1)}</span> <span className="text-white/40">({wStats.count})</span>
                  </p>
                )}
                <p className="text-white font-semibold text-base">{w.price_range}</p>
              </div>

              <div className="flex flex-col items-center gap-4 pb-1 shrink-0">
                <button onClick={() => handleToggleLike(w)} className={`flex flex-col items-center active:scale-90 transition-transform ${isLiked ? 'text-white' : 'text-white/70'}`}>
                  <svg className="w-8 h-8 drop-shadow-lg" fill={isLiked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  <span className="text-[10px] mt-0.5 font-semibold">{w.likes_count || 0}</span>
                </button>

                <button onClick={() => handleOpenComments(w)} className="flex flex-col items-center text-white/70 active:scale-90 transition-transform">
                  <svg className="w-8 h-8 drop-shadow-lg" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <span className="text-[10px] mt-0.5 font-semibold">{cCount}</span>
                </button>

                <button onClick={() => handleShareWorker(w)} className="flex flex-col items-center text-white/70 active:scale-90 transition-transform">
                  <svg className="w-8 h-8 drop-shadow-lg" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                  <span className="text-[10px] mt-0.5 font-semibold">Share</span>
                </button>
              </div>
            </div>

            {isMine ? (
              <button onClick={() => { setFullscreenWorker(null); openManageModal(w); }} className="w-full bg-white/15 border border-white/25 text-white font-semibold py-2.5 rounded-xl text-sm">Manage Post</button>
            ) : (
              <div className="flex gap-2">
                <button onClick={() => { setFullscreenWorker(null); setPublicProfileWorker(w); setIsPublicProfileOpen(true); }} className="flex-1 border border-white/25 text-white font-semibold py-2.5 rounded-xl text-sm">View Profile</button>
                <button onClick={() => { setFullscreenWorker(null); handleBookClick(w); }} className="flex-1 bg-white text-black font-semibold py-2.5 rounded-xl text-sm active:scale-95 transition-transform">Book Now</button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // === END OF PART 3 ===
  // I-paste ang PART 4 dito sa ibaba
    const todayLocalMin = (() => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  })();

  const getNotificationMeta = (notif: any) => {
    const msg = notif.message || '';
    if (msg.startsWith('__VERIFY_APPROVED__')) return { title: 'Verification Approved' };
    if (msg.startsWith('__VERIFY_REJECTED__')) return { title: 'Verification Rejected' };
    if (msg.startsWith('__VERIFY_REVOKED__')) return { title: 'Verification Revoked' };
    const lower = msg.toLowerCase();
    if (lower.includes('liked your')) return { title: 'New Like' };
    if (lower.includes('commented on')) return { title: 'New Comment' };
    if (lower.includes('wants to book') || lower.includes('booking request')) return { title: 'Booking Request' };
    if (lower.includes('request was accepted')) return { title: 'Booking Accepted' };
    if (lower.includes('request was declined')) return { title: 'Booking Declined' };
    if (lower.includes('marked as completed')) return { title: 'Booking Completed' };
    if (lower.includes('left you a') && lower.includes('review')) return { title: 'New Review' };
    return { title: 'Notification' };
  };

  return (
    <div className="flex justify-center items-center min-h-[100dvh] bg-black font-sans antialiased">
      <div className="relative w-full h-[100dvh] max-w-[400px] sm:h-[850px] bg-black overflow-hidden sm:rounded-[40px] sm:border sm:border-white/10 shadow-2xl">

        {activeTab === 'feed' && (
          <div className="absolute top-0 w-full z-50 flex flex-col px-3 sm:px-5 pt-[calc(0.25rem+env(safe-area-inset-top))] sm:pt-10 pb-1.5 sm:pb-4 bg-gradient-to-b from-black/90 to-transparent pointer-events-none">
            <div className="flex justify-between items-center mb-3">
              <h1 className="text-white font-semibold text-xl tracking-tight">Gig.</h1>
              <div className="flex items-center gap-3 pointer-events-auto">
                <button onClick={() => setIsNotifOpen(true)} className="relative text-white/80 hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  {unreadNotifs > 0 && (
                    <span className="absolute -top-1 -right-1 bg-white text-black text-[9px] font-semibold min-w-[14px] h-3.5 px-1 rounded-full flex items-center justify-center">
                      {unreadNotifs > 99 ? '99+' : unreadNotifs}
                    </span>
                  )}
                </button>
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <button
                    onClick={() => { setFeedSubTab('foryou'); }}
                    className={`transition-transform duration-200 origin-center ${feedSubTab === 'foryou' ? 'text-white scale-110' : 'text-white/40 hover:text-white/70'}`}
                  >
                    For You
                  </button>
                  <span className="text-white/20 text-sm">|</span>
                  <button
                    onClick={() => { setFeedSubTab('available'); setAvailableCategory('All'); }}
                    className={`transition-transform duration-200 origin-center ${feedSubTab === 'available' ? 'text-white scale-110' : 'text-white/40 hover:text-white/70'}`}
                  >
                    Available
                  </button>
                  {searchQuery.trim().length > 0 && (
                    <>
                      <span className="text-white/20 text-sm">|</span>
                      <button
                        onClick={() => setFeedSubTab('search')}
                        className={`transition-transform duration-200 origin-center ${feedSubTab === 'search' ? 'text-white scale-110' : 'text-white/40 hover:text-white/70'}`}
                      >
                        Search
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
            {feedSubTab === 'foryou' && (
              <div className="pointer-events-auto">
                <input
                  type="text"
                  placeholder="Search caption, skill, or name..."
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full bg-white/10 backdrop-blur-md border border-white/15 rounded-full px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm outline-none placeholder-white/30"
                />
              </div>
            )}
          </div>
        )}

        <div className="w-full h-full">
          {activeTab === 'feed' && feedSubTab === 'foryou' && renderFeed()}
          {activeTab === 'feed' && feedSubTab === 'available' && renderAvailableNow()}
          {activeTab === 'feed' && feedSubTab === 'search' && renderSearchResults()}
          {activeTab === 'bookings' && renderBookings()}
          {activeTab === 'chat' && renderChatList()}
          {activeTab === 'profile' && renderProfile()}
        </div>

        {/* THREADS-STYLE BOTTOM NAV */}
        <div className="absolute bottom-0 w-full bg-black/95 backdrop-blur-xl border-t border-white/8 flex justify-around items-center pt-1.5 sm:pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] sm:pb-5 px-2 z-50">
          <button onClick={() => { setActiveTab('feed'); setFeedSubTab('foryou'); }} className={`p-3 transition-all active:scale-90 relative ${activeTab === 'feed' ? 'text-white' : 'text-white/40'}`}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={activeTab === 'feed' ? 2 : 1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            {activeTab === 'feed' && <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full" />}
          </button>

          <button onClick={() => setActiveTab('bookings')} className={`p-3 transition-all active:scale-90 relative ${activeTab === 'bookings' ? 'text-white' : 'text-white/40'}`}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={activeTab === 'bookings' ? 2 : 1.5} viewBox="0 0 24 24">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            {activeTab === 'bookings' && <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full" />}
          </button>

          {canUploadVideo && (
            <button onClick={() => setIsCreateOpen(true)} className="p-2 transition-transform active:scale-90">
              <div className="w-10 h-10 rounded-full border-2 border-white/30 flex items-center justify-center hover:border-white/60 transition-colors">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              </div>
            </button>
          )}

          <button onClick={() => setActiveTab('chat')} className={`p-3 relative transition-all active:scale-90 ${activeTab === 'chat' ? 'text-white' : 'text-white/40'}`}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={activeTab === 'chat' ? 2 : 1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
            </svg>
            {unreadMessagesCount > 0 && (
              <span className="absolute top-2 right-2 bg-white text-black text-[8px] font-bold min-w-[14px] h-3.5 px-1 rounded-full flex items-center justify-center">
                {unreadMessagesCount > 99 ? '99+' : unreadMessagesCount}
              </span>
            )}
            {activeTab === 'chat' && <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full" />}
          </button>

          <button onClick={() => setActiveTab('profile')} className={`p-3 transition-all active:scale-90 relative ${activeTab === 'profile' ? 'text-white' : 'text-white/40'}`}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={activeTab === 'profile' ? 2 : 1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            {activeTab === 'profile' && <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full" />}
          </button>
        </div>

        {fullscreenWorker && renderFullscreenVideo()}
        {isPublicProfileOpen && renderPublicProfile()}

        {isAvatarPreviewOpen && (
          <div className="absolute inset-0 bg-black/95 z-[170] flex flex-col items-center justify-center p-6" onClick={() => setIsAvatarPreviewOpen(false)}>
            <button onClick={() => setIsAvatarPreviewOpen(false)} className="absolute top-10 right-4 text-white bg-white/10 backdrop-blur-md rounded-full p-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <div onClick={(e) => e.stopPropagation()} className="flex flex-col items-center">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="avatar" className="w-72 h-72 rounded-full object-cover border border-white/15 shadow-2xl" />
              ) : (
                <div className="w-72 h-72 bg-white/5 rounded-full flex items-center justify-center text-white/70 text-8xl font-semibold border border-white/15 shadow-2xl">
                  {userFirstName?.[0]?.toUpperCase() || session?.user?.email?.[0]?.toUpperCase() || '?'}
                </div>
              )}
              <p className="text-white font-semibold text-lg mt-5">{userFirstName ? `${userFirstName} ${userLastName}` : userFullName}</p>
              <p className="text-white/40 text-sm mt-1">{userUsernameHandle}</p>
            </div>
          </div>
        )}

        {isSettingsOpen && (
          <div className="absolute inset-0 bg-black z-[110] flex flex-col">
            <div className="flex items-center gap-3 p-4 border-b border-white/8 bg-black">
              <button onClick={() => setIsSettingsOpen(false)} className="text-white p-1">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
              </button>
              <h2 className="text-white font-semibold flex-1 tracking-tight">Settings</h2>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-6 hide-scrollbar">
              <div>
                <p className="text-white/40 text-[10px] uppercase font-semibold mb-2 px-2 tracking-wider">Account</p>
                <div className="bg-[#0a0a0a] border border-white/8 rounded-2xl overflow-hidden">
                  <button onClick={() => { setIsSettingsOpen(false); setEditFirstName(userFirstName); setEditLastName(userLastName); setEditLocation(userLocation); setEditRole(canChangeRole ? currentRole : (currentRole === 'worker' ? 'worker' : 'client')); setNewAvatar(null); setInlineError(''); setIsEditInfoOpen(true); }} className="w-full flex items-center justify-between p-4 hover:bg-white/5 border-b border-white/5 transition">
                    <span className="text-white text-sm">Edit Profile Info</span>
                    <svg className="w-4 h-4 text-white/30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                  </button>
                  <button onClick={() => setIsChangePasswordOpen(true)} className="w-full flex items-center justify-between p-4 hover:bg-white/5 border-b border-white/5 transition">
                    <span className="text-white text-sm">Change Password</span>
                    <svg className="w-4 h-4 text-white/30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                  </button>
                  <button onClick={() => setIsChangeEmailOpen(true)} className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition">
                    <span className="text-white text-sm">Change Email</span>
                    <svg className="w-4 h-4 text-white/30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                  </button>
                </div>
              </div>

              {canRequestVerification && (
                <div>
                  <p className="text-white/40 text-[10px] uppercase font-semibold mb-2 px-2 tracking-wider">Verification</p>
                  <div className="bg-[#0a0a0a] border border-white/8 rounded-2xl overflow-hidden">
                    <button onClick={() => { if (!isVerified) setIsVerificationModalOpen(true); }} className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition">
                      <span className="text-white text-sm">Request Verification</span>
                      <span className={`text-xs font-semibold ${
                        isVerified ? 'text-emerald-300/90' :
                        myVerificationRequest?.status === 'pending' ? 'text-amber-300/90' :
                        myVerificationRequest?.status === 'rejected' ? 'text-rose-300/90' :
                        'text-white/40'
                      }`}>
                        {verificationStatusLabel}
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {(currentRole === 'admin' || currentRole === 'super_admin') && (
                <div>
                  <p className="text-white/40 text-[10px] uppercase font-semibold mb-2 px-2 tracking-wider">Admin</p>
                  <div className="bg-[#0a0a0a] border border-white/8 rounded-2xl overflow-hidden">
                    <button onClick={() => { window.location.href = '/admin'; }} className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition">
                      <span className="text-white text-sm">Admin Panel</span>
                      <svg className="w-4 h-4 text-white/30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                    </button>
                  </div>
                </div>
              )}

              <div>
                <p className="text-white/40 text-[10px] uppercase font-semibold mb-2 px-2 tracking-wider">Preferences</p>
                <div className="bg-[#0a0a0a] border border-white/8 rounded-2xl overflow-hidden">
                  <div className="flex items-center justify-between p-4 border-b border-white/5">
                    <div>
                      <p className="text-white text-sm">Default Sound</p>
                      <p className="text-white/40 text-[11px] mt-0.5">Sound on when opening feed</p>
                    </div>
                    <button onClick={togglePrefSound} className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${prefSoundOn ? 'bg-white' : 'bg-white/15'}`}>
                      <span className={`absolute top-1 w-5 h-5 rounded-full transition-all ${prefSoundOn ? 'right-1 left-auto bg-black' : 'left-1 right-auto bg-white'}`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-4">
                    <div>
                      <p className="text-white text-sm">Autoplay Videos</p>
                      <p className="text-white/40 text-[11px] mt-0.5">Auto-play reels as you scroll</p>
                    </div>
                    <button onClick={togglePrefAutoplay} className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${prefAutoplay ? 'bg-white' : 'bg-white/15'}`}>
                      <span className={`absolute top-1 w-5 h-5 rounded-full transition-all ${prefAutoplay ? 'right-1 left-auto bg-black' : 'left-1 right-auto bg-white'}`} />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-white/40 text-[10px] uppercase font-semibold mb-2 px-2 tracking-wider">Notifications</p>
                <div className="bg-[#0a0a0a] border border-white/8 rounded-2xl overflow-hidden">
                  <div className="flex items-center justify-between p-4 border-b border-white/5">
                    <span className="text-white text-sm">Likes</span>
                    <button onClick={togglePrefNotifyLikes} className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${prefNotifyLikes ? 'bg-white' : 'bg-white/15'}`}>
                      <span className={`absolute top-1 w-5 h-5 rounded-full transition-all ${prefNotifyLikes ? 'right-1 left-auto bg-black' : 'left-1 right-auto bg-white'}`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-4 border-b border-white/5">
                    <span className="text-white text-sm">Comments</span>
                    <button onClick={togglePrefNotifyComments} className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${prefNotifyComments ? 'bg-white' : 'bg-white/15'}`}>
                      <span className={`absolute top-1 w-5 h-5 rounded-full transition-all ${prefNotifyComments ? 'right-1 left-auto bg-black' : 'left-1 right-auto bg-white'}`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-4 border-b border-white/5">
                    <span className="text-white text-sm">Bookings</span>
                    <button onClick={togglePrefNotifyBookings} className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${prefNotifyBookings ? 'bg-white' : 'bg-white/15'}`}>
                      <span className={`absolute top-1 w-5 h-5 rounded-full transition-all ${prefNotifyBookings ? 'right-1 left-auto bg-black' : 'left-1 right-auto bg-white'}`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-4">
                    <span className="text-white text-sm">Reviews</span>
                    <button onClick={togglePrefNotifyReviews} className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${prefNotifyReviews ? 'bg-white' : 'bg-white/15'}`}>
                      <span className={`absolute top-1 w-5 h-5 rounded-full transition-all ${prefNotifyReviews ? 'right-1 left-auto bg-black' : 'left-1 right-auto bg-white'}`} />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-white/40 text-[10px] uppercase font-semibold mb-2 px-2 tracking-wider">About</p>
                <div className="bg-[#0a0a0a] border border-white/8 rounded-2xl overflow-hidden">
                  <div className="flex items-center justify-between p-4 border-b border-white/5">
                    <span className="text-white text-sm">App Version</span>
                    <span className="text-white/40 text-sm">v1.0.0</span>
                  </div>
                  <button onClick={() => setIsTermsOpen(true)} className="w-full flex items-center justify-between p-4 hover:bg-white/5 border-b border-white/5 transition">
                    <span className="text-white text-sm">Terms of Service</span>
                    <svg className="w-4 h-4 text-white/30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                  </button>
                  <button onClick={() => setIsPrivacyOpen(true)} className="w-full flex items-center justify-between p-4 hover:bg-white/5 border-b border-white/5 transition">
                    <span className="text-white text-sm">Privacy Policy</span>
                    <svg className="w-4 h-4 text-white/30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                  </button>
                  <button onClick={() => setIsFaqOpen(true)} className="w-full flex items-center justify-between p-4 hover:bg-white/5 border-b border-white/5 transition">
                    <span className="text-white text-sm">Help / FAQ</span>
                    <svg className="w-4 h-4 text-white/30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                  </button>
                  <button onClick={() => { window.location.href = 'mailto:support@gig.app'; }} className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition">
                    <span className="text-white text-sm">Contact Support</span>
                    <svg className="w-4 h-4 text-white/30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                  </button>
                </div>
              </div>

              <div className="pt-2 pb-4">
                <button onClick={() => { setIsSettingsOpen(false); handleLogout(); }} className="w-full bg-rose-500/10 border border-rose-500/25 text-rose-300/90 font-semibold py-3 rounded-2xl text-sm hover:bg-rose-500/20 active:scale-95 transition-transform">
                  Logout
                </button>
              </div>
            </div>
          </div>
        )}

        {isChangePasswordOpen && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-sm z-[120] flex items-center justify-center p-4">
            <div className="bg-[#0a0a0a] w-full max-w-[350px] rounded-3xl p-6 border border-white/10 shadow-2xl space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-white font-semibold text-lg tracking-tight">Change Password</h2>
                <button onClick={() => { setIsChangePasswordOpen(false); setPasswordForm({ newPassword: '', confirmPassword: '' }); setInlineError(''); }} className="text-white/40 hover:text-white transition">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              {inlineError && (
                <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
                  <p className="text-rose-300/90 text-xs">{inlineError}</p>
                </div>
              )}
              <div>
                <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">New Password</label>
                <input type="password" value={passwordForm.newPassword} onChange={(e) => { setPasswordForm({...passwordForm, newPassword: e.target.value}); setInlineError(''); }} placeholder="At least 6 characters" className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors" />
              </div>
              <div>
                <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Confirm New Password</label>
                <input type="password" value={passwordForm.confirmPassword} onChange={(e) => { setPasswordForm({...passwordForm, confirmPassword: e.target.value}); setInlineError(''); }} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors" />
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={() => { setIsChangePasswordOpen(false); setPasswordForm({ newPassword: '', confirmPassword: '' }); setInlineError(''); }} className="flex-1 border border-white/15 text-white/70 font-semibold py-2.5 rounded-xl text-sm hover:bg-white/5 transition">Cancel</button>
                <button onClick={handleChangePassword} disabled={isUpdatingPassword} className="flex-1 bg-white text-black font-semibold py-2.5 rounded-xl text-sm hover:bg-white/90 disabled:opacity-50 transition">
                  {isUpdatingPassword ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        )}

        {isChangeEmailOpen && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-sm z-[120] flex items-center justify-center p-4">
            <div className="bg-[#0a0a0a] w-full max-w-[350px] rounded-3xl p-6 border border-white/10 shadow-2xl space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-white font-semibold text-lg tracking-tight">Change Email</h2>
                <button onClick={() => { setIsChangeEmailOpen(false); setEmailForm({ newEmail: '' }); setInlineError(''); }} className="text-white/40 hover:text-white transition">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              {inlineError && (
                <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
                  <p className="text-rose-300/90 text-xs">{inlineError}</p>
                </div>
              )}
              <div>
                <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Current Email</label>
                <p className="text-white/80 text-sm bg-white/5 border border-white/10 rounded-xl p-3">{session?.user?.email}</p>
              </div>
              <div>
                <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">New Email</label>
                <input type="email" value={emailForm.newEmail} onChange={(e) => { setEmailForm({...emailForm, newEmail: e.target.value}); setInlineError(''); }} placeholder="new@example.com" className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors" />
              </div>
              <p className="text-white/40 text-[10px]">You'll need to confirm via a verification link sent to your new email.</p>
              <div className="flex gap-2 pt-2">
                <button onClick={() => { setIsChangeEmailOpen(false); setEmailForm({ newEmail: '' }); setInlineError(''); }} className="flex-1 border border-white/15 text-white/70 font-semibold py-2.5 rounded-xl text-sm hover:bg-white/5 transition">Cancel</button>
                <button onClick={handleChangeEmail} disabled={isUpdatingEmail} className="flex-1 bg-white text-black font-semibold py-2.5 rounded-xl text-sm hover:bg-white/90 disabled:opacity-50 transition">
                  {isUpdatingEmail ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        )}

        {isTermsOpen && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-sm z-[120] flex items-center justify-center p-4">
            <div className="bg-[#0a0a0a] w-full max-w-[350px] rounded-3xl border border-white/10 shadow-2xl max-h-[80%] flex flex-col">
              <div className="flex justify-between items-center p-4 border-b border-white/8">
                <h2 className="text-white font-semibold text-lg tracking-tight">Terms of Service</h2>
                <button onClick={() => setIsTermsOpen(false)} className="text-white/40 hover:text-white transition">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <div className="px-4 pt-3 shrink-0">
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5">
                  <p className="text-amber-300/90 text-[10px] leading-snug">Draft version — for MVP testing only. Subject to legal review before public launch.</p>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 text-white/70 text-xs space-y-3 hide-scrollbar">
                <p><strong className="text-white">1. Acceptance</strong><br />By using Gig, you agree to these Terms. If you disagree, please don't use the app.</p>
                <p><strong className="text-white">2. Accounts</strong><br />You must provide accurate information when creating an account. You're responsible for keeping your login credentials secure.</p>
                <p><strong className="text-white">3. Roles</strong><br />Workers offer skills/services. Clients book and pay workers. Gig is not a party to any agreement between users.</p>
                <p><strong className="text-white">4. Content</strong><br />You own the videos/photos you upload. Don't upload illegal, harmful, or misleading content.</p>
                <p><strong className="text-white">5. Payments</strong><br />Payment terms are agreed between Client and Worker. Gig is not responsible for payment disputes.</p>
                <p><strong className="text-white">6. Conduct</strong><br />Harassment, spam, and fraudulent behavior are prohibited. Violation may result in account removal.</p>
                <p><strong className="text-white">7. Verification</strong><br />Verification is optional. A verified badge indicates that a worker's government ID has been reviewed by Gig admins. It is not a guarantee of service quality. Providing false information or AI-generated content may result in account suspension.</p>
                <p><strong className="text-white">8. Changes</strong><br />We may update these Terms. Continued use after changes constitutes acceptance.</p>
              </div>
            </div>
          </div>
        )}

        {isPrivacyOpen && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-sm z-[120] flex items-center justify-center p-4">
            <div className="bg-[#0a0a0a] w-full max-w-[350px] rounded-3xl border border-white/10 shadow-2xl max-h-[80%] flex flex-col">
              <div className="flex justify-between items-center p-4 border-b border-white/8">
                <h2 className="text-white font-semibold text-lg tracking-tight">Privacy Policy</h2>
                <button onClick={() => setIsPrivacyOpen(false)} className="text-white/40 hover:text-white transition">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <div className="px-4 pt-3 shrink-0">
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5">
                  <p className="text-amber-300/90 text-[10px] leading-snug">Draft version — for MVP testing only. Subject to legal review before public launch.</p>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 text-white/70 text-xs space-y-3 hide-scrollbar">
                <p><strong className="text-white">Information We Collect</strong><br />Email, name, birthdate, location, mobile number, and profile picture provided during registration.</p>
                <p><strong className="text-white">How We Use It</strong><br />To enable bookings, messaging, and profile visibility. We don't sell your data to third parties.</p>
                <p><strong className="text-white">Content You Share</strong><br />Videos, captions, and comments are visible to other users. Reviews and ratings are public.</p>
                <p><strong className="text-white">Verification Documents</strong><br />If you request verification, we collect your government ID and a selfie with your ID. These documents are stored securely and are only accessible to Gig admins for review. They are deleted within 30 days after review. You can request deletion at any time by contacting support.</p>
                <p><strong className="text-white">Data Storage</strong><br />Your data is stored securely via Supabase. Messages are retained for communication purposes.</p>
                <p><strong className="text-white">Your Rights</strong><br />You can edit your profile, change your email/password, or request account deletion via support.</p>
                <p><strong className="text-white">Contact</strong><br />For privacy questions, email support@gig.app.</p>
              </div>
            </div>
          </div>
        )}

        {isFaqOpen && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-sm z-[120] flex items-center justify-center p-4">
            <div className="bg-[#0a0a0a] w-full max-w-[350px] rounded-3xl border border-white/10 shadow-2xl max-h-[80%] flex flex-col">
              <div className="flex justify-between items-center p-4 border-b border-white/8">
                <h2 className="text-white font-semibold text-lg tracking-tight">Help / FAQ</h2>
                <button onClick={() => setIsFaqOpen(false)} className="text-white/40 hover:text-white transition">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <div className="px-4 pt-3 shrink-0">
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5">
                  <p className="text-amber-300/90 text-[10px] leading-snug">Draft version — for MVP testing only. Subject to legal review before public launch.</p>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 text-white/70 text-xs space-y-4 hide-scrollbar">
                <div>
                  <p className="text-white font-semibold mb-1">How do I book a worker?</p>
                  <p>Tap "Book" on any worker's video or profile. Fill in the date, venue, budget, and payment method, then send the request.</p>
                </div>
                <div>
                  <p className="text-white font-semibold mb-1">How do I become a worker?</p>
                  <p>During sign-up, select "Worker." Then tap the + button at the bottom to upload videos of your skills.</p>
                </div>
                <div>
                  <p className="text-white font-semibold mb-1">How do reviews work?</p>
                  <p>After a booking is completed, the client can leave a review with 3 ratings (quality, punctuality, communication) and a written note.</p>
                </div>
                <div>
                  <p className="text-white font-semibold mb-1">Can I delete a post?</p>
                  <p>Yes. On your Profile, tap Manage on any post to edit or delete it.</p>
                </div>
                <div>
                  <p className="text-white font-semibold mb-1">How do I turn on Available Now?</p>
                  <p>Go to Profile, toggle "Available Now" on. Your video will appear in Available Now tab.</p>
                </div>
                <div>
                  <p className="text-white font-semibold mb-1">How do I get verified?</p>
                  <p>Go to Settings → Request Verification. Upload a valid government ID and a selfie with your ID. Our admin team will review your request within 24-48 hours.</p>
                </div>
                <div>
                  <p className="text-white font-semibold mb-1">How do I report a problem?</p>
                  <p>Email us at support@gig.app with details. We respond within 24-48 hours.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {isGuidelinesOpen && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-sm z-[130] flex items-center justify-center p-4">
            <div className="bg-[#0a0a0a] w-full max-w-[350px] rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
              <div className="flex justify-between items-center p-4 border-b border-white/8">
                <h2 className="text-white font-semibold text-lg tracking-tight">Get Verified</h2>
                <button onClick={() => setIsGuidelinesOpen(false)} className="text-white/40 hover:text-white transition">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <div className="p-5 space-y-4">
                <div className="flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-sky-500/10 border border-sky-500/25 flex items-center justify-center">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" fill="#60A5FA" fillOpacity="0.9" />
                      <path d="M8 12l3 3 5-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </div>
                <p className="text-white text-sm font-semibold text-center">Earn your Verified Badge</p>
                <p className="text-white/50 text-xs text-center leading-relaxed">
                  Get a blue checkmark on your profile, posts, and chats. Build trust with clients and stand out from other workers.
                </p>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-2">
                  <p className="text-white text-xs font-semibold">Requirements</p>
                  <ul className="text-white/50 text-[11px] space-y-1.5">
                    <li>Valid government ID (passport, driver's license, PhilSys, etc.)</li>
                    <li>Selfie with your ID</li>
                    <li>At least 1 post on your profile</li>
                    <li>Full name must match your ID</li>
                    <li>Video must show your real face (not AI-generated)</li>
                  </ul>
                </div>
                <div className="bg-white/5 border border-white/8 rounded-xl p-3">
                  <p className="text-white/60 text-[11px] text-center">
                    To request verification, go to <span className="text-white font-semibold">Settings → Request Verification</span>.
                  </p>
                </div>
                <button onClick={() => setIsGuidelinesOpen(false)} className="w-full bg-white text-black font-semibold py-2.5 rounded-xl text-sm hover:bg-white/90 transition active:scale-95">Got it</button>
              </div>
            </div>
          </div>
        )}

        {isCommentsOpen && commentsWorker && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-[170] flex items-end justify-center" onClick={() => setIsCommentsOpen(false)}>
            <div className="bg-[#0a0a0a] w-full max-w-[400px] rounded-t-3xl border-t border-white/10 shadow-2xl flex flex-col max-h-[92%]" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between p-4 border-b border-white/8 shrink-0">
                <h2 className="text-white font-semibold text-sm tracking-tight">Comments ({commentsList.length})</h2>
                <button onClick={() => setIsCommentsOpen(false)} className="text-white/40 hover:text-white transition">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4 hide-scrollbar">
                {commentsList.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-3">
                      <svg className="w-6 h-6 text-white/30" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                    </div>
                    <p className="text-white/40 text-sm">No comments yet. Be the first.</p>
                  </div>
                ) : (() => {
                  const roots = commentsList.filter(c => !c.parent_id);
                  const repliesOf = (pid: any) => commentsList.filter(c => c.parent_id === pid);
                  const CommentRow = ({ c, isReply = false }: { c: any; isReply?: boolean }) => {
                    const badgeRole = c.user_id ? getBadgeRole(c.user_id) : null;
                    return (
                      <div className="flex gap-3">
                        {c.user_avatar ? (
                          <img src={c.user_avatar} className={`${isReply ? 'w-7 h-7' : 'w-9 h-9'} rounded-full object-cover border border-white/10 shrink-0`} />
                        ) : (
                          <div className={`${isReply ? 'w-7 h-7 text-[10px]' : 'w-9 h-9 text-xs'} bg-white/10 rounded-full flex items-center justify-center text-white/70 font-semibold shrink-0`}>
                            {(c.user_name?.[0] || 'U').toUpperCase()}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <p className={`text-white font-semibold flex items-center ${isReply ? 'text-xs' : 'text-xs'}`}>
                              {c.user_name || 'User'}
                              {badgeRole && <Badge role={badgeRole} size={11} />}
                            </p>
                            <span className="text-white/30 text-[10px]">{formatRelativeTime(c.created_at)}</span>
                          </div>
                          <p className={`text-white/80 break-words ${isReply ? 'text-xs' : 'text-sm'}`}>{c.text}</p>
                          <div className="flex items-center gap-3 mt-1">
                            {!isReply && (
                              <button onClick={() => setReplyingToComment(c)} className="text-white/40 hover:text-white text-[10px] font-semibold transition">Reply</button>
                            )}
                            {(c.user_id === session?.user?.id || commentsWorker?.user_id === session?.user?.id) && (
                              <button onClick={() => handleDeleteComment(c.id)} className="text-rose-400/70 hover:text-rose-300 text-[10px] font-semibold transition">Delete</button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  };
                  return roots.map(c => (
                    <div key={c.id} className="space-y-3">
                      <CommentRow c={c} />
                      {repliesOf(c.id).map(r => (
                        <div key={r.id} className="ml-10 pl-3 border-l border-white/10">
                          <CommentRow c={r} isReply />
                        </div>
                      ))}
                    </div>
                  ));
                })()}
              </div>

              {replyingToComment && (
                <div className="px-4 py-2 bg-white/5 border-t border-white/8 flex items-center justify-between">
                  <p className="text-white/50 text-xs truncate">Replying to {replyingToComment.user_name}: "{replyingToComment.text}"</p>
                  <button onClick={() => setReplyingToComment(null)} className="text-white/40 hover:text-white text-xs ml-2">✕</button>
                </div>
              )}

              <div className="p-3 pb-[calc(2rem+env(safe-area-inset-bottom))] border-t border-white/8 flex gap-2 items-center shrink-0 bg-[#0a0a0a]">
                <input type="text" placeholder={replyingToComment ? "Write a reply..." : "Add a comment..."} value={commentInput} onChange={(e) => setCommentInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') handlePostComment(); }} className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2.5 text-white text-sm outline-none focus:border-white/30 transition-colors placeholder-white/30" />
                <button onClick={handlePostComment} disabled={isPostingComment || !commentInput.trim()} className="bg-white text-black px-4 py-2.5 rounded-full text-sm font-semibold disabled:opacity-40 active:scale-95 transition-transform">
                  {isPostingComment ? '...' : 'Post'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* === END OF PART 4 === */}
        {/* I-paste ang PART 5 dito sa ibaba */}
                {manageWorker && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
            <div className="bg-[#0a0a0a] w-full max-w-[350px] rounded-3xl p-6 border border-white/10 shadow-2xl space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-white font-semibold text-lg tracking-tight">Manage Post</h2>
                <button onClick={() => setManageWorker(null)} className="text-white/40 hover:text-white transition">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              {inlineError && (
                <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
                  <p className="text-rose-300/90 text-xs">{inlineError}</p>
                </div>
              )}
              <div>
                <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Skill (Read-only)</label>
                <input type="text" value={manageWorker.skill || ''} disabled className="w-full bg-white/[0.03] border border-white/10 rounded-xl p-3 text-white/40 text-sm outline-none cursor-not-allowed" />
              </div>
              <div>
                <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Caption</label>
                <textarea value={manageCaption} onChange={(e) => setManageCaption(e.target.value)} rows={2} placeholder="Describe your video..." className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors resize-none placeholder-white/30" />
              </div>
              <div>
                <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Price (₱)</label>
                <input type="number" value={managePrice} onChange={(e) => setManagePrice(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors" />
              </div>
              <div>
                <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Location</label>
                <input type="text" value={manageLocation} onChange={(e) => setManageLocation(e.target.value)} placeholder="e.g. Manila" className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors" />
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={handleDeletePost} className="flex-1 border border-rose-500/30 text-rose-300/90 font-semibold py-2.5 rounded-xl text-sm hover:bg-rose-500/10 active:scale-95 transition-transform">Delete</button>
                <button onClick={handleSaveManage} disabled={isManagingSaving} className="flex-1 bg-white text-black font-semibold py-2.5 rounded-xl text-sm hover:bg-white/90 disabled:opacity-50 active:scale-95 transition-transform">
                  {isManagingSaving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        )}

        {isClientInfoOpen && clientInfoUser && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-[120] flex items-center justify-center p-4">
            <div className="bg-[#0a0a0a] w-full max-w-[320px] rounded-3xl p-6 border border-white/10 shadow-2xl text-center">
              <div className="flex justify-end mb-2">
                <button onClick={() => setIsClientInfoOpen(false)} className="text-white/40 hover:text-white transition">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              {clientInfoUser.avatar_url ? (
                <img src={clientInfoUser.avatar_url} className="w-20 h-20 rounded-full object-cover border border-white/15 mx-auto mb-3" />
              ) : (
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center text-white/70 text-2xl font-semibold mx-auto mb-3 border border-white/15">
                  {(clientInfoUser.name?.[0] || 'U').toUpperCase()}
                </div>
              )}
              <h2 className="text-white font-semibold text-lg flex items-center justify-center">
                {clientInfoUser.name}
                {(() => { const br = getBadgeRole(clientInfoUser.user_id); return br ? <Badge role={br} size={16} /> : null; })()}
              </h2>
              <p className="text-white/40 text-xs mt-1 capitalize">{clientInfoUser.role}</p>
            </div>
          </div>
        )}

        {isReviewOpen && selectedBookingForReview && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-sm z-[120] flex items-end justify-center pb-0 transition-opacity">
            <div className="bg-[#0a0a0a] w-full max-w-[400px] rounded-t-3xl p-6 border-t border-white/10 shadow-2xl max-h-[85%] overflow-y-auto hide-scrollbar">
              <div className="flex justify-between items-center mb-5">
                <h2 className="text-white font-semibold text-lg tracking-tight">Leave a Review</h2>
                <button onClick={() => { setIsReviewOpen(false); setInlineError(''); }} className="text-white/40 hover:text-white transition">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              {inlineError && (
                <div className="mb-4 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
                  <p className="text-rose-300/90 text-xs">{inlineError}</p>
                </div>
              )}

              {[
                { key: 'rating_quality', label: 'Quality of Work' },
                { key: 'rating_punctuality', label: 'Punctuality' },
                { key: 'rating_communication', label: 'Communication' },
              ].map(({ key, label }) => (
                <div key={key} className="mb-4">
                  <p className="text-[11px] text-white/40 uppercase font-semibold mb-2 tracking-wider">{label}</p>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map(n => (
                      <button key={n} onClick={() => setReviewForm(prev => ({ ...prev, [key]: n }))} className={`text-2xl transition-transform ${(reviewForm as any)[key] >= n ? 'text-yellow-500/80' : 'text-white/20'} hover:scale-110 active:scale-95`}>★</button>
                    ))}
                  </div>
                </div>
              ))}

              <div className="mb-4">
                <p className="text-[11px] text-white/40 uppercase font-semibold mb-2 tracking-wider">Would you recommend?</p>
                <div className="flex gap-2">
                  <button onClick={() => setReviewForm(prev => ({ ...prev, like_or_dislike: 'like' }))} className={`flex-1 py-2 rounded-xl text-sm font-semibold transition ${reviewForm.like_or_dislike === 'like' ? 'bg-white text-black' : 'bg-white/5 text-white/40 border border-white/10'}`}>Yes</button>
                  <button onClick={() => setReviewForm(prev => ({ ...prev, like_or_dislike: 'dislike' }))} className={`flex-1 py-2 rounded-xl text-sm font-semibold transition ${reviewForm.like_or_dislike === 'dislike' ? 'bg-white text-black' : 'bg-white/5 text-white/40 border border-white/10'}`}>No</button>
                </div>
              </div>

              <div className="mb-5">
                <p className="text-[11px] text-white/40 uppercase font-semibold mb-2 tracking-wider">Written Review</p>
                <textarea value={reviewForm.written_text} onChange={(e) => setReviewForm(prev => ({ ...prev, written_text: e.target.value }))} placeholder="Share your experience..." rows={3} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 resize-none placeholder-white/30" />
              </div>

              <button onClick={handleSubmitReview} disabled={isSubmittingReview} className="w-full bg-white text-black font-semibold py-3.5 rounded-xl text-sm hover:bg-white/90 transition-colors disabled:opacity-50 active:scale-95">
                {isSubmittingReview ? 'Saving...' : 'Submit Review'}
              </button>
            </div>
          </div>
        )}

        {isChatOpen && activeChatUser && (
          <div className="absolute inset-0 bg-black z-[100] flex flex-col">
            <div className="flex items-center gap-2 p-4 border-b border-white/8 bg-black">
              <button onClick={() => { setIsChatOpen(false); setReplyToMessage(null); setLongPressMessage(null); setIsEmojiOpen(false); }} className="text-white p-1">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
              </button>
              <button onClick={handleChatHeaderClick} className="flex items-center gap-3 flex-1 text-left min-w-0">
                <div className="relative shrink-0">
                  {activeChatUser.avatar_url ? (
                    <img src={activeChatUser.avatar_url} className="w-9 h-9 rounded-full object-cover border border-white/10" />
                  ) : (
                    <div className="w-9 h-9 bg-white/5 rounded-full flex items-center justify-center text-white/70 text-xs font-semibold border border-white/10">{activeChatUser.name?.[0] || '?'}</div>
                  )}
                  {isActiveNow(lastActiveByUser[activeChatUser.user_id]) && <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-white border border-black" />}
                </div>
                <div className="min-w-0">
                  <h2 className="text-white font-semibold text-sm flex items-center truncate">
                    {displayChatName}
                    {(() => { const br = getBadgeRole(activeChatUser.user_id); return br ? <Badge role={br} size={12} /> : null; })()}
                  </h2>
                  <p className="text-white/40 text-[10px] capitalize">
                    {typingUsers[activeChatUser.user_id] ? (
                      <span className="text-white/70 italic">Typing...</span>
                    ) : isActiveNow(lastActiveByUser[activeChatUser.user_id]) ? (
                      <span className="text-white/70">Active now</span>
                    ) : (
                      activeLabel(lastActiveByUser[activeChatUser.user_id]) || activeChatUser.role
                    )}
                  </p>
                </div>
              </button>
              <button onClick={handleChatHeaderClick} className="text-white/40 hover:text-white p-1.5 transition" title="View Profile" aria-label="View Profile">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
              </button>
              <button onClick={handleOpenChatSettings} className="text-white/40 hover:text-white p-1.5 transition" title="Chat Settings" aria-label="Chat Settings">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-1 hide-scrollbar">
              {renderChatRoomMessages()}
              <div ref={messagesEndRef} />
            </div>

            {isEmojiOpen && (
              <div className="px-4 pb-2 bg-[#0a0a0a] border-t border-white/8">
                <div className="grid grid-cols-5 gap-2 pt-2">
                  {EMOJIS.map(e => (
                    <button key={e} onClick={() => handleInsertEmoji(e)} className="text-2xl hover:scale-125 transition-transform p-2 rounded-lg hover:bg-white/5">{e}</button>
                  ))}
                </div>
              </div>
            )}

            {replyToMessage && (
              <div className="px-4 py-2 bg-[#0a0a0a] border-t border-white/8 flex items-center gap-2">
                <div className="flex-1 pl-2 border-l-2 border-white/20">
                  <p className="text-[10px] text-white/40 font-semibold">
                    Replying to {replyToMessage.sender_id === session.user.id ? 'yourself' : displayChatName}
                  </p>
                  <p className="text-xs text-white/60 truncate">
                    {replyToMessage.deleted_at ? 'Deleted' : replyToMessage.image_url && !replyToMessage.message ? 'Photo' : replyToMessage.message}
                  </p>
                </div>
                <button onClick={() => setReplyToMessage(null)} className="text-white/40 hover:text-white transition">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            )}

            <form onSubmit={handleSendMessage} className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] border-t border-white/8 bg-[#0a0a0a] flex gap-2 items-center">
              <button type="button" onClick={() => fileInputRef.current?.click()} className="bg-white/5 border border-white/10 rounded-full w-10 h-10 flex items-center justify-center text-white/60 shrink-0 hover:bg-white/10 hover:text-white transition-colors" aria-label="Attach image">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => handleImagePick(e.target.files?.[0] || null)} />
              <button type="button" onClick={() => setIsEmojiOpen(prev => !prev)} className="bg-white/5 border border-white/10 rounded-full w-10 h-10 flex items-center justify-center text-white/60 shrink-0 hover:bg-white/10 hover:text-white transition-colors" aria-label="Emoji">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </button>
              <input ref={messageInputRef} type="text" value={newMessage} onChange={(e) => handleInputChange(e.target.value)} placeholder="Type a message..." className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2.5 text-white text-sm outline-none focus:border-white/30 transition-colors placeholder-white/30" />
              {newMessage.trim() ? (
                <button type="submit" className="bg-white text-black p-2.5 rounded-full shrink-0 active:scale-90 transition-transform" aria-label="Send">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                </button>
              ) : (
                <button type="button" onClick={handleQuickReaction} className="bg-white text-black w-10 h-10 rounded-full shrink-0 text-lg flex items-center justify-center active:scale-90 transition-transform" aria-label="Quick reaction">
                  {quickReaction}
                </button>
              )}
            </form>

            {longPressMessage && (
              <div className="absolute inset-0 z-[130] bg-black/40 backdrop-blur-sm" onClick={closeLongPressMenu}>
                <div
                  className="absolute bg-[#1a1a1a] border border-white/15 rounded-2xl shadow-2xl py-2 min-w-[160px]"
                  style={{ left: Math.min(Math.max(longPressPosition.x - 60, 10), 230), top: Math.min(Math.max(longPressPosition.y - 80, 10), 650) }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {!longPressMessage.deleted_at && (
                    <>
                      <button onClick={handleLongPressReply} className="w-full text-left px-4 py-2.5 text-sm text-white hover:bg-white/10 flex items-center gap-2 transition">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" /></svg>
                        Reply
                      </button>
                      <button onClick={() => { setReactionTargetMsgId(longPressMessage.id); setIsReactionPickerOpen(true); }} className="w-full text-left px-4 py-2.5 text-sm text-white hover:bg-white/10 flex items-center gap-2 transition">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        React
                      </button>
                      {longPressMessage.sender_id === session.user.id && (
                        <button onClick={handleLongPressDelete} className="w-full text-left px-4 py-2.5 text-sm text-rose-300/90 hover:bg-rose-500/10 flex items-center gap-2 transition">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          Delete
                        </button>
                      )}
                    </>
                  )}
                  {longPressMessage.deleted_at && <p className="px-4 py-2.5 text-sm text-white/40">Message deleted</p>}
                </div>
              </div>
            )}

            {isReactionPickerOpen && longPressMessage && (
              <div className="absolute inset-0 z-[140] bg-black/60 flex items-center justify-center p-4" onClick={() => { setIsReactionPickerOpen(false); setReactionTargetMsgId(null); }}>
                <div className="bg-[#0a0a0a] border border-white/15 rounded-2xl p-4" onClick={(e) => e.stopPropagation()}>
                  <p className="text-white/60 text-xs mb-3 text-center">React with</p>
                  <div className="flex gap-2">
                    {REACTION_EMOJIS.map(e => (
                      <button key={e} onClick={() => handleReactToMessage(e)} className="text-3xl hover:scale-125 transition-transform">{e}</button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {reactionsPopupMsg && (
              <div className="absolute inset-0 z-[140] bg-black/60 flex items-center justify-center p-4" onClick={() => setReactionsPopupMsg(null)}>
                <div className="bg-[#0a0a0a] border border-white/15 rounded-2xl p-4 min-w-[240px] max-h-[60vh] overflow-y-auto hide-scrollbar" onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-between items-center mb-3">
                    <p className="text-white text-sm font-semibold">Reactions</p>
                    <button onClick={() => setReactionsPopupMsg(null)} className="text-white/40 hover:text-white transition">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                  {reactionsPopupMsg.reactions && Object.entries(reactionsPopupMsg.reactions).map(([emoji, users]: any) => {
                    const arr = Array.isArray(users) ? users : [];
                    return (
                      <div key={emoji} className="mb-3">
                        <p className="text-[11px] text-white/40 mb-1">{emoji} {arr.length}</p>
                        {arr.map((uid: string) => {
                          const isMe = uid === session?.user?.id;
                          const displayName = isMe ? 'You' : (uid === activeChatUser?.user_id ? displayChatName : 'User');
                          return (
                            <div key={uid} className="flex items-center gap-2 py-1">
                              {getAvatarForUser(uid, displayName)}
                              <span className="text-white text-xs">{displayName}</span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {imagePreviewUrl && imagePreviewFile && (
          <div className="absolute inset-0 bg-black/95 z-[130] flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-white/8">
              <button onClick={cancelImagePreview} className="text-white/60 text-sm hover:text-white transition">Cancel</button>
              <h2 className="text-white font-semibold text-sm">Send Photo</h2>
              <button onClick={handleSendImage} disabled={isUploadingImage} className="bg-white text-black px-4 py-1.5 rounded-full text-sm font-semibold disabled:opacity-50 active:scale-95 transition-transform">
                {isUploadingImage ? 'Sending...' : 'Send'}
              </button>
            </div>
            <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
              <img src={imagePreviewUrl} alt="preview" className="max-w-full max-h-full object-contain rounded-2xl" />
            </div>
            <div className="p-4 border-t border-white/8">
              <input type="text" placeholder="Add a caption (optional)..." value={imageCaption} onChange={(e) => setImageCaption(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-full px-4 py-3 text-white text-sm outline-none focus:border-white/30 transition-colors placeholder-white/30" />
            </div>
          </div>
        )}

        {isChatSettingsOpen && activeChatUser && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-[130] flex items-center justify-center p-4">
            <div className="bg-[#0a0a0a] w-full max-w-[320px] rounded-3xl p-5 border border-white/10 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto hide-scrollbar">
              <div className="flex justify-between items-center">
                <h2 className="text-white font-semibold text-base tracking-tight">Chat Settings</h2>
                <button onClick={() => setIsChatSettingsOpen(false)} className="text-white/40 hover:text-white transition p-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>

              <div className="flex items-center gap-3 pb-3 border-b border-white/8">
                {activeChatUser.avatar_url ? (
                  <img src={activeChatUser.avatar_url} className="w-10 h-10 rounded-full object-cover border border-white/10" />
                ) : (
                  <div className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center text-white/70 font-semibold text-sm border border-white/10">{activeChatUser.name?.[0] || '?'}</div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-white font-semibold text-xs truncate">{activeChatUser.name}</p>
                  <p className="text-white/40 text-[10px] capitalize">{activeChatUser.role}</p>
                </div>
                <button onClick={handleChatHeaderClick} className="text-white/60 hover:text-white text-[11px] font-semibold shrink-0 transition">
                  View Profile
                </button>
              </div>

              <div>
                <label className="text-[10px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Nickname</label>
                <input type="text" placeholder="Set a nickname..." value={nicknameInput} onChange={(e) => setNicknameInput(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl p-2.5 text-white text-xs outline-none focus:border-white/30 transition-colors placeholder-white/30" />
              </div>

              <div>
                <p className="text-[10px] text-white/40 mb-2 block uppercase font-semibold tracking-wider">Quick Reaction</p>
                <div className="flex gap-1.5">
                  {QUICK_REACTIONS.map(e => (
                    <button key={e} onClick={() => handleSetQuickReaction(e)} className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg transition-all ${quickReaction === e ? 'bg-white/15 border border-white/40 scale-105' : 'bg-white/5 border border-white/10 hover:bg-white/10'}`}>{e}</button>
                  ))}
                </div>
              </div>

              <button onClick={() => setIsMediaGalleryOpen(true)} className="w-full bg-white/5 border border-white/10 text-white/80 text-xs font-semibold py-2.5 rounded-xl hover:bg-white/10 transition flex items-center justify-center gap-2">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                View All Media ({mediaMessages.length})
              </button>

              <div className="flex gap-2 pt-1">
                <button onClick={() => setIsChatSettingsOpen(false)} className="flex-1 border border-white/15 text-white/70 font-semibold py-2.5 rounded-xl text-xs hover:bg-white/5 transition">Cancel</button>
                <button onClick={handleSaveChatSettings} disabled={isSavingSettings} className="flex-1 bg-white text-black font-semibold py-2.5 rounded-xl text-xs hover:bg-white/90 disabled:opacity-50 transition">
                  {isSavingSettings ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        )}

        {isMediaGalleryOpen && activeChatUser && (
          <div className="absolute inset-0 bg-black z-[140] flex flex-col">
            <div className="flex items-center gap-3 p-4 border-b border-white/8 bg-black">
              <button onClick={() => { setIsMediaGalleryOpen(false); setMediaPreviewUrl(null); }} className="text-white p-1">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
              </button>
              <h2 className="text-white font-semibold text-base tracking-tight">Shared Media ({mediaMessages.length})</h2>
            </div>
            <div className="flex-1 overflow-y-auto p-4 hide-scrollbar">
              {mediaMessages.length === 0 ? (
                <p className="text-white/40 text-sm text-center py-8">No shared photos yet.</p>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {mediaMessages.map(m => (
                    <button key={m.id} onClick={() => setMediaPreviewUrl(m.image_url)} className="aspect-square rounded-xl overflow-hidden border border-white/5 bg-gray-900">
                      <img src={m.image_url} alt="media" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            {mediaPreviewUrl && (
              <div className="absolute inset-0 bg-black/95 z-[150] flex flex-col">
                <div className="flex items-center justify-between p-4 border-b border-white/8">
                  <button onClick={() => setMediaPreviewUrl(null)} className="text-white p-1">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                  </button>
                  <h3 className="text-white font-semibold text-sm">Photo</h3>
                  <div className="w-6" />
                </div>
                <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
                  <img src={mediaPreviewUrl} alt="preview" className="max-w-full max-h-full object-contain rounded-2xl" />
                </div>
              </div>
            )}
          </div>
        )}

        {isEditInfoOpen && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-sm z-[120] flex items-center justify-center p-4 transition-opacity">
            <div className="bg-[#0a0a0a] w-full max-w-[350px] rounded-3xl p-6 border border-white/10 shadow-2xl space-y-4 max-h-[90%] overflow-y-auto hide-scrollbar">
              <h2 className="text-white font-semibold text-lg tracking-tight">Edit Profile Info</h2>
              {inlineError && (
                <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
                  <p className="text-rose-300/90 text-xs">{inlineError}</p>
                </div>
              )}

              <div className="flex flex-col items-center gap-2 pb-3 border-b border-white/8">
                <div className="w-24 h-24 rounded-full overflow-hidden border border-white/15 bg-white/5 flex items-center justify-center">
                  {newAvatar ? (
                    <img src={URL.createObjectURL(newAvatar)} alt="new avatar" className="w-full h-full object-cover" />
                  ) : profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white/70 text-3xl font-semibold">
                      {userFirstName?.[0]?.toUpperCase() || session?.user?.email?.[0]?.toUpperCase() || '?'}
                    </span>
                  )}
                </div>
                <label className="cursor-pointer bg-white/10 border border-white/15 text-white text-xs font-semibold px-4 py-2 rounded-full hover:bg-white/15 transition">
                  Change Picture
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => setNewAvatar(e.target.files?.[0] || null)} />
                </label>
                {newAvatar && <p className="text-white/40 text-[10px] truncate max-w-[200px]">{newAvatar.name}</p>}
              </div>

              <div>
                <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">First Name</label>
                <input type="text" value={editFirstName} onChange={(e) => setEditFirstName(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors" />
              </div>
              <div>
                <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Last Name</label>
                <input type="text" value={editLastName} onChange={(e) => setEditLastName(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors" />
              </div>
              <div>
                <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Location</label>
                <input type="text" value={editLocation} onChange={(e) => setEditLocation(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors" />
              </div>

              {canChangeRole ? (
                <div>
                  <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Role</label>
                  <select value={editRole} onChange={(e) => setEditRole(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors">
                    <option value="client">Client</option>
                    <option value="worker">Worker</option>
                  </select>
                </div>
              ) : (
                <div>
                  <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Role (locked)</label>
                  <div className="w-full bg-white/[0.03] border border-white/10 rounded-xl p-3 text-white/40 text-sm capitalize flex items-center gap-2">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                    {currentRole === 'super_admin' ? 'Super Admin' : 'Admin'} — locked
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button onClick={() => { setIsEditInfoOpen(false); setNewAvatar(null); setInlineError(''); }} className="flex-1 border border-white/15 text-white/70 font-semibold py-2.5 rounded-xl text-sm hover:bg-white/5 transition">Cancel</button>
                <button onClick={handleSaveProfileAndInfo} disabled={isUpdatingInfo} className="flex-1 bg-white text-black font-semibold py-2.5 rounded-xl text-sm hover:bg-white/90 disabled:opacity-50 transition">
                  {isUpdatingInfo ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        )}

        {isBookingOpen && selectedWorker && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-end justify-center pb-20 transition-opacity">
            <div className="bg-[#0a0a0a] w-full max-w-[400px] rounded-t-3xl p-6 border-t border-white/10 shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-white font-semibold text-lg tracking-tight">Book {selectedWorker.name}</h2>
                <button onClick={() => { setIsBookingOpen(false); setInlineError(''); }} className="text-white/40 hover:text-white transition">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              {inlineError && (
                <div className="mb-4 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
                  <p className="text-rose-300/90 text-xs">{inlineError}</p>
                </div>
              )}
              <div className="space-y-4 mb-6">
                <div>
                  <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Event Date & Time</label>
                  <input type="datetime-local" min={todayLocalMin} value={bookingForm.date} onChange={(e) => { setBookingForm({...bookingForm, date: e.target.value}); setInlineError(''); }} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors" />
                </div>
                <div>
                  <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Location / Venue</label>
                  <input type="text" placeholder="Enter venue..." value={bookingForm.location} onChange={(e) => { setBookingForm({...bookingForm, location: e.target.value}); setInlineError(''); }} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors placeholder-white/30" />
                </div>
                <div>
                  <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Offer Amount (₱)</label>
                  <input type="number" min={1} placeholder="3500" value={bookingForm.budget} onChange={(e) => setBookingForm({...bookingForm, budget: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors placeholder-white/30" />
                </div>
                <div>
                  <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Payment Method</label>
                  <select value={bookingForm.paymentMethod} onChange={(e) => setBookingForm({...bookingForm, paymentMethod: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors">
                    <option value="GCash">GCash</option>
                    <option value="Maya">Maya</option>
                    <option value="Cash">Cash on Hand</option>
                  </select>
                </div>
              </div>
              <button onClick={handleSendBooking} className="w-full bg-white text-black font-semibold py-3.5 rounded-xl text-sm hover:bg-white/90 transition-colors active:scale-95">Send Booking Request</button>
            </div>
          </div>
        )}

        {isNotifOpen && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-start justify-center pt-16 transition-opacity" onClick={() => setIsNotifOpen(false)}>
            <div className="bg-[#0a0a0a] w-[92%] max-w-[380px] rounded-3xl border border-white/10 shadow-2xl max-h-[75vh] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-center p-5 border-b border-white/8 shrink-0">
                <div>
                  <h2 className="text-white font-semibold text-lg tracking-tight">Notifications</h2>
                  <p className="text-white/40 text-[11px] mt-0.5">
                    {unreadNotifs > 0 ? `${unreadNotifs} unread` : 'All caught up'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {unreadNotifs > 0 && (
                    <button onClick={markAllNotificationsRead} className="text-[11px] text-white/60 hover:text-white font-semibold px-2 py-1 rounded-lg hover:bg-white/5 transition">
                      Mark all read
                    </button>
                  )}
                  <button onClick={() => setIsNotifOpen(false)} className="text-white/40 hover:text-white p-1.5 rounded-full hover:bg-white/5 transition">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto hide-scrollbar">
                {visibleNotifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
                      <svg className="w-8 h-8 text-white/30" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                    </div>
                    <p className="text-white font-semibold text-sm">No notifications</p>
                    <p className="text-white/40 text-xs mt-1">You're all caught up.</p>
                  </div>
                ) : visibleNotifications.map(n => {
                  const meta = getNotificationMeta(n);
                  const senderAvatar = n.from_user_id ? profileMap[n.from_user_id] : '';
                  return (
                    <button
                      key={n.id}
                      onClick={() => handleNotificationClick(n)}
                      className={`w-full text-left p-4 border-b border-white/5 hover:bg-white/5 transition-colors flex items-start gap-3 ${!n.is_read ? 'bg-white/[0.02]' : ''}`}
                    >
                      <div className="shrink-0 mt-0.5">
                        {senderAvatar ? (
                          <img src={senderAvatar} alt="sender" className="w-9 h-9 rounded-full object-cover border border-white/10" />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                            <svg className="w-4 h-4 text-white/50" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <p className="text-white font-semibold text-sm flex items-center gap-2 truncate">
                            {meta.title}
                            {!n.is_read && <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />}
                          </p>
                          <span className="text-white/30 text-[10px] shrink-0">{formatRelativeTime(n.created_at)}</span>
                        </div>
                        <p className="text-white/60 text-xs break-words line-clamp-2 leading-relaxed">
                          {displayNotifMessage(n.message)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {isCreateOpen && (
          <div className="absolute inset-0 bg-black z-[100] flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-white/8">
              <button onClick={() => { setIsCreateOpen(false); setUploadFile(null); setInlineError(''); }} className="text-white/50 text-sm hover:text-white transition">Cancel</button>
              <h2 className="text-white font-semibold text-sm">New Portfolio Post</h2>
              <button onClick={handleUpload} disabled={isUploading} className="text-black bg-white px-4 py-1.5 rounded-full text-sm font-semibold hover:bg-white/90 disabled:opacity-50 transition">{isUploading ? 'Posting...' : 'Post'}</button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 hide-scrollbar">
              {inlineError && (
                <div className="mb-4 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
                  <p className="text-rose-300/90 text-xs">{inlineError}</p>
                </div>
              )}
              <label className="w-full aspect-[9/16] border border-dashed border-white/15 rounded-2xl flex flex-col items-center justify-center mb-4 bg-[#0a0a0a] cursor-pointer hover:border-white/30 transition-colors relative overflow-hidden">
                {uploadFile ? (
                  <video src={URL.createObjectURL(uploadFile)} controls playsInline className="w-full h-full object-contain bg-black" />
                ) : (
                  <>
                    <svg className="w-10 h-10 text-white/30 mb-2" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                    <span className="text-white/50 text-sm font-medium">Tap to select video</span>
                  </>
                )}
                <input type="file" accept="video/*" className="hidden" onChange={(e) => setUploadFile(e.target.files?.[0] || null)} />
              </label>

              <div className="mb-4">
                <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Skill / Category</label>
                <select value={uploadSkill} onChange={(e) => setUploadSkill(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors">
                  {SKILL_CATEGORIES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <p className="text-white/30 text-[10px] mt-1.5">Category cannot be edited after posting.</p>
              </div>

              <div className="mb-4">
                <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Caption</label>
                <textarea placeholder="Describe your video or performance..." value={uploadCaption} onChange={(e) => setUploadCaption(e.target.value)} rows={2} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 resize-none placeholder-white/30" />
              </div>

              <input type="text" placeholder="Location (e.g. Manila)" value={uploadLocation} onChange={(e) => setUploadLocation(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none mb-4 focus:border-white/30 transition-colors placeholder-white/30" />
              <input type="number" placeholder="Set Price (e.g. 3500)" value={uploadPrice} onChange={(e) => setUploadPrice(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors placeholder-white/30" />
            </div>
          </div>
        )}

        {isVerificationModalOpen && (
          <div className="absolute inset-0 bg-black z-[130] flex flex-col">
            <div className="flex items-center gap-3 p-4 border-b border-white/8 bg-black shrink-0">
              <button onClick={() => { setIsVerificationModalOpen(false); setInlineError(''); }} className="text-white p-1">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
              </button>
              <div className="flex-1">
                <h2 className="text-white font-semibold text-sm tracking-tight">Request Verification</h2>
                <p className="text-white/40 text-[10px]">Submit your documents for review</p>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-5 hide-scrollbar">
              {inlineError && (
                <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2.5">
                  <p className="text-rose-300/90 text-xs leading-snug">{inlineError}</p>
                </div>
              )}
              <div className="bg-sky-500/10 border border-sky-500/20 rounded-xl p-3.5">
                <p className="text-sky-200/90 text-xs leading-relaxed">
                  <strong className="text-white">Before you submit:</strong> Make sure your full name matches your government ID, and your profile video shows your real face (not AI-generated).
                </p>
              </div>
              <div>
                <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Full Legal Name (must match ID)</label>
                <input type="text" value={verificationForm.fullName} onChange={(e) => setVerificationForm({...verificationForm, fullName: e.target.value})} placeholder="e.g. Juan Dela Cruz" className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors placeholder-white/30" />
              </div>
              <div>
                <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">ID Type</label>
                <select value={verificationForm.idType} onChange={(e) => setVerificationForm({...verificationForm, idType: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-white/30 transition-colors">
                  <option value="PhilSys / National ID">PhilSys / National ID</option>
                  <option value="PhilSys Digital ID">PhilSys Digital ID</option>
                  <option value="Driver's License">Driver's License</option>
                  <option value="Passport">Passport</option>
                  <option value="SSS">SSS</option>
                  <option value="Voter's ID">Voter's ID</option>
                  <option value="Postal ID">Postal ID</option>
                  <option value="PRC ID">PRC ID</option>
                  <option value="UMID">UMID</option>
                  <option value="TIN ID">TIN ID</option>
                  <option value="Other Government ID">Other Government ID</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">ID Front</label>
                <label className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-3 cursor-pointer hover:border-white/30 transition">
                  <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5 text-white/60" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-xs font-semibold truncate">{verificationForm.idFrontFile ? verificationForm.idFrontFile.name : 'Choose File'}</p>
                    <p className="text-white/40 text-[10px]">Upload front of your ID</p>
                  </div>
                  <span className="text-white/60 text-xs font-semibold shrink-0">{verificationForm.idFrontFile ? 'Change' : 'Browse'}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => setVerificationForm({...verificationForm, idFrontFile: e.target.files?.[0] || null})} />
                </label>
              </div>
              <div>
                <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">ID Back (Optional)</label>
                <label className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-3 cursor-pointer hover:border-white/30 transition">
                  <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5 text-white/60" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-xs font-semibold truncate">{verificationForm.idBackFile ? verificationForm.idBackFile.name : 'Choose File'}</p>
                    <p className="text-white/40 text-[10px]">Upload back of your ID</p>
                  </div>
                  <span className="text-white/60 text-xs font-semibold shrink-0">{verificationForm.idBackFile ? 'Change' : 'Browse'}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => setVerificationForm({...verificationForm, idBackFile: e.target.files?.[0] || null})} />
                </label>
              </div>
              <div>
                <label className="text-[11px] text-white/40 mb-1.5 block uppercase font-semibold tracking-wider">Selfie with ID</label>
                <label className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-3 cursor-pointer hover:border-white/30 transition">
                  <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5 text-white/60" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-xs font-semibold truncate">{verificationForm.selfieFile ? verificationForm.selfieFile.name : 'Choose File'}</p>
                    <p className="text-white/40 text-[10px]">Hold your ID beside your face</p>
                  </div>
                  <span className="text-white/60 text-xs font-semibold shrink-0">{verificationForm.selfieFile ? 'Change' : 'Browse'}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => setVerificationForm({...verificationForm, selfieFile: e.target.files?.[0] || null})} />
                </label>
              </div>
              <label className="flex items-start gap-2.5 bg-white/5 border border-white/10 rounded-xl p-3 cursor-pointer">
                <input type="checkbox" checked={verificationForm.consent} onChange={(e) => setVerificationForm({...verificationForm, consent: e.target.checked})} className="mt-0.5 accent-white w-4 h-4" />
                <span className="text-white/60 text-[11px] leading-relaxed">
                  I consent to Gig collecting and processing my government ID and selfie for verification purposes only. I understand my documents will be stored securely and deleted within 30 days after review. I confirm that the information provided is accurate and the video on my profile is authentic (not AI-generated).
                </span>
              </label>
            </div>
            <div className="p-4 border-t border-white/8 bg-black shrink-0">
              <button onClick={handleSubmitVerification} disabled={isSubmittingVerification} className="w-full bg-white text-black font-semibold py-3.5 rounded-xl text-sm disabled:opacity-50 hover:bg-white/90 transition active:scale-95">
                {isSubmittingVerification ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </div>
        )}

        {verificationMail && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-sm z-[130] flex items-center justify-center p-4">
            <div className="bg-[#0a0a0a] w-full max-w-[350px] rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
              <div className="flex justify-between items-center p-4 border-b border-white/8">
                <h2 className="text-white font-semibold text-lg tracking-tight">{verificationMail.subject}</h2>
                <button onClick={() => setVerificationMail(null)} className="text-white/40 hover:text-white transition">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <div className="p-4 text-white/80 text-sm leading-relaxed break-words">{verificationMail.body}</div>
              <div className="p-4 border-t border-white/8">
                <button onClick={() => setVerificationMail(null)} className="w-full bg-white text-black font-semibold py-2.5 rounded-xl text-sm active:scale-95 transition-transform">Close</button>
              </div>
            </div>
          </div>
        )}

        {feedbackModal && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
            <div className="bg-[#0a0a0a] w-full max-w-[340px] rounded-3xl border border-white/10 shadow-2xl p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                  feedbackModal.type === 'success' ? 'bg-emerald-500/10 border border-emerald-500/25' :
                  feedbackModal.type === 'error' ? 'bg-rose-500/10 border border-rose-500/25' :
                  'bg-white/5 border border-white/15'
                }`}>
                  {feedbackModal.type === 'success' ? (
                    <svg className="w-5 h-5 text-emerald-300/90" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  ) : feedbackModal.type === 'error' ? (
                    <svg className="w-5 h-5 text-rose-300/90" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                  ) : (
                    <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  )}
                </div>
                <h3 className="text-white font-semibold text-base tracking-tight">{feedbackModal.title}</h3>
              </div>
              <p className="text-white/60 text-sm leading-relaxed mb-5">{feedbackModal.message}</p>
              <button onClick={() => setFeedbackModal(null)} className="w-full bg-white text-black font-semibold py-2.5 rounded-xl text-sm hover:bg-white/90 active:scale-95 transition-transform">
                OK
              </button>
            </div>
          </div>
        )}
      </div>
      <style jsx global>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

        /* Dark select dropdowns */
        select {
          background-color: rgba(255, 255, 255, 0.05) !important;
          color: white !important;
        }
        select option {
          background-color: #0a0a0a !important;
          color: white !important;
        }
        select option:checked,
        select option:hover {
          background-color: #1a1a1a !important;
          color: white !important;
        }
      `}</style>
    </div>
  );
}
