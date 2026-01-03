// Global state management
const appState = {
    currentSimulation: null,
    userProgress: {
        completedSimulations: [],
        scores: {},
        achievements: [],
        totalTime: 0
    },
    simulationStartTime: null
};

// Initialize app on load
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    loadUserProgress();
    setupNavigation();
    updateDashboard();
}

// Navigation
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            navigateToSection(targetId);
        });
    });
}

function navigateToSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });

    // Show target section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }

    // Update nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
        }
    });
}

// Tab system for Learn section
function showTab(tabName) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });

    // Show target tab
    const targetTab = document.getElementById(tabName);
    if (targetTab) {
        targetTab.classList.add('active');
    }

    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('onclick').includes(tabName)) {
            btn.classList.add('active');
        }
    });
}

// Simulation Management
function startSimulation(simType) {
    appState.currentSimulation = simType;
    appState.simulationStartTime = Date.now();

    const modal = document.getElementById('simulation-modal');
    const container = document.getElementById('simulation-container');

    // Load appropriate simulation
    switch(simType) {
        case 'angioplasty':
            loadAngioplastySimulation(container);
            break;
        case 'stent':
            loadStentSimulation(container);
            break;
        case 'catheter':
            loadCatheterSimulation(container);
            break;
        case 'diagnostic':
            loadDiagnosticSimulation(container);
            break;
    }

    modal.classList.add('active');
}

function closeSimulation() {
    const modal = document.getElementById('simulation-modal');
    modal.classList.remove('active');

    // Calculate time spent
    if (appState.simulationStartTime) {
        const timeSpent = (Date.now() - appState.simulationStartTime) / 1000 / 60; // minutes
        appState.userProgress.totalTime += timeSpent;
        saveUserProgress();
    }

    appState.currentSimulation = null;
    appState.simulationStartTime = null;
}

