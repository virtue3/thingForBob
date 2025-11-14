import { useEffect, useState } from 'react';
import { type CommentResponse, type CommentsResponse } from '../../server/src/serverApiTypes';
import CommentComponent from './components/commentComponent';

function App() {
  const [comments, setComments] = useState<CommentResponse[]>([]);

  useEffect(() => {

    fetch('/api/comments')
    .then((res) => res.json())
    .then((comments: CommentsResponse) => {
      return comments.comments;
    })
    .then(setComments)
    .catch((err) => console.error('Error fetching commments - ', err));
  }, []);


  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui' }}>
      <h1>Amazing Comments about code!</h1>

      <section> 
        {comments.map((comment) => {
          return <CommentComponent key={comment.id} {...comment} />
        })}
      </section>

    </div>
  );
}

export default App;
