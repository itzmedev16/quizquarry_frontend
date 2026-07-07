// Question Bank Management

async function loadBanks() {
    try {
        var banks = await getBanks();
        var tbody = document.getElementById('banksTableBody');
        if (!tbody) return;
        if (!banks || banks.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-4">No question banks found.</td></tr>';
            return;
        }
        var rows = '';
        banks.forEach(function (b) {
            rows += '<tr>' +
                '<td>' + b.id + '</td>' +
                '<td>' + b.title + '</td>' +
                '<td>' + b.subjectArea + '</td>' +
                '<td><button class="btn btn-sm btn-outline-danger" onclick="confirmDeleteBank(' + b.id + ')"><i class="bi bi-trash"></i> Delete</button></td>' +
                '</tr>';
        });
        tbody.innerHTML = rows;
    } catch (error) {
        showAlert('Failed to load banks: ' + error.message, 'danger');
    }
}

async function saveBank() {
    var title = document.getElementById('bankTitle').value.trim();
    var subjectArea = document.getElementById('bankSubject').value.trim();
    if (!title || !subjectArea) {
        showAlert('Please fill in all fields.', 'warning');
        return;
    }
    try {
        await createBank({ title: title, subjectArea: subjectArea });
        showAlert('Question bank created successfully!', 'success');
        var modal = bootstrap.Modal.getInstance(document.getElementById('bankModal'));
        if (modal) modal.hide();
        document.getElementById('bankForm').reset();
        loadBanks();
    } catch (error) {
        showAlert('Failed to create bank: ' + error.message, 'danger');
    }
}
let selectedBankId= null;
function confirmDeleteBank(id) {
    selectedBankId=id;
   const modal= new bootstrap.Modal(document.getElementById("deleteBankModal"));
   modal.show();
}

async function deleteBankById() {
    try {
        await deleteBank(selectedBankId);
        bootstrap.Modal.getInstance(document.getElementById("deleteBankModal")).hide();
        showAlert('Question bank deleted.', 'success');
        loadBanks();
    } catch (error) {
        showAlert("Cannot delete this question bank because it contains questions. Delete all questions in the bank first.","warning");
    }
}
