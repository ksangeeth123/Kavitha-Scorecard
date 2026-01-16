// API Base URL
const API_BASE = '../api/';

// Global state
let currentMatchId = null;
let currentMatch = null;

// Check authentication on page load
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadMatchData();
    loadAllData();
});

// Check if user is authenticated
function checkAuth() {
    const user = localStorage.getItem('admin_user');
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    const userData = JSON.parse(user);
    document.getElementById('userName').textContent = userData.full_name || userData.username;
}

// Handle logout
async function handleLogout() {
    try {
        await fetch(`${API_BASE}auth.php`, { method: 'DELETE' });
    } catch (error) {
        console.error('Logout error:', error);
    }

    localStorage.removeItem('admin_user');
    window.location.href = 'login.html';
}

// ============ MATCH MANAGEMENT ============

async function loadMatchData() {
    try {
        const response = await fetch(`${API_BASE}match.php`);
        const result = await response.json();

        if (result.success) {
            currentMatch = result.data;
            currentMatchId = result.data.id;
            populateMatchForm(result.data);
            updateTeamSelectors(result.data);
        }
    } catch (error) {
        console.error('Error loading match:', error);
    }
}

function populateMatchForm(match) {
    document.getElementById('matchId').value = match.id;
    document.getElementById('team1').value = match.team1;
    document.getElementById('team2').value = match.team2;
    document.getElementById('venue').value = match.venue;
    document.getElementById('matchDate').value = match.match_date;
    document.getElementById('matchType').value = match.match_type;
    document.getElementById('matchStatus').value = match.match_status;
    document.getElementById('team1Score').value = match.team1_score;
    document.getElementById('team1Wickets').value = match.team1_wickets;
    document.getElementById('team1Overs').value = match.team1_overs;
    document.getElementById('team2Score').value = match.team2_score;
    document.getElementById('team2Wickets').value = match.team2_wickets;
    document.getElementById('team2Overs').value = match.team2_overs;
}

function updateTeamSelectors(match) {
    const teams = [match.team1, match.team2];

    // Update batsman team selector
    const batsmanTeam = document.getElementById('batsmanTeam');
    batsmanTeam.innerHTML = '<option value="">Select Team</option>' +
        teams.map(team => `<option value="${team}">${team}</option>`).join('');

    // Update bowler team selector
    const bowlerTeam = document.getElementById('bowlerTeam');
    bowlerTeam.innerHTML = '<option value="">Select Team</option>' +
        teams.map(team => `<option value="${team}">${team}</option>`).join('');

    // Update FOW team selector
    const fowTeam = document.getElementById('fowTeam');
    fowTeam.innerHTML = '<option value="">Select Team</option>' +
        teams.map(team => `<option value="${team}">${team}</option>`).join('');
}

