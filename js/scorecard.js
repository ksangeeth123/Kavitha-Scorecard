// API Base URL
const API_BASE = 'api/';

// Global state
let currentMatch = null;
let currentBattingTeam = 'team1';
let currentBowlingTeam = 'team1';
let currentFOWTeam = 'team1';

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadMatchData();
    // Auto-refresh every 10 seconds
    setInterval(loadMatchData, 10000);
});

// Tab switching
function showTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected tab
    const tabMap = {
        'batting': 'battingTab',
        'bowling': 'bowlingTab',
        'fow': 'fowTab'
    };

    document.getElementById(tabMap[tabName]).classList.add('active');
    event.target.classList.add('active');

    // Load data for the tab
    if (tabName === 'batting') {
        loadBattingStats(currentBattingTeam);
    } else if (tabName === 'bowling') {
        loadBowlingStats(currentBowlingTeam);
    } else if (tabName === 'fow') {
        loadFallOfWickets(currentFOWTeam);
    }
}

// Load match data
async function loadMatchData() {
    try {
        const response = await fetch(`${API_BASE}match.php`);
        const result = await response.json();

        if (result.success) {
            currentMatch = result.data;
            updateMatchInfo(result.data);
            updateTeamNames(result.data);

            // Load initial stats
            loadBattingStats(currentBattingTeam);
            loadBowlingStats(currentBowlingTeam);
            loadFallOfWickets(currentFOWTeam);

            updateLastUpdateTime();
        }
    } catch (error) {
        console.error('Error loading match data:', error);
    }
}

// Update match info display
function updateMatchInfo(match) {
    document.getElementById('matchType').textContent = match.match_type || 'ODI';
    document.getElementById('venue').textContent = match.venue || '';
    document.getElementById('matchStatus').textContent = match.match_status.toUpperCase();

    // Team 1
    document.getElementById('team1Name').textContent = match.team1;
    document.getElementById('team1Score').textContent = `${match.team1_score}/${match.team1_wickets}`;
    document.getElementById('team1Overs').textContent = `(${match.team1_overs} ov)`;

    // Team 2
    document.getElementById('team2Name').textContent = match.team2;
    document.getElementById('team2Score').textContent = `${match.team2_score}/${match.team2_wickets}`;
    document.getElementById('team2Overs').textContent = `(${match.team2_overs} ov)`;
}

// Update team names in selectors
function updateTeamNames(match) {
    // Batting tab
    document.getElementById('battingTeam1Name').textContent = match.team1;
    document.getElementById('battingTeam2Name').textContent = match.team2;

    // Bowling tab
    document.getElementById('bowlingTeam1Name').textContent = match.team1;
    document.getElementById('bowlingTeam2Name').textContent = match.team2;

    // FOW tab
    document.getElementById('fowTeam1Name').textContent = match.team1;
    document.getElementById('fowTeam2Name').textContent = match.team2;
}

// Show batting team
function showBattingTeam(team) {
    currentBattingTeam = team;

    // Update button states
    document.getElementById('battingTeam1Btn').classList.toggle('active', team === 'team1');
    document.getElementById('battingTeam2Btn').classList.toggle('active', team === 'team2');

    loadBattingStats(team);
}

// Load batting statistics
async function loadBattingStats(team) {
    if (!currentMatch) return;

    const teamName = team === 'team1' ? currentMatch.team1 : currentMatch.team2;

    try {
        const response = await fetch(`${API_BASE}batsmen.php?match_id=${currentMatch.id}&team=${teamName}`);
        const result = await response.json();

        if (result.success) {
            displayBattingStats(result.data);
        }
    } catch (error) {
        console.error('Error loading batting stats:', error);
    }
}

