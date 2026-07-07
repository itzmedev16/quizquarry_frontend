// Question Management

var allQuestions = [];
var allBanksForQuestions = [];

async function loadQuestionsPage() {
    try {
        allBanksForQuestions = await getBanks() || [];
        allQuestions = await getQuestions() || [];

        // Populate bank filter dropdown
        var filterSelect = document.getElementById('bankFilter');
        if (filterSelect) {
            var opts = '<option value="">All Banks</option>';
            allBanksForQuestions.forEach(function (b) {
                opts += '<option value="' + b.id + '">' + b.title + '</option>';
            });
            filterSelect.innerHTML = opts;
        }

        // Populate modal bank dropdown
        var modalSelect = document.getElementById('questionBank');
        if (modalSelect) {
            var mopts = '<option value="">Select Bank</option>';
            allBanksForQuestions.forEach(function (b) {
                mopts += '<option value="' + b.id + '">' + b.title + '</option>';
            });
            modalSelect.innerHTML = mopts;
        }

        renderQuestionsTable(allQuestions);
    } catch (error) {
        showAlert('Failed to load questions: ' + error.message, 'danger');
    }
}

function filterQuestions() {
    var bankId = document.getElementById('bankFilter').value;
    if (!bankId) {
        renderQuestionsTable(allQuestions);
    } else {
        var filtered = allQuestions.filter(function (q) {
            return String(q.questionBankId) === bankId;
        });
        renderQuestionsTable(filtered);
    }
}

function renderQuestionsTable(questions) {
    var tbody = document.getElementById('questionsTableBody');
    if (!tbody) return;
    if (!questions || questions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-4">No questions found.</td></tr>';
        return;
    }
    var rows = '';
    questions.forEach(function (q) {
        var bankName = '-';
        allBanksForQuestions.forEach(function (b) {
            if (b.id === q.questionBankId) bankName = b.title;
        });
        var diffBadge = '';
        if (q.difficultyLevel === 'EASY') diffBadge = '<span class="badge bg-success">Easy</span>';
        else if (q.difficultyLevel === 'MEDIUM') diffBadge = '<span class="badge bg-warning text-dark">Medium</span>';
        else diffBadge = '<span class="badge bg-danger">Hard</span>';

        rows += '<tr>' +
            '<td>' + q.questionText + '</td>' +
            '<td>' + diffBadge + '</td>' +
            '<td>' + bankName + '</td>' +
            '<td><button class="btn btn-sm btn-outline-danger" onclick="confirmDeleteQuestion(' + q.id + ')"><i class="bi bi-trash"></i> Delete</button></td>' +
            '</tr>';
    });
    tbody.innerHTML = rows;
}

async function saveQuestion() {
    var bankId = document.getElementById('questionBank').value;
    var text = document.getElementById('questionText').value.trim();
    var optionInputs = document.querySelectorAll(".option-input");
    var options = [];
    optionInputs.forEach(function(input){
    var value = input.value.trim();
    if(value !== ""){
        options.push(value);
    }
    });
    var correctAnswer = document.getElementById('correctAnswer').value.trim();
    var difficulty = document.getElementById('difficulty').value;

    if (!bankId || !text || !correctAnswer || !difficulty) {
        showAlert('Please fill in all fields.', 'warning');
        return;
    }
    if(options.length < 2){
        showAlert("Please enter at least two options.","warning");
        return;
    }

     // Check for duplicate options
    var uniqueOptions = [...new Set(options)];

    if (uniqueOptions.length !== options.length) {
        showAlert("Duplicate options are not allowed.", "warning");
        return;
    }

    // Check correct answer
    if (!options.includes(correctAnswer)) {
        showAlert("Correct answer must exactly match one of the options.", "warning");
        return;
    }

    var optionsJson = JSON.stringify(options);
    try {
        await createQuestion({
            questionBankId: parseInt(bankId),
            questionText: text,
            optionsJson: optionsJson,
            correctAnswer: correctAnswer,
            difficultyLevel: difficulty
        });
        showAlert('Question added successfully!', 'success');
        var modal = bootstrap.Modal.getInstance(document.getElementById('questionModal'));
        if (modal) modal.hide();
        document.getElementById('questionForm').reset();
        loadQuestionsPage();
    } catch (error) {
        showAlert('Failed to add question: ' + error.message, 'danger');
    }
}
let selectedBankId = null;
function confirmDeleteQuestion(id) {
    selectedBankId=id;
    const modal= new bootstrap.Modal(document.getElementById("deleteBankModal"));
    modal.show();
}

async function deleteQuestionById() {
    try {
        await deleteQuestion(selectedBankId);
         bootstrap.Modal.getInstance(document.getElementById("deleteBankModal")).hide();
        showAlert('Question deleted.', 'success');
        loadQuestionsPage();
    } catch (error) {
        showAlert("Cannot Delete This Question Because it has already been used in a Quiz Attempt.","warning");
    }
}

const optionsContainer = document.getElementById("optionsContainer");
const addOptionBtn = document.getElementById("addOptionBtn");

let optionCount = 4;

if (addOptionBtn) {

    addOptionBtn.addEventListener("click", function () {

        if (optionCount >= 6) {
            showAlert("Maximum 6 options allowed.", "warning");
            return;
        }

        optionCount++;

        const row = document.createElement("div");
        row.className = "option-row dynamic-option";

        row.innerHTML = `
            <label>Option ${optionCount}</label>
            <div class="d-flex gap-2">
                <input type="text" class="form-control option-input">
                <button type="button" class="btn btn-outline-danger remove-option">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        `;

        row.querySelector(".remove-option").addEventListener("click", function () {
            row.remove();
            optionCount--;
        });

        optionsContainer.appendChild(row);

    });

}
