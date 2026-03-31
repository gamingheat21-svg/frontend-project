import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';

const Dashboard = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const res = await api.get('/quizzes');
        setQuizzes(res.data);
      } catch (err) {
        console.error('Error fetching quizzes:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuizzes();
  }, []);

  if (loading) return <div>Loading quizzes...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="gradient-text">Available Quizzes</h1>
        <Link to="/results" className="btn btn-secondary" style={{ backgroundColor: 'var(--secondary-color)' }}>
          {user.role === 'admin' ? 'View Results' : 'View My Results'}
        </Link>
      </div>

      {quizzes.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <p>No quizzes available right now.</p>
          {user.role === 'admin' && (
            <Link to="/quiz/create" className="btn btn-primary" style={{ marginTop: '1rem' }}>
              Create First Quiz
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-3">
          {quizzes.map((quiz) => (
            <div key={quiz.id} className="glass-panel quiz-card">
              <div>
                <h3>{quiz.title}</h3>
                <p style={{ color: '#cbd5e1', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                  {quiz.questionsCount} Questions
                </p>
              </div>
              {user.role === 'student' ? (
                <Link to={`/quiz/${quiz.id}`} className="btn btn-primary" style={{ textAlign: 'center' }}>
                  Attempt Quiz
                </Link>
              ) : (
                <Link to={`/results?quizId=${quiz.id}`} className="btn" style={{ backgroundColor: '#475569', color: 'white', textAlign: 'center' }}>
                  View Results
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
