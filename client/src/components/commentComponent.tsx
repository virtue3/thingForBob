import { useState } from 'react';
import type { CommentResponse } from "../../../server/src/serverApiTypes";
import { isEmpty } from 'lodash';
import CommentEditComponent from './commentEditComponent';

export default function CommentComponent(props: CommentResponse) {
  const [isEditing, setIsEditing] = useState(false);
  const [comment, setComment] = useState(props);

  const handleSave = async (id: number, newText: string) => {
    try {
      const response = await fetch(`http://localhost:3001/api/comments/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: newText }),
      });

      if (!response.ok) {
        throw new Error('Failed to update comment');
      }

      const updatedComment: CommentResponse = await response.json();
      setComment(updatedComment);
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating comment:', error);
      throw error;
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <CommentEditComponent
        {...comment}
        onSave={handleSave}
        onCancel={handleCancel}
      />
    );
  }

  const timeAgo = (date: string) => {
    const now = new Date();
    const commentDate = new Date(date);
    const diffMs = now.getTime() - commentDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    return `${diffDays} days ago`;
  };

  return (
    <div className="py-2 border-b border-gray-200">
      <div className="flex gap-2 text-xs text-gray-600 mb-2">
        <span className="font-medium">{comment.author}</span>
        <span>&nbsp;|&nbsp;</span>
        <span>{timeAgo(comment.date)}</span>
        {comment.likes > 0 && (
          <>
            <span>&nbsp;|&nbsp;</span>
            <span>{comment.likes} {comment.likes === 1 ? 'like' : 'likes'}</span>
          </>
        )}
        <span>&nbsp;|&nbsp;</span>
        <button
          onClick={() => setIsEditing(true)}
          className="text-gray-600 hover:text-gray-900 hover:underline bg-transparent border-0 p-0 cursor-pointer font-inherit text-xs"
          style={{ padding: '0' }}
        >
          edit
        </button>
      </div>

      <p className="ml-8 text-sm text-gray-800 mb-2 leading-relaxed whitespace-pre-wrap">
        {comment.text}
      </p>


      {!isEmpty(comment.image) && comment.image !== null && (
        <div className="mt-2 mb-2 inline-block">
          <img
            src={comment.image}
            alt="Comment attachment"
            className="rounded border border-gray-200"
            style={{ maxWidth: '320px', maxHeight: '256px', objectFit: 'contain' }}
          />
        </div>
      )}
    </div>
  );
}