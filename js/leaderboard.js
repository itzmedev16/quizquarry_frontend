// Leaderboard Logic

async function loadLeaderboard() {
    try {
        var data = await getLeaderboard() || [];
        var tbody = document.getElementById('leaderboardBody');
        if (!tbody) return;
        if (data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-4">No leaderboard data found.</td></tr>';
            return;
        }
        var rows = '';
        data.forEach(function (entry, index) {
            var rank = index + 1;
            var rankClass = 'rank-col';
            if (rank === 1) rankClass += ' gold';
            else if (rank === 2) rankClass += ' silver';
            else if (rank === 3) rankClass += ' bronze';

            rows += '<tr>' +
                '<td class="' + rankClass + '">' + rank + '</td>' +
                '<td>' + entry.studentName + '</td>' +
                '<td>' + (entry.averageScore != null ? entry.averageScore.toFixed(1) : 0) + '</td>' +
                '<td>' + entry.quizzesAttended + '</td>' +
                '</tr>';
        });
        tbody.innerHTML = rows;
    } catch (error) {
        showAlert('Failed to load leaderboard: ' + error.message, 'danger');
    }
}
