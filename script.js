// Global Chart instances
let trendChart, categoryChart, channelChart, storeChart;

// Format numbers
const formatNum = (num) => new Intl.NumberFormat('ko-KR').format(Math.round(num));

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', () => {
    initFilters();
    initCharts();
    updateDashboard();

    document.getElementById('store-select').addEventListener('change', updateDashboard);
    document.getElementById('year-select').addEventListener('change', updateDashboard);
});

function initFilters() {
    const stores = [...new Set(rawData.map(d => d.매장명))];
    const storeSelect = document.getElementById('store-select');
    stores.sort().forEach(store => {
        const opt = document.createElement('option');
        opt.value = store;
        opt.textContent = store;
        storeSelect.appendChild(opt);
    });

    const years = [...new Set(rawData.map(d => d.연도))];
    const yearSelect = document.getElementById('year-select');
    years.sort((a, b) => b - a).forEach(year => {
        const opt = document.createElement('option');
        opt.value = year;
        opt.textContent = year + '년';
        yearSelect.appendChild(opt);
    });
}

function initCharts() {
    // Shared Neumorphism styling for charts
    Chart.defaults.color = '#4b5563'; // Darker for better visibility
    Chart.defaults.font.family = 'Pretendard';
    Chart.defaults.font.size = 14; // Larger default font
    const gridColor = 'rgba(163,177,198,0.4)'; // Slightly darker grid lines

    // 1. Trend Chart
    const trendCtx = document.getElementById('trendChart').getContext('2d');
    trendChart = new Chart(trendCtx, {
        type: 'line',
        data: { labels: [], datasets: [] },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            scales: {
                x: {
                    grid: { color: gridColor },
                    ticks: { font: { weight: '600' } }
                },
                y: {
                    grid: { color: gridColor },
                    beginAtZero: true
                }
            },
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { font: { size: 14, weight: '600' }, padding: 20 }
                },
                tooltip: {
                    titleFont: { size: 16 },
                    bodyFont: { size: 14 },
                    padding: 12
                }
            }
        }
    });

    // 2. Category Chart
    const catCtx = document.getElementById('categoryChart').getContext('2d');
    categoryChart = new Chart(catCtx, {
        type: 'doughnut',
        data: { labels: [], datasets: [] },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: { font: { size: 14, weight: '500' }, padding: 20 }
                },
                tooltip: {
                    titleFont: { size: 16 },
                    bodyFont: { size: 14 },
                    padding: 12
                }
            },
            cutout: '65%'
        }
    });

    // 3. Channel Chart
    const chanCtx = document.getElementById('channelChart').getContext('2d');
    channelChart = new Chart(chanCtx, {
        type: 'pie',
        data: { labels: [], datasets: [] },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { font: { size: 14, weight: '500' }, padding: 20 }
                },
                tooltip: {
                    titleFont: { size: 16 },
                    bodyFont: { size: 14 },
                    padding: 12
                }
            }
        }
    });

    // 4. Store Chart
    const storeCtx = document.getElementById('storeChart').getContext('2d');
    storeChart = new Chart(storeCtx, {
        type: 'bar',
        data: { labels: [], datasets: [] },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y', // Make it horizontal for better name readability
            scales: {
                x: {
                    grid: { color: gridColor },
                    beginAtZero: true
                },
                y: {
                    grid: { display: false },
                    ticks: { font: { weight: '600', size: 13 } }
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    titleFont: { size: 16 },
                    bodyFont: { size: 14 },
                    padding: 12
                }
            },
            borderRadius: 8
        }
    });
}

function updateDashboard() {
    const selectedStore = document.getElementById('store-select').value;
    const selectedYear = document.getElementById('year-select').value;

    let filtered = rawData;
    if (selectedStore !== 'all') {
        filtered = filtered.filter(d => d.매장명 === selectedStore);
    }
    if (selectedYear !== 'all') {
        filtered = filtered.filter(d => d.연도.toString() === selectedYear);
    }

    updateKPIs(filtered);
    updateTrendChart(filtered);
    updateCategoryChart(filtered);
    updateChannelChart(filtered);
    updateStoreChart(filtered);
}

