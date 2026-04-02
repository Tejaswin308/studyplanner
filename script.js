/**
 * ============================================================================
 * 01. CONFIGURATION & DATA DICTIONARIES
 * ============================================================================
 */

// Roadmap course configurations mapped exactly as arrays for topics
const ROADMAPS = {
    dsa: {
        title: "Data Structures & Algorithms",
        desc: "Master the essentials to crack technical interviews.",
        color: "primary",
        topics: ["Arrays", "Linked List", "Stack", "Queue", "Trees", "Graphs"]
    },
    aptitude: {
        title: "Aptitude",
        desc: "Sharpen your analytical and reasoning skills.",
        color: "secondary",
        topics: ["Quantitative Aptitude", "Logical Reasoning", "Verbal Ability"]
    },
    cs: {
        title: "Computer Fundamentals",
        desc: "Core concepts of computer science.",
        color: "warning",
        topics: ["Operating Systems", "Database Management Systems (DBMS)", "Computer Networks", "Object-Oriented Programming (OOP)"]
    }
};

const QUOTES = [
    "The secret of getting ahead is getting started. - Mark Twain",
    "It always seems impossible until it's done. - Nelson Mandela",
    "Education is the most powerful weapon which you can use to change the world. - Nelson Mandela",
    "Believe you can and you're halfway there. - Theodore Roosevelt",
    "Don't watch the clock; do what it does. Keep going. - Sam Levenson"
];

const currentPath = window.location.pathname;
const isLogin = currentPath.endsWith('login.html');
const isDashboard = currentPath.endsWith('dashboard.html');
const isRoadmap = currentPath.endsWith('roadmap.html');

/**
 * ============================================================================
 * 02. APP INITIALIZATION
 * ============================================================================
 */
document.addEventListener('DOMContentLoaded', () => {
    initTheme();

    if (isLogin) {
        initLogin();
    } else if (isDashboard) {
        if (!loadUser()) {
            window.location.href = 'login.html';
        } else {
            updateDashboard();
        }
    } else if (isRoadmap) {
        if (!loadUser()) {
            window.location.href = 'login.html';
        } else {
            initRoadmapView();
        }
    }

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('user');
            window.location.href = 'index.html';
        });
    }

    if (isIndex) {
        initFloatingPaths();
        animateHeroText();
    }
});

function initTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    if (!themeToggle) return;

    const savedTheme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme, themeToggle);

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.body.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.body.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme, themeToggle);
    });
}

function updateThemeIcon(theme, button) {
    button.innerHTML = theme === 'light' ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
}

/**
 * ============================================================================
 * 03. AUTHENTICATION & LOCALSTORAGE ABSTRACTION
 * ============================================================================
 */
function loadUser() {
    return localStorage.getItem('user');
}

function initLogin() {
    const loginFormBtn = document.getElementById('btn-login-tab');
    const signupFormBtn = document.getElementById('btn-signup-tab');
    const submitBtn = document.getElementById('submit-btn');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const errorMsg = document.getElementById('login-error');
    
    let isLoginMode = true;

    if (!loginFormBtn) return;

    loginFormBtn.addEventListener('click', () => {
        isLoginMode = true;
        loginFormBtn.classList.add('active');
        signupFormBtn.classList.remove('active');
        submitBtn.textContent = 'Sign In';
        errorMsg.style.display = 'none';
    });

    signupFormBtn.addEventListener('click', () => {
        isLoginMode = false;
        signupFormBtn.classList.add('active');
        loginFormBtn.classList.remove('active');
        submitBtn.textContent = 'Sign Up';
        errorMsg.style.display = 'none';
    });

    document.getElementById('auth-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const username = usernameInput.value.trim();
        const password = passwordInput.value.trim();

        if (!username || !password) {
            showError('Please fill all fields');
            return;
        }

        const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '{}');

        if (isLoginMode) {
            if (registeredUsers[username] && registeredUsers[username].password === password) {
                handleLoginSuccess(username);
            } else {
                showError('Invalid username or password');
            }
        } else {
            if (registeredUsers[username]) {
                showError('Username already exists');
            } else {
                registeredUsers[username] = { password };
                localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));
                handleLoginSuccess(username);
            }
        }
    });

    function showError(msg) {
        errorMsg.textContent = msg;
        errorMsg.style.display = 'block';
    }

    function handleLoginSuccess(username) {
        localStorage.setItem('user', username);
        
        // Immediately seed data so it's never an empty screen.
        seedDummyDataIfNeeded(username);
        
        // Manage streak globally per user
        updateStreak(username);
        window.location.href = 'dashboard.html';
    }
}

