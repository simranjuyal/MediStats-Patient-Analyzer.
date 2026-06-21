// Default Sample Data
const defaultData = [
    { Patient_ID: 1, Name: "Rahul", Age: 45, Gender: "Male", Disease: "Diabetes" },
    { Patient_ID: 2, Name: "Priya", Age: 32, Gender: "Female", Disease: "Hypertension" },
    { Patient_ID: 3, Name: "Amit", Age: 50, Gender: "Male", Disease: "Diabetes" },
    { Patient_ID: 4, Name: "Sneha", Age: 28, Gender: "Female", Disease: "Asthma" },
    { Patient_ID: 5, Name: "Vikram", Age: 60, Gender: "Male", Disease: "Heart Disease" },
    { Patient_ID: 6, Name: "Pooja", Age: 35, Gender: "Female", Disease: "Hypertension" },
    { Patient_ID: 7, Name: "Ravi", Age: 40, Gender: "Male", Disease: "Diabetes" },
    { Patient_ID: 8, Name: "Kavita", Age: 55, Gender: "Female", Disease: "Arthritis" },
    { Patient_ID: 9, Name: "Suresh", Age: 65, Gender: "Male", Disease: "Heart Disease" },
    { Patient_ID: 10, Name: "Neha", Age: 25, Gender: "Female", Disease: "Asthma" },
    { Patient_ID: 11, Name: "Rohit", Age: 48, Gender: "Male", Disease: "Hypertension" },
    { Patient_ID: 12, Name: "Anjali", Age: 30, Gender: "Female", Disease: "Diabetes" },
    { Patient_ID: 13, Name: "Sanjay", Age: 52, Gender: "Male", Disease: "Heart Disease" },
    { Patient_ID: 14, Name: "Kiran", Age: 42, Gender: "Female", Disease: "Asthma" },
    { Patient_ID: 15, Name: "Vijay", Age: 38, Gender: "Male", Disease: "Arthritis" }
];

let currentData = [...defaultData];
let genderChartInstance = null;
let diseaseChartInstance = null;

// Theme Toggling Logic
const themeToggle = document.getElementById('themeToggle');
const body = document.body;

themeToggle.addEventListener('click', () => {
    body.classList.toggle('dark-mode');
    if (body.classList.contains('dark-mode')) {
        themeToggle.textContent = '☀️ Light Mode';
    } else {
        themeToggle.textContent = '🌙 Dark Mode';
    }
    updateChartTheme();
});

function getChartTextColor() {
    return body.classList.contains('dark-mode') ? '#a3bed9' : '#a3aed1';
}

function updateChartTheme() {
    if(genderChartInstance && diseaseChartInstance) {
        const textColor = getChartTextColor();
        genderChartInstance.options.plugins.legend.labels.color = textColor;
        genderChartInstance.update();

        diseaseChartInstance.options.scales.x.ticks.color = textColor;
        diseaseChartInstance.options.scales.y.ticks.color = textColor;
        diseaseChartInstance.update();
    }
}

// File Upload Logic
document.getElementById('csvFileInput').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        Papa.parse(file, {
            header: true,
            dynamicTyping: true,
            skipEmptyLines: true,
            complete: function(results) {
                const data = results.data;
                if(data.length > 0 && data[0].Age !== undefined && data[0].Gender !== undefined) {
                    currentData = data;
                    processData();
                    document.getElementById('searchInput').value = ''; // clear search on upload
                } else {
                    alert("Invalid CSV format. Please ensure it has 'Age', 'Gender', and 'Disease' columns.");
                }
            }
        });
    }
});

// Search Feature
document.getElementById('searchInput').addEventListener('input', function(e) {
    const term = e.target.value.toLowerCase();
    const rows = document.querySelectorAll('#patientsTable tbody tr');
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(term) ? '' : 'none';
    });
});

