let timerInterval = null;
let currentPdfUrl = null;
let focusModeActive = false;
let focusModeTimer = null;

const stats = {
    totalPdfs: 0,
    totalTime: 0,
    streak: 0,
    lastStudyDate: null
};

function loadStats() {
    const savedStats = localStorage.getItem('yoursLibraryStats');
    if (savedStats) {
        const parsed = JSON.parse(savedStats);
        stats.totalPdfs = parsed.totalPdfs || 0;
        stats.totalTime = parsed.totalTime || 0;
        stats.streak = parsed.streak || 0;
        stats.lastStudyDate = parsed.lastStudyDate || null;

        updateStreak();
        updateStatsDisplay();
    }
}

function saveStats() {
    localStorage.setItem('yoursLibraryStats', JSON.stringify(stats));
}

function updateStreak() {
    const today = new Date().toDateString();
    if (stats.lastStudyDate) {
        const lastDate = new Date(stats.lastStudyDate);
        const todayDate = new Date(today);
        const diffTime = todayDate - lastDate;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            return;
        } else if (diffDays === 1) {
            stats.streak++;
        } else {
            stats.streak = 1;
        }
    } else {
        stats.streak = 1;
    }
    stats.lastStudyDate = today;
    saveStats();
}

function updateStatsDisplay() {
    document.getElementById('totalPdfs').textContent = stats.totalPdfs;
    document.getElementById('totalTime').textContent = stats.totalTime;
    document.getElementById('streak').textContent = stats.streak;
}

document.getElementById('pdfInput').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
        currentPdfUrl = URL.createObjectURL(file);

        const fileInfo = document.getElementById('fileInfo');
        fileInfo.textContent = `Selected: ${file.name}`;
        fileInfo.classList.remove('hidden');

        document.getElementById('uploadArea').style.borderColor = '#38ef7d';
    }
});

const uploadArea = document.getElementById('uploadArea');
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '#764ba2';
    uploadArea.style.background = 'rgba(118, 75, 162, 0.1)';
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.style.borderColor = '#667eea';
    uploadArea.style.background = 'transparent';
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '#667eea';
    uploadArea.style.background = 'transparent';

    const file = e.dataTransfer.files[0];
    if (file && file.type === 'application/pdf') {
        currentPdfUrl = URL.createObjectURL(file);

        const fileInfo = document.getElementById('fileInfo');
        fileInfo.textContent = `Selected: ${file.name}`;
        fileInfo.classList.remove('hidden');

        uploadArea.style.borderColor = '#38ef7d';
    }
});

document.getElementById('startBtn').addEventListener('click', function() {
    if (!currentPdfUrl) {
        alert('Please upload a PDF first!');
        return;
    }

    const minutes = parseInt(document.getElementById('timerInput').value);
    if (!minutes || minutes < 1) {
        alert('Please enter a valid time!');
        return;
    }

    stats.totalPdfs++;
    updateStreak();
    saveStats();
    updateStatsDisplay();

    document.getElementById('pdfViewer').src = currentPdfUrl;
    document.getElementById('pdfViewerSection').classList.remove('hidden');

    document.getElementById('startBtn').classList.add('hidden');
    document.getElementById('stopBtn').classList.remove('hidden');
    document.getElementById('timerDisplay').classList.remove('hidden');

    startTimer(minutes);
});

document.getElementById('stopBtn').addEventListener('click', function() {
    stopTimer();
});

function startTimer(minutes) {
    let totalSeconds = minutes * 60;
    let remainingSeconds = totalSeconds;

    const circumference = 2 * Math.PI * 54;
    document.getElementById('progressBar').style.strokeDasharray = circumference;
    document.getElementById('progressBar').style.strokeDashoffset = 0;

    updateTimerDisplay(remainingSeconds);

    timerInterval = setInterval(() => {
        remainingSeconds--;

        stats.totalTime = Math.floor((totalSeconds - remainingSeconds) / 60);
        saveStats();
        updateStatsDisplay();

        updateTimerDisplay(remainingSeconds);

        const progress = remainingSeconds / totalSeconds;
        const offset = circumference - (progress * circumference);
        document.getElementById('progressBar').style.strokeDashoffset = offset;

        if (remainingSeconds <= 0) {
            stopTimer();
            showCompletionPopup();
        }
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;

    document.getElementById('startBtn').classList.remove('hidden');
    document.getElementById('stopBtn').classList.add('hidden');
    document.getElementById('timerDisplay').classList.add('hidden');
}

function updateTimerDisplay(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    document.getElementById('timeLeft').textContent =
        `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function showCompletionPopup() {
    document.getElementById('pdfViewerSection').classList.add('hidden');
    document.getElementById('popupOverlay').classList.remove('hidden');
}

document.getElementById('closePopupBtn').addEventListener('click', function() {
    document.getElementById('popupOverlay').classList.add('hidden');
});

document.getElementById('fullscreenBtn').addEventListener('click', function() {
    const viewer = document.getElementById('pdfViewer');
    if (viewer.requestFullscreen) {
        viewer.requestFullscreen();
    } else if (viewer.webkitRequestFullscreen) {
        viewer.webkitRequestFullscreen();
    } else if (viewer.msRequestFullscreen) {
        viewer.msRequestFullscreen();
    }
});

document.getElementById('closeViewerBtn').addEventListener('click', function() {
    document.getElementById('pdfViewerSection').classList.add('hidden');
    if (timerInterval) {
        stopTimer();
    }
});

document.getElementById('focusModeBtn').addEventListener('click', function() {
    if (focusModeActive) {
        alert('Focus Mode is already active!');
        return;
    }

    focusModeActive = true;
    const focusStatus = document.getElementById('focusStatus');
    focusStatus.textContent = 'Focus Mode Active - Cannot leave for 1 minute!';
    focusStatus.classList.remove('hidden');

    const originalHandler = window.onbeforeunload;
    window.onbeforeunload = function() {
        return 'Focus Mode is active! Stay focused on your studies.';
    };

    focusModeTimer = setTimeout(() => {
        focusModeActive = false;
        window.onbeforeunload = originalHandler;
        focusStatus.textContent = 'Focus Mode Complete!';
        setTimeout(() => {
            focusStatus.classList.add('hidden');
        }, 3000);
    }, 60000);
});

document.querySelectorAll('.smooth-scroll').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        const targetElement = document.querySelector(targetId);

        if (targetElement) {
            targetElement.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

loadStats();
