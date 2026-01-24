import React, { useState, useEffect } from 'react';
import { Heart, Users, Send, Shield, Sparkles, MessageCircle, Flag, X, AlertTriangle, CheckCircle, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';

interface CommunityPost {
    id: number;
    user_id?: number;
    content: string;
    anonymous_name: string;
    reactions: {
        hearts: number;
        hugs: number;
        strength: number;
    };
    created_at: string;
}

const ANONYMOUS_NAMES = [
    'Butterfly', 'Moonbeam', 'Sunrise', 'Wildflower', 'Starlight',
    'Ocean Wave', 'Rainbow', 'Gentle Breeze', 'Firefly', 'Dewdrop',
    'Cherry Blossom', 'Northern Light', 'Meadow', 'Twilight', 'Snowflake'
];

export const CommunityWall: React.FC = () => {
    const { state } = useApp();
    const userId = state.user?.id || 1;

    const [posts, setPosts] = useState<CommunityPost[]>([]);
    const [newPostContent, setNewPostContent] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [moderationError, setModerationError] = useState<string | null>(null);
    const [anonymousName] = useState<string>(
        `Anonymous ${ANONYMOUS_NAMES[Math.floor(Math.random() * ANONYMOUS_NAMES.length)]}`
    );

    // Reporting State
    const [reportingPostId, setReportingPostId] = useState<number | null>(null);
    const [reportReason, setReportReason] = useState<string>('');
    const [reportDetails, setReportDetails] = useState('');
    const [isReporting, setIsReporting] = useState(false);
    const [reportSuccess, setReportSuccess] = useState(false);

    // Fetch posts on mount
    useEffect(() => {
        fetchPosts();
    }, []);

    // Reaction Tracking State
    const [userReactions, setUserReactions] = useState<Record<string, boolean>>({});

    // Load user reactions from local storage on mount
    useEffect(() => {
        const storedReactions = localStorage.getItem('user_reactions');
        if (storedReactions) {
            setUserReactions(JSON.parse(storedReactions));
        }
    }, []);

    const fetchPosts = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/community/posts?limit=50');
            const data = await response.json();

            if (response.ok) {
                setPosts(data.posts || []);
            }
        } catch (error) {
            console.error('Failed to fetch posts:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmitPost = async () => {
        if (!newPostContent.trim() || isSubmitting) return;

        setIsSubmitting(true);
        setModerationError(null);

        try {
            const response = await fetch('http://localhost:5000/api/community/posts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: userId,
                    content: newPostContent,
                    anonymous_name: anonymousName
                })
            });

            const data = await response.json();

            if (response.ok) {
                // Post created successfully
                setNewPostContent('');
                fetchPosts(); // Refresh feed
            } else if (response.status === 400 && data.moderation === 'rejected') {
                // Moderation rejected the post
                setModerationError(data.reason || 'Message not allowed');
            } else {
                setModerationError('Failed to create post. Please try again.');
            }
        } catch (error) {
            console.error('Submit post error:', error);
            setModerationError('Connection error. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeletePost = async (postId: number) => {
        if (!window.confirm("Are you sure you want to delete this post?")) return;

        try {
            const response = await fetch(`http://localhost:5000/api/community/posts/${postId}?user_id=${userId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                // Optimistically remove
                setPosts(posts.filter(p => p.id !== postId));
            } else {
                alert("Failed to delete post.");
            }
        } catch (error) {
            console.error('Delete error:', error);
        }
    };

    const handleReaction = async (postId: number, reactionType: string) => {
        // Prevent multiple reactions of same type
        const reactionKey = `${postId}_${reactionType}`;
        if (userReactions[reactionKey]) return;

        try {
            const response = await fetch(`http://localhost:5000/api/community/posts/${postId}/react`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reaction_type: reactionType })
            });

            if (response.ok) {
                // Update local state to mark as reacted
                const newReactions = { ...userReactions, [reactionKey]: true };
                setUserReactions(newReactions);
                localStorage.setItem('user_reactions', JSON.stringify(newReactions));

                // Update post count optimistically
                setPosts(posts.map(post => {
                    if (post.id === postId) {
                        return {
                            ...post,
                            reactions: {
                                ...post.reactions,
                                [reactionType]: post.reactions[reactionType as keyof typeof post.reactions] + 1
                            }
                        };
                    }
                    return post;
                }));
            }
        } catch (error) {
            console.error('Reaction error:', error);
        }
    };

    const handleReportSubmit = async () => {
        if (!reportingPostId || !reportReason) return;

        setIsReporting(true);
        try {
            const response = await fetch(`http://localhost:5000/api/community/posts/${reportingPostId}/report`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: userId,
                    reason: reportReason,
                    details: reportDetails
                })
            });

            if (response.ok) {
                setReportSuccess(true);
                setTimeout(() => {
                    closeReportModal();
                }, 2000);
            }
        } catch (error) {
            console.error('Report error:', error);
        } finally {
            setIsReporting(false);
        }
    };

    const closeReportModal = () => {
        setReportingPostId(null);
        setReportReason('');
        setReportDetails('');
        setReportSuccess(false);
    };

    const REPORT_REASONS = [
        'Spam',
        'Harassment or Hate Speech',
        'Inappropriate Content',
        'Self-Harm Risk',
        'Other'
    ];

    return (
        <div className="max-w-4xl mx-auto space-y-6 relative">
            {/* Header */}
            <header className="bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 rounded-3xl p-8 text-white shadow-lg">
                <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 bg-white/30 rounded-full flex items-center justify-center backdrop-blur-sm">
                        <Users className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold">Community Wall</h1>
                        <div className="flex items-center gap-2 mt-1">
                            <Shield className="w-4 h-4 text-white/80" />
                            <span className="text-sm text-white/80">Protected by AI Guardian</span>
                        </div>
                    </div>
                </div>
                <p className="text-purple-100 max-w-2xl">
                    A safe, anonymous space to share, support, and connect. All posts are protected by content moderation.
                    You're not alone. 💜
                </p>
            </header>

            {/* Post Creation Box */}
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 transition-colors">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
                        <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <p className="font-medium text-slate-800 dark:text-white">{anonymousName}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Posting anonymously</p>
                    </div>
                </div>

                <textarea
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    placeholder="Share your thoughts, feelings, or experiences... This is a safe space. 💜"
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-600 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 outline-none bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 transition-colors resize-none"
                    rows={4}
                />

                {moderationError && (
                    <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                        <div className="flex items-start gap-2">
                            <Shield className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                            <div>
                                <p className="text-sm font-medium text-red-800 dark:text-red-300">AI Guardian Alert</p>
                                <p className="text-sm text-red-600 dark:text-red-400">{moderationError}</p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="mt-4 flex items-center justify-between">
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Shield className="w-3 h-3" />
                        <span>Content is moderated for safety</span>
                    </div>
                    <button
                        onClick={handleSubmitPost}
                        disabled={!newPostContent.trim() || isSubmitting}
                        className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full font-medium hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                    >
                        <Send className="w-4 h-4" />
                        {isSubmitting ? 'Posting...' : 'Share'}
                    </button>
                </div>
            </div>

            {/* Community Guidelines */}
            <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-2xl p-4">
                <h3 className="text-sm font-semibold text-purple-900 dark:text-purple-300 mb-2 flex items-center gap-2">
                    <MessageCircle className="w-4 h-4" />
                    Community Guidelines
                </h3>
                <ul className="text-xs text-purple-700 dark:text-purple-400 space-y-1">
                    <li>✨ Be kind, supportive, and respectful</li>
                    <li>🛡️ Keep it anonymous - no personal information</li>
                    <li>💜 Share experiences, not medical advice</li>
                    <li>🤝 Support others with positive reactions</li>
                </ul>
            </div>

            {/* Posts Feed */}
            <div className="space-y-4">
                <h2 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                    <Heart className="w-5 h-5 text-pink-500" />
                    Community Posts
                </h2>

                {isLoading ? (
                    <div className="text-center py-12">
                        <div className="inline-block w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
                        <p className="mt-3 text-slate-600 dark:text-slate-400">Loading posts...</p>
                    </div>
                ) : posts.length === 0 ? (
                    <div className="text-center py-12 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                        <Users className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                        <p className="text-slate-600 dark:text-slate-400">No posts yet. Be the first to share!</p>
                    </div>
                ) : (
                    posts.map((post) => (
                        <div
                            key={post.id}
                            className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 transition-colors hover:shadow-md group"
                        >
                            {/* Post Header */}
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
                                        <Sparkles className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-slate-800 dark:text-white">{post.anonymous_name}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            {format(new Date(post.created_at), 'MMM d, yyyy • h:mm a')}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    {/* Show Delete Button if Owner */}
                                    {(post.user_id === userId || !post.user_id) && (
                                        <button
                                            onClick={() => handleDeletePost(post.id)}
                                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                                            title="Delete Post"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    )}

                                    <button
                                        onClick={() => setReportingPostId(post.id)}
                                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                                        title="Report Post"
                                    >
                                        <Flag className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            {/* Post Content */}
                            <p className="text-slate-700 dark:text-slate-300 mb-4 leading-relaxed whitespace-pre-wrap">
                                {post.content}
                            </p>

                            {/* Reactions */}
                            <div className="flex gap-2 pt-3 border-t border-slate-100 dark:border-slate-700">
                                <button
                                    onClick={() => handleReaction(post.id, 'hearts')}
                                    disabled={!!userReactions[`${post.id}_hearts`]}
                                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${userReactions[`${post.id}_hearts`]
                                        ? 'bg-pink-100 dark:bg-pink-900/40 text-pink-700 dark:text-pink-300 cursor-default'
                                        : 'bg-pink-50 dark:bg-pink-900/20 hover:bg-pink-100 dark:hover:bg-pink-900/30 text-pink-600 dark:text-pink-400'
                                        }`}
                                >
                                    ❤️ {post.reactions.hearts}
                                </button>
                                <button
                                    onClick={() => handleReaction(post.id, 'hugs')}
                                    disabled={!!userReactions[`${post.id}_hugs`]}
                                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${userReactions[`${post.id}_hugs`]
                                        ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 cursor-default'
                                        : 'bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/30 text-purple-600 dark:text-purple-400'
                                        }`}
                                >
                                    🤗 {post.reactions.hugs}
                                </button>
                                <button
                                    onClick={() => handleReaction(post.id, 'strength')}
                                    disabled={!!userReactions[`${post.id}_strength`]}
                                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${userReactions[`${post.id}_strength`]
                                        ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 cursor-default'
                                        : 'bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 dark:hover:bg-amber-900/30 text-amber-600 dark:text-amber-400'
                                        }`}
                                >
                                    💪 {post.reactions.strength}
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Report Modal */}
            {reportingPostId && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-md p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
                        {reportSuccess ? (
                            <div className="text-center py-8">
                                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Report Submitted</h3>
                                <p className="text-slate-600 dark:text-slate-400">
                                    Thank you for helping keep our community safe. We will review this post shortly.
                                </p>
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                        <AlertTriangle className="w-6 h-6 text-red-500" />
                                        Report Post
                                    </h3>
                                    <button
                                        onClick={closeReportModal}
                                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors"
                                    >
                                        <X className="w-5 h-5 text-slate-500" />
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    <p className="text-sm text-slate-600 dark:text-slate-400">
                                        Why are you reporting this post?
                                    </p>

                                    <div className="space-y-2">
                                        {REPORT_REASONS.map((reason) => (
                                            <button
                                                key={reason}
                                                onClick={() => setReportReason(reason)}
                                                className={`w-full text-left px-4 py-3 rounded-xl border transition-all ${reportReason === reason
                                                    ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 font-medium'
                                                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                                                    }`}
                                            >
                                                {reason}
                                            </button>
                                        ))}
                                    </div>

                                    <textarea
                                        value={reportDetails}
                                        onChange={(e) => setReportDetails(e.target.value)}
                                        placeholder="Additional details (optional)..."
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:border-red-500 focus:ring-1 focus:ring-red-200 outline-none text-sm"
                                        rows={3}
                                    />

                                    <div className="flex gap-3 mt-6">
                                        <button
                                            onClick={closeReportModal}
                                            className="flex-1 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleReportSubmit}
                                            disabled={!reportReason || isReporting}
                                            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                                        >
                                            {isReporting ? 'Submitting...' : 'Report Content'}
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
