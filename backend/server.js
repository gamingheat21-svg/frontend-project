const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5000;

// Data Paths
const dataDir = path.join(__dirname, 'data');
const usersFile = path.join(dataDir, 'users.json');
const quizzesFile = path.join(dataDir, 'quizzes.json');
const attemptsFile = path.join(dataDir, 'attempts.json');

// Helper functions to read/write JSON files
const readJson = (filePath) => JSON.parse(fs.readFileSync(filePath, 'utf8'));
const writeJson = (filePath, data) => fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

// Endpoints

// User Registration
app.post('/api/register', (req, res) => {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    const users = readJson(usersFile);
    if (users.find(u => u.email === email)) {
        return res.status(400).json({ error: 'Email already exists' });
    }
    const newUser = {
        id: Date.now().toString(),
        name,
        email,
        password,
        role // 'student' or 'admin' 
    };
    users.push(newUser);
    writeJson(usersFile, users);
    res.status(201).json({ message: 'User registered successfully', user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role } });
});

// User Login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const users = readJson(usersFile);
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }
    res.json({ message: 'Login successful', user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

// Fetch all quizzes (masking correct answers)
app.get('/api/quizzes', (req, res) => {
    const quizzes = readJson(quizzesFile);
    const safeQuizzes = quizzes.map(q => ({
        id: q.id,
        title: q.title,
        createdBy: q.createdBy,
        questionsCount: q.questions.length
    }));
    res.json(safeQuizzes);
});

// Fetch specific quiz details (masking correct answers)
app.get('/api/quizzes/:id', (req, res) => {
    const quizzes = readJson(quizzesFile);
    const quiz = quizzes.find(q => q.id === req.params.id);
    if (!quiz) {
        return res.status(404).json({ error: 'Quiz not found' });
    }
    const safeQuiz = {
        id: quiz.id,
        title: quiz.title,
        createdBy: quiz.createdBy,
        questions: quiz.questions.map(q => ({
            id: q.id,
            text: q.text,
            options: q.options
        }))
    };
    res.json(safeQuiz);
});

// Create new quiz (admin)
app.post('/api/quizzes', (req, res) => {
    const { title, questions, createdBy } = req.body;
    if (!title || !questions || !createdBy) {
        return res.status(400).json({ error: 'Title, questions, and createdBy are required' });
    }
    const quizzes = readJson(quizzesFile);
    const newQuiz = {
        id: Date.now().toString(),
        title,
        questions, 
        createdBy
    };
    quizzes.push(newQuiz);
    writeJson(quizzesFile, quizzes);
    res.status(201).json({ message: 'Quiz created successfully', quizId: newQuiz.id });
});

// Submit a quiz attempt and calculate score
app.post('/api/attempt', (req, res) => {
    const { userId, quizId, answers } = req.body;
    // answers should be a keyed object: { [questionId]: optionIndex }
    
    if (!userId || !quizId || !answers) {
        return res.status(400).json({ error: 'userId, quizId, and answers are required' });
    }

    const quizzes = readJson(quizzesFile);
    const quiz = quizzes.find(q => q.id === quizId);
    if (!quiz) {
        return res.status(404).json({ error: 'Quiz not found' });
    }

    let score = 0;
    quiz.questions.forEach(q => {
        if (answers[q.id] === q.correctOptionIndex) {
            score++;
        }
    });

    const total = quiz.questions.length;

    const attempts = readJson(attemptsFile);
    const hasAttempted = attempts.find(a => a.userId === userId && a.quizId === quizId);
    if (hasAttempted) {
        return res.status(400).json({ error: 'You have already attempted this quiz' });
    }

    const attemptRecord = {
        id: Date.now().toString(),
        userId,
        quizId,
        score,
        total,
        timestamp: new Date().toISOString()
    };
    attempts.push(attemptRecord);
    writeJson(attemptsFile, attempts);

    res.json({ message: 'Quiz submitted', score, total, attemptId: attemptRecord.id });
});

// Fetch all attempts (admin only)
app.get('/api/attempts/all', (req, res) => {
    const attempts = readJson(attemptsFile);
    const users = readJson(usersFile);
    
    const enrichedAttempts = attempts.map(a => {
        const user = users.find(u => u.id === a.userId);
        return {
            ...a,
            studentName: user ? user.name : 'Unknown Student'
        };
    });
    res.json(enrichedAttempts);
});

// Fetch attempts for a specific user
app.get('/api/attempts/:userId', (req, res) => {
    const attempts = readJson(attemptsFile);
    const userAttempts = attempts.filter(a => a.userId === req.params.userId);
    res.json(userAttempts);
});

app.listen(PORT, () => console.log(`Backend server running on port ${PORT}`));
