import React, { useState } from 'react';
import { X, Star } from 'lucide-react';
import { addOrderFeedback } from '../lib/db';
import { toast } from '@/hooks/use-toast';

interface Props {
  orderId: string;
  customerName: string;
  onClose: () => void;
  onSubmitted: () => void;
}

const LABELS = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

const FeedbackModal = ({ orderId, customerName, onClose, onSubmitted }: Props) => {
  const [rating,     setRating]     = useState(0);
  const [hovered,    setHovered]    = useState(0);
  const [comment,    setComment]    = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) {
      toast({ title: 'Please select a rating', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      await addOrderFeedback(orderId, { rating, comment: comment.trim() });
      toast({ title: 'Thank you for your review!' });
      onSubmitted();
    } catch {
      toast({ title: 'Failed to submit', description: 'Please try again.', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">Rate Your Order</p>
              <p className="text-xs text-gray-400">{orderId}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-5 space-y-5">
          <p className="text-sm text-gray-600 text-center">
            Hi <strong>{customerName}</strong>, how was your experience?
          </p>

          {/* Stars */}
          <div className="flex justify-center gap-3">
            {[1,2,3,4,5].map(s => (
              <button
                key={s}
                onClick={() => setRating(s)}
                onMouseEnter={() => setHovered(s)}
                onMouseLeave={() => setHovered(0)}
                className="transition-transform hover:scale-125 focus:outline-none"
                aria-label={`${s} star`}
              >
                <Star className={`w-10 h-10 transition-colors ${
                  s <= (hovered || rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-200'
                }`} />
              </button>
            ))}
          </div>
          {(hovered || rating) > 0 && (
            <p className="text-center text-sm font-medium text-amber-600">{LABELS[hovered || rating]}</p>
          )}

          {/* Comment */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">
              Comment <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Tell us about your experience…"
              rows={3}
              maxLength={500}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm
                         focus:outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-400
                         focus:bg-white resize-none transition-all placeholder:text-gray-400"
            />
            <p className="text-xs text-gray-400 text-right mt-1">{comment.length}/500</p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button onClick={onClose} className="g-btn-ghost flex-1 rounded-xl">Cancel</button>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 h-10 rounded-xl bg-amber-400 hover:bg-amber-500 text-white text-sm font-medium
                         transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {submitting
                ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <Star className="w-4 h-4 fill-white" />
              }
              Submit Review
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeedbackModal;
