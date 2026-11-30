const categoryList = document.getElementById('category-list');
const codeContainer = document.getElementById('code-container');
const searchInput = document.getElementById('search-input');

let allData = [];

const welcomeHTML = `
    <div class="welcome">
        <h2>👋 欢迎使用算法模板库</h2>
        <p>请选择分类，或在搜索框中搜索算法关键字</p>
        <p>代码风格：C++ | 所有代码均为伪码</p>
    </div>
`;

async function init() {
    try {
        codeContainer.innerHTML = '<p style="text-align:center; color:#888; margin-top: 20vh;">数据加载中...</p>';
        const response = await fetch('data/all.json?v=6');
        if (!response.ok) throw new Error('找不到 data/all.json');
        allData = await response.json();

        const categories = [...new Set(allData.map(item => item.category).filter(Boolean))];

        // 首页按钮
        const homeLi = document.createElement('li');
        const homeA = document.createElement('a');
        homeA.href = '#';
        homeA.textContent = '🏠 首页';
        homeA.onclick = (e) => {
            e.preventDefault();
            document.querySelectorAll('.sidebar a').forEach(el => el.classList.remove('active'));
            homeA.classList.add('active');
            searchInput.value = '';
            codeContainer.innerHTML = welcomeHTML;
            codeContainer.scrollTop = 0;
            applyFontSize();
        };
        homeLi.appendChild(homeA);
        categoryList.appendChild(homeLi);

        // 分类按钮
        categories.forEach((catName) => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = catName;
            a.onclick = (e) => {
                e.preventDefault();
                document.querySelectorAll('.sidebar a').forEach(el => el.classList.remove('active'));
                a.classList.add('active');
                searchInput.value = '';
                renderCategory(catName);
            };
            li.appendChild(a);
            categoryList.appendChild(li);
        });

        // 初始化操作
        homeA.click();
        initFontSize();
        loadTheme();

    } catch (error) {
        codeContainer.innerHTML = `<div style="color:red; text-align:center; margin-top:20vh;">❌ 加载失败：${error.message}</div>`;
    }
}

// 统一渲染代码区：code 一律为字符串数组（一行一个字符串）
function renderItems(items) {
    let html = '';
    items.forEach(item => {
        html += `
            <div class="code-section">
                <h3>${item.title}</h3>
                <div class="desc">${item.description}</div>
                <pre><code>${highlightCode(item.code)}</code></pre>
            </div>
        `;
    });
    codeContainer.innerHTML = html;
    codeContainer.scrollTop = 0;
    applyFontSize();
}

function renderCategory(catName) {
    renderItems(allData.filter(item => item.category === catName));
}

function filterCards() {
    const keyword = searchInput.value.toLowerCase().trim();
    if (keyword === '') {
        const activeA = document.querySelector('.sidebar a.active');
        if (activeA) activeA.click();
        return;
    }
    const matched = allData.filter(item =>
        item.title.toLowerCase().includes(keyword) ||
        item.code.join('\n').toLowerCase().includes(keyword)
    );
    renderItems(matched);
    if (matched.length === 0) {
        codeContainer.innerHTML = '<p style="text-align:center; margin-top:20vh;">未找到 🔍</p>';
    }
}

function escapeHTML(text) {
    return text.replace(/[&<>'"]/g, ch => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[ch]));
}

// 标题识别：以 < 开头的行去掉 <，渲染为主题色放大二级标题；其余行仅做转义
function highlightCode(lines) {
    return lines.map(line =>
        line.startsWith('<')
            ? '<span class="code-title">' + escapeHTML(line.slice(1).trim()) + '</span>'
            : escapeHTML(line)
    ).join('\n');
}

// ================= 字体缩放逻辑 =================
let currentFontSize = 100;

function initFontSize() {
    const savedSize = localStorage.getItem('fontSize');
    if (savedSize) currentFontSize = parseInt(savedSize);
    applyFontSize();
}

function changeFontSize(delta) {
    currentFontSize += delta * 10;
    if (currentFontSize < 50) currentFontSize = 50;
    if (currentFontSize > 250) currentFontSize = 250;

    applyFontSize();
    localStorage.setItem('fontSize', currentFontSize);
}

function applyFontSize() {
    const scale = currentFontSize / 100;
    document.querySelectorAll('pre code').forEach(el => {
        el.style.fontSize = `${scale}em`;
    });
}

// ================= 主题切换逻辑 =================
function changeTheme(themeName) {
    document.documentElement.setAttribute('data-theme', themeName);
    localStorage.setItem('siteTheme', themeName);
}

function loadTheme() {
    const savedTheme = localStorage.getItem('siteTheme') || 'blue';
    document.documentElement.setAttribute('data-theme', savedTheme);
    const selectEl = document.getElementById('theme-select');
    if (selectEl) selectEl.value = savedTheme;
}

// 启动
init();
