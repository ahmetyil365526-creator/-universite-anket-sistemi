// University Voting System JavaScript

// Global variables
let currentUser = null;
let votes = JSON.parse(localStorage.getItem('votes')) || {};
let evaluations = JSON.parse(localStorage.getItem('evaluations')) || [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    updateRealTimeResults();
    loadUserSession();
});

// Initialize app
function initializeApp() {
    console.log('University Voting System initialized');
    updateVoteCounts();
    initializeParticles();
    setupSmoothScrolling();
}

// Setup event listeners
function setupEventListeners() {
    // Mobile menu toggle
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });
    }

    // Navigation active state
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Header scroll effect
    window.addEventListener('scroll', function() {
        const header = document.querySelector('.header');
        if (window.scrollY > 100) {
            header.style.background = 'rgba(255, 255, 255, 0.98)';
            header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
        } else {
            header.style.background = 'rgba(255, 255, 255, 0.95)';
            header.style.boxShadow = 'none';
        }
    });
}

// Smooth scrolling
function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Initialize particles for hero section
function initializeParticles() {
    const particlesContainer = document.querySelector('.hero-particles');
    if (particlesContainer) {
        for (let i = 0; i < 50; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.cssText = `
                position: absolute;
                width: ${Math.random() * 4 + 1}px;
                height: ${Math.random() * 4 + 1}px;
                background: rgba(255, 255, 255, ${Math.random() * 0.5 + 0.2});
                border-radius: 50%;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: float ${Math.random() * 20 + 10}s ease-in-out infinite;
                animation-delay: ${Math.random() * 5}s;
            `;
            particlesContainer.appendChild(particle);
        }
    }
}

// Modal functions
function showLoginModal() {
    document.getElementById('loginModal').style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function showRegisterModal() {
    document.getElementById('registerModal').style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
    document.body.style.overflow = 'auto';
}

function switchToRegister() {
    closeModal('loginModal');
    showRegisterModal();
}

function switchToLogin() {
    closeModal('registerModal');
    showLoginModal();
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });
}

// Authentication functions
function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    // Simple validation (in real app, this would be server-side)
    if (email && password) {
        currentUser = {
            email: email,
            name: email.split('@')[0],
            role: 'student' // Default role
        };
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        showMessage('Login successful! Welcome back.', 'success');
        closeModal('loginModal');
        updateUIForLoggedInUser();
        
        // Reset form
        event.target.reset();
    } else {
        showMessage('Please fill in all fields', 'error');
    }
}

function handleRegister(event) {
    event.preventDefault();
    
    const fullName = document.getElementById('fullName').value;
    const email = document.getElementById('email').value;
    const role = document.getElementById('role').value;
    const password = document.getElementById('password').value;
    
    // Simple validation
    if (fullName && email && role && password) {
        currentUser = {
            name: fullName,
            email: email,
            role: role
        };
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        showMessage('Registration successful! Welcome to UniVote.', 'success');
        closeModal('registerModal');
        updateUIForLoggedInUser();
        
        // Reset form
        event.target.reset();
    } else {
        showMessage('Please fill in all fields', 'error');
    }
}

function loadUserSession() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateUIForLoggedInUser();
    }
}

