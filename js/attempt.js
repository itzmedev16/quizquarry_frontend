// Quiz Attempt Logic

var attemptId = null;
var timerInterval = null;
var remainingSeconds = 0;

async function loadAttemptPage() {
    var params = new URLSearchParams(window.location.search);
    var quizId = params.get('quizId');
    if (!quizId) {
        showAlert('No quiz selected.', 'danger');
        return;
    }
    try {
        var attempt = await startAttempt(quizId);
        if (!attempt) {
            showAlert('Failed to start quiz attempt.', 'danger');
            return;
        }
        attemptId = attempt.attemptId;
        var quizTitle = document.getElementById('quizTitleDisplay');
        if (quizTitle) quizTitle.textContent = attempt.quizTitle || 'Quiz';

        // Setup timer
        remainingSeconds = (attempt.timeLimitMinutes || 30) * 60;
        startTimer();

        // Render questions
        renderAttemptQuestions(attempt.questions || []);
    } catch (error) {
        showAlert('Failed to start attempt: ' + error.message, 'danger');
    }
}

function renderAttemptQuestions(questions) {
    var container = document.getElementById('questionsContainer');
    if (!container) return;
    if (questions.length === 0) {
        container.innerHTML = '<div class="no-data"><i class="bi bi-inbox"></i><p>No questions in this quiz.</p></div>';
        return;
    }
    var html = '';
    questions.forEach(function (q, index) {
        var options = [];
        try { options = JSON.parse(q.optionsJson); } catch (e) { options = []; }
        html += '<div class="question-card">';
        html += '<div class="question-number">Question ' + (index + 1) + '</div>';
        html += '<div class="question-text">' + q.questionText + '</div>';
        options.forEach(function (opt, i) {
            html += '<div class="form-check">';
            html += '<input class="form-check-input" type="radio" name="q_' + q.questionId + '" id="q_' + q.questionId + '_' + i + '" value="' + opt + '">';
            html += '<label class="form-check-label" for="q_' + q.questionId + '_' + i + '">' + opt + '</label>';
            html += '</div>';
        });
        html += '</div>';
    });
    container.innerHTML = html;
}

function startTimer() {
    updateTimerDisplay();
    timerInterval = setInterval(function () {
        remainingSeconds--;
        updateTimerDisplay();
        if (remainingSeconds <= 0) {
            clearInterval(timerInterval);
            showAlert('Time is up! Submitting automatically.', 'warning');
            submitQuiz();
        }
    }, 1000);
}

function updateTimerDisplay() {
    var el = document.getElementById('timerDisplay');
    if (!el) return;
    var mins = Math.floor(remainingSeconds / 60);
    var secs = remainingSeconds % 60;
    el.textContent = String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
    if (remainingSeconds <= 60) {
        el.classList.add('text-danger');
    }
}

async function submitQuiz() {   
    if (timerInterval) clearInterval(timerInterval);
    if (!attemptId) { showAlert('No active attempt.', 'danger'); return; }

    // Collect answers
    var answers = {};
    document.querySelectorAll('.question-card').forEach(function (card) {
        var radio = card.querySelector('input[type="radio"]:checked');
        if (radio) {
            var name = radio.getAttribute('name');
            var questionId = name.replace('q_', '');
            answers[questionId] = radio.value;
        }
    });

    try {
        var result = await submitAttempt(attemptId,answers);
        showAlert('Quiz submitted successfully!', 'success');
        setTimeout(function () {
            window.location.href = 'result.html?attemptId=' + attemptId;
        }, 1000);
    } catch (error) {
        showAlert('Failed to submit quiz: ' + error.message, 'danger');
    }
}

function confirmSubmit() {
    if (confirm('Are you sure you want to submit the quiz?')) {
        submitQuiz();
    }
}

// Warn before leaving
window.addEventListener('beforeunload', function (e) {
    if (attemptId && remainingSeconds > 0) {
        e.preventDefault();
        e.returnValue = '';
    }
});
