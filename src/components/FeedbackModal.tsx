import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { X, Star } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Order } from '../contexts/AuthContext';

interface FeedbackModalProps {
  orderId: string;
  customerName: string;
  onClose: () => void;
  onSubmitted: () => void;
}

const FeedbackModal = ({ orderId, customerName, onClose, onSubmitted }: FeedbackModalProps) => {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) {
      toast({ title: 'Rating required', description: 'Please select a star rating.', variant: 'destructive' });
      return;
    }

    setSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 600));

    const feedback = {
      rating,
      comment: comment.trim(),
      submittedAt: new Date().toISOString()
    };

    // Update in global orders
    const allOrders: Order[] = JSON.parse(localStorage.getItem('shoroye-orders') || '[]');
    const updatedOrders = allOrders.map(o =>
      o.id === orderId ? { ...o, feedback } : o
    );
    localStorage.setItem('shoroye-orders', JSON.stringify(updatedOrders));

    // Update in user orders too if present
    const userOrders: Order[] = JSON.parse(localStorage.getItem('shoroye-user-orders') || '[]');
    if (userOrders.length > 0) {
      const updatedUserOrders = userOrders.map(o =>
        o.id === orderId ? { ...o, feedback } : o
      );
      localStorage.setItem('shoroye-user-orders', JSON.stringify(updatedUserOrders));
    }

    setSubmitting(false);
    toast({ title: 'Thank you!', description: 'Your feedback has been submitted.' });
    onSubmitted();
  };

  const ratingLabels = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl border-0">
        <CardHeader className="flex flex-row items-center justify-between bg-gradient-to-r from-yellow-50 to-orange-50 rounded-t-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-xl flex items-center justify-center">
              <Star className="w-5 h-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg">Rate Your Order</CardTitle>
              <p className="text-xs text-gray-500">Order: {orderId}</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} className="hover:bg-red-50 hover:text-red-600 rounded-xl">
            <X className="w-4 h-4" />
          </Button>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-4">
              Hi <strong>{customerName}</strong>, how was your experience with this order?
            </p>

            {/* Star Rating */}
            <div className="flex justify-center gap-2 mb-2">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHovered(star)}
                  onMouseLeave={() => setHovered(0)}
                  className="transition-transform hover:scale-125 focus:outline-none"
                  aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                >
                  <Star
                    className={`w-10 h-10 transition-colors ${
                      star <= (hovered || rating)
                        ? 'text-yellow-400 fill-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>

            {(hovered || rating) > 0 && (
              <p className="text-sm font-medium text-yellow-600">
                {ratingLabels[hovered || rating]}
              </p>
            )}
          </div>

          {/* Comment */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Comment <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <Textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Tell us about your experience — quality, speed, packaging..."
              rows={4}
              className="resize-none border-2 border-gray-200 focus:border-yellow-400"
              maxLength={500}
            />
            <p className="text-xs text-gray-400 text-right">{comment.length}/500</p>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 text-white border-0"
            >
              {submitting ? 'Submitting…' : 'Submit Review'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FeedbackModal;