// Angioplasty Simulation
function loadAngioplastySimulation(container) {
    const simState = {
        step: 0,
        guideWirePosition: 0,
        balloonInflation: 0,
        pressure: 0,
        lesionSeverity: 80,
        score: 0,
        mistakes: 0
    };

    container.innerHTML = `
        <div class="sim-header">
            <h2>Coronary Angioplasty Simulation</h2>
            <p>Navigate the guidewire, position the balloon, and perform angioplasty</p>
            <div class="sim-progress-bar">
                <div class="sim-progress-fill" id="angio-progress"></div>
            </div>
        </div>

        <div class="sim-canvas-container">
            <canvas id="angio-canvas" class="sim-canvas"></canvas>
            <div id="angio-overlay" style="position: absolute; top: 2rem; left: 2rem; color: white; font-size: 0.875rem;">
                <div>Step: <span id="current-step">1</span> of 5</div>
                <div>Lesion Severity: <span id="lesion-severity">80</span>%</div>
            </div>
        </div>

        <div class="sim-info">
            <h3>Current Objective</h3>
            <p id="objective-text">Insert the guidewire through the guide catheter</p>
        </div>

        <div class="sim-controls">
            <button class="btn-primary" id="advance-wire" onclick="advanceGuidewire()">Advance Guidewire</button>
            <button class="btn-primary hidden" id="inflate-balloon" onclick="inflateBalloon()">Inflate Balloon</button>
            <button class="btn-primary hidden" id="deflate-balloon" onclick="deflateBalloon()">Deflate Balloon</button>
            <button class="btn-secondary" onclick="resetAngioplasty()">Reset</button>
        </div>

        <div id="angio-feedback"></div>

        <div class="sim-metrics">
            <div class="metric">
                <div class="metric-value" id="angio-score">0</div>
                <div class="metric-label">Score</div>
            </div>
            <div class="metric">
                <div class="metric-value" id="angio-mistakes">0</div>
                <div class="metric-label">Mistakes</div>
            </div>
            <div class="metric">
                <div class="metric-value" id="balloon-pressure">0</div>
                <div class="metric-label">Pressure (atm)</div>
            </div>
        </div>
    `;

    // Initialize canvas
    const canvas = document.getElementById('angio-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    // Store state globally for button handlers
    window.angioState = simState;
    window.angioCanvas = canvas;
    window.angioCtx = ctx;

    drawAngioplastyScene(simState);
}

function drawAngioplastyScene(state) {
    const ctx = window.angioCtx;
    const canvas = window.angioCanvas;

    // Clear canvas
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw coronary artery
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 40;
    ctx.beginPath();
    ctx.moveTo(50, canvas.height / 2);
    ctx.quadraticCurveTo(canvas.width / 2, canvas.height / 2 - 50, canvas.width - 50, canvas.height / 2);
    ctx.stroke();

    // Draw stenosis (narrowing)
    const stenosisX = canvas.width * 0.6;
    const stenosisWidth = 60;
    const stenosisNarrowing = (state.lesionSeverity / 100) * 30;

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 40 - stenosisNarrowing;
    ctx.beginPath();
    ctx.moveTo(stenosisX - stenosisWidth / 2, canvas.height / 2);
    ctx.lineTo(stenosisX + stenosisWidth / 2, canvas.height / 2);
    ctx.stroke();

    // Draw guide catheter
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(30, canvas.height / 2);
    ctx.lineTo(100, canvas.height / 2);
    ctx.stroke();

    // Draw guidewire if advanced
    if (state.guideWirePosition > 0) {
        const wireLength = (state.guideWirePosition / 100) * (canvas.width - 100);
        ctx.strokeStyle = '#a3a3a3';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(100, canvas.height / 2);
        ctx.lineTo(100 + wireLength, canvas.height / 2);
        ctx.stroke();
    }

    // Draw balloon if positioned
    if (state.step >= 2) {
        const balloonX = stenosisX;
        const balloonSize = 10 + (state.balloonInflation / 100) * 25;

        ctx.fillStyle = state.balloonInflation > 0 ? '#22c55e' : '#94a3b8';
        ctx.beginPath();
        ctx.ellipse(balloonX, canvas.height / 2, balloonSize, 15, 0, 0, Math.PI * 2);
        ctx.fill();
    }
}

function advanceGuidewire() {
    const state = window.angioState;

    if (state.guideWirePosition < 100) {
        state.guideWirePosition += 20;
        drawAngioplastyScene(state);

        if (state.guideWirePosition >= 100) {
            state.step = 1;
            showFeedback('Success! Guidewire crossed the lesion', 'success');
            document.getElementById('objective-text').textContent = 'Position the balloon catheter at the stenosis';
            document.getElementById('advance-wire').classList.add('hidden');
            document.getElementById('inflate-balloon').classList.remove('hidden');
            state.score += 20;
            updateAngioplastyMetrics();
            updateProgress(20);
        }
    }
}

function inflateBalloon() {
    const state = window.angioState;

    if (state.step === 1) {
        state.step = 2;
        document.getElementById('objective-text').textContent = 'Balloon positioned. Inflate to dilate the stenosis';
    }

    if (state.balloonInflation < 100) {
        state.balloonInflation += 25;
        state.pressure += 3;

        if (state.balloonInflation >= 100) {
            // Successful dilation
            state.lesionSeverity = Math.max(20, state.lesionSeverity - 15);
            document.getElementById('lesion-severity').textContent = state.lesionSeverity;

            if (state.lesionSeverity <= 30) {
                showFeedback('Excellent! Lesion successfully dilated. Residual stenosis: ' + state.lesionSeverity + '%', 'success');
                document.getElementById('objective-text').textContent = 'Procedure complete! Deflate balloon and withdraw';
                document.getElementById('inflate-balloon').classList.add('hidden');
                document.getElementById('deflate-balloon').classList.remove('hidden');
                state.score += 60;
                state.step = 3;
                updateProgress(80);
            } else {
                showFeedback('Good inflation. Consider additional inflation for optimal result', 'warning');
                state.balloonInflation = 0;
                state.pressure = 0;
                state.score += 10;
                updateProgress(50);
            }
        }

        drawAngioplastyScene(state);
        updateAngioplastyMetrics();
    }
}

function deflateBalloon() {
    const state = window.angioState;

    state.balloonInflation = 0;
    state.pressure = 0;
    drawAngioplastyScene(state);
    updateAngioplastyMetrics();

    if (state.step === 3) {
        completeAngioplasty();
    }
}

function resetAngioplasty() {
    loadAngioplastySimulation(document.getElementById('simulation-container'));
}

function completeAngioplasty() {
    const state = window.angioState;
    state.score += 20;
    updateProgress(100);

    showFeedback(`Simulation Complete! Final Score: ${state.score}/100. Mistakes: ${state.mistakes}`, 'success');

    // Save progress
    saveSimulationResult('angioplasty', state.score, state.mistakes);

    // Update UI
    setTimeout(() => {
        document.getElementById('objective-text').textContent = 'Simulation completed successfully!';
        updateAngioplastyMetrics();
    }, 500);
}

function updateAngioplastyMetrics() {
    const state = window.angioState;
    document.getElementById('angio-score').textContent = state.score;
    document.getElementById('angio-mistakes').textContent = state.mistakes;
    document.getElementById('balloon-pressure').textContent = state.pressure;
    document.getElementById('current-step').textContent = state.step + 1;
}

function updateProgress(percentage) {
    const progressBar = document.getElementById('angio-progress');
    if (progressBar) {
        progressBar.style.width = percentage + '%';
    }
}

// Stent Placement Simulation
function loadStentSimulation(container) {
    const simState = {
        step: 0,
        stentPosition: 0,
        stentDeployed: false,
        stentExpansion: 0,
        postDilation: 0,
        score: 0,
        mistakes: 0
    };

    container.innerHTML = `
        <div class="sim-header">
            <h2>Stent Placement Simulation</h2>
            <p>Position and deploy a drug-eluting stent in the coronary artery</p>
            <div class="sim-progress-bar">
                <div class="sim-progress-fill" id="stent-progress"></div>
            </div>
        </div>

        <div class="sim-canvas-container">
            <canvas id="stent-canvas" class="sim-canvas"></canvas>
            <div style="position: absolute; top: 2rem; left: 2rem; color: white; font-size: 0.875rem;">
                <div>Step: <span id="stent-step">1</span> of 4</div>
                <div>Stent Position: <span id="stent-pos">0</span>%</div>
            </div>
        </div>

        <div class="sim-info">
            <h3>Current Objective</h3>
            <p id="stent-objective">Advance the stent delivery system to the lesion</p>
        </div>

        <div class="sim-controls">
            <button class="btn-primary" id="move-stent" onclick="moveStent()">Advance Stent</button>
            <button class="btn-primary hidden" id="deploy-stent" onclick="deployStent()">Deploy Stent</button>
            <button class="btn-primary hidden" id="expand-stent" onclick="expandStent()">Expand Stent</button>
            <button class="btn-primary hidden" id="post-dilate" onclick="postDilate()">Post-Dilate</button>
            <button class="btn-secondary" onclick="resetStent()">Reset</button>
        </div>

        <div id="stent-feedback"></div>

        <div class="sim-metrics">
            <div class="metric">
                <div class="metric-value" id="stent-score">0</div>
                <div class="metric-label">Score</div>
            </div>
            <div class="metric">
                <div class="metric-value" id="stent-mistakes">0</div>
                <div class="metric-label">Mistakes</div>
            </div>
            <div class="metric">
                <div class="metric-value" id="stent-expansion">0</div>
                <div class="metric-label">Expansion %</div>
            </div>
        </div>
    `;

    const canvas = document.getElementById('stent-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    window.stentState = simState;
    window.stentCanvas = canvas;
    window.stentCtx = ctx;

    drawStentScene(simState);
}

function drawStentScene(state) {
    const ctx = window.stentCtx;
    const canvas = window.stentCanvas;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw artery
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 50;
    ctx.beginPath();
    ctx.moveTo(50, canvas.height / 2);
    ctx.lineTo(canvas.width - 50, canvas.height / 2);
    ctx.stroke();

    // Draw lesion area
    const lesionX = canvas.width * 0.6;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 35;
    ctx.beginPath();
    ctx.moveTo(lesionX - 40, canvas.height / 2);
    ctx.lineTo(lesionX + 40, canvas.height / 2);
    ctx.stroke();

    // Draw stent
    if (state.stentPosition > 0) {
        const stentX = 100 + (state.stentPosition / 100) * (lesionX - 100);

        if (state.stentDeployed) {
            // Deployed stent
            const expansion = state.stentExpansion;
            ctx.strokeStyle = '#3b82f6';
            ctx.lineWidth = 4;

            for (let i = 0; i < 8; i++) {
                const offset = (i - 3.5) * (5 + expansion / 10);
                ctx.beginPath();
                ctx.moveTo(stentX - 25, canvas.height / 2 + offset);
                ctx.lineTo(stentX + 25, canvas.height / 2 + offset);
                ctx.stroke();
            }
        } else {
            // Stent on delivery system
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(stentX - 25, canvas.height / 2 - 8, 50, 16);
        }
    }
}

function moveStent() {
    const state = window.stentState;

    if (state.stentPosition < 100) {
        state.stentPosition += 25;
        document.getElementById('stent-pos').textContent = state.stentPosition;

        if (state.stentPosition >= 100) {
            state.step = 1;
            showStentFeedback('Stent positioned at lesion. Ready for deployment', 'success');
            document.getElementById('stent-objective').textContent = 'Deploy the stent by inflating the balloon';
            document.getElementById('move-stent').classList.add('hidden');
            document.getElementById('deploy-stent').classList.remove('hidden');
            state.score += 25;
            updateStentMetrics();
            updateStentProgress(25);
        }

        drawStentScene(state);
    }
}

function deployStent() {
    const state = window.stentState;

    state.stentDeployed = true;
    state.step = 2;
    showStentFeedback('Stent deployed successfully', 'success');
    document.getElementById('stent-objective').textContent = 'Expand the stent to optimal diameter';
    document.getElementById('deploy-stent').classList.add('hidden');
    document.getElementById('expand-stent').classList.remove('hidden');
    state.score += 30;
    updateStentMetrics();
    updateStentProgress(55);

    drawStentScene(state);
}

function expandStent() {
    const state = window.stentState;

    if (state.stentExpansion < 100) {
        state.stentExpansion += 33;
        document.getElementById('stent-expansion').textContent = state.stentExpansion;

        if (state.stentExpansion >= 100) {
            state.step = 3;
            showStentFeedback('Excellent stent expansion achieved', 'success');
            document.getElementById('stent-objective').textContent = 'Perform post-dilation for optimal apposition';
            document.getElementById('expand-stent').classList.add('hidden');
            document.getElementById('post-dilate').classList.remove('hidden');
            state.score += 25;
            updateStentProgress(80);
        }

        updateStentMetrics();
        drawStentScene(state);
    }
}

function postDilate() {
    const state = window.stentState;

    state.postDilation = 100;
    state.score += 20;
    state.step = 4;

    showStentFeedback(`Procedure Complete! Final Score: ${state.score}/100`, 'success');
    document.getElementById('stent-objective').textContent = 'Simulation completed successfully!';

    updateStentProgress(100);
    updateStentMetrics();

    saveSimulationResult('stent', state.score, state.mistakes);
}

function resetStent() {
    loadStentSimulation(document.getElementById('simulation-container'));
}

function updateStentMetrics() {
    const state = window.stentState;
    document.getElementById('stent-score').textContent = state.score;
    document.getElementById('stent-mistakes').textContent = state.mistakes;
    document.getElementById('stent-expansion').textContent = state.stentExpansion;
    document.getElementById('stent-step').textContent = state.step + 1;
}

function updateStentProgress(percentage) {
    const progressBar = document.getElementById('stent-progress');
    if (progressBar) {
        progressBar.style.width = percentage + '%';
    }
}

function showStentFeedback(message, type) {
    const feedbackDiv = document.getElementById('stent-feedback');
    feedbackDiv.innerHTML = `<div class="sim-feedback ${type}">${message}</div>`;
}

// Catheter Navigation Simulation
function loadCatheterSimulation(container) {
    const simState = {
        catheterPosition: { x: 50, y: 200 },
        targetPosition: { x: 500, y: 200 },
        obstacles: [
            { x: 200, y: 180, width: 20, height: 60 },
            { x: 350, y: 160, width: 20, height: 80 }
        ],
        collisions: 0,
        reached: false,
        score: 100
    };

    container.innerHTML = `
        <div class="sim-header">
            <h2>Catheter Navigation Simulation</h2>
            <p>Navigate the catheter through the vascular system to reach the target</p>
            <div class="sim-progress-bar">
                <div class="sim-progress-fill" id="cath-progress"></div>
            </div>
        </div>

        <div class="sim-canvas-container">
            <canvas id="cath-canvas" class="sim-canvas"></canvas>
            <div style="position: absolute; top: 2rem; left: 2rem; color: white; font-size: 0.875rem;">
                <div>Use arrow keys or buttons to navigate</div>
                <div>Avoid hitting vessel walls!</div>
            </div>
        </div>

        <div class="sim-info">
            <h3>Instructions</h3>
            <p>Guide the catheter (blue circle) to the target (green circle) while avoiding obstacles</p>
        </div>

        <div class="sim-controls">
            <button class="btn-primary" onclick="moveCatheter('up')">⬆ Up</button>
            <button class="btn-primary" onclick="moveCatheter('down')">⬇ Down</button>
            <button class="btn-primary" onclick="moveCatheter('left')">⬅ Left</button>
            <button class="btn-primary" onclick="moveCatheter('right')">➡ Right</button>
            <button class="btn-secondary" onclick="resetCatheter()">Reset</button>
        </div>

        <div id="cath-feedback"></div>

        <div class="sim-metrics">
            <div class="metric">
                <div class="metric-value" id="cath-score">100</div>
                <div class="metric-label">Score</div>
            </div>
            <div class="metric">
                <div class="metric-value" id="cath-collisions">0</div>
                <div class="metric-label">Collisions</div>
            </div>
            <div class="metric">
                <div class="metric-value" id="cath-distance">0</div>
                <div class="metric-label">Distance %</div>
            </div>
        </div>
    `;

    const canvas = document.getElementById('cath-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    window.cathState = simState;
    window.cathCanvas = canvas;
    window.cathCtx = ctx;

    // Keyboard controls
    document.addEventListener('keydown', handleCatheterKeyboard);

    drawCatheterScene(simState);
}

function handleCatheterKeyboard(e) {
    if (!window.cathState) return;

    switch(e.key) {
        case 'ArrowUp':
            e.preventDefault();
            moveCatheter('up');
            break;
        case 'ArrowDown':
            e.preventDefault();
            moveCatheter('down');
            break;
        case 'ArrowLeft':
            e.preventDefault();
            moveCatheter('left');
            break;
        case 'ArrowRight':
            e.preventDefault();
            moveCatheter('right');
            break;
    }
}

function drawCatheterScene(state) {
    const ctx = window.cathCtx;
    const canvas = window.cathCanvas;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw vessel path
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 120;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();

    // Draw obstacles (vessel narrowings)
    ctx.fillStyle = '#fbbf24';
    state.obstacles.forEach(obs => {
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
    });

    // Draw target
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(state.targetPosition.x, state.targetPosition.y, 15, 0, Math.PI * 2);
    ctx.fill();

    // Draw catheter
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.arc(state.catheterPosition.x, state.catheterPosition.y, 10, 0, Math.PI * 2);
    ctx.fill();

    // Draw catheter trail
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(state.catheterPosition.x, state.catheterPosition.y);
    ctx.stroke();
}

function moveCatheter(direction) {
    const state = window.cathState;
    const moveAmount = 15;

    switch(direction) {
        case 'up':
            state.catheterPosition.y -= moveAmount;
            break;
        case 'down':
            state.catheterPosition.y += moveAmount;
            break;
        case 'left':
            state.catheterPosition.x -= moveAmount;
            break;
        case 'right':
            state.catheterPosition.x += moveAmount;
            break;
    }

    // Check for collisions
    let collision = false;

    // Check bounds
    if (state.catheterPosition.y < 140 || state.catheterPosition.y > 260) {
        collision = true;
    }

    // Check obstacles
    state.obstacles.forEach(obs => {
        if (state.catheterPosition.x >= obs.x &&
            state.catheterPosition.x <= obs.x + obs.width &&
            state.catheterPosition.y >= obs.y &&
            state.catheterPosition.y <= obs.y + obs.height) {
            collision = true;
        }
    });

    if (collision) {
        state.collisions++;
        state.score = Math.max(0, state.score - 10);
        showCatheterFeedback('Collision! Avoid hitting vessel walls', 'error');
        document.getElementById('cath-collisions').textContent = state.collisions;
        document.getElementById('cath-score').textContent = state.score;
    }

    // Check if reached target
    const distance = Math.sqrt(
        Math.pow(state.catheterPosition.x - state.targetPosition.x, 2) +
        Math.pow(state.catheterPosition.y - state.targetPosition.y, 2)
    );

    if (distance < 20) {
        completeCatheter();
        return;
    }

    // Update progress
    const progress = (state.catheterPosition.x / state.targetPosition.x) * 100;
    document.getElementById('cath-distance').textContent = Math.min(100, Math.round(progress));
    updateCatheterProgress(Math.min(100, progress));

    drawCatheterScene(state);
}

function completeCatheter() {
    const state = window.cathState;
    state.reached = true;

    showCatheterFeedback(`Target Reached! Final Score: ${state.score}/100. Collisions: ${state.collisions}`, 'success');
    updateCatheterProgress(100);

    saveSimulationResult('catheter', state.score, state.collisions);

    // Remove keyboard listener
    document.removeEventListener('keydown', handleCatheterKeyboard);
}

function resetCatheter() {
    document.removeEventListener('keydown', handleCatheterKeyboard);
    loadCatheterSimulation(document.getElementById('simulation-container'));
}

function updateCatheterProgress(percentage) {
    const progressBar = document.getElementById('cath-progress');
    if (progressBar) {
        progressBar.style.width = percentage + '%';
    }
}

function showCatheterFeedback(message, type) {
    const feedbackDiv = document.getElementById('cath-feedback');
    feedbackDiv.innerHTML = `<div class="sim-feedback ${type}">${message}</div>`;
}

// Diagnostic Angiography Simulation
function loadDiagnosticSimulation(container) {
    const images = [
        { view: 'RAO 30°', findings: 'Mid-LAD 70% stenosis', correct: true },
        { view: 'LAO 45°', findings: 'Normal left circumflex', correct: false },
        { view: 'AP Cranial', findings: 'Proximal RCA 90% stenosis', correct: true }
    ];

    let currentImage = 0;
    let score = 0;
    let answered = 0;

    container.innerHTML = `
        <div class="sim-header">
            <h2>Diagnostic Angiography Simulation</h2>
            <p>Interpret angiographic views and identify significant lesions</p>
        </div>

        <div class="sim-canvas-container">
            <div style="text-align: center; padding: 3rem; color: white;">
                <h3 style="font-size: 1.5rem; margin-bottom: 1rem;" id="diag-view">RAO 30° View</h3>
                <p style="font-size: 3rem; margin: 2rem 0;">📊</p>
                <p id="diag-findings" style="font-size: 1.125rem;">Angiographic Image: Mid-LAD region</p>
            </div>
        </div>

        <div class="sim-info">
            <h3>Question</h3>
            <p id="diag-question">Is there a significant stenosis (&gt;70%) in this view?</p>
        </div>

        <div class="sim-controls">
            <button class="btn-success" onclick="answerDiagnostic(true)">Yes - Significant Stenosis</button>
            <button class="btn-secondary" onclick="answerDiagnostic(false)">No - Normal or Non-significant</button>
        </div>

        <div id="diag-feedback"></div>

        <div class="sim-metrics">
            <div class="metric">
                <div class="metric-value" id="diag-score">0</div>
                <div class="metric-label">Score</div>
            </div>
            <div class="metric">
                <div class="metric-value" id="diag-current">1</div>
                <div class="metric-label">Image</div>
            </div>
            <div class="metric">
                <div class="metric-value">3</div>
                <div class="metric-label">Total</div>
            </div>
        </div>
    `;

    window.diagState = {
        images,
        currentImage,
        score,
        answered
    };

    showDiagnosticImage();
}

function showDiagnosticImage() {
    const state = window.diagState;
    const image = state.images[state.currentImage];

    document.getElementById('diag-view').textContent = image.view;
    document.getElementById('diag-findings').textContent = `Angiographic Image: ${image.findings.split(' ')[0]} region`;
    document.getElementById('diag-current').textContent = state.currentImage + 1;
}

function answerDiagnostic(answer) {
    const state = window.diagState;
    const image = state.images[state.currentImage];

    if (answer === image.correct) {
        state.score += 33;
        showDiagnosticFeedback(`Correct! ${image.findings}`, 'success');
    } else {
        showDiagnosticFeedback(`Incorrect. Correct finding: ${image.findings}`, 'error');
    }

    state.answered++;
    document.getElementById('diag-score').textContent = state.score;

    setTimeout(() => {
        state.currentImage++;
        if (state.currentImage < state.images.length) {
            showDiagnosticImage();
            document.getElementById('diag-feedback').innerHTML = '';
        } else {
            completeDiagnostic();
        }
    }, 2000);
}

function completeDiagnostic() {
    const state = window.diagState;
    showDiagnosticFeedback(`Simulation Complete! Final Score: ${state.score}/100`, 'success');

    saveSimulationResult('diagnostic', state.score, 3 - state.answered);
}

function showDiagnosticFeedback(message, type) {
    const feedbackDiv = document.getElementById('diag-feedback');
    feedbackDiv.innerHTML = `<div class="sim-feedback ${type}">${message}</div>`;
}

// Helper function for generic feedback
function showFeedback(message, type) {
    const feedbackDiv = document.getElementById('angio-feedback');
    if (feedbackDiv) {
        feedbackDiv.innerHTML = `<div class="sim-feedback ${type}">${message}</div>`;
    }
}

// Progress Management
function saveSimulationResult(simType, score, mistakes) {
    if (!appState.userProgress.completedSimulations.includes(simType)) {
        appState.userProgress.completedSimulations.push(simType);
    }

    appState.userProgress.scores[simType] = {
        score: score,
        mistakes: mistakes,
        date: new Date().toISOString()
    };

    checkAchievements(simType, score);
    saveUserProgress();
    updateDashboard();
    addActivity(simType, score);
}

function checkAchievements(simType, score) {
    const achievements = appState.userProgress.achievements;

    // First simulation
    if (appState.userProgress.completedSimulations.length === 1 && !achievements.includes('first-sim')) {
        unlockAchievement('first-sim');
    }

    // Perfect score
    if (score === 100 && !achievements.includes('perfect-score')) {
        unlockAchievement('perfect-score');
    }

    // All simulations
    if (appState.userProgress.completedSimulations.length === 4 && !achievements.includes('all-sims')) {
        unlockAchievement('all-sims');
    }
}

function unlockAchievement(achievementId) {
    appState.userProgress.achievements.push(achievementId);

    const achievementEl = document.querySelector(`[data-achievement="${achievementId}"]`);
    if (achievementEl) {
        achievementEl.classList.remove('locked');
        achievementEl.classList.add('unlocked');
    }

    saveUserProgress();
}

function addActivity(simType, score) {
    const activityList = document.getElementById('activity-list');
    const simNames = {
        'angioplasty': 'Coronary Angioplasty',
        'stent': 'Stent Placement',
        'catheter': 'Catheter Navigation',
        'diagnostic': 'Diagnostic Angiography'
    };

    const activityHTML = `
        <div class="activity-item">
            <div class="activity-title">${simNames[simType]}</div>
            <div class="activity-meta">Score: ${score}/100 • ${new Date().toLocaleString()}</div>
        </div>
    `;

    if (activityList.querySelector('.no-activity')) {
        activityList.innerHTML = activityHTML;
    } else {
        activityList.insertAdjacentHTML('afterbegin', activityHTML);
    }
}

function updateDashboard() {
    const completed = appState.userProgress.completedSimulations.length;
    const scores = Object.values(appState.userProgress.scores);
    const avgScore = scores.length > 0
        ? Math.round(scores.reduce((sum, s) => sum + s.score, 0) / scores.length)
        : 0;
    const timeSpent = Math.round(appState.userProgress.totalTime / 60); // convert to hours

    document.getElementById('completed-sims').textContent = completed;
    document.getElementById('user-score').textContent = avgScore + '%';
    document.getElementById('time-spent').textContent = timeSpent + 'h';
}

// Local Storage
function saveUserProgress() {
    localStorage.setItem('cardioSimProgress', JSON.stringify(appState.userProgress));
}

function loadUserProgress() {
    const saved = localStorage.getItem('cardioSimProgress');
    if (saved) {
        appState.userProgress = JSON.parse(saved);

        // Update achievements UI
        appState.userProgress.achievements.forEach(achievementId => {
            const achievementEl = document.querySelector(`[data-achievement="${achievementId}"]`);
            if (achievementEl) {
                achievementEl.classList.remove('locked');
                achievementEl.classList.add('unlocked');
            }
        });

        // Update activity list
        const scores = appState.userProgress.scores;
        Object.keys(scores).forEach(simType => {
            addActivity(simType, scores[simType].score);
        });
    }
}