function seedDummyDataIfNeeded(username) {
    if (!localStorage.getItem(`tasks_${username}`)) {
        const defaultTasks = [
            { text: "Master Arrays & Strings", completed: true },
            { text: "Review Database Normalization", completed: false },
            { text: "Practice 5 logic puzzles", completed: false }
        ];
        localStorage.setItem(`tasks_${username}`, JSON.stringify(defaultTasks));
    }

    if (!localStorage.getItem(`readingList_${username}`)) {
        const defaultReading = [
            { title: "MDN Web Docs", url: "https://developer.mozilla.org", status: "to-read" },
            { title: "FreeCodeCamp JavaScript", url: "https://freecodecamp.org", status: "reading" },
            { title: "CSS Flexbox Guide", url: "https://css-tricks.com/snippets/css/a-guide-to-flexbox/", status: "completed" }
        ];
        localStorage.setItem(`readingList_${username}`, JSON.stringify(defaultReading));
    }

    if (!localStorage.getItem(`roadmapProgress_${username}`)) {
        const defaultProgress = {
            dsa: { "Arrays": true, "Linked List": true },
            cs: { "Operating Systems": true }
        };
        localStorage.setItem(`roadmapProgress_${username}`, JSON.stringify(defaultProgress));
    }
}

function updateStreak(username) {
    let streakMap = JSON.parse(localStorage.getItem('userStreaks') || '{}');
    if (!streakMap[username]) {
        streakMap[username] = { streak: 1, lastLogin: new Date().toDateString() };
    } else {
        const today = new Date().toDateString();
        const lastLogin = streakMap[username].lastLogin;
        
        if (lastLogin !== today) {
            const lastLoginDateObj = new Date(lastLogin);
            const todayObj = new Date(today);
            const diffDays = Math.ceil(Math.abs(todayObj - lastLoginDateObj) / (1000 * 60 * 60 * 24)); 

            if (diffDays === 1) {
                streakMap[username].streak += 1;
            } else if (diffDays > 1) {
                streakMap[username].streak = 1;
            }
            streakMap[username].lastLogin = today;
        }
    }
    localStorage.setItem('userStreaks', JSON.stringify(streakMap));
}

/**
 * ============================================================================
 * 04. MODULAR DASHBOARD COMPONENTS
 * ============================================================================
 */

function updateDashboard() {
    const user = loadUser();
    
    // Safety check: ensure user has data
    seedDummyDataIfNeeded(user);
    
    document.getElementById('username-display').textContent = user;
    
    // Inject a random motivational quote
    document.getElementById('daily-quote').textContent = QUOTES[Math.floor(Math.random() * QUOTES.length)];

    // Update streak UI
    const streakMap = JSON.parse(localStorage.getItem('userStreaks') || '{}');
    document.getElementById('streak-count').textContent = streakMap[user] ? streakMap[user].streak : 1;

    // Load data locally
    loadTasks();
    loadRoadmap();
    loadReadingList();

    // Bind roadmap navigation clicks using ?category=xxx
    document.querySelectorAll('.roadmap-card').forEach(card => {
        // Clear previous event listeners by cloning
        const newCard = card.cloneNode(true);
        card.parentNode.replaceChild(newCard, card);
        newCard.addEventListener('click', () => {
            const category = newCard.getAttribute('data-category');
            window.location.href = `roadmap.html?category=${category}`;
        });
    });
}

