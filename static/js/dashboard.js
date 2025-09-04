// Dashboard-specific JavaScript

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
});

// Initialize dashboard components
function initializeDashboard() {
    initializeCounters();
    initializeProgressCharts();
    initializeTransactionAnimations();
    checkForNewBadges();
}

// Initialize animated counters
function initializeCounters() {
    const counters = document.querySelectorAll('.counter');
    
    // Intersection Observer for counter animation
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
                entry.target.classList.add('counted');
                animateCounter(entry.target);
            }
        });
    }, {
        threshold: 0.5,
        rootMargin: '0px 0px -100px 0px'
    });
    
    counters.forEach(counter => {
        counterObserver.observe(counter);
    });
}

// Animate counter from 0 to target value
function animateCounter(element) {
    const target = parseFloat(element.getAttribute('data-target')) || 0;
    const duration = 1500;
    const increment = target / (duration / 16);
    let current = 0;
    
    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= target) || (increment < 0 && current <= target)) {
            current = target;
            clearInterval(timer);
        }
        
        // Format the number based on whether it's currency
        if (element.textContent.includes('$')) {
            element.textContent = formatCurrency(current);
        } else {
            element.textContent = Math.round(current);
        }
    }, 16);
}

// Format currency for display
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2
    }).format(amount);
}

// Initialize progress charts
function initializeProgressCharts() {
    const progressCharts = document.querySelectorAll('[id$="Chart"]');
    
    progressCharts.forEach(chart => {
        // Add entrance animation delay
        setTimeout(() => {
            chart.style.opacity = '1';
            chart.style.transform = 'scale(1)';
        }, 500);
    });
}

// Initialize transaction animations
function initializeTransactionAnimations() {
    const transactionItems = document.querySelectorAll('.transaction-item');
    
    // Stagger animation of transaction items
    transactionItems.forEach((item, index) => {
        item.style.animationDelay = `${0.1 + (index * 0.1)}s`;
        
        // Add hover effects
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'translateX(8px)';
        });
        
        item.addEventListener('mouseleave', function() {
            this.style.transform = 'translateX(0)';
        });
    });
}

// Check for new badges and animate them
function checkForNewBadges() {
    const badgeItems = document.querySelectorAll('.badge-item');
    
    badgeItems.forEach((badge, index) => {
        // Check if this is a new badge (you could add data attributes to identify new ones)
        const isNew = badge.hasAttribute('data-new');
        
        if (isNew) {
            // Add special animation for new badges
            setTimeout(() => {
                badge.classList.add('new-badge-animation');
                showToast('🎉 New badge earned!', 'success');
            }, 1000 + (index * 200));
        }
    });
}

// Add pulse animation to floating button
function initializeFloatingButton() {
    const floatingBtn = document.querySelector('.floating-btn');
    
    if (floatingBtn) {
        // Add periodic pulse animation
        setInterval(() => {
            floatingBtn.classList.add('pulse');
            setTimeout(() => {
                floatingBtn.classList.remove('pulse');
            }, 600);
        }, 10000);
        
        // Add click feedback
        floatingBtn.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1.1)';
            }, 100);
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 200);
        });
    }
}

// Initialize stats cards hover effects
function initializeStatsCards() {
    const statsCards = document.querySelectorAll('.stats-card');
    
    statsCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-4px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
}

// Show toast notification
function showToast(message, type = 'info') {
    // Use the global toast function if available
    if (window.SpendingTracker && window.SpendingTracker.showToast) {
        window.SpendingTracker.showToast(message, type);
        return;
    }
    
    // Fallback toast implementation
    console.log(`${type.toUpperCase()}: ${message}`);
}

