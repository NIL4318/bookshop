import React from 'react';

const StarRating = ({ rating, onRate, readonly = true }) => {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => !readonly && onRate && onRate(star)}
          disabled={readonly}
          className={`text-lg transition-transform ${
            readonly
              ? 'cursor-default'
              : 'cursor-pointer hover:scale-125'
          } ${star <= Math.round(rating) ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'}`}
        >
          ★
        </button>
      ))}
    </div>
  );
};

export default StarRating;