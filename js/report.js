// Report Page Logic

async function loadReports() {
    try {
        var reports = await getInstructorReport() || [];
        var tbody = document.getElementById('reportTableBody');
        if (!tbody) return;
        if (reports.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">No reports found.</td></tr>';
            return;
        }
        var rows = '';
        reports.forEach(function (r) {
            rows += '<tr><td>' + r.studentName + '</td><td>' + r.subject + '</td>' +
                '<td>' + r.attemptNumber + '</td><td>' + r.score + '</td>' +
                '<td>' + formatDate(r.submittedAt) + '</td></tr>';
        });
        tbody.innerHTML = rows;
    } catch (error) {
        showAlert('Failed to load reports: ' + error.message, 'danger');
    }
}

// Result Page Logic (Student)
async function loadResult() {
    var params = new URLSearchParams(window.location.search);
    var attemptId = params.get('attemptId');
    if (!attemptId) {
        showAlert('No attempt ID found.', 'danger');
        return;
    }
    try {
        var result = await getAttemptResult(attemptId);
        if (!result) { showAlert('Failed to load result.', 'danger'); return; }

        var scoreEl = document.getElementById('finalScore');
        var totalEl = document.getElementById('totalQuestions');
        var pctEl = document.getElementById('percentage');

        if (scoreEl) scoreEl.textContent = result.score;
        if (totalEl) totalEl.textContent = result.totalQuestions;

        var pct = result.totalQuestions > 0 ? ((result.score / result.totalQuestions) * 100).toFixed(1) : 0;
        if (pctEl) {
            pctEl.textContent = pct + '%';
            pctEl.className = 'result-percentage ' + (parseFloat(pct) >= 50 ? 'pass' : 'fail');
        }

        // Render question review
        var container = document.getElementById('reviewContainer');
        if (container && result.questions && result.questions.length > 0) {
            var html = '';
            result.questions.forEach(function (q, index) {
                var options = [];
                try { options = JSON.parse(q.optionsJson); } catch (e) { options = []; }

                html += '<div class="review-card">';
                html += '<div class="question-number mb-2">Question ' + (index + 1) + '</div>';
                html += '<div class="review-question">' + q.questionText + '</div>';

                // Selected answer
                html += '<div class="review-answer ' + (q.selectedAnswer === q.correctAnswer ? 'correct' : 'wrong') + '">';
                html += '<strong>Your Answer:</strong> ' + (q.selectedAnswer || 'Not answered');
                html += '</div>';

                // Correct answer
                if (q.selectedAnswer !== q.correctAnswer) {
                    html += '<div class="review-answer correct"><strong>Correct Answer:</strong> ' + q.correctAnswer + '</div>';
                }

                // Explanation toggle
                html += '<button class="btn btn-sm btn-outline-primary mt-2" onclick="toggleExplanation(this, ' + q.id + ')">View Explanation</button>';
                html += '<div class="explanation-box" id="explanation_' + q.id + '">Loading...</div>';
                html += '</div>';
            });
            container.innerHTML = html;
        } else if (container) {
            renderNoData('reviewContainer', 'No question details available.');
        }
    } catch (error) {
        showAlert('Failed to load result: ' + error.message, 'danger');
    }
}

async function toggleExplanation(btn, questionId) {
    var box = document.getElementById('explanation_' + questionId);
    if (!box) return;
    if (box.classList.contains('show')) {
        box.classList.remove('show');
        btn.textContent = 'View Explanation';
        return;
    }
    try {
        var data = await getExplanation(questionId);
        box.textContent = data && data.explanation ? data.explanation : 'No explanation available.';
    } catch (e) {
        box.textContent = 'Failed to load explanation.';
    }
    box.classList.add('show');
    btn.textContent = 'Hide Explanation';
}
