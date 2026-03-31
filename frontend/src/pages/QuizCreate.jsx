import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';

const QuizCreate = () => {
  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState([
    { id: Date.now().toString(), text: '', options: ['', '', '', ''], correctOptionIndex: 0 }
  ]);
  const [error, setError] = useState('');
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleAddQuestion = () => {
    setQuestions([
      ...questions,
      { id: Date.now().toString(), text: '', options: ['', '', '', ''], correctOptionIndex: 0 }
    ]);
  };

  const handleQuestionChange = (index, field, value) => {
    const updated = [...questions];
    updated[index][field] = value;
    setQuestions(updated);
  };

  const handleOptionChange = (qIndex, oIndex, value) => {
    const updated = [...questions];
    updated[qIndex].options[oIndex] = value;
    setQuestions(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (questions.length === 0) {
      setError('Add at least one question.');
      return;
    }
    
    // basic validation
    for (let q of questions) {
      if (!q.text.trim()) return setError('Question text cannot be empty');
      for (let o of q.options) {
        if (!o.trim()) return setError('All options must be filled');
      }
    }

    try {
      await api.post('/quizzes', {
        title,
        questions,
        createdBy: user.id
      });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create quiz');
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '2rem' }} className="gradient-text">Create New Quiz</h2>
      {error && <p style={{ color: 'var(--danger-color)', marginBottom: '1rem' }}>{error}</p>}
      
      <form onSubmit={handleSubmit}>
        <div className="glass-panel" style={{ marginBottom: '2rem' }}>
          <div className="form-group">
            <label>Quiz Title</label>
            <input 
              type="text" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              required 
              placeholder="e.g. React Fundamentals"
            />
          </div>
        </div>

        {questions.map((q, qIndex) => (
          <div key={q.id} className="glass-panel" style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Question {qIndex + 1}</h3>
            <div className="form-group">
              <input 
                type="text" 
                value={q.text} 
                onChange={(e) => handleQuestionChange(qIndex, 'text', e.target.value)} 
                required 
                placeholder="Question Text"
              />
            </div>

            <div className="grid grid-cols-2">
              {q.options.map((opt, oIndex) => (
                <div key={oIndex} className="form-group">
                  <label>Option {oIndex + 1}</label>
                  <input 
                    type="text" 
                    value={opt} 
                    onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)} 
                    required 
                  />
                </div>
              ))}
            </div>

            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label>Correct Option</label>
              <select 
                value={q.correctOptionIndex} 
                onChange={(e) => handleQuestionChange(qIndex, 'correctOptionIndex', parseInt(e.target.value))}
              >
                {q.options.map((_, idx) => (
                  <option key={idx} value={idx}>Option {idx + 1}</option>
                ))}
              </select>
            </div>
            
            {questions.length > 1 && (
              <button 
                type="button" 
                onClick={() => setQuestions(questions.filter((_, i) => i !== qIndex))}
                className="btn btn-danger"
                style={{ marginTop: '1rem', padding: '0.5rem 1rem', fontSize: '0.8rem' }}
              >
                Remove Question
              </button>
            )}
          </div>
        ))}

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '4rem' }}>
          <button type="button" onClick={handleAddQuestion} className="btn" style={{ background: '#334155', color: 'white' }}>
            + Add Question
          </button>
          <button type="submit" className="btn btn-success" style={{ flex: 1 }}>
            Save & Publish Quiz
          </button>
        </div>
      </form>
    </div>
  );
};

export default QuizCreate;
