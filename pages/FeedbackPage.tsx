import React, { useEffect, useState } from 'react';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { Clock3, FileText, Lock, MessageSquare } from 'lucide-react';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import Spinner from '../components/Spinner';
import { isAdminIdentity } from '../utils/adminAuth';

interface Feedback {
  id: string;
  message: string;
  userId: string;
  userEmail: string;
  userName: string;
  timestamp: any;
  page: string;
  userAgent: string;
  status: 'new' | 'reviewed' | 'resolved';
  rating?: number | null;
}

const FeedbackPage: React.FC = () => {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [filter, setFilter] = useState<'all' | 'new' | 'reviewed' | 'resolved'>('all');
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    // Immediate client-side check for non-admins (optimization)
    if (isAuthenticated && !isAdminIdentity(user)) {
      setAccessDenied(true);
      setLoading(false);
      return;
    }

    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    setAccessDenied(false);

    // Subscribe to real-time feedback updates
    const feedbackRef = collection(db, 'feedback');
    const q = query(feedbackRef, orderBy('timestamp', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const feedbackData: Feedback[] = [];
      snapshot.forEach((doc) => {
        feedbackData.push({
          id: doc.id,
          ...doc.data()
        } as Feedback);
      });
      setFeedbacks(feedbackData);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching feedback:', error);
      if (error.code === 'permission-denied') {
        setAccessDenied(true);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [isAuthenticated, user]);

  const updateFeedbackStatus = async (feedbackId: string, newStatus: 'new' | 'reviewed' | 'resolved') => {
    try {
      const feedbackRef = doc(db, 'feedback', feedbackId);
      await updateDoc(feedbackRef, { status: newStatus });
    } catch (error) {
      console.error('Error updating feedback status:', error);
    }
  };

  const deleteFeedback = async (feedbackId: string) => {
    if (window.confirm('Are you sure you want to delete this feedback?')) {
      try {
        await deleteDoc(doc(db, 'feedback', feedbackId));
      } catch (error) {
        console.error('Error deleting feedback:', error);
      }
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'Just now';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new':
        return 'bg-[#123D2F]/10 text-[#123D2F] border-[#123D2F]/20';
      case 'reviewed':
        return 'bg-[#C49552]/15 text-[#8C6429] border-[#C49552]/35';
      case 'resolved':
        return 'bg-[#2F8A67]/12 text-[#123D2F] border-[#2F8A67]/30';
      default:
        return 'bg-[#F3EFE4] text-[#4B5F57] border-[#123D2F]/10';
    }
  };

  const filteredFeedbacks = filter === 'all'
    ? feedbacks
    : feedbacks.filter(f => f.status === filter);

  if (accessDenied) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F3] px-4">
        <div className="max-w-md rounded-2xl bg-[#FFFFFF] p-8 text-center border border-[#123D2F]/10 shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <Lock className="h-8 w-8" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-[#061610] mb-2">Access Denied</h2>
          <p className="text-[#4B5F57] mb-6">You do not have permission to view user feedback.</p>
          <Link
            to="/"
            className="inline-flex items-center px-6 py-3 bg-[#123D2F] hover:bg-[#061610] text-[#FAF8F3] font-semibold rounded-xl transition-colors"
          >
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F3] px-4">
        <div className="max-w-md rounded-2xl bg-[#FFFFFF] p-8 text-center border border-[#123D2F]/10 shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F3EFE4] text-[#C49552]">
            <Lock className="h-8 w-8" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-[#061610] mb-2">Authentication Required</h2>
          <p className="text-[#4B5F57] mb-6">Please log in to view feedback.</p>
          <Link
            to="/login"
            className="inline-flex items-center px-6 py-3 bg-[#123D2F] hover:bg-[#061610] text-[#FAF8F3] font-semibold rounded-xl transition-colors"
          >
            Log In
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F3]">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F3] py-8 text-[#061610]">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-serif text-4xl font-semibold text-[#061610] mb-2">User Feedback</h1>
          <p className="text-[#4B5F57]">Manage and review feedback from your users</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-[#FFFFFF] rounded-xl shadow-sm p-6 border border-[#123D2F]/10">
            <div className="text-3xl font-bold tabular-nums text-[#061610] mb-1">{feedbacks.length}</div>
            <div className="text-sm text-[#4B5F57]">Total Feedback</div>
          </div>
          <div className="bg-[#FFFFFF] rounded-xl shadow-sm p-6 border border-[#123D2F]/10">
            <div className="text-3xl font-bold tabular-nums text-[#123D2F] mb-1">
              {feedbacks.filter(f => f.status === 'new').length}
            </div>
            <div className="text-sm text-[#4B5F57]">New</div>
          </div>
          <div className="bg-[#FFFFFF] rounded-xl shadow-sm p-6 border border-[#123D2F]/10">
            <div className="text-3xl font-bold tabular-nums text-[#C49552] mb-1">
              {feedbacks.filter(f => f.status === 'reviewed').length}
            </div>
            <div className="text-sm text-[#4B5F57]">Reviewed</div>
          </div>
          <div className="bg-[#FFFFFF] rounded-xl shadow-sm p-6 border border-[#123D2F]/10">
            <div className="text-3xl font-bold tabular-nums text-[#2F8A67] mb-1">
              {feedbacks.filter(f => f.status === 'resolved').length}
            </div>
            <div className="text-sm text-[#4B5F57]">Resolved</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-[#FFFFFF] rounded-xl shadow-sm p-4 mb-6 border border-[#123D2F]/10">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'all'
                  ? 'bg-[#123D2F] text-[#FAF8F3]'
                  : 'bg-[#FAF8F3] text-[#4B5F57] hover:bg-[#F3EFE4] hover:text-[#123D2F]'
                }`}
            >
              All ({feedbacks.length})
            </button>
            <button
              onClick={() => setFilter('new')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'new'
                  ? 'bg-[#123D2F] text-[#FAF8F3]'
                  : 'bg-[#FAF8F3] text-[#4B5F57] hover:bg-[#F3EFE4] hover:text-[#123D2F]'
                }`}
            >
              New ({feedbacks.filter(f => f.status === 'new').length})
            </button>
            <button
              onClick={() => setFilter('reviewed')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'reviewed'
                  ? 'bg-[#C49552] text-[#061610]'
                  : 'bg-[#FAF8F3] text-[#4B5F57] hover:bg-[#F3EFE4] hover:text-[#123D2F]'
                }`}
            >
              Reviewed ({feedbacks.filter(f => f.status === 'reviewed').length})
            </button>
            <button
              onClick={() => setFilter('resolved')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'resolved'
                  ? 'bg-[#2F8A67] text-white'
                  : 'bg-[#FAF8F3] text-[#4B5F57] hover:bg-[#F3EFE4] hover:text-[#123D2F]'
                }`}
            >
              Resolved ({feedbacks.filter(f => f.status === 'resolved').length})
            </button>
          </div>
        </div>

        {/* Feedback List */}
        {filteredFeedbacks.length === 0 ? (
          <div className="bg-[#FFFFFF] rounded-xl shadow-sm p-12 text-center border border-[#123D2F]/10">
            <MessageSquare className="w-14 h-14 text-[#C49552] mx-auto mb-4" strokeWidth={1.75} aria-hidden="true" />
            <h3 className="font-serif text-xl font-semibold text-[#061610] mb-2">No Feedback Yet</h3>
            <p className="text-[#4B5F57]">
              {filter === 'all'
                ? 'No feedback has been submitted yet.'
                : `No ${filter} feedback found.`}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredFeedbacks.map((feedback) => (
              <div
                key={feedback.id}
                className="bg-[#FFFFFF] rounded-xl shadow-sm p-6 border border-[#123D2F]/10 hover:shadow-md transition-shadow"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-gradient-to-br from-[#123D2F] to-[#2F8A67] ring-1 ring-[#C49552]/40 rounded-full flex items-center justify-center text-[#FAF8F3] font-semibold">
                        {feedback.userName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-[#061610]">{feedback.userName}</div>
                        <div className="text-sm text-[#4B5F57]">{feedback.userEmail}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-[#4B5F57]">
                      <Clock3 className="w-4 h-4 text-[#C49552]" strokeWidth={1.75} aria-hidden="true" />
                      {formatDate(feedback.timestamp)}
                      <span className="mx-2">•</span>
                      <FileText className="w-4 h-4 text-[#2F8A67]" strokeWidth={1.75} aria-hidden="true" />
                      {feedback.page}
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(feedback.status)}`}>
                    {feedback.status.charAt(0).toUpperCase() + feedback.status.slice(1)}
                  </div>
                </div>

                {/* Message */}
                <div className="mb-4 p-4 bg-[#FAF8F3] rounded-lg border border-[#123D2F]/10">
                  <p className="text-[#061610] whitespace-pre-wrap">{feedback.message}</p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-4 border-t border-[#123D2F]/10">
                  <button
                    onClick={() => updateFeedbackStatus(feedback.id, 'new')}
                    disabled={feedback.status === 'new'}
                    className="px-3 py-1.5 text-sm font-medium bg-[#123D2F]/10 text-[#123D2F] rounded-lg hover:bg-[#123D2F]/15 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Mark as New
                  </button>
                  <button
                    onClick={() => updateFeedbackStatus(feedback.id, 'reviewed')}
                    disabled={feedback.status === 'reviewed'}
                    className="px-3 py-1.5 text-sm font-medium bg-[#C49552]/15 text-[#8C6429] rounded-lg hover:bg-[#C49552]/25 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Mark as Reviewed
                  </button>
                  <button
                    onClick={() => updateFeedbackStatus(feedback.id, 'resolved')}
                    disabled={feedback.status === 'resolved'}
                    className="px-3 py-1.5 text-sm font-medium bg-[#2F8A67]/12 text-[#123D2F] rounded-lg hover:bg-[#2F8A67]/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Mark as Resolved
                  </button>
                  <div className="flex-1"></div>
                  <button
                    onClick={() => deleteFeedback(feedback.id)}
                    className="px-3 py-1.5 text-sm font-medium bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FeedbackPage;
