'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Camera, Send, Heart, MessageCircle, UserPlus, Search, Image, Video, X, Home, Users, User, LogOut, Plus, Bookmark, MoreHorizontal } from 'lucide-react';

// Types
interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  avatar?: string;
  bio?: string;
  friends: string[];
}

interface Post {
  id: string;
  userId: string;
  username: string;
  userAvatar?: string;
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  likes: string[];
  comments: Comment[];
  timestamp: number;
}

interface Comment {
  id: string;
  userId: string;
  username: string;
  content: string;
  timestamp: number;
}

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: number;
  read: boolean;
}

interface Chat {
  userId: string;
  username: string;
  avatar?: string;
  lastMessage?: string;
  unreadCount: number;
}

const SocialApp: React.FC = () => {
  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLogin, setIsLogin] = useState(true);
  const [authForm, setAuthForm] = useState({ username: '', email: '', password: '' });

  // Data State
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);

  // UI State
  const [activeTab, setActiveTab] = useState<'home' | 'friends' | 'messages' | 'profile'>('home');
  const [showNewPost, setShowNewPost] = useState(false);
  const [showUserSearch, setShowUserSearch] = useState(false);
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [messageInput, setMessageInput] = useState('');

  // New Post State
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostMedia, setNewPostMedia] = useState<{ url: string; type: 'image' | 'video' } | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Load data from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const usersData = localStorage.getItem('app_users');
        if (usersData) {
          setUsers(JSON.parse(usersData));
        }

        const postsData = localStorage.getItem('app_posts');
        if (postsData) {
          setPosts(JSON.parse(postsData));
        }

        const messagesData = localStorage.getItem('app_messages');
        if (messagesData) {
          setMessages(JSON.parse(messagesData));
        }

        const currentUserData = localStorage.getItem('app_current_user');
        if (currentUserData) {
          setCurrentUser(JSON.parse(currentUserData));
        }
      } catch (error) {
        console.error('Veri yükleme hatası:', error);
      }
    }
  }, []);

  // Save data to localStorage

  // Save users to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined' && users.length > 0) {
      localStorage.setItem('app_users', JSON.stringify(users));
    }
  }, [users]);

  // Save posts to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined' && posts.length > 0) {
      localStorage.setItem('app_posts', JSON.stringify(posts));
    }
  }, [posts]);

  // Save messages to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined' && messages.length > 0) {
      localStorage.setItem('app_messages', JSON.stringify(messages));
    }
  }, [messages]);

  // Save current user to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (currentUser) {
        localStorage.setItem('app_current_user', JSON.stringify(currentUser));
      }
    }
  }, [currentUser]);

  // Auth Functions
  const handleRegister = () => {
    if (!authForm.username || !authForm.email || !authForm.password) {
      alert('Lütfen tüm alanları doldurun!');
      return;
    }

    if (users.some(u => u.email === authForm.email)) {
      alert('Bu email zaten kullanılıyor!');
      return;
    }

    const newUser: User = {
      id: Date.now().toString(),
      username: authForm.username,
      email: authForm.email,
      password: authForm.password,
      friends: []
    };

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    setCurrentUser(newUser);
    setAuthForm({ username: '', email: '', password: '' });
  };

  const handleLogin = () => {
    const user = users.find(u => u.email === authForm.email && u.password === authForm.password);
    if (user) {
      setCurrentUser(user);
      setAuthForm({ username: '', email: '', password: '' });
    } else {
      alert('Email veya şifre hatalı!');
    }
  };
  
  const handleLogout = () => {
    setCurrentUser(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('app_current_user');
    }
    setActiveTab('home');
  };

  // File Upload
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      alert('Dosya boyutu 15MB\'dan küçük olmalıdır!');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const url = event.target?.result as string;
      const type = file.type.startsWith('image/') ? 'image' : 'video';
      setNewPostMedia({ url, type });
    };
    reader.readAsDataURL(file);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('Profil resmi 5MB\'dan küçük olmalıdır!');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const url = event.target?.result as string;
      const updatedUser = { ...currentUser, avatar: url };
      setCurrentUser(updatedUser);
      setUsers(users.map(u => u.id === currentUser.id ? updatedUser : u));
    };
    reader.readAsDataURL(file);
  };

  // Post Functions
  const handleCreatePost = () => {
    if (!currentUser || (!newPostContent.trim() && !newPostMedia)) {
      alert('Lütfen içerik ekleyin!');
      return;
    }

    const newPost: Post = {
      id: Date.now().toString(),
      userId: currentUser.id,
      username: currentUser.username,
      userAvatar: currentUser.avatar,
      content: newPostContent,
      mediaUrl: newPostMedia?.url,
      mediaType: newPostMedia?.type,
      likes: [],
      comments: [],
      timestamp: Date.now()
    };

    setPosts([newPost, ...posts]);
    setNewPostContent('');
    setNewPostMedia(null);
    setShowNewPost(false);
  };

  const handleLike = (postId: string) => {
    if (!currentUser) return;
    
    setPosts(posts.map(post => {
      if (post.id === postId) {
        const likes = post.likes.includes(currentUser.id)
          ? post.likes.filter(id => id !== currentUser.id)
          : [...post.likes, currentUser.id];
        return { ...post, likes };
      }
      return post;
    }));
  };

  const handleComment = (postId: string, content: string) => {
    if (!currentUser) return;

    const newComment: Comment = {
      id: Date.now().toString(),
      userId: currentUser.id,
      username: currentUser.username,
      content,
      timestamp: Date.now()
    };

    setPosts(posts.map(post => {
      if (post.id === postId) {
        return { ...post, comments: [...post.comments, newComment] };
      }
      return post;
    }));
  };

  // Friend Functions
  const handleAddFriend = (friendId: string) => {
    if (!currentUser) return;

    const updatedUser = {
      ...currentUser,
      friends: [...currentUser.friends, friendId]
    };

    setCurrentUser(updatedUser);
    setUsers(users.map(u => u.id === currentUser.id ? updatedUser : u));
  };

  const handleRemoveFriend = (friendId: string) => {
    if (!currentUser) return;

    const updatedUser = {
      ...currentUser,
      friends: currentUser.friends.filter(id => id !== friendId)
    };

    setCurrentUser(updatedUser);
    setUsers(users.map(u => u.id === currentUser.id ? updatedUser : u));
  };

  // Message Functions
  const handleSendMessage = () => {
    if (!currentUser || !activeChat || !messageInput.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: currentUser.id,
      receiverId: activeChat,
      content: messageInput,
      timestamp: Date.now(),
      read: false
    };

    setMessages([...messages, newMessage]);
    setMessageInput('');
  };

  const getChats = (): Chat[] => {
    if (!currentUser) return [];

    const userChats = new Map<string, Chat>();

    messages.forEach(msg => {
      if (msg.senderId === currentUser.id || msg.receiverId === currentUser.id) {
        const otherUserId = msg.senderId === currentUser.id ? msg.receiverId : msg.senderId;
        const otherUser = users.find(u => u.id === otherUserId);

        if (otherUser) {
          const existing = userChats.get(otherUserId);
          const isUnread = msg.receiverId === currentUser.id && !msg.read;

          userChats.set(otherUserId, {
            userId: otherUser.id,
            username: otherUser.username,
            avatar: otherUser.avatar,
            lastMessage: msg.content,
            unreadCount: existing ? existing.unreadCount + (isUnread ? 1 : 0) : (isUnread ? 1 : 0)
          });
        }
      }
    });

    return Array.from(userChats.values()).sort((a, b) => b.unreadCount - a.unreadCount);
  };

  const getChatMessages = (userId: string): Message[] => {
    if (!currentUser) return [];

    return messages
      .filter(msg => 
        (msg.senderId === currentUser.id && msg.receiverId === userId) ||
        (msg.senderId === userId && msg.receiverId === currentUser.id)
      )
      .sort((a, b) => a.timestamp - b.timestamp);
  };

  // If not logged in, show auth screen
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-gray-900 to-pink-900 flex items-center justify-center p-4">
        <div className="bg-gray-900 rounded-3xl p-8 w-full max-w-md border border-gray-800 shadow-2xl">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full mx-auto mb-4 flex items-center justify-center">
              <Camera className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Sosyal Medya</h1>
            <p className="text-gray-400">Bağlantıda kalın, deneyimleri paylaşın</p>
          </div>

          <div className="space-y-4">
            {!isLogin && (
              <input
                type="text"
                placeholder="Kullanıcı adı"
                value={authForm.username}
                onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50 outline-none transition-all"
              />
            )}
            <input
              type="email"
              placeholder="Email"
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50 outline-none transition-all"
            />
            <input
              type="password"
              placeholder="Şifre"
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50 outline-none transition-all"
            />

            <button
              onClick={isLogin ? handleLogin : handleRegister}
              className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all"
            >
              {isLogin ? 'Giriş Yap' : 'Kayıt Ol'}
            </button>

            <button
              onClick={() => setIsLogin(!isLogin)}
              className="w-full text-gray-400 hover:text-white transition-all"
            >
              {isLogin ? 'Hesabınız yok mu? Kayıt olun' : 'Zaten hesabınız var mı? Giriş yapın'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-gray-900 to-pink-900">
      {/* Header */}
      <header className="bg-gray-900/80 backdrop-blur-md border-b border-gray-800 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
              <Camera className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-white">Sosyal</h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowNewPost(true)}
              className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition-all"
            >
              <Plus className="w-5 h-5 text-white" />
            </button>
            <button
              onClick={() => setShowUserSearch(true)}
              className="p-2 hover:bg-gray-800 rounded-xl transition-all"
            >
              <Search className="w-5 h-5 text-gray-300" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto p-4 pb-24">
        {activeTab === 'home' && (
          <div className="space-y-4">
            {posts.length === 0 ? (
              <div className="bg-gray-900 rounded-2xl p-12 text-center border border-gray-800">
                <Camera className="w-16 h-16 text-gray-700 mx-auto mb-4" />
                <p className="text-gray-400 mb-4">Henüz gönderi yok</p>
                <button
                  onClick={() => setShowNewPost(true)}
                  className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition-all"
                >
                  İlk Gönderiyi Oluştur
                </button>
              </div>
            ) : (
              posts.map(post => (
                <PostCard
                  key={post.id}
                  post={post}
                  currentUser={currentUser}
                  onLike={handleLike}
                  onComment={handleComment}
                />
              ))
            )}
          </div>
        )}

        {activeTab === 'friends' && (
          <div className="space-y-4">
            <div className="bg-gray-900 rounded-2xl p-4 border border-gray-800">
              <h2 className="text-xl font-bold text-white mb-4">Arkadaşlar</h2>
              {currentUser.friends.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="w-16 h-16 text-gray-700 mx-auto mb-4" />
                  <p className="text-gray-400 mb-4">Henüz arkadaşınız yok</p>
                  <button
                    onClick={() => setShowUserSearch(true)}
                    className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition-all"
                  >
                    Kullanıcı Ara
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {users
                    .filter(u => currentUser.friends.includes(u.id))
                    .map(friend => (
                      <div key={friend.id} className="flex items-center justify-between p-3 bg-gray-800 rounded-xl border border-gray-700">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold overflow-hidden">
                            {friend.avatar ? (
                              <img src={friend.avatar} alt={friend.username} className="w-full h-full object-cover" />
                            ) : (
                              friend.username[0].toUpperCase()
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-white">{friend.username}</p>
                            <p className="text-sm text-gray-400">{friend.email}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleRemoveFriend(friend.id)}
                          className="px-4 py-2 bg-gray-700 text-gray-300 rounded-xl hover:bg-gray-600 transition-all"
                        >
                          Kaldır
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'messages' && (
          <div className="bg-gray-900 rounded-2xl overflow-hidden border border-gray-800">
            <div className="flex h-[600px]">
              {/* Chat List */}
              <div className="w-1/3 border-r border-gray-800 overflow-y-auto">
                <div className="p-4 border-b border-gray-800">
                  <h2 className="text-lg font-bold text-white">Mesajlar</h2>
                </div>
                {getChats().length === 0 ? (
                  <div className="p-4 text-center">
                    <MessageCircle className="w-12 h-12 text-gray-700 mx-auto mb-2" />
                    <p className="text-gray-400 text-sm">Henüz mesaj yok</p>
                  </div>
                ) : (
                  getChats().map(chat => (
                    <button
                      key={chat.userId}
                      onClick={() => setActiveChat(chat.userId)}
                      className={`w-full p-4 flex items-center gap-3 hover:bg-gray-800 transition-all border-b border-gray-800 ${
                        activeChat === chat.userId ? 'bg-gray-800' : ''
                      }`}
                    >
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold overflow-hidden flex-shrink-0">
                        {chat.avatar ? (
                          <img src={chat.avatar} alt={chat.username} className="w-full h-full object-cover" />
                        ) : (
                          chat.username[0].toUpperCase()
                        )}
                      </div>
                      <div className="flex-1 text-left">
                        <p className="font-semibold text-white">{chat.username}</p>
                        <p className="text-sm text-gray-400 truncate">{chat.lastMessage}</p>
                      </div>
                      {chat.unreadCount > 0 && (
                        <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center text-xs text-white font-bold">
                          {chat.unreadCount}
                        </div>
                      )}
                    </button>
                  ))
                )}
              </div>

              {/* Chat Window */}
              <div className="flex-1 flex flex-col">
                {activeChat ? (
                  <>
                    <div className="p-4 border-b border-gray-800 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold overflow-hidden">
                        {users.find(u => u.id === activeChat)?.avatar ? (
                          <img 
                            src={users.find(u => u.id === activeChat)?.avatar} 
                            alt={users.find(u => u.id === activeChat)?.username} 
                            className="w-full h-full object-cover" 
                          />
                        ) : (
                          users.find(u => u.id === activeChat)?.username[0].toUpperCase()
                        )}
                      </div>
                      <p className="font-semibold text-white">
                        {users.find(u => u.id === activeChat)?.username}
                      </p>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                      {getChatMessages(activeChat).map(msg => (
                        <div
                          key={msg.id}
                          className={`flex ${msg.senderId === currentUser.id ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-xs px-4 py-2 rounded-2xl ${
                              msg.senderId === currentUser.id
                                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                                : 'bg-gray-800 text-white'
                            }`}
                          >
                            <p>{msg.content}</p>
                            <p className="text-xs mt-1 opacity-70">
                              {new Date(msg.timestamp).toLocaleTimeString('tr-TR', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="p-4 border-t border-gray-800">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={messageInput}
                          onChange={(e) => setMessageInput(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                          placeholder="Mesaj yaz..."
                          className="flex-1 px-4 py-3 rounded-xl bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50 outline-none transition-all"
                        />
                        <button
                          onClick={handleSendMessage}
                          className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition-all"
                        >
                          <Send className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                      <MessageCircle className="w-16 h-16 text-gray-700 mx-auto mb-4" />
                      <p className="text-gray-400">Bir sohbet seçin</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="space-y-4">
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
              <div className="text-center mb-6">
                <div className="relative inline-block">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-3xl font-bold mx-auto overflow-hidden">
                    {currentUser.avatar ? (
                      <img src={currentUser.avatar} alt={currentUser.username} className="w-full h-full object-cover" />
                    ) : (
                      currentUser.username[0].toUpperCase()
                    )}
                  </div>
                  <button
                    onClick={() => avatarInputRef.current?.click()}
                    className="absolute bottom-0 right-0 p-2 bg-purple-500 rounded-full text-white hover:bg-purple-600 transition-all"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </div>
                <h2 className="text-2xl font-bold text-white mt-4">{currentUser.username}</h2>
                <p className="text-gray-400">{currentUser.email}</p>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 bg-gray-800 rounded-xl border border-gray-700">
                  <p className="text-2xl font-bold text-white">
                    {posts.filter(p => p.userId === currentUser.id).length}
                  </p>
                  <p className="text-sm text-gray-400">Gönderi</p>
                </div>
                <div className="text-center p-4 bg-gray-800 rounded-xl border border-gray-700">
                  <p className="text-2xl font-bold text-white">{currentUser.friends.length}</p>
                  <p className="text-sm text-gray-400">Arkadaş</p>
                </div>
                <div className="text-center p-4 bg-gray-800 rounded-xl border border-gray-700">
                  <p className="text-2xl font-bold text-white">
                    {posts.filter(p => p.userId === currentUser.id).reduce((acc, p) => acc + p.likes.length, 0)}
                  </p>
                  <p className="text-sm text-gray-400">Beğeni</p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="w-full py-3 bg-red-500/20 text-red-400 rounded-xl hover:bg-red-500/30 transition-all flex items-center justify-center gap-2 border border-red-500/30"
              >
                <LogOut className="w-5 h-5" />
                Çıkış Yap
              </button>
            </div>

            {/* User's Posts */}
            <div className="bg-gray-900 rounded-2xl p-4 border border-gray-800">
              <h3 className="text-lg font-bold text-white mb-4">Gönderilerim</h3>
              <div className="space-y-4">
                {posts
                  .filter(p => p.userId === currentUser.id)
                  .map(post => (
                    <PostCard
                      key={post.id}
                      post={post}
                      currentUser={currentUser}
                      onLike={handleLike}
                      onComment={handleComment}
                    />
                  ))}
                {posts.filter(p => p.userId === currentUser.id).length === 0 && (
                  <div className="text-center py-8">
                    <Camera className="w-12 h-12 text-gray-700 mx-auto mb-2" />
                    <p className="text-gray-400">Henüz gönderi paylaşmadınız</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-md border-t border-gray-800 z-40">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-around">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'home' ? 'text-purple-400' : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            <Home className="w-6 h-6" />
            <span className="text-xs">Ana Sayfa</span>
          </button>
          <button
            onClick={() => setActiveTab('friends')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'friends' ? 'text-purple-400' : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            <Users className="w-6 h-6" />
            <span className="text-xs">Arkadaşlar</span>
          </button>
          <button
            onClick={() => setActiveTab('messages')}
            className={`flex flex-col items-center gap-1 transition-all relative ${
              activeTab === 'messages' ? 'text-purple-400' : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            <MessageCircle className="w-6 h-6" />
            <span className="text-xs">Mesajlar</span>
            {getChats().reduce((acc, chat) => acc + chat.unreadCount, 0) > 0 && (
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-xs text-white font-bold">
                {getChats().reduce((acc, chat) => acc + chat.unreadCount, 0)}
              </div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'profile' ? 'text-purple-400' : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            <User className="w-6 h-6" />
            <span className="text-xs">Profil</span>
          </button>
        </div>
      </nav>

      {/* New Post Modal */}
      {showNewPost && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-3xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col border border-gray-800">
            <div className="p-4 border-b border-gray-800 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Yeni Gönderi</h2>
              <button
                onClick={() => {
                  setShowNewPost(false);
                  setNewPostContent('');
                  setNewPostMedia(null);
                }}
                className="p-2 hover:bg-gray-800 rounded-xl transition-all"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <textarea
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder="Ne düşünüyorsun?"
                className="w-full h-32 px-4 py-3 rounded-xl bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50 outline-none resize-none transition-all"
              />

              {newPostMedia && (
                <div className="mt-4 relative">
                  {newPostMedia.type === 'image' ? (
                    <img src={newPostMedia.url} alt="Preview" className="w-full rounded-xl" />
                  ) : (
                    <video src={newPostMedia.url} controls className="w-full rounded-xl" />
                  )}
                  <button
                    onClick={() => setNewPostMedia(null)}
                    className="absolute top-2 right-2 p-2 bg-red-500 rounded-full hover:bg-red-600 transition-all"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>

            <div className="p-4 border-t border-gray-800 flex items-center justify-between">
              <div className="flex gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="p-3 hover:bg-gray-800 rounded-xl transition-all"
                >
                  <Image className="w-6 h-6 text-purple-400" />
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="p-3 hover:bg-gray-800 rounded-xl transition-all"
                >
                  <Video className="w-6 h-6 text-pink-400" />
                </button>
              </div>
              <button
                onClick={handleCreatePost}
                disabled={!newPostContent.trim() && !newPostMedia}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Paylaş
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Search Modal */}
      {showUserSearch && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-3xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col border border-gray-800">
            <div className="p-4 border-b border-gray-800 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Kullanıcı Ara</h2>
              <button
                onClick={() => {
                  setShowUserSearch(false);
                  setSearchQuery('');
                }}
                className="p-2 hover:bg-gray-800 rounded-xl transition-all"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Kullanıcı ara..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50 outline-none transition-all"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 pb-4">
              {users
                .filter(u => 
                  u.id !== currentUser.id &&
                  (u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
                   u.email.toLowerCase().includes(searchQuery.toLowerCase()))
                )
                .map(user => (
                  <div key={user.id} className="mb-3 p-4 bg-gray-800 rounded-xl flex items-center justify-between border border-gray-700">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold overflow-hidden">
                        {user.avatar ? (
                          <img src={user.avatar} alt={user.username} className="w-full h-full object-cover" />
                        ) : (
                          user.username[0].toUpperCase()
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-white">{user.username}</p>
                        <p className="text-sm text-gray-400">{user.email}</p>
                      </div>
                    </div>
                    {currentUser.friends.includes(user.id) ? (
                      <button
                        onClick={() => handleRemoveFriend(user.id)}
                        className="px-4 py-2 bg-gray-700 text-gray-300 rounded-xl hover:bg-gray-600 transition-all border border-gray-600"
                      >
                        Arkadaş
                      </button>
                    ) : (
                      <button
                        onClick={() => handleAddFriend(user.id)}
                        className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition-all flex items-center gap-2"
                      >
                        <UserPlus className="w-4 h-4" />
                        Takip Et
                      </button>
                    )}
                  </div>
                ))}
              {users.filter(u => 
                u.id !== currentUser.id &&
                (u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
                 u.email.toLowerCase().includes(searchQuery.toLowerCase()))
              ).length === 0 && (
                <div className="text-center py-12">
                  <Users className="w-16 h-16 text-gray-700 mx-auto mb-4" />
                  <p className="text-gray-500">Kullanıcı bulunamadı</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Post Card Component
const PostCard: React.FC<{
  post: Post;
  currentUser: User;
  onLike: (postId: string) => void;
  onComment: (postId: string, content: string) => void;
}> = ({ post, currentUser, onLike, onComment }) => {
  const [showComments, setShowComments] = useState(false);
  const [commentInput, setCommentInput] = useState('');

  const handleAddComment = () => {
    if (commentInput.trim()) {
      onComment(post.id, commentInput);
      setCommentInput('');
    }
  };

  return (
    <div className="bg-gray-900 rounded-2xl overflow-hidden border border-gray-800">
      {/* Post Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold overflow-hidden">
            {post.userAvatar ? (
              <img src={post.userAvatar} alt={post.username} className="w-full h-full object-cover" />
            ) : (
              post.username[0].toUpperCase()
            )}
          </div>
          <div>
            <p className="font-semibold text-white">{post.username}</p>
            <p className="text-xs text-gray-400">
              {new Date(post.timestamp).toLocaleDateString('tr-TR', {
                day: 'numeric',
                month: 'long',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
        </div>
        <button className="p-2 hover:bg-gray-800 rounded-xl transition-all">
          <MoreHorizontal className="w-5 h-5 text-gray-400" />
        </button>
      </div>

      {/* Post Media */}
      {post.mediaUrl && (
        <div className="w-full bg-black">
          {post.mediaType === 'image' ? (
            <img src={post.mediaUrl} alt="Post" className="w-full object-contain max-h-[600px]" />
          ) : (
            <video src={post.mediaUrl} controls className="w-full max-h-[600px]" />
          )}
        </div>
      )}

      {/* Post Actions */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => onLike(post.id)}
              className={`transition-all ${
                post.likes.includes(currentUser.id) ? 'text-pink-500 scale-110' : 'text-gray-300 hover:text-pink-500'
              }`}
            >
              <Heart className={`w-7 h-7 ${post.likes.includes(currentUser.id) ? 'fill-current' : ''}`} />
            </button>
            <button
              onClick={() => setShowComments(!showComments)}
              className="text-gray-300 hover:text-purple-400 transition-all"
            >
              <MessageCircle className="w-7 h-7" />
            </button>
          </div>
          <button className="text-gray-300 hover:text-yellow-400 transition-all">
            <Bookmark className="w-6 h-6" />
          </button>
        </div>

        {/* Likes Count */}
        {post.likes.length > 0 && (
          <p className="font-semibold text-white text-sm">
            {post.likes.length} beğeni
          </p>
        )}

        {/* Post Content */}
        {post.content && (
          <div className="text-white">
            <span className="font-semibold mr-2">{post.username}</span>
            <span className="text-gray-300">{post.content}</span>
          </div>
        )}

        {/* View Comments */}
        {post.comments.length > 0 && !showComments && (
          <button
            onClick={() => setShowComments(true)}
            className="text-gray-400 text-sm hover:text-gray-300 transition-all"
          >
            {post.comments.length} yorumun tümünü gör
          </button>
        )}

        {/* Comments Section */}
        {showComments && (
          <div className="space-y-3 pt-2">
            {post.comments.map(comment => (
              <div key={comment.id} className="flex gap-2">
                <div className="flex-1">
                  <p className="text-white">
                    <span className="font-semibold mr-2">{comment.username}</span>
                    <span className="text-gray-300">{comment.content}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Comment */}
        <div className="flex gap-2 pt-2 border-t border-gray-800">
          <input
            type="text"
            value={commentInput}
            onChange={(e) => setCommentInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddComment()}
            placeholder="Yorum ekle..."
            className="flex-1 px-4 py-2 rounded-xl bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50 outline-none text-sm transition-all"
          />
          <button
            onClick={handleAddComment}
            className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition-all font-semibold"
          >
            Gönder
          </button>
        </div>
      </div>
    </div>
  );
};

export default SocialApp;