// Update dashboard data dynamically
function updateDashboardData(data) {
    // Update income counter
    const incomeCounter = document.querySelector('[data-target*="income"]');
    if (incomeCounter && data.income !== undefined) {
        incomeCounter.setAttribute('data-target', data.income);
        animateCounter(incomeCounter);
    }
    
    // Update expenses counter
    const expensesCounter = document.querySelector('[data-target*="expenses"]');
    if (expensesCounter && data.expenses !== undefined) {
        expensesCounter.setAttribute('data-target', data.expenses);
        animateCounter(expensesCounter);
    }
    
    // Update balance counter
    const balanceCounter = document.querySelector('[data-target*="balance"]');
    if (balanceCounter && data.balance !== undefined) {
        balanceCounter.setAttribute('data-target', data.balance);
        animateCounter(balanceCounter);
    }
}

// Add real-time updates (if WebSocket or polling is implemented)
function initializeRealTimeUpdates() {
    // This would be used for real-time updates via WebSocket
    // For now, we'll just refresh data periodically
    setInterval(() => {
        // In a real implementation, you'd fetch updated data here
        console.log('Checking for data updates...');
    }, 30000); // Check every 30 seconds
}

// Handle quick action buttons
function initializeQuickActions() {
    // Add quick expense button
    const quickExpenseBtn = document.createElement('button');
    quickExpenseBtn.className = 'btn btn-outline-danger btn-sm me-2';
    quickExpenseBtn.innerHTML = '<i class="fas fa-minus me-1"></i>Quick Expense';
    quickExpenseBtn.onclick = () => openQuickTransactionModal('expense');
    
    // Add quick income button
    const quickIncomeBtn = document.createElement('button');
    quickIncomeBtn.className = 'btn btn-outline-success btn-sm';
    quickIncomeBtn.innerHTML = '<i class="fas fa-plus me-1"></i>Quick Income';
    quickIncomeBtn.onclick = () => openQuickTransactionModal('income');
    
    // Add buttons to a suitable container if it exists
    const quickActionsContainer = document.querySelector('.quick-actions');
    if (quickActionsContainer) {
        quickActionsContainer.appendChild(quickExpenseBtn);
        quickActionsContainer.appendChild(quickIncomeBtn);
    }
}

// Open transaction modal with pre-selected type
function openQuickTransactionModal(type) {
    const modal = document.getElementById('addTransactionModal');
    const typeSelect = document.getElementById('transactionType');
    
    if (modal && typeSelect) {
        typeSelect.value = type;
        
        // Focus on amount field
        setTimeout(() => {
            const amountField = document.getElementById('transactionAmount');
            if (amountField) {
                amountField.focus();
            }
        }, 300);
        
        new bootstrap.Modal(modal).show();
    }
}

// Initialize keyboard shortcuts
function initializeKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + T to open transaction modal
        if ((e.ctrlKey || e.metaKey) && e.key === 't') {
            e.preventDefault();
            const addBtn = document.querySelector('[data-bs-target="#addTransactionModal"]');
            if (addBtn) {
                addBtn.click();
            }
        }
        
        // Escape to close modals
        if (e.key === 'Escape') {
            const openModals = document.querySelectorAll('.modal.show');
            openModals.forEach(modal => {
                const bsModal = bootstrap.Modal.getInstance(modal);
                if (bsModal) {
                    bsModal.hide();
                }
            });
        }
    });
}

// Initialize all dashboard components
document.addEventListener('DOMContentLoaded', function() {
    initializeFloatingButton();
    initializeStatsCards();
    initializeQuickActions();
    initializeKeyboardShortcuts();
    initializeRealTimeUpdates();
});

// Add CSS for new animations
const style = document.createElement('style');
style.textContent = `
    .pulse {
        animation: pulse 0.6s ease-in-out;
    }
    
    @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.1); }
        100% { transform: scale(1); }
    }
    
    .new-badge-animation {
        animation: newBadge 2s ease-in-out;
    }
    
    @keyframes newBadge {
        0% { transform: scale(1); }
        25% { transform: scale(1.2) rotate(5deg); }
        50% { transform: scale(1.1) rotate(-5deg); }
        75% { transform: scale(1.15) rotate(3deg); }
        100% { transform: scale(1) rotate(0deg); }
    }
    
    .counter {
        transition: all 0.3s ease;
    }
    
    .stats-card {
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    .transaction-item {
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
`;
document.head.appendChild(style);