async function saveMatch(event) {
    event.preventDefault();

    const matchId = document.getElementById('matchId').value;
    const data = {
        team1: document.getElementById('team1').value,
        team2: document.getElementById('team2').value,
        venue: document.getElementById('venue').value,
        match_date: document.getElementById('matchDate').value,
        match_type: document.getElementById('matchType').value,
        match_status: document.getElementById('matchStatus').value,
        team1_score: parseInt(document.getElementById('team1Score').value),
        team1_wickets: parseInt(document.getElementById('team1Wickets').value),
        team1_overs: parseFloat(document.getElementById('team1Overs').value),
        team2_score: parseInt(document.getElementById('team2Score').value),
        team2_wickets: parseInt(document.getElementById('team2Wickets').value),
        team2_overs: parseFloat(document.getElementById('team2Overs').value)
    };

    try {
        let response;
        if (matchId) {
            data.id = matchId;
            response = await fetch(`${API_BASE}match.php`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
        } else {
            response = await fetch(`${API_BASE}match.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
        }

        const result = await response.json();

        if (result.success) {
            showSuccess('matchSuccess', 'Match saved successfully!');
            loadMatchData();
        } else {
            alert('Error: ' + result.error);
        }
    } catch (error) {
        console.error('Error saving match:', error);
        alert('Failed to save match');
    }
}

// ============ BATSMAN MANAGEMENT ============

function showBatsmanForm() {
    document.getElementById('batsmanFormContainer').style.display = 'block';
    document.getElementById('batsmanForm').reset();
    document.getElementById('batsmanId').value = '';
}

function cancelBatsmanForm() {
    document.getElementById('batsmanFormContainer').style.display = 'none';
    document.getElementById('batsmanForm').reset();
}

async function loadBatsmen() {
    if (!currentMatchId) return;

    try {
        const response = await fetch(`${API_BASE}batsmen.php?match_id=${currentMatchId}`);
        const result = await response.json();

        if (result.success) {
            displayBatsmen(result.data);
        }
    } catch (error) {
        console.error('Error loading batsmen:', error);
    }
}

function displayBatsmen(batsmen) {
    const tbody = document.getElementById('batsmanTableBody');

    if (batsmen.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center;">No batsmen added yet</td></tr>';
        return;
    }

    tbody.innerHTML = batsmen.map(b => `
        <tr>
            <td>${b.team}</td>
            <td>${b.batsman_name}</td>
            <td>${b.runs}</td>
            <td>${b.balls}</td>
            <td>${b.fours}</td>
            <td>${b.sixes}</td>
            <td>${parseFloat(b.strike_rate).toFixed(2)}</td>
            <td class="action-buttons">
                <button class="btn btn-primary btn-small" onclick="editBatsman(${b.id})">Edit</button>
                <button class="btn btn-danger btn-small" onclick="deleteBatsman(${b.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

async function saveBatsman(event) {
    event.preventDefault();

    const batsmanId = document.getElementById('batsmanId').value;
    const data = {
        match_id: currentMatchId,
        team: document.getElementById('batsmanTeam').value,
        batsman_name: document.getElementById('batsmanName').value,
        runs: parseInt(document.getElementById('batsmanRuns').value),
        balls: parseInt(document.getElementById('batsmanBalls').value),
        fours: parseInt(document.getElementById('batsmanFours').value),
        sixes: parseInt(document.getElementById('batsmanSixes').value),
        batting_position: parseInt(document.getElementById('batsmanPosition').value),
        is_out: parseInt(document.getElementById('batsmanOut').value),
        dismissal_type: document.getElementById('dismissalType').value || null,
        bowler_name: document.getElementById('dismissalBowler').value || null
    };

    try {
        let response;
        if (batsmanId) {
            data.id = batsmanId;
            response = await fetch(`${API_BASE}batsmen.php`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
        } else {
            response = await fetch(`${API_BASE}batsmen.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
        }

        const result = await response.json();

        if (result.success) {
            showSuccess('batsmanSuccess', 'Batsman saved successfully!');
            cancelBatsmanForm();
            loadBatsmen();
        } else {
            alert('Error: ' + result.error);
        }
    } catch (error) {
        console.error('Error saving batsman:', error);
        alert('Failed to save batsman');
    }
}

async function editBatsman(id) {
    try {
        const response = await fetch(`${API_BASE}batsmen.php?match_id=${currentMatchId}`);
        const result = await response.json();

        if (result.success) {
            const batsman = result.data.find(b => b.id == id);
            if (batsman) {
                document.getElementById('batsmanId').value = batsman.id;
                document.getElementById('batsmanTeam').value = batsman.team;
                document.getElementById('batsmanName').value = batsman.batsman_name;
                document.getElementById('batsmanRuns').value = batsman.runs;
                document.getElementById('batsmanBalls').value = batsman.balls;
                document.getElementById('batsmanFours').value = batsman.fours;
                document.getElementById('batsmanSixes').value = batsman.sixes;
                document.getElementById('batsmanPosition').value = batsman.batting_position;
                document.getElementById('batsmanOut').value = batsman.is_out;
                document.getElementById('dismissalType').value = batsman.dismissal_type || '';
                document.getElementById('dismissalBowler').value = batsman.bowler_name || '';

                showBatsmanForm();
            }
        }
    } catch (error) {
        console.error('Error loading batsman:', error);
    }
}

async function deleteBatsman(id) {
    if (!confirm('Are you sure you want to delete this batsman?')) return;

    try {
        const response = await fetch(`${API_BASE}batsmen.php?id=${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (result.success) {
            showSuccess('batsmanSuccess', 'Batsman deleted successfully!');
            loadBatsmen();
        } else {
            alert('Error: ' + result.error);
        }
    } catch (error) {
        console.error('Error deleting batsman:', error);
        alert('Failed to delete batsman');
    }
}

// ============ BOWLER MANAGEMENT ============

function showBowlerForm() {
    document.getElementById('bowlerFormContainer').style.display = 'block';
    document.getElementById('bowlerForm').reset();
    document.getElementById('bowlerId').value = '';
}

function cancelBowlerForm() {
    document.getElementById('bowlerFormContainer').style.display = 'none';
    document.getElementById('bowlerForm').reset();
}

async function loadBowlers() {
    if (!currentMatchId) return;

    try {
        const response = await fetch(`${API_BASE}bowlers.php?match_id=${currentMatchId}`);
        const result = await response.json();

        if (result.success) {
            displayBowlers(result.data);
        }
    } catch (error) {
        console.error('Error loading bowlers:', error);
    }
}

function displayBowlers(bowlers) {
    const tbody = document.getElementById('bowlerTableBody');

    if (bowlers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center;">No bowlers added yet</td></tr>';
        return;
    }

    tbody.innerHTML = bowlers.map(b => `
        <tr>
            <td>${b.team}</td>
            <td>${b.bowler_name}</td>
            <td>${b.overs}</td>
            <td>${b.maidens}</td>
            <td>${b.runs_conceded}</td>
            <td>${b.wickets}</td>
            <td>${parseFloat(b.economy_rate).toFixed(2)}</td>
            <td class="action-buttons">
                <button class="btn btn-primary btn-small" onclick="editBowler(${b.id})">Edit</button>
                <button class="btn btn-danger btn-small" onclick="deleteBowler(${b.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

async function saveBowler(event) {
    event.preventDefault();

    const bowlerId = document.getElementById('bowlerId').value;
    const data = {
        match_id: currentMatchId,
        team: document.getElementById('bowlerTeam').value,
        bowler_name: document.getElementById('bowlerName').value,
        overs: parseFloat(document.getElementById('bowlerOvers').value),
        maidens: parseInt(document.getElementById('bowlerMaidens').value),
        runs_conceded: parseInt(document.getElementById('bowlerRuns').value),
        wickets: parseInt(document.getElementById('bowlerWickets').value)
    };

    try {
        let response;
        if (bowlerId) {
            data.id = bowlerId;
            response = await fetch(`${API_BASE}bowlers.php`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
        } else {
            response = await fetch(`${API_BASE}bowlers.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
        }

        const result = await response.json();

        if (result.success) {
            showSuccess('bowlerSuccess', 'Bowler saved successfully!');
            cancelBowlerForm();
            loadBowlers();
        } else {
            alert('Error: ' + result.error);
        }
    } catch (error) {
        console.error('Error saving bowler:', error);
        alert('Failed to save bowler');
    }
}

async function editBowler(id) {
    try {
        const response = await fetch(`${API_BASE}bowlers.php?match_id=${currentMatchId}`);
        const result = await response.json();

        if (result.success) {
            const bowler = result.data.find(b => b.id == id);
            if (bowler) {
                document.getElementById('bowlerId').value = bowler.id;
                document.getElementById('bowlerTeam').value = bowler.team;
                document.getElementById('bowlerName').value = bowler.bowler_name;
                document.getElementById('bowlerOvers').value = bowler.overs;
                document.getElementById('bowlerMaidens').value = bowler.maidens;
                document.getElementById('bowlerRuns').value = bowler.runs_conceded;
                document.getElementById('bowlerWickets').value = bowler.wickets;

                showBowlerForm();
            }
        }
    } catch (error) {
        console.error('Error loading bowler:', error);
    }
}

async function deleteBowler(id) {
    if (!confirm('Are you sure you want to delete this bowler?')) return;

    try {
        const response = await fetch(`${API_BASE}bowlers.php?id=${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (result.success) {
            showSuccess('bowlerSuccess', 'Bowler deleted successfully!');
            loadBowlers();
        } else {
            alert('Error: ' + result.error);
        }
    } catch (error) {
        console.error('Error deleting bowler:', error);
        alert('Failed to delete bowler');
    }
}

// ============ FALL OF WICKETS MANAGEMENT ============

function showFOWForm() {
    document.getElementById('fowFormContainer').style.display = 'block';
    document.getElementById('fowForm').reset();
    document.getElementById('fowId').value = '';
}

function cancelFOWForm() {
    document.getElementById('fowFormContainer').style.display = 'none';
    document.getElementById('fowForm').reset();
}

async function loadFOW() {
    if (!currentMatchId) return;

    try {
        const response = await fetch(`${API_BASE}fall_of_wickets.php?match_id=${currentMatchId}`);
        const result = await response.json();

        if (result.success) {
            displayFOW(result.data);
        }
    } catch (error) {
        console.error('Error loading fall of wickets:', error);
    }
}

function displayFOW(wickets) {
    const tbody = document.getElementById('fowTableBody');

    if (wickets.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No wickets added yet</td></tr>';
        return;
    }

    tbody.innerHTML = wickets.map(w => `
        <tr>
            <td>${w.team}</td>
            <td>${w.wicket_number}</td>
            <td>${w.batsman_name}</td>
            <td>${w.runs_at_fall}</td>
            <td>${w.overs_at_fall}</td>
            <td class="action-buttons">
                <button class="btn btn-primary btn-small" onclick="editFOW(${w.id})">Edit</button>
                <button class="btn btn-danger btn-small" onclick="deleteFOW(${w.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

async function saveFOW(event) {
    event.preventDefault();

    const fowId = document.getElementById('fowId').value;
    const data = {
        match_id: currentMatchId,
        team: document.getElementById('fowTeam').value,
        batsman_name: document.getElementById('fowBatsman').value,
        runs_at_fall: parseInt(document.getElementById('fowRuns').value),
        overs_at_fall: parseFloat(document.getElementById('fowOvers').value),
        wicket_number: parseInt(document.getElementById('fowNumber').value)
    };

    try {
        let response;
        if (fowId) {
            data.id = fowId;
            response = await fetch(`${API_BASE}fall_of_wickets.php`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
        } else {
            response = await fetch(`${API_BASE}fall_of_wickets.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
        }

        const result = await response.json();

        if (result.success) {
            showSuccess('fowSuccess', 'Wicket saved successfully!');
            cancelFOWForm();
            loadFOW();
        } else {
            alert('Error: ' + result.error);
        }
    } catch (error) {
        console.error('Error saving wicket:', error);
        alert('Failed to save wicket');
    }
}

async function editFOW(id) {
    try {
        const response = await fetch(`${API_BASE}fall_of_wickets.php?match_id=${currentMatchId}`);
        const result = await response.json();

        if (result.success) {
            const wicket = result.data.find(w => w.id == id);
            if (wicket) {
                document.getElementById('fowId').value = wicket.id;
                document.getElementById('fowTeam').value = wicket.team;
                document.getElementById('fowBatsman').value = wicket.batsman_name;
                document.getElementById('fowRuns').value = wicket.runs_at_fall;
                document.getElementById('fowOvers').value = wicket.overs_at_fall;
                document.getElementById('fowNumber').value = wicket.wicket_number;

                showFOWForm();
            }
        }
    } catch (error) {
        console.error('Error loading wicket:', error);
    }
}

async function deleteFOW(id) {
    if (!confirm('Are you sure you want to delete this wicket?')) return;

    try {
        const response = await fetch(`${API_BASE}fall_of_wickets.php?id=${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (result.success) {
            showSuccess('fowSuccess', 'Wicket deleted successfully!');
            loadFOW();
        } else {
            alert('Error: ' + result.error);
        }
    } catch (error) {
        console.error('Error deleting wicket:', error);
        alert('Failed to delete wicket');
    }
}

// ============ UTILITY FUNCTIONS ============

function showSuccess(elementId, message) {
    const element = document.getElementById(elementId);
    element.textContent = message;
    element.classList.add('show');

    setTimeout(() => {
        element.classList.remove('show');
    }, 3000);
}

function loadAllData() {
    loadBatsmen();
    loadBowlers();
    loadFOW();
}