/** LOAD ROADMAP PROGRESS **/
function loadRoadmap() {
    const user = loadUser();
    const progressMap = JSON.parse(localStorage.getItem(`roadmapProgress_${user}`) || '{}');
    
    let hasAnyProgress = false;

    Object.keys(ROADMAPS).forEach(cat => {
        const total = ROADMAPS[cat].topics.length;
        const completedMap = progressMap[cat] || {}; // storing { "Arrays": true, "Trees": true }
        const completedCount = Object.keys(completedMap).filter(k => completedMap[k]).length;
        
        if (completedCount > 0) hasAnyProgress = true;

        const percent = total > 0 ? Math.round((completedCount / total) * 100) : 0;
        const card = document.querySelector(`.roadmap-card[data-category="${cat}"]`);
        
        if (card) {
            card.querySelector('.topic-count').textContent = `${completedCount} / ${total} Topics`;
            card.querySelector('.progress-text').textContent = `${percent}%`;
            card.querySelector('.progress-bar-fill').style.width = `${percent}%`;
        }
    });

    const emptyState = document.getElementById('roadmap-empty-state');
    if (!hasAnyProgress && emptyState) {
        emptyState.style.display = 'block';
    } else if (emptyState) {
        emptyState.style.display = 'none';
    }
}

/** LOAD TASKS **/
function loadTasks() {
    const user = loadUser();
    const tasks = JSON.parse(localStorage.getItem(`tasks_${user}`) || '[]');
    const taskList = document.getElementById('task-list');
    const emptyState = document.getElementById('task-empty-state');
    const counter = document.getElementById('task-counter');
    
    taskList.innerHTML = '';
    
    if (tasks.length === 0) {
        if(emptyState) emptyState.style.display = 'block';
        if(counter) counter.textContent = '0 / 0 Completed';
        bindTaskAdd();
        return;
    }
    
    if(emptyState) emptyState.style.display = 'none';

    let completedCount = 0;

    tasks.forEach((task, index) => {
        if (task.completed) completedCount++;
        
        const li = document.createElement('div');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.innerHTML = `
            <div class="task-content">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} data-index="${index}">
                <span class="task-text">${task.text}</span>
            </div>
            <button class="task-delete btn-icon" data-index="${index}"><i class="fas fa-trash"></i></button>
        `;
        taskList.appendChild(li);
    });

    if(counter) counter.textContent = `${completedCount} / ${tasks.length} Completed`;

    // Bind checkboxes
    document.querySelectorAll('.task-checkbox').forEach(cb => {
        cb.addEventListener('change', (e) => {
            const idx = e.target.getAttribute('data-index');
            tasks[idx].completed = e.target.checked;
            localStorage.setItem(`tasks_${user}`, JSON.stringify(tasks));
            loadTasks(); // dynamic re-render
        });
    });

    // Bind delete
    document.querySelectorAll('.task-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const idx = e.currentTarget.getAttribute('data-index');
            tasks.splice(idx, 1);
            localStorage.setItem(`tasks_${user}`, JSON.stringify(tasks));
            loadTasks();
        });
    });

    bindTaskAdd(); // ensure add button works every time
}

function bindTaskAdd() {
    const addBtn = document.getElementById('add-task-btn');
    const taskInput = document.getElementById('new-task');
    
    // Remote old listener to avoid multiple fires
    const newBtn = addBtn.cloneNode(true);
    addBtn.parentNode.replaceChild(newBtn, addBtn);
    
    newBtn.addEventListener('click', () => {
        const text = taskInput.value.trim();
        if (text) {
            const user = loadUser();
            const tasks = JSON.parse(localStorage.getItem(`tasks_${user}`) || '[]');
            tasks.push({ text, completed: false });
            localStorage.setItem(`tasks_${user}`, JSON.stringify(tasks));
            taskInput.value = '';
            loadTasks();
        }
    });

    const newInput = document.getElementById('new-task');
    newInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') newBtn.click();
    });
}