function updateKPIs(data) {
    const totalRev = data.reduce((sum, d) => sum + (d['매출액(만원)'] || 0), 0);
    const totalProf = data.reduce((sum, d) => sum + (d['영업이익(만원)'] || 0), 0);
    const totalOrders = data.reduce((sum, d) => sum + (d.총주문건수 || 0), 0);

    // Average margin
    const margin = totalRev > 0 ? (totalProf / totalRev) * 100 : 0;

    document.getElementById('kpi-revenue').textContent = formatNum(totalRev) + ' 만원';
    document.getElementById('kpi-profit').textContent = formatNum(totalProf) + ' 만원';
    document.getElementById('kpi-margin').textContent = '영업이익률: ' + margin.toFixed(1) + '%';
    document.getElementById('kpi-orders').textContent = formatNum(totalOrders) + ' 건';

    // Platforms
    const baemin = data.reduce((sum, d) => sum + (d.배민_주문수 || 0), 0);
    const coupang = data.reduce((sum, d) => sum + (d.쿠팡이츠_주문수 || 0), 0);
    const yogiyo = data.reduce((sum, d) => sum + (d.요기요_주문수 || 0), 0);
    const totalPlat = baemin + coupang + yogiyo;

    if (totalPlat > 0) {
        document.getElementById('bar-baemin').textContent = Math.round(baemin / totalPlat * 100) + '%';
        document.getElementById('bar-coupang').textContent = Math.round(coupang / totalPlat * 100) + '%';
        document.getElementById('bar-yogiyo').textContent = Math.round(yogiyo / totalPlat * 100) + '%';
    } else {
        document.getElementById('bar-baemin').textContent = '0%';
        document.getElementById('bar-coupang').textContent = '0%';
        document.getElementById('bar-yogiyo').textContent = '0%';
    }
}

function updateTrendChart(data) {
    const agg = {};
    data.forEach(d => {
        const month = d['날짜(YYYY-MM)'];
        if (!agg[month]) agg[month] = { rev: 0, prof: 0 };
        agg[month].rev += d['매출액(만원)'] || 0;
        agg[month].prof += d['영업이익(만원)'] || 0;
    });

    const labels = Object.keys(agg).sort();
    const revData = labels.map(l => agg[l].rev);
    const profData = labels.map(l => agg[l].prof);

    trendChart.data = {
        labels,
        datasets: [
            {
                label: '매출액 (만원)',
                data: revData,
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            },
            {
                label: '영업이익 (만원)',
                data: profData,
                borderColor: '#10b981',
                backgroundColor: '#10b981',
                borderWidth: 2,
                type: 'bar',
                borderRadius: 4
            }
        ]
    };
    trendChart.update();
}

function updateCategoryChart(data) {
    const agg = {};
    data.forEach(d => {
        const cat = d.매출카테고리;
        if (!agg[cat]) agg[cat] = 0;
        agg[cat] += d['매출액(만원)'] || 0;
    });

    const labels = Object.keys(agg);
    const values = Object.values(agg);

    categoryChart.data = {
        labels,
        datasets: [{
            data: values,
            backgroundColor: ['#ff6b6b', '#4ecdc4', '#ffe66d', '#1a535c', '#ff9f1c', '#2ab7ca'],
            borderWidth: 0,
            hoverOffset: 4
        }]
    };
    categoryChart.update();
}

function updateChannelChart(data) {
    let hall = 0, delivery = 0, takeout = 0;
    data.forEach(d => {
        const orders = d.총주문건수 || 0;
        hall += (d.홀_주문비중 || 0) * orders;
        delivery += (d.배달_주문비중 || 0) * orders;
        takeout += (d.포장_주문비중 || 0) * orders;
    });

    channelChart.data = {
        labels: ['홀', '배달', '포장'],
        datasets: [{
            data: [hall, delivery, takeout],
            backgroundColor: ['#3b82f6', '#f43f5e', '#8b5cf6'],
            borderWidth: 0,
            hoverOffset: 4
        }]
    };
    channelChart.update();
}

function updateStoreChart(data) {
    const agg = {};
    data.forEach(d => {
        const store = d.매장명;
        if (!agg[store]) agg[store] = 0;
        agg[store] += d['매출액(만원)'] || 0;
    });

    const labels = Object.keys(agg).sort((a, b) => agg[b] - agg[a]); // sort by descending
    const values = labels.map(l => agg[l]);

    storeChart.data = {
        labels,
        datasets: [{
            label: '매출액 (만원)',
            data: values,
            backgroundColor: 'rgba(56, 189, 248, 0.8)',
            borderRadius: 6
        }]
    };
    storeChart.update();
}
