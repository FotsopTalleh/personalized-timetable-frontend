// Configuration - Update this with your Render backend URL
const BACKEND_URL = 'https://backend-3x9k.onrender.com/';

// DOM Elements
const facultyInput = document.getElementById('faculty-timetable');
const formBInput = document.getElementById('form-b');
const generateBtn = document.getElementById('generate-btn');
const downloadBtn = document.getElementById('download-btn');
const loadingElement = document.getElementById('loading');
const errorElement = document.getElementById('error');
const errorMessage = document.getElementById('error-message');
const timetableSection = document.getElementById('timetable-section');
const timetableContainer = document.getElementById('timetable-container');

// Current timetable data
let currentTimetableData = null;

// Event Listeners
generateBtn.addEventListener('click', generateTimetable);
downloadBtn.addEventListener('click', downloadTimetable);

async function generateTimetable() {
    const facultyFile = facultyInput.files[0];
    const formBFile = formBInput.files[0];

    // Validate files
    if (!facultyFile || !formBFile) {
        showError('Please select both PDF files');
        return;
    }

    if (!facultyFile.name.toLowerCase().endsWith('.pdf') || 
        !formBFile.name.toLowerCase().endsWith('.pdf')) {
        showError('Please select PDF files only');
        return;
    }

    // Show loading state
    setLoading(true);
    hideError();
    hideTimetable();

    try {
        const formData = new FormData();
        formData.append('faculty', facultyFile);
        formData.append('formb', formBFile);

        const response = await fetch(`${BACKEND_URL}/upload`, {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        // Store timetable data for PDF download
        currentTimetableData = data.timetable;
        
        // Render timetable
        renderTimetable(data.timetable);
        showTimetable();
        
    } catch (error) {
        console.error('Error generating timetable:', error);
        showError(`Failed to generate timetable: ${error.message}`);
    } finally {
        setLoading(false);
    }
}

async function downloadTimetable() {
    if (!currentTimetableData) {
        showError('No timetable data available. Please generate a timetable first.');
        return;
    }

    try {
        const response = await fetch(`${BACKEND_URL}/download`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(currentTimetableData)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        // Create blob and download
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = 'personalized_timetable.pdf';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
    } catch (error) {
        console.error('Error downloading timetable:', error);
        showError(`Failed to download PDF: ${error.message}`);
    }
}

function renderTimetable(timetableData) {
    const slots = [
        "07:00-09:00", "09:00-11:00", "11:00-13:00",
        "13:00-15:00", "15:00-17:00", "17:00-19:00"
    ];
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

    let html = '<table class="timetable">';
    
    // Create header row
    html += '<thead><tr><th>Time/Day</th>';
    days.forEach(day => {
        html += `<th>${day}</th>`;
    });
    html += '</tr></thead><tbody>';
    
    // Create time slots rows
    slots.forEach(slot => {
        html += `<tr><td class="time-slot">${slot}</td>`;
        
        days.forEach(day => {
            const cellContent = timetableData[day]?.[slot] || '';
            html += `<td>${formatCellContent(cellContent)}</td>`;
        });
        
        html += '</tr>';
    });
    
    html += '</tbody></table>';
    
    timetableContainer.innerHTML = html;
}

function formatCellContent(content) {
    if (!content) return '';
    
    // Split multiple courses separated by "---"
    const courses = content.split('\n---\n');
    
    return courses.map(course => {
        const lines = course.split('\n');
        if (lines.length >= 3) {
            return `
                <div class="course-info">
                    <div class="course-code">${escapeHtml(lines[0])}</div>
                    <div class="course-title">${escapeHtml(lines[1])}</div>
                    <div class="course-hall">${escapeHtml(lines[2])}</div>
                </div>
            `;
        }
        return `<div class="course-info">${escapeHtml(course)}</div>`;
    }).join('<div class="course-separator"></div>');
}

function escapeHtml(unsafe) {
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// UI Helper Functions
function setLoading(isLoading) {
    if (isLoading) {
        generateBtn.disabled = true;
        generateBtn.textContent = 'Processing...';
        loadingElement.classList.remove('hidden');
    } else {
        generateBtn.disabled = false;
        generateBtn.textContent = 'Generate Timetable';
        loadingElement.classList.add('hidden');
    }
}

function showError(message) {
    errorMessage.textContent = message;
    errorElement.classList.remove('hidden');
}

function hideError() {
    errorElement.classList.add('hidden');
}

function showTimetable() {
    timetableSection.classList.remove('hidden');
}

function hideTimetable() {
    timetableSection.classList.add('hidden');
}

// Initialize the application
function init() {
    hideError();
    hideTimetable();
    setLoading(false);
}

// Start the application
init();