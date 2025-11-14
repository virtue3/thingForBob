import { useState } from 'react';
import type { CommentResponse } from "../../../server/src/serverApiTypes";

interface CommentEditComponentProps extends CommentResponse {
  onSave: (id: number, newText: string) => Promise<void>;
  onCancel: () => void;
}

export default function CommentEditComponent(props: CommentEditComponentProps) {
  const [text, setText] = useState(props.text);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!text.trim()) return;
    
    setIsSaving(true);
    try {
      await props.onSave(props.id, text);
    } catch (error) {
      console.error('Failed to save comment:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="py-2 border-b border-gray-200">
      <div className="flex gap-2 text-xs text-gray-600 mb-2">
        <span className="font-medium">{props.author}</span>
        <span>|</span>
        <span>{new Date(props.date).toLocaleString()}</span>
      </div>
      
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full p-2 border border-gray-300 rounded text-sm font-sans resize-vertical min-h-[80px]"
        disabled={isSaving}
      />
      
      <div className="flex gap-2 mt-2">
        <button
          onClick={handleSave}
          disabled={isSaving || !text.trim()}
          className="text-xs px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isSaving ? 'Saving...' : 'Save'}
        </button>
        <button
          onClick={props.onCancel}
          disabled={isSaving}
          className="text-xs px-3 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