// Display batting statistics
function displayBattingStats(batsmen) {
    const tbody = document.getElementById('battingTableBody');

    if (batsmen.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="loading">No batting data available</td></tr>';
        return;
    }

    tbody.innerHTML = batsmen.map(batsman => {
        const rowClass = batsman.is_on_strike ? 'on-strike' : (batsman.is_out ? 'is-out' : '');
        const dismissal = batsman.is_out ?
            `<div class="dismissal-info">${batsman.dismissal_type || 'out'}${batsman.bowler_name ? ' b ' + batsman.bowler_name : ''}</div>` : '';

        return `
            <tr class="${rowClass}">
                <td>
                    ${batsman.batsman_name}${batsman.is_on_strike ? ' *' : ''}
                    ${dismissal}
                </td>
                <td>${batsman.runs}</td>
                <td>${batsman.balls}</td>
                <td>${batsman.fours}</td>
                <td>${batsman.sixes}</td>
                <td>${parseFloat(batsman.strike_rate).toFixed(2)}</td>
            </tr>
        `;
    }).join('');
}

// Show bowling team
function showBowlingTeam(team) {
    currentBowlingTeam = team;

    // Update button states
    document.getElementById('bowlingTeam1Btn').classList.toggle('active', team === 'team1');
    document.getElementById('bowlingTeam2Btn').classList.toggle('active', team === 'team2');

    loadBowlingStats(team);
}

// Load bowling statistics
async function loadBowlingStats(team) {
    if (!currentMatch) return;

    const teamName = team === 'team1' ? currentMatch.team1 : currentMatch.team2;

    try {
        const response = await fetch(`${API_BASE}bowlers.php?match_id=${currentMatch.id}&team=${teamName}`);
        const result = await response.json();

        if (result.success) {
            displayBowlingStats(result.data);
        }
    } catch (error) {
        console.error('Error loading bowling stats:', error);
    }
}

// Display bowling statistics
function displayBowlingStats(bowlers) {
    const tbody = document.getElementById('bowlingTableBody');

    if (bowlers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="loading">No bowling data available</td></tr>';
        return;
    }

    tbody.innerHTML = bowlers.map(bowler => {
        const rowClass = bowler.is_bowling ? 'on-strike' : '';

        return `
            <tr class="${rowClass}">
                <td>${bowler.bowler_name}${bowler.is_bowling ? ' *' : ''}</td>
                <td>${bowler.overs}</td>
                <td>${bowler.maidens}</td>
                <td>${bowler.runs_conceded}</td>
                <td>${bowler.wickets}</td>
                <td>${parseFloat(bowler.economy_rate).toFixed(2)}</td>
            </tr>
        `;
    }).join('');
}

// Show FOW team
function showFOWTeam(team) {
    currentFOWTeam = team;

    // Update button states
    document.getElementById('fowTeam1Btn').classList.toggle('active', team === 'team1');
    document.getElementById('fowTeam2Btn').classList.toggle('active', team === 'team2');

    loadFallOfWickets(team);
}

// Load fall of wickets
async function loadFallOfWickets(team) {
    if (!currentMatch) return;

    const teamName = team === 'team1' ? currentMatch.team1 : currentMatch.team2;

    try {
        const response = await fetch(`${API_BASE}fall_of_wickets.php?match_id=${currentMatch.id}&team=${teamName}`);
        const result = await response.json();

        if (result.success) {
            displayFallOfWickets(result.data);
        }
    } catch (error) {
        console.error('Error loading fall of wickets:', error);
    }
}

// Display fall of wickets
function displayFallOfWickets(wickets) {
    const container = document.getElementById('fowContainer');

    if (wickets.length === 0) {
        container.innerHTML = '<div class="loading">No wickets have fallen yet</div>';
        return;
    }

    container.innerHTML = wickets.map(wicket => `
        <div class="fow-item">
            <div class="fow-wicket">Wicket ${wicket.wicket_number}</div>
            <div class="fow-batsman">${wicket.batsman_name}</div>
            <div class="fow-score">${wicket.runs_at_fall} runs</div>
            <div class="fow-overs">(${wicket.overs_at_fall} overs)</div>
        </div>
    `).join('');
}

// Update last update time
function updateLastUpdateTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString();
    document.getElementById('lastUpdate').textContent = timeString;
}
