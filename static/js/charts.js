// Charts.js - Chart utilities and configurations for Spending Tracker

// Chart color palettes
const ChartColors = {
    primary: [
        '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
        '#FF9F40', '#FF6384', '#C9CBCF', '#4BC0C0', '#FF6384',
        '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'
    ],
    
    pastel: [
        '#FFB3BA', '#BAFFC9', '#BAE1FF', '#FFFFBA', '#FFDFBA',
        '#E0BBE4', '#957DAD', '#D291BC', '#FEC8D8', '#FFDFD3'
    ],
    
    professional: [
        '#2E86AB', '#A23B72', '#F18F01', '#C73E1D', '#592E83',
        '#048A81', '#7209B7', '#F72585', '#4361EE', '#4CC9F0'
    ],
    
    expenses: [
        '#dc3545', '#fd7e14', '#ffc107', '#20c997', '#6f42c1',
        '#e83e8c', '#6c757d', '#495057', '#343a40', '#f8f9fa'
    ],
    
    income: [
        '#198754', '#20c997', '#0dcaf0', '#6610f2', '#6f42c1',
        '#d63384', '#fd7e14', '#ffc107', '#adb5bd', '#6c757d'
    ]
};

// Chart configurations
const ChartConfigs = {
    // Default options for all charts
    defaults: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    usePointStyle: true,
                    padding: 15,
                    font: {
                        family: 'Inter, sans-serif',
                        size: 12
                    }
                }
            },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                titleColor: '#fff',
                bodyColor: '#fff',
                borderColor: 'rgba(255, 255, 255, 0.1)',
                borderWidth: 1,
                cornerRadius: 8,
                displayColors: true,
                font: {
                    family: 'Inter, sans-serif'
                }
            }
        },
        animation: {
            duration: 1500,
            easing: 'easeInOutQuart'
        }
    },
    
    // Doughnut chart specific options
    doughnut: {
        cutout: '60%',
        plugins: {
            legend: {
                display: false // We use custom legend
            },
            tooltip: {
                callbacks: {
                    label: function(context) {
                        const label = context.label || '';
                        const value = context.parsed;
                        const total = context.dataset.data.reduce((a, b) => a + b, 0);
                        const percentage = ((value / total) * 100).toFixed(1);
                        return `${label}: $${value.toFixed(2)} (${percentage}%)`;
                    }
                }
            }
        },
        elements: {
            arc: {
                borderWidth: 2,
                borderColor: '#fff'
            }
        }
    },
    
    // Line chart specific options
    line: {
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                mode: 'index',
                intersect: false,
                callbacks: {
                    label: function(context) {
                        return `${context.dataset.label}: $${context.parsed.y.toFixed(2)}`;
                    }
                }
            }
        },
        scales: {
            x: {
                grid: {
                    display: false
                },
                ticks: {
                    font: {
                        family: 'Inter, sans-serif',
                        size: 11
                    },
                    color: '#6c757d'
                }
            },
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(0, 0, 0, 0.05)'
                },
                ticks: {
                    font: {
                        family: 'Inter, sans-serif',
                        size: 11
                    },
                    color: '#6c757d',
                    callback: function(value) {
                        return '$' + value.toFixed(0);
                    }
                }
            }
        },
        elements: {
            line: {
                tension: 0.4,
                borderWidth: 3,
                fill: true
            },
            point: {
                radius: 6,
                hoverRadius: 8,
                borderWidth: 2,
                backgroundColor: '#fff'
            }
        },
        interaction: {
            intersect: false,
            mode: 'index'
        }
    },
    
    // Bar chart specific options
    bar: {
        plugins: {
            legend: {
                display: false
            }
        },
        scales: {
            x: {
                grid: {
                    display: false
                },
                ticks: {
                    font: {
                        family: 'Inter, sans-serif',
                        size: 11
                    },
                    color: '#6c757d'
                }
            },
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(0, 0, 0, 0.05)'
                },
                ticks: {
                    font: {
                        family: 'Inter, sans-serif',
                        size: 11
                    },
                    color: '#6c757d',
                    callback: function(value) {
                        return '$' + value.toFixed(0);
                    }
                }
            }
        },
        elements: {
            bar: {
                borderRadius: 4,
                borderSkipped: false
            }
        }
    }
};