function updateUIForLoggedInUser() {
    const navActions = document.querySelector('.nav-actions');
    if (currentUser && navActions) {
        navActions.innerHTML = `
            <span class="user-info">Welcome, ${currentUser.name}</span>
            <button class="btn btn-outline" onclick="logout()">
                <i class="fas fa-sign-out-alt"></i>
                Logout
            </button>
        `;
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showMessage('You have been logged out successfully.', 'success');
    
    // Reset UI
    const navActions = document.querySelector('.nav-actions');
    if (navActions) {
        navActions.innerHTML = `
            <button class="btn btn-outline" onclick="showLoginModal()">
                <i class="fas fa-sign-in-alt"></i>
                Login
            </button>
            <button class="btn btn-primary" onclick="showRegisterModal()">
                <i class="fas fa-user-plus"></i>
                Register
            </button>
        `;
    }
}

// Voting functions
function vote(electionId, candidateId) {
    if (!currentUser) {
        showMessage('Please login to vote', 'warning');
        showLoginModal();
        return;
    }
    
    const voteKey = `${electionId}_${currentUser.email}`;
    
    if (votes[voteKey]) {
        showMessage('Bu seçimde daha önce oy kullandınız', 'warning');
        return;
    }
    
    // Record vote
    votes[voteKey] = {
        electionId: electionId,
        candidateId: candidateId,
        timestamp: new Date().toISOString()
    };
    
    localStorage.setItem('votes', JSON.stringify(votes));
    
    // Update UI
    updateVoteCounts();
    showMessage('Oyunuz başarıyla kaydedildi!', 'success');
    
    // Disable voting buttons for this election
    const electionCard = document.querySelector(`[data-election="${electionId}"]`);
    if (electionCard) {
        const voteButtons = electionCard.querySelectorAll('.btn-sm');
        voteButtons.forEach(btn => {
            btn.disabled = true;
            btn.textContent = 'Voted';
            btn.classList.add('btn-disabled');
        });
    }
}

function submitEventVote(pollName) {
    if (!currentUser) {
        showMessage('Please login to vote', 'warning');
        showLoginModal();
        return;
    }
    
    const selectedOption = document.querySelector(`input[name="${pollName}"]:checked`);
    
    if (!selectedOption) {
        showMessage('Lütfen bir seçenek seçin', 'warning');
        return;
    }
    
    const voteKey = `${pollName}_${currentUser.email}`;
    
    if (votes[voteKey]) {
        showMessage('Bu ankette daha önce oy kullandınız', 'warning');
        return;
    }
    
    // Record vote
    votes[voteKey] = {
        pollName: pollName,
        option: selectedOption.value,
        timestamp: new Date().toISOString()
    };
    
    localStorage.setItem('votes', JSON.stringify(votes));
    
    showMessage('Oyunuz başarıyla kaydedildi!', 'success');
    updateVoteCounts();
    
    // Disable form
    const form = selectedOption.closest('.event-card');
    if (form) {
        const radioButtons = form.querySelectorAll('input[type="radio"]');
        radioButtons.forEach(btn => btn.disabled = true);
        const submitBtn = form.querySelector('.btn-primary');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Voted';
        }
    }
}

function rateCourse(rating) {
    const stars = document.querySelectorAll('.star-rating i');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.remove('far');
            star.classList.add('fas', 'active');
        } else {
            star.classList.remove('fas', 'active');
            star.classList.add('far');
        }
    });
}

function submitEvaluation(courseCode) {
    if (!currentUser) {
        showMessage('Please login to submit evaluation', 'warning');
        showLoginModal();
        return;
    }
    
    const evaluation = {
        courseCode: courseCode,
        rating: document.querySelectorAll('.star-rating i.active').length,
        feedback: Array.from(document.querySelectorAll('.feedback-textarea'))
            .map(textarea => textarea.value)
            .filter(value => value.trim() !== ''),
        userEmail: currentUser.email,
        timestamp: new Date().toISOString()
    };
    
    // Check if already evaluated
    const existingEvaluation = evaluations.find(e => 
        e.courseCode === courseCode && e.userEmail === currentUser.email
    );
    
    if (existingEvaluation) {
        showMessage('You have already evaluated this course', 'warning');
        return;
    }
    
    evaluations.push(evaluation);
    localStorage.setItem('evaluations', JSON.stringify(evaluations));
    
    showMessage('Your evaluation has been submitted successfully!', 'success');
    
    // Clear form
    const textareas = document.querySelectorAll('.feedback-textarea');
    textareas.forEach(textarea => textarea.value = '');
    
    // Reset stars
    const stars = document.querySelectorAll('.star-rating i');
    stars.forEach(star => {
        star.classList.remove('fas', 'active');
        star.classList.add('far');
    });
}

// Update vote counts in UI
function updateVoteCounts() {
    // This would normally fetch from server, but we'll simulate with mock data
    updateElectionResults();
    updateEventResults();
    updateEvaluationStats();
}

function updateElectionResults() {
    // Simulate vote counting for elections
    const electionData = {
        'election1': {
            'sarah': 245,
            'michael': 189,
            'emily': 167
        },
        'election2': {
            'alex': 89,
            'jessica': 82
        }
    };
    
    Object.keys(electionData).forEach(electionId => {
        const candidates = electionData[electionId];
        const totalVotes = Object.values(candidates).reduce((sum, votes) => sum + votes, 0);
        
        Object.keys(candidates).forEach(candidateId => {
            const voteCount = candidates[candidateId];
            const percentage = ((voteCount / totalVotes) * 100).toFixed(1);
            
            // Update progress bars
            const progressFill = document.querySelector(`[data-candidate="${candidateId}"] .progress-fill`);
            if (progressFill) {
                progressFill.style.width = `${percentage}%`;
            }
            
            // Update vote counts
            const voteCountElement = document.querySelector(`[data-candidate="${candidateId}"] .vote-count`);
            if (voteCountElement) {
                voteCountElement.textContent = `${voteCount} votes`;
            }
        });
    });
}