/** LOAD READING LIST **/
function loadReadingList() {
    const user = loadUser();
    const readingList = JSON.parse(localStorage.getItem(`readingList_${user}`) || '[]');
    
    const containers = {
        'to-read': document.getElementById('to-read-list'),
        'reading': document.getElementById('reading-list'),
        'completed': document.getElementById('completed-list')
    };

    Object.values(containers).forEach(c => c.innerHTML = '');

    if (readingList.length === 0) {
        Object.values(containers).forEach(c => {
            c.innerHTML = '<p class="empty-bucket-msg" style="font-size: 0.85rem; color: var(--text-secondary);">No items available.</p>';
        });
    } else {
        readingList.forEach((item, index) => {
            const div = document.createElement('div');
            div.className = 'reading-item';
            div.innerHTML = `
                <a href="${item.url}" target="_blank" class="reading-link">${item.title}</a>
                <div class="reading-actions">
                    <select class="status-select" data-index="${index}">
                        <option value="to-read" ${item.status === 'to-read' ? 'selected' : ''}>To Read</option>
                        <option value="reading" ${item.status === 'reading' ? 'selected' : ''}>Reading</option>
                        <option value="completed" ${item.status === 'completed' ? 'selected' : ''}>Completed</option>
                    </select>
                    <button class="task-delete btn-icon" data-index="${index}"><i class="fas fa-times"></i></button>
                </div>
            `;
            
            if (containers[item.status]) {
                containers[item.status].appendChild(div);
            }
        });
    }

    // Always ensure empty buckets have the message if not filled
    Object.values(containers).forEach(c => {
        if (c.innerHTML === '') {
             c.innerHTML = '<p class="empty-bucket-msg" style="font-size: 0.85rem; color: var(--text-secondary);">No items available.</p>';
        }
    });

    document.querySelectorAll('.status-select').forEach(select => {
        select.addEventListener('change', (e) => {
            const idx = e.target.getAttribute('data-index');
            readingList[idx].status = e.target.value;
            localStorage.setItem(`readingList_${user}`, JSON.stringify(readingList));
            loadReadingList();
        });
    });

    document.querySelectorAll('.reading-actions .task-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const idx = e.currentTarget.getAttribute('data-index');
            readingList.splice(idx, 1);
            localStorage.setItem(`readingList_${user}`, JSON.stringify(readingList));
            loadReadingList();
        });
    });

    bindReadingListAdd();
}

function bindReadingListAdd() {
    const addBtn = document.getElementById('add-resource-btn');
    const newBtn = addBtn.cloneNode(true);
    addBtn.parentNode.replaceChild(newBtn, addBtn);

    newBtn.addEventListener('click', () => {
        const titleInput = document.getElementById('resource-title');
        const urlInput = document.getElementById('resource-url');
        const title = titleInput.value.trim();
        let url = urlInput.value.trim();
        
        if (title && url) {
            if(!url.startsWith('http://') && !url.startsWith('https://')) {
                url = 'https://' + url;
            }
            const user = loadUser();
            const readingList = JSON.parse(localStorage.getItem(`readingList_${user}`) || '[]');
            readingList.push({ title, url, status: 'to-read' });
            localStorage.setItem(`readingList_${user}`, JSON.stringify(readingList));
            
            titleInput.value = '';
            urlInput.value = '';
            loadReadingList();
        }
    });
}

/**
 * ============================================================================
 * 05. ROADMAP DETAIL VIEW LOGIC
 * ============================================================================
 */
function initRoadmapView() {
    const params = new URLSearchParams(window.location.search);
    const category = params.get('category');
    
    if (!category || !ROADMAPS[category]) {
        window.location.href = 'dashboard.html';
        return;
    }

    const conf = ROADMAPS[category];
    const user = loadUser();
    
    // Fetch global progress obj, fallback to empty, look up specific category
    let globalProgress = JSON.parse(localStorage.getItem(`roadmapProgress_${user}`) || '{}');
    let completedTopics = globalProgress[category] || {}; // Object mapping string -> true/false

    document.getElementById('roadmap-title').textContent = conf.title;
    document.getElementById('roadmap-desc').textContent = conf.desc;

    const topicsContainer = document.getElementById('topics-container');
    const progressBar = document.getElementById('roadmap-progress-bar');
    const progressText = document.getElementById('roadmap-progress-text');

    function drawTopicsUI() {
        topicsContainer.innerHTML = '';
        
        conf.topics.forEach((topicName, index) => {
            const isDone = completedTopics[topicName] === true;
            const topicId = `topic-` + index;
            
            const div = document.createElement('div');
            div.className = `topic-item ${isDone ? 'completed' : ''}`;
            div.innerHTML = `
                <input type="checkbox" id="${topicId}" data-topic="${topicName}" class="topic-checkbox" ${isDone ? 'checked' : ''}>
                <label for="${topicId}">${topicName}</label>
            `;
            topicsContainer.appendChild(div);
        });

        document.querySelectorAll('.topic-checkbox').forEach(cb => {
            cb.addEventListener('change', (e) => {
                const topicName = e.target.getAttribute('data-topic');
                
                if (e.target.checked) {
                    completedTopics[topicName] = true;
                } else {
                    delete completedTopics[topicName];
                }
                
                // Save string dict of booleans back to local storage
                globalProgress[category] = completedTopics;
                localStorage.setItem(`roadmapProgress_${user}`, JSON.stringify(globalProgress));
                
                syncProgressBar();
                drawTopicsUI();
            });
        });
    }

    function syncProgressBar() {
        const total = conf.topics.length;
        const completedCount = Object.keys(completedTopics).filter(k => completedTopics[k]).length;
        const percent = total > 0 ? Math.round((completedCount / total) * 100) : 0;
        
        progressText.textContent = `${percent}% Completed`;
        progressBar.style.width = `${percent}%`;
    }

    drawTopicsUI();
    syncProgressBar();
}