// Chart utility functions
const ChartUtils = {
    // Get color by index from a palette
    getColor: function(index, palette = 'primary') {
        const colors = ChartColors[palette] || ChartColors.primary;
        return colors[index % colors.length];
    },
    
    // Get colors array for dataset
    getColors: function(count, palette = 'primary') {
        const colors = [];
        for (let i = 0; i < count; i++) {
            colors.push(this.getColor(i, palette));
        }
        return colors;
    },
    
    // Create gradient
    createGradient: function(ctx, colorStart, colorEnd) {
        const gradient = ctx.createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, colorStart);
        gradient.addColorStop(1, colorEnd);
        return gradient;
    },
    
    // Format currency for display
    formatCurrency: function(amount) {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2
        }).format(amount);
    },
    
    // Calculate percentage
    calculatePercentage: function(value, total) {
        return total > 0 ? ((value / total) * 100).toFixed(1) : '0.0';
    },
    
    // Merge chart options
    mergeOptions: function(defaultOptions, customOptions) {
        return Object.assign({}, defaultOptions, customOptions);
    },
    
    // Create category spending chart
    createCategoryChart: function(canvas, data) {
        const ctx = canvas.getContext('2d');
        const colors = this.getColors(data.length, 'primary');
        
        return new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: data.map(item => item[0]),
                datasets: [{
                    data: data.map(item => item[1]),
                    backgroundColor: colors,
                    borderColor: '#fff',
                    borderWidth: 2
                }]
            },
            options: this.mergeOptions(ChartConfigs.defaults, ChartConfigs.doughnut)
        });
    },
    
    // Create trend line chart
    createTrendChart: function(canvas, data) {
        const ctx = canvas.getContext('2d');
        const gradient = this.createGradient(ctx, 'rgba(54, 162, 235, 0.2)', 'rgba(54, 162, 235, 0.05)');
        
        return new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.map(item => item.month),
                datasets: [{
                    label: 'Monthly Expenses',
                    data: data.map(item => item.expenses),
                    borderColor: '#36A2EB',
                    backgroundColor: gradient,
                    pointBackgroundColor: '#36A2EB',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 6
                }]
            },
            options: this.mergeOptions(ChartConfigs.defaults, ChartConfigs.line)
        });
    },
    
    // Create savings progress chart
    createProgressChart: function(canvas, percentage) {
        const ctx = canvas.getContext('2d');
        
        return new Chart(ctx, {
            type: 'doughnut',
            data: {
                datasets: [{
                    data: [percentage, 100 - percentage],
                    backgroundColor: ['#198754', '#e9ecef'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: false,
                maintainAspectRatio: false,
                cutout: '75%',
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        enabled: false
                    }
                },
                animation: {
                    animateRotate: true,
                    duration: 2000
                }
            }
        });
    },
    
    // Create monthly comparison chart
    createComparisonChart: function(canvas, incomeData, expenseData) {
        const ctx = canvas.getContext('2d');
        
        return new Chart(ctx, {
            type: 'bar',
            data: {
                labels: incomeData.map(item => item.month),
                datasets: [
                    {
                        label: 'Income',
                        data: incomeData.map(item => item.amount),
                        backgroundColor: this.getColor(0, 'income'),
                        borderRadius: 4
                    },
                    {
                        label: 'Expenses',
                        data: expenseData.map(item => item.amount),
                        backgroundColor: this.getColor(0, 'expenses'),
                        borderRadius: 4
                    }
                ]
            },
            options: this.mergeOptions(ChartConfigs.defaults, ChartConfigs.bar)
        });
    },
    
    // Update chart data
    updateChart: function(chart, newData) {
        chart.data = newData;
        chart.update('active');
    },
    
    // Animate chart entrance
    animateChartEntrance: function(chart, delay = 0) {
        setTimeout(() => {
            chart.update('show');
        }, delay);
    },
    
    // Destroy chart safely
    destroyChart: function(chart) {
        if (chart && typeof chart.destroy === 'function') {
            chart.destroy();
        }
    }
};

// Chart themes
const ChartThemes = {
    light: {
        backgroundColor: '#ffffff',
        textColor: '#212529',
        gridColor: 'rgba(0, 0, 0, 0.1)',
        borderColor: 'rgba(0, 0, 0, 0.1)'
    },
    
    dark: {
        backgroundColor: '#343a40',
        textColor: '#ffffff',
        gridColor: 'rgba(255, 255, 255, 0.1)',
        borderColor: 'rgba(255, 255, 255, 0.1)'
    }
};

// Global Chart.js defaults
if (typeof Chart !== 'undefined') {
    Chart.defaults.font.family = 'Inter, sans-serif';
    Chart.defaults.color = '#6c757d';
    Chart.defaults.plugins.legend.labels.usePointStyle = true;
}

// Responsive chart helper
const ResponsiveCharts = {
    // Resize charts on window resize
    handleResize: function() {
        // Chart.js handles this automatically, but we can add custom logic here
        console.log('Charts resized');
    },
    
    // Initialize responsive behavior
    init: function() {
        window.addEventListener('resize', this.handleResize);
    }
};

// Category color filter function (used in templates)
function getCategoryColor(index) {
    return ChartUtils.getColor(index, 'primary');
}

// Add CSS for chart containers
const chartStyles = `
    .chart-container {
        position: relative;
        width: 100%;
        height: 300px;
        margin: 1rem 0;
    }
    
    .chart-legend {
        display: grid;
        gap: 0.5rem;
        margin-top: 1rem;
    }
    
    .legend-item {
        display: flex;
        align-items: center;
        padding: 0.5rem;
        background: #f8f9fa;
        border-radius: 0.375rem;
        transition: background-color 0.2s ease;
    }
    
    .legend-item:hover {
        background: #e9ecef;
    }
    
    .legend-color {
        width: 16px;
        height: 16px;
        border-radius: 50%;
        margin-right: 0.75rem;
        flex-shrink: 0;
    }
    
    .legend-label {
        flex: 1;
        font-weight: 500;
        font-size: 0.875rem;
    }
    
    .legend-value {
        font-weight: 600;
        color: #212529;
        font-size: 0.875rem;
    }
    
    @media (max-width: 768px) {
        .chart-container {
            height: 250px;
        }
        
        .legend-item {
            padding: 0.375rem;
        }
        
        .legend-label,
        .legend-value {
            font-size: 0.8125rem;
        }
    }
`;

// Inject styles
const styleSheet = document.createElement('style');
styleSheet.textContent = chartStyles;
document.head.appendChild(styleSheet);

// Initialize responsive charts
document.addEventListener('DOMContentLoaded', function() {
    ResponsiveCharts.init();
});

// Export for global use
window.ChartColors = ChartColors;
window.ChartConfigs = ChartConfigs;
window.ChartUtils = ChartUtils;
window.ChartThemes = ChartThemes;
window.getCategoryColor = getCategoryColor;

// Export specific functions for template use
window.categoryColorFilter = getCategoryColor;

// Template filter compatibility
if (typeof Jinja2 !== 'undefined') {
    Jinja2.filters.category_color = getCategoryColor;
}
