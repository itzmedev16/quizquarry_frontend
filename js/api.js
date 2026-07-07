// API Configuration
const API_BASE_URL = 'https://quizquarry-backend.onrender.com/api';

function getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': token ? 'Bearer ' + token : ''
    };
}

async function apiRequest(endpoint, method = 'GET', body = null) {
    showSpinner();
    try {
        const options = { method, headers: getAuthHeaders() };
        if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
            options.body = JSON.stringify(body);
        }
        const response = await fetch(API_BASE_URL + endpoint, options);
        if (response.status === 401) {
            localStorage.clear();
            window.location.href = getBasePath() + 'login.html';
            return null;
        }
        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(errorData || 'Request failed with status ' + response.status);
        }
        const text = await response.text();
        hideSpinner();
        try {
            return text ? JSON.parse(text) : null;
        } catch (e) {
            return text;
        }
    } catch (error) {
        hideSpinner();
        throw error;
    }
}

// Auth APIs
async function loginAPI(email, password) {
    showSpinner();
    try {
        const response = await fetch(API_BASE_URL + '/auth/Login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(errorData || 'Login failed');
        }
        const data = await response.json();
        hideSpinner();
        return data;
    } catch (error) {
        hideSpinner();
        throw error;
    }
}

async function registerAPI(fullName, email, password, role) {
    showSpinner();
    try {
        const response = await fetch(API_BASE_URL + '/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fullName, email, password, role })
        });
        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(errorData || 'Registration failed');
        }
        const data = await response.json();
        hideSpinner();
        return data;
    } catch (error) {
        hideSpinner();
        throw error;
    }
}
async function publishQuiz(id) {
    return apiRequest('/quizzes/' + id + '/publish', 'PUT');
}
async function disableQuizApi(id) {
    return apiRequest('/quizzes/' + id + '/disable', 'PUT');
}

async function enableQuizApi(id) {
    return apiRequest('/quizzes/' + id + '/enable', 'PUT');
}
// Banks
async function getBanks() { return apiRequest('/banks'); }
async function createBank(data) { return apiRequest('/banks', 'POST', data); }
async function deleteBank(id) { return apiRequest('/banks/' + id, 'DELETE'); }

// Questions
async function getQuestions() { return apiRequest('/questions'); }
async function createQuestion(data) { return apiRequest('/questions', 'POST', data); }
async function deleteQuestion(id) { return apiRequest('/questions/' + id, 'DELETE'); }
async function getExplanation(id) { return apiRequest('/questions/' + id + '/explanation'); }

// Quizzes
async function getQuizzes() { return apiRequest('/quizzes'); }
async function createQuiz(data) { return apiRequest('/quizzes', 'POST', data); }

// Attempts
async function startAttempt(quizId) { return apiRequest('/attempts/start/' + quizId, 'POST'); }
async function submitAttempt(id, data) { return apiRequest('/attempts/' + id + '/submit', 'POST', data); }
async function getAttemptResult(id) { return apiRequest('/attempts/results/' + id); }

// Reports
async function getInstructorReport() { return apiRequest('/attempts/instructor-report'); }
async function getLeaderboard() { return apiRequest('/attempts/leaderboard'); }
async function getSubmissionStats() { return apiRequest('/attempts/submission-stats'); }