/**
 * ============================================================================
 * 08. FLOATING SVG PATHS & HERO ANIMATIONS (NATIVE JS PORT)
 * ============================================================================
 */
function initFloatingPaths() {
    const container = document.getElementById('floating-paths-container');
    if (!container) return;

    function createPathsSVG(position) {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 696 316");
        svg.setAttribute("fill", "none");
        svg.style.width = "100%";
        svg.style.height = "100%";
        svg.style.position = "absolute";
        
        for (let i = 0; i < 36; i++) {
            const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            const d = `M-${380 - i * 5 * position} -${189 + i * 6}C-${380 - i * 5 * position} -${189 + i * 6} -${312 - i * 5 * position} ${216 - i * 6} ${152 - i * 5 * position} ${343 - i * 6}C${616 - i * 5 * position} ${470 - i * 6} ${684 - i * 5 * position} ${875 - i * 6} ${684 - i * 5 * position} ${875 - i * 6}`;
            
            path.setAttribute("d", d);
            path.setAttribute("stroke", "currentColor");
            
            const strokeWidth = 0.5 + i * 0.03;
            path.setAttribute("stroke-width", strokeWidth);
            
            // Render to DOM first to get length
            svg.appendChild(path);

            requestAnimationFrame(() => {
                const len = path.getTotalLength() || 1000;
                
                // Emulate Framer Motion pathLength, opacity, pathOffset properties using Web Animations API
                path.animate([
                    { strokeDasharray: `${len}`, strokeDashoffset: len * 0.7, opacity: 0.3 },
                    { strokeDasharray: `${len}`, strokeDashoffset: len * 0.0, opacity: 0.6, offset: 0.5 },
                    { strokeDasharray: `${len}`, strokeDashoffset: -len * 0.7, opacity: 0.3 }
                ], {
                    duration: (20 + Math.random() * 10) * 1000,
                    iterations: Infinity,
                    easing: "linear"
                });
            });
        }
        return svg;
    }

    container.appendChild(createPathsSVG(1));
    container.appendChild(createPathsSVG(-1));
}

function animateHeroText() {
    const title = document.getElementById('animated-title');
    if (!title) return;
    
    const text = title.textContent.trim();
    title.textContent = '';
    
    const words = text.split(' ');
    
    words.forEach((word, wordIndex) => {
        const wordSpan = document.createElement('span');
        wordSpan.className = 'animated-word';
        
        word.split('').forEach((letter, letterIndex) => {
            const letterSpan = document.createElement('span');
            letterSpan.textContent = letter;
            letterSpan.className = 'animated-letter';
            
            // CSS keyframes "springUp" applies physics-like bouncing via animation timing
            const delay = (wordIndex * 0.1 + letterIndex * 0.03);
            letterSpan.style.animation = `springUp 1s forwards`;
            letterSpan.style.animationDelay = `${delay}s`;
            
            // Custom spring-like easing function
            letterSpan.style.animationTimingFunction = "cubic-bezier(0.175, 0.885, 0.32, 1.275)";
            
            wordSpan.appendChild(letterSpan);
        });
        
        title.appendChild(wordSpan);
    });
}
