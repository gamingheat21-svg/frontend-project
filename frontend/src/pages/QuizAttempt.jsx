import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';

const QuizAttempt = () => {
  const { id } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchQuizAndVerify = async () => {
      try {
        const [quizRes, attemptsRes] = await Promise.all([
          api.get(`/quizzes/${id}`),
          api.get(`/attempts/${user.id}`)
        ]);
        
        const hasAttempted = attemptsRes.data.find(a => a.quizId === id);
        if (hasAttempted) {
          alert('You have already attempted this quiz!');
          navigate('/');
          return;
        }

        setQuiz(quizRes.data);
      } catch (err) {
        setError('Quiz not found or failed to load');
      } finally {
        setLoading(false);
      }
    };
    fetchQuizAndVerify();
  }, [id, user.id, navigate]);

  const handleOptionSelect = (questionId, optionIndex) => {
    setAnswers({
      ...answers,
      [questionId]: optionIndex
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (Object.keys(answers).length < quiz.questions.length) {
      if (!window.confirm('You have unanswered questions. Submit anyway?')) {
        return;
      }
    }

    try {
      await api.post('/attempt', {
        userId: user.id,
        quizId: quiz.id,
        answers
      });
      navigate('/results');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit attempt');
    }
  };

  if (loading) return <div>Loading quiz...</div>;
  if (error) return <div style={{ color: 'var(--danger-color)' }}>{error}</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h2 className="gradient-text" style={{ marginBottom: '2rem' }}>{quiz.title}</h2>
      
      <form onSubmit={handleSubmit}>
        {quiz.questions.map((q, index) => (
          <div key={q.id} className="glass-panel" style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
              {index + 1}. {q.text}
            </h3>
            <div className="grid grid-cols-1">
              {q.options.map((opt, optIndex) => (
                <label 
                  key={optIndex} 
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '1rem',
                    background: answers[q.id] === optIndex ? 'rgba(59, 130, 246, 0.2)' : 'rgba(15, 23, 42, 0.6)',
                    border: `1px solid ${answers[q.id] === optIndex ? 'var(--primary-color)' : 'var(--glass-border)'}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    color: 'var(--text-color)',
                    fontSize: '1rem'
                  }}
                >
                  <input 
                    type="radio" 
                    name={`question-${q.id}`} 
                    value={optIndex}
                    checked={answers[q.id] === optIndex}
                    onChange={() => handleOptionSelect(q.id, optIndex)}
                    style={{ width: 'auto', marginRight: '1rem' }}
                  />
                  {opt}
                </label>
              ))}
            </div>
          </div>
        ))}
        
        <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }}>
          Submit Answers
        </button>
      </form>
    </div>
  );
};

export default QuizAttempt;
