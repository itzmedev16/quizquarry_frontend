    // Quiz Management

    async function loadQuizPage() {
        try {
            var banks = await getBanks() || [];
            var select = document.getElementById('quizBank');
            if (select) {
                var opts = '<option value="">Select Question Bank</option>';
                banks.forEach(function (b) {
                    opts += '<option value="' + b.id + '">' + b.title + '</option>';
                });
                select.innerHTML = opts;
            }
            var quizzes = await getQuizzes() || [];
            renderQuizTable(quizzes, banks);
        } catch (error) {
            showAlert('Failed to load quizzes: ' + error.message, 'danger');
        }
    }

function renderQuizTable(quizzes, banks) {
    var tbody = document.getElementById('quizTableBody');
    if (!tbody) return;

    if (!quizzes || quizzes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">No quizzes found.</td></tr>';
        return;
    }

    var rows = '';

    quizzes.forEach(function (q) {

        var bankName = '-';

        banks.forEach(function (b) {
            if (b.id === q.bankId) {
                bankName = b.title;
            }
        });
        var statusBadge = "";
        if (q.status === "DRAFT") {
            statusBadge = '<span class="badge bg-warning text-dark">Draft</span>';
        } else if (q.status === "PUBLISHED") {
        statusBadge = '<span class="badge bg-success">Published</span>';
        } else if (q.status === "SUBMITTED") {
        statusBadge = '<span class="badge bg-secondary">Submitted</span>';
        }

        var action = "";
        if (q.status === "DRAFT") {
        action ='<button class="btn btn-success btn-sm" onclick="enableQuiz(' + q.id + ')">' +'<i class="bi bi-play-circle"></i> Enable</button>';
        } else if (q.status === "PUBLISHED") {
        action ='<button class="btn btn-warning btn-sm" onclick="disableQuiz(' + q.id + ')">' +'<i class="bi bi-stop-circle"></i> Disable</button>';
        } else if (q.status === "SUBMITTED") {
        action ='<button class="btn btn-success btn-sm" onclick="enableQuiz(' + q.id + ')">' +'<i class="bi bi-play-circle"></i> Enable</button>';
        }
       

        rows += '<tr>' +
            '<td>' + q.title + '</td>' +
            '<td>' + bankName + '</td>' +
            '<td>' + q.timeLimitMinutes + ' mins</td>' +
            '<td>' + statusBadge + '</td>' +
            '<td>' + action + '</td>' +
            '</tr>';

    });

    tbody.innerHTML = rows;
    }
    async function saveQuiz() {
        var title = document.getElementById('quizTitle').value.trim();
        var bankId = document.getElementById('quizBank').value;
        var timeLimit = document.getElementById('quizTimeLimit').value;
        if (!title || !bankId || !timeLimit) {
            showAlert('Please fill in all fields.', 'warning');
            return;
        }
        try {
            await createQuiz({ title: title, bankId: parseInt(bankId), timeLimitMinutes: parseInt(timeLimit) });
            showAlert('Quiz created successfully!', 'success');
            var modal = bootstrap.Modal.getInstance(document.getElementById('quizModal'));
            if (modal) modal.hide();
            document.getElementById('quizForm').reset();
            loadQuizPage();
        } catch (error) {
            showAlert('Failed to create quiz: ' + error.message, 'danger');
        }
    }

    // Student Quiz List
    async function loadStudentQuizList() {
        try {
            var quizzes = await getQuizzes() || [];
            var tbody = document.getElementById('quizListBody');
            if (!tbody) return;
            if (quizzes.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">No quizzes available.</td></tr>';
                return;
            }
            var rows = '';
            quizzes.forEach(function (q) {
                var statusBadge = q.status === 'PUBLISHED'
                    ? '<span class="badge bg-success">Published</span>'
                    : '<span class="badge bg-warning text-dark">Draft</span>';
                var scoreDisplay = q.lastAttemptScore != null ? q.lastAttemptScore : '-';
                var disabled = q.status !== 'PUBLISHED' ? 'disabled' : '';
                rows += '<tr><td>' + q.title + '</td><td>' + q.timeLimitMinutes + ' mins</td>' +
                    '<td>' + statusBadge + '</td><td>' + scoreDisplay + '</td>' +
                    '<td><button class="btn btn-sm btn-primary" ' + disabled +
                    ' onclick="attemptQuiz(' + q.id + ')">Attempt</button></td></tr>';
            });
            tbody.innerHTML = rows;
        } catch (error) {
            showAlert('Failed to load quizzes: ' + error.message, 'danger');
        }
    }

    function attemptQuiz(quizId) {
        window.location.href = 'attempt.html?quizId=' + quizId;
    }

    async function publishQuizById(id){
        try{
            await publishQuiz(id);
            showAlert("Quiz Published Successfully","success");
            loadQuizPage();
        }
        catch(error){
            showAlert(error.message,"danger");
        }
    }
    async function disableQuiz(id) {
    try {
        await disableQuizApi(id);

        showAlert("Quiz Disabled Successfully", "success");
        loadQuizPage();

    } catch (error) {
        showAlert(error.message, "danger");
    }
}
    async function enableQuiz(id) {
    try {
        await enableQuizApi(id);

        showAlert("Quiz Enabled Successfully", "success");
        loadQuizPage();

    } catch (error) {
        showAlert(error.message, "danger");
    }
}