// Number Animation
function animateValue(id, end, isFloat=false, duration=1000) {
    const obj = document.getElementById(id);
    let startTimestamp = null;
    const start = 0;
    
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        // Easing out function for smoother stop
        const easeOut = progress * (2 - progress); 
        let current = (end - start) * easeOut + start;
        
        obj.innerHTML = isFloat ? current.toFixed(1) : Math.floor(current);
        
        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            obj.innerHTML = isFloat ? end.toFixed(1) : end;
        }
    };
    window.requestAnimationFrame(step);
}

// Data Processing Logic
function processData() {
    // 1. Total Patients
    const totalPatients = currentData.length;
    animateValue('totalPatients', totalPatients);

    // 2. Average Age
    const validAges = currentData.map(p => p.Age).filter(age => typeof age === 'number' && !isNaN(age));
    const avgAge = validAges.length > 0 ? (validAges.reduce((a, b) => a + b, 0) / validAges.length) : 0;
    animateValue('averageAge', avgAge, true);

    // 3. Gender Distribution & Ratio
    let males = 0;
    let females = 0;
    
    currentData.forEach(p => {
        const g = String(p.Gender).trim().toLowerCase();
        if (g === 'male' || g === 'm') males++;
        else if (g === 'female' || g === 'f') females++;
    });

    const ratio = females > 0 ? (males / females).toFixed(2) : males;
    document.getElementById('genderRatio').textContent = `${ratio} : 1 (M:F)`;

    // 4. Disease Prevalence
    const diseaseCounts = {};
    currentData.forEach(p => {
        const d = p.Disease;
        if(d) {
            diseaseCounts[d] = (diseaseCounts[d] || 0) + 1;
        }
    });

    let mostCommon = "--";
    let maxCount = 0;
    for (const [disease, count] of Object.entries(diseaseCounts)) {
        if (count > maxCount) {
            maxCount = count;
            mostCommon = disease;
        }
    }
    document.getElementById('commonDisease').textContent = mostCommon;

    // Render Table
    renderTable();

    // Render Charts
    renderCharts(males, females, diseaseCounts);
}

function renderTable() {
    const tbody = document.querySelector('#patientsTable tbody');
    tbody.innerHTML = '';
    
    currentData.forEach(p => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${p.Patient_ID || '-'}</td>
            <td>${p.Name || '-'}</td>
            <td>${p.Age || '-'}</td>
            <td>${p.Gender || '-'}</td>
            <td>${p.Disease || '-'}</td>
        `;
        tbody.appendChild(tr);
    });
}

function renderCharts(males, females, diseaseCounts) {
    const textColor = getChartTextColor();

    if (genderChartInstance) genderChartInstance.destroy();
    if (diseaseChartInstance) diseaseChartInstance.destroy();

    const ctxGender = document.getElementById('genderChart').getContext('2d');
    genderChartInstance = new Chart(ctxGender, {
        type: 'doughnut',
        data: {
            labels: ['Male', 'Female'],
            datasets: [{
                data: [males, females],
                backgroundColor: ['#39B8FF', '#ff6b81'],
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
                legend: { position: 'bottom', labels: { color: textColor } }
            }
        }
    });

    const ctxDisease = document.getElementById('diseaseChart').getContext('2d');
    const sortedDiseases = Object.entries(diseaseCounts).sort((a, b) => b[1] - a[1]);
    const dLabels = sortedDiseases.map(item => item[0]);
    const dData = sortedDiseases.map(item => item[1]);

    let gradient = ctxDisease.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, '#7551FF');
    gradient.addColorStop(1, '#39B8FF');

    diseaseChartInstance = new Chart(ctxDisease, {
        type: 'bar',
        data: {
            labels: dLabels,
            datasets: [{
                label: 'Cases',
                data: dData,
                backgroundColor: gradient,
                borderRadius: 6,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { stepSize: 1, color: textColor },
                    grid: { color: 'rgba(255,255,255,0.05)' }
                },
                x: {
                    ticks: { color: textColor },
                    grid: { display: false }
                }
            },
            plugins: { legend: { display: false } }
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    processData();
});
