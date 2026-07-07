// Dashboard JS - Instructor & Student Dashboard Logic

// Instructor Dashboard
async function loadInstructorDashboard() {
    try {
        const [banks, questions, quizzes, stats] = await Promise.all([
            getBanks(),
            getQuestions(),
            getQuizzes(),
            getSubmissionStats()
        ]);

        document.getElementById('totalBanks').textContent = banks ? banks.length : 0;
        document.getElementById('totalQuestions').textContent = questions ? questions.length : 0;
        document.getElementById('totalQuizzes').textContent = quizzes ? quizzes.length : 0;
        document.getElementById('totalStudents').textContent = stats && stats.totalStudents != null ? stats.totalStudents : 0;

        // Submission Statistics
        var statsContainer = document.getElementById('submissionStats');
        if (statsContainer && stats) {
            statsContainer.innerHTML = '<div class="chart-container"><div class="chart-header">Submission Statistics</div>' +
                '<div class="row text-center">' +
                '<div class="col-4"><h4 class="text-primary">' + (stats.totalAttempts || 0) + '</h4><small class="text-muted">Total Attempts</small></div>' +
                '<div class="col-4"><h4 class="text-success">' + (stats.averageScore != null ? stats.averageScore.toFixed(1) : 0) + '</h4><small class="text-muted">Avg Score</small></div>' +
                '<div class="col-4"><h4 class="text-warning">' + (stats.totalStudents || 0) + '</h4><small class="text-muted">Students</small></div>' +
                '</div></div>';
        }

        // Recent Quizzes
        var recentContainer = document.getElementById('recentQuizzes');
        if (recentContainer && quizzes && quizzes.length > 0) {
            var html = '';
            var recent = quizzes.slice(0, 5);
            recent.forEach(function (q) {
                var statusBadge = q.status === 'PUBLISHED'
                    ? '<span class="badge bg-success">Published</span>'
                    : '<span class="badge bg-warning text-dark">Draft</span>';
                html += '<div class="recent-quiz-card"><div class="quiz-info"><h6>' + q.title + '</h6>' +
                    '<span>' + q.timeLimitMinutes + ' mins</span></div>' + statusBadge + '</div>';
            });
            recentContainer.innerHTML = html;
        } else if (recentContainer) {
            renderNoData('recentQuizzes', 'No quizzes created yet.');
        }

        // Recent Attempts
        var report = await getInstructorReport();
        var attemptBody = document.getElementById('recentAttemptsBody');
        if (attemptBody && report && report.length > 0) {
            var rows = '';
            var recentAttempts = report.slice(0, 5);
            recentAttempts.forEach(function (r) {
                rows += '<tr><td>' + r.studentName + '</td><td>' + r.subject + '</td>' +
                    '<td>' + r.score + '</td><td>' + formatDate(r.submittedAt) + '</td></tr>';
            });
            attemptBody.innerHTML = rows;
        } else if (attemptBody) {
            attemptBody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-4">No attempts yet.</td></tr>';
        }
    } catch (error) {
        showAlert('Failed to load dashboard data: ' + error.message, 'danger');
    }
}

// Student Dashboard
async function loadStudentDashboard() {
    try {
        var quizzes = await getQuizzes();
        quizzes = quizzes || [];
        var available = quizzes.filter(function (q) { return q.status === 'PUBLISHED'; });
        var completed = quizzes.filter(function (q) { return q.lastAttemptScore != null; });
        var totalScore = 0;
        completed.forEach(function (q) { totalScore += q.lastAttemptScore; });
        var avgScore = completed.length > 0 ? (totalScore / completed.length).toFixed(1) : 0;

        document.getElementById('availableCount').textContent = available.length;
        document.getElementById('completedCount').textContent = completed.length;
        document.getElementById('avgScore').textContent = avgScore;

        // Recent quiz
        var recentContainer = document.getElementById('recentQuiz');
        if (recentContainer && completed.length > 0) {
            var last = completed[completed.length - 1];
            recentContainer.innerHTML = '<div class="card"><div class="card-body">' +
                '<h6 class="mb-1">' + last.title + '</h6>' +
                '<span class="text-muted">Score: </span><strong class="text-primary">' + last.lastAttemptScore + '</strong>' +
                '</div></div>';
        } else if (recentContainer) {
            renderNoData('recentQuiz', 'No quizzes attempted yet.');
        }
    } catch (error) {
        showAlert('Failed to load dashboard: ' + error.message, 'danger');
    }
}