function updateEventResults() {
    // Simulate vote counting for events
    const eventData = {
        'spring-theme': {
            'retro': 342,
            'future': 298,
            'global': 256,
            'nature': 189
        },
        'speaker': {
            'tech-ceo': 567,
            'scientist': 423,
            'artist': 389
        }
    };
    
    Object.keys(eventData).forEach(pollName => {
        const options = eventData[pollName];
        const totalVotes = Object.values(options).reduce((sum, votes) => sum + votes, 0);
        
        Object.keys(options).forEach(optionValue => {
            const voteCount = options[optionValue];
            const percentage = ((voteCount / totalVotes) * 100).toFixed(1);
            
            // Update option vote counts
            const optionLabel = document.querySelector(`input[value="${optionValue}"] + .option-votes`);
            if (optionLabel) {
                optionLabel.textContent = `${voteCount} votes`;
            }
        });
    });
}

function updateEvaluationStats() {
    // Update evaluation statistics
    const totalEvaluations = evaluations.length;
    const avgRating = evaluations.length > 0 
        ? (evaluations.reduce((sum, e) => sum + e.rating, 0) / evaluations.length).toFixed(1)
        : 0;
    
    // Update stats in hero section (if elements exist)
    const satisfactionElement = document.querySelector('.stat-item:last-child .stat-number');
    if (satisfactionElement && totalEvaluations > 0) {
        satisfactionElement.textContent = `${Math.round((avgRating / 5) * 100)}%`;
    }
}

// Real-time results update
function updateRealTimeResults() {
    // Update result charts
    updateResultCharts();
    
    // Update last updated time
    const lastUpdatedElements = document.querySelectorAll('.last-updated');
    lastUpdatedElements.forEach(element => {
        element.textContent = `Last updated: just now`;
    });
    
    // Schedule next update
    setTimeout(updateRealTimeResults, 30000); // Update every 30 seconds
}

function updateResultCharts() {
    // Update result section charts
    const resultCharts = document.querySelectorAll('.result-chart');
    resultCharts.forEach(chart => {
        const chartItems = chart.querySelectorAll('.chart-item');
        chartItems.forEach(item => {
            const chartFill = item.querySelector('.chart-fill');
            const percentage = item.querySelector('.chart-percentage');
            
            if (chartFill && percentage) {
                const width = percentage.textContent.replace('%', '');
                chartFill.style.width = `${width}%`;
            }
        });
    });
}

// Utility functions
function showMessage(message, type = 'info') {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.message');
    existingMessages.forEach(msg => msg.remove());
    
    // Create new message
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${type}`;
    messageDiv.textContent = message;
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 3000;
        max-width: 300px;
        padding: 1rem;
        border-radius: 0.5rem;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(messageDiv);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        messageDiv.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => messageDiv.remove(), 300);
    }, 5000);
}

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

function showDemo() {
    showMessage('Demo video coming soon! For now, explore the live voting features.', 'info');
    scrollToSection('elections');
}

// Add CSS animations dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from { opacity: 1; transform: translateX(0); }
        to { opacity: 0; transform: translateX(20px); }
    }
    
    .btn-disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
    
    .user-info {
        margin-right: 1rem;
        font-weight: 500;
        color: var(--text-dark);
    }
`;
document.head.appendChild(style);

// Export functions for global access
window.showLoginModal = showLoginModal;
window.showRegisterModal = showRegisterModal;
window.closeModal = closeModal;
window.switchToRegister = switchToRegister;
window.switchToLogin = switchToLogin;
window.handleLogin = handleLogin;
window.handleRegister = handleRegister;
window.logout = logout;
window.vote = vote;
window.submitEventVote = submitEventVote;
window.rateCourse = rateCourse;
window.submitEvaluation = submitEvaluation;
window.scrollToSection = scrollToSection;
window.showDemo = showDemo;
