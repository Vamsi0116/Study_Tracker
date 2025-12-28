// --- DOM Elements ---
const dateInput = document.getElementById('dateInput');
const hoursInput = document.getElementById('hoursInput');
const studyForm = document.getElementById('studyForm');
const statusMessage = document.getElementById('statusMessage');
const btnWeek = document.getElementById('btnWeek');
const btnMonth = document.getElementById('btnMonth');
const ctx = document.getElementById('studyChart').getContext('2d');

// --- State Management ---
let studyData = {}; // Object to hold "YYYY-MM-DD": hours
let chartInstance = null;
let viewMode = 'weekly'; // 'weekly' or 'monthly'

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    setDefaultDate();
    initChart();
});

// --- Core Functions ---

// 1. Load data from LocalStorage
function loadData() {
    const storedData = localStorage.getItem('studyTrackerData');
    if (storedData) {
        studyData = JSON.parse(storedData);
    }
}

// 2. Set default date to today & handle auto-fill
function setDefaultDate() {
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
    checkExistingData(today);
}

// 3. Check if date exists and auto-fill input
function checkExistingData(date) {
    if (studyData[date]) {
        hoursInput.value = studyData[date];
        showStatus('Entry found for this date. You can update it.');
    } else {
        hoursInput.value = '';
        showStatus('');
    }
}

// 4. Save Data
studyForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const date = dateInput.value;
    const hours = parseFloat(hoursInput.value);

    // Validation
    if (!date || isNaN(hours)) {
        alert("Please fill in all fields.");
        return;
    }
    if (hours < 0 || hours > 24) {
        alert("Hours must be between 0 and 24.");
        return;
    }

    // Update State
    studyData[date] = hours;

    // Save to LocalStorage
    localStorage.setItem('studyTrackerData', JSON.stringify(studyData));

    // UI Feedback
    showStatus('Saved successfully!', true);
    
    // Refresh Chart
    updateChart();
});

// 5. Handle Date Change (Auto-fill trigger)
dateInput.addEventListener('change', (e) => {
    checkExistingData(e.target.value);
});

// --- Chart Logic ---

function getChartData() {
    const today = new Date();
    const labels = [];
    const dataPoints = [];
    
    let daysToLookBack = viewMode === 'weekly' ? 7 : 30;

    // Generate dates going back X days
    for (let i = daysToLookBack - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(today.getDate() - i);
        const dateStr = d.toISOString().split('T')[0]; // YYYY-MM-DD
        
        // Format label (e.g., "Oct 05")
        const labelStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        labels.push(labelStr);
        // Get data or default to 0
        dataPoints.push(studyData[dateStr] || 0);
    }

    return { labels, dataPoints };
}

function initChart() {
    const { labels, dataPoints } = getChartData();

    // Destroy existing chart if it exists to avoid overlay
    if (chartInstance) {
        chartInstance.destroy();
    }

    chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Study Hours',
                data: dataPoints,
                backgroundColor: 'rgba(121, 106, 238, 0.2)', // Unicorn Purple transparent
                borderColor: '#796aee',
                borderWidth: 3,
                pointBackgroundColor: '#fff',
                pointBorderColor: '#5d9cec',
                tension: 0.4, // Smooth curves
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    suggestedMax: 10,
                    grid: { color: '#f0f0f0' }
                },
                x: {
                    grid: { display: false }
                }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}

function updateChart() {
    initChart(); // Re-render chart with new data
}

// --- Toggle View Listeners ---
btnWeek.addEventListener('click', () => {
    viewMode = 'weekly';
    btnWeek.classList.add('active');
    btnMonth.classList.remove('active');
    updateChart();
});

btnMonth.addEventListener('click', () => {
    viewMode = 'monthly';
    btnMonth.classList.add('active');
    btnWeek.classList.remove('active');
    updateChart();
});

// Helper for status messages
function showStatus(msg, isSuccess = false) {
    statusMessage.textContent = msg;
    if (isSuccess) {
        statusMessage.style.color = '#27c24c';
        setTimeout(() => statusMessage.textContent = '', 3000);
    } else {
        statusMessage.style.color = '#717171';
    }
}