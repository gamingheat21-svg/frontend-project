import React, { useEffect, useState, useContext } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';

const Results = () => {
  const [attempts, setAttempts] = useState([]);
  const [quizzes, setQuizzes] = useState({});
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [attemptsRes, quizzesRes] = await Promise.all([
          user.role === 'admin' ? api.get('/attempts/all') : api.get(`/attempts/${user.id}`), // New backend endpoint needed for all
          api.get('/quizzes')
        ]);
        
        setAttempts(attemptsRes.data);
        
        const quizMap = {};
        quizzesRes.data.forEach(q => {
          quizMap[q.id] = q.title;
        });
        setQuizzes(quizMap);
      } catch (err) {
        console.error('Failed to load results', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.id]);

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const quizIdFilter = queryParams.get('quizId');

  if (loading) return <div>Loading results...</div>;

  const displayedAttempts = quizIdFilter ? attempts.filter(a => a.quizId === quizIdFilter) : attempts;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h2 className="gradient-text" style={{ marginBottom: '2rem' }}>
        {user.role === 'admin' ? (quizIdFilter ? 'Quiz Results' : 'All Quiz Results') : 'My Results'}
      </h2>
      
      {displayedAttempts.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <p>No attempts found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1">
          {displayedAttempts.sort((a,b) => {
            if (b.score !== a.score) return b.score - a.score;
            return new Date(b.timestamp) - new Date(a.timestamp);
          }).map((attempt) => {
            const percentage = Math.round((attempt.score / attempt.total) * 100);
            let color = 'var(--success-color)';
            if (percentage < 50) color = 'var(--danger-color)';
            else if (percentage < 80) color = '#fbbf24'; // warning yellow

            return (
              <div key={attempt.id} className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{quizzes[attempt.quizId] || 'Unknown Quiz'}</h3>
                  {user.role === 'admin' && (
                    <p style={{ color: 'var(--primary-color)', fontSize: '0.95rem', marginTop: '0.2rem', fontWeight: '500' }}>
                      Student: {attempt.studentName}
                    </p>
                  )}
                  <p style={{ color: '#cbd5e1', fontSize: '0.9rem', marginTop: '0.2rem' }}>
                    Taken on: {new Date(attempt.timestamp).toLocaleString()}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color }}>
                    {attempt.score} / {attempt.total}
                  </div>
                  <div style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>
                    {percentage}%
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Results;
