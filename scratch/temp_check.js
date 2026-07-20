
    // CROSS-DEVICE SYNC STORAGE (JSONBin.io - reliable cross-device sync)
    const JSONBIN_BIN_ID = "6a182d28ddf5aa59f76fab96";
    const JSONBIN_API_KEY = "$2a$10$hpuEr5LCrFL8WBhEMcyzM.SgBJ1CXFdD08Uk.QeDM2.V0lLs6e2Bm";
    const JSONBIN_URL = `https://api.jsonbin.io/v3/b/${JSONBIN_BIN_ID}`;

    let _remoteCache = null;
    let _savePending = false;
    let _saveTimer = null;

    async function _fetchRemote() {
      try {
        const res = await fetch(JSONBIN_URL + "/latest", {
          headers: { "X-Master-Key": JSONBIN_API_KEY }
        });
        if (!res.ok) throw new Error("Fetch failed: " + res.status);
        const data = await res.json();
        _remoteCache = data.record;
        return _remoteCache;
      } catch(e) {
        console.warn("JSONBin fetch failed, using localStorage fallback.", e);
        return null;
      }
    }

    async function _pushRemote(record) {
      try {
        const res = await fetch(JSONBIN_URL, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "X-Master-Key": JSONBIN_API_KEY
          },
          body: JSON.stringify(record)
        });
        if (!res.ok) throw new Error("Save failed: " + res.status);
        const data = await res.json();
        _remoteCache = data.record;
        return true;
      } catch(e) {
        console.error("JSONBin save failed.", e);
        return false;
      }
    }

    window.storage = {
      async get(key, global = false) {
        if (!global) return { value: localStorage.getItem(key) };
        try {
          const record = _remoteCache || await _fetchRemote();
          if (record && record[key] !== undefined) {
            const val = typeof record[key] === 'string' ? record[key] : JSON.stringify(record[key]);
            localStorage.setItem(key, val);
            return { value: val };
          }
          return { value: localStorage.getItem(key) };
        } catch(e) {
          return { value: localStorage.getItem(key) };
        }
      },
      async set(key, value, global = false) {
        localStorage.setItem(key, value);
        if (!global) return;
        if (_saveTimer) clearTimeout(_saveTimer);
        _savePending = true;
        _saveTimer = setTimeout(async () => {
          const record = _remoteCache || await _fetchRemote() || {};
          record[key] = value;
          _remoteCache = record;
          await _pushRemote(record);
          _savePending = false;
        }, 1500);
      }
    };

    const titles = {
      overview: ['🏠 Dashboard', 'Complete Master Plan Overview'],
      'hair-assess': ['🔬 Hair Assessment', 'Damage analysis and recovery timeline'],
      'hair-remedies': ['🌿 Hair Remedies & Oils', 'Masks, hot oil, head bath, rice water'],
      'hair-schedule': ['📅 Hair Weekly Schedule', '8-week repeating hair care plan'],
      'body-assess': ['📊 Body Assessment', 'Pseudogynecomastia and belly fat analysis'],
      morning: ['🌅 Morning Routine', 'Pre-jog juice, jogging plan, post-jog meal'],
      workout: ['🏋️ Evening Workout Plan', '5-day split — chest, core, lower body, cardio'],
      food: ['🍽️ Food Plan', 'What to eat, what to avoid — budget ₹30/day'],
      'tech-overview': ['🗺️ Tech Learning Overview', 'All 10 tracks at a glance'],
      'tech-dsa': ['🧩 DSA + ADSA', '8-week data structures and algorithms plan'],
      'tech-ml': ['🤖 ML / AI Concepts', 'Feature Engineering, LLMs, NLP, CNN, N8N'],
      'tech-cloud': ['☁️ Cloud / DevOps', 'AWS, Docker, Network Security, CI/CD'],
      'tech-frameworks': ['⚙️ Frameworks & Tools', 'Pandas, Django, Flask, FastAPI, Scikit-learn, TensorFlow, PyTorch, BeautifulSoup, LangChain'],
      'tech-core': ['📖 Core CS Subjects', 'OS, DBMS, CN, System Design, Software Engg'],
      'tech-web': ['🌐 Web & App Dev', 'HTML → CSS → JS → React → Node → Flutter'],
      'tech-aptitude': ['🧠 Aptitude & English', '8-week Quant + Verbal + Logical + English plan'],
      'tech-coding': ['💻 Coding Platforms', 'Daily schedule for HackerRank, HackerEarth & CodeChef'],
      'tech-weekly': ['📆 8-Week Tech Plan', 'Week-by-week all tracks summary'],
      rules: ['📌 All Golden Rules', 'Hair + Fitness + Tech — never break these'],
      'todo-tracker': ['📋 Daily To-Do Tracker', 'Jun 1 – July 26, 2026 · Every day counts'],
      notepad: ['📝 Notepad', 'Write, edit, and save your notes and matter']
    };

    let checked = {};

    async function initApp() {
      AOS.init({
        duration: 800,
        once: false,
        mirror: true
      });

      // Initialize clock
      updateClock();
      setInterval(updateClock, 1000);

      // Default Video
      switchVideo('tech');
      await initTracker();
      await loadNotes();
    }

    function updateClock() {
      const now = new Date();
      let hours = now.getHours();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; 
      const minutes = now.getMinutes().toString().padStart(2, '0');
      
      const timeEl = document.getElementById('clock-time');
      if (timeEl) timeEl.textContent = `${hours}:${minutes}`;
      
      const ampmEl = document.getElementById('clock-ampm');
      if (ampmEl) ampmEl.textContent = ampm;

      const dayEl = document.getElementById('clock-day');
      if (dayEl) {
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        dayEl.textContent = days[now.getDay()];
      }
      
      const dateEl = document.getElementById('clock-date');
      if (dateEl) {
        const options = { month: 'short', day: '2-digit', year: 'numeric' };
        dateEl.textContent = now.toLocaleDateString('en-US', options).toUpperCase();
      }
    }


    function toggleSidebar() {
      document.getElementById('sidebar').classList.toggle('open');
      document.querySelector('.sidebar-overlay').classList.toggle('open');
    }

    function updateTheme(category) {
      const root = document.documentElement;
      if (category.startsWith('hair')) {
        root.style.setProperty('--primary', '#fda085');
        root.style.setProperty('--secondary', '#f6d365');
      } else if (category === 'body-assess' || category === 'morning' || category === 'workout' || category === 'food') {
        root.style.setProperty('--primary', '#ff4b2b');
        root.style.setProperty('--secondary', '#ff416c');
      } else {
        root.style.setProperty('--primary', '#00d2ff');
        root.style.setProperty('--secondary', '#3a7bd5');
      }
    }

    function switchVideo(category) {
      const videos = document.querySelectorAll('.bg-video');
      videos.forEach(v => {
        v.classList.remove('active');
        v.pause();
      });

      let target;
      if (category.startsWith('hair')) target = document.getElementById('video-hair');
      else if (category === 'body-assess' || category === 'morning' || category === 'workout' || category === 'food') target = document.getElementById('video-fitness');
      else if (category === 'todo-tracker') target = document.getElementById('video-tech');
      else target = document.getElementById('video-tech');

      if (target) {
        target.classList.add('active');
        target.play().catch(e => console.log("Video play failed:", e));
      }
    }

    function show(id, btn) {
      document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

      const targetPage = document.getElementById(id);
      if (targetPage) {
        targetPage.classList.add('active');
        if (btn) btn.classList.add('active');

        if (titles[id]) {
          document.getElementById('page-title').textContent = titles[id][0];
          document.getElementById('page-sub').textContent = titles[id][1];
        }

        switchVideo(id);
        updateTheme(id); 

        // Fix: Only close the sidebar if it is currently open
        const sidebar = document.getElementById('sidebar');
        if (sidebar && sidebar.classList.contains('open')) {
          toggleSidebar();
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
        AOS.refresh();
      }
    }
    function showWorkout(dayId) {
      document.getElementById('workout-split').style.display = 'none';
      document.querySelectorAll('.workout-day-card').forEach(card => card.style.display = 'none');
      document.getElementById(dayId).style.display = 'block';
      AOS.refresh();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function showSplit() {
      document.querySelectorAll('.workout-day-card').forEach(card => card.style.display = 'none');
      document.getElementById('workout-split').style.display = 'block';
      AOS.refresh();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    /* ================================================================
       MISSION TRACKER LOGIC
    ================================================================ */
    const DAY_SHORT  = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const DAY_FULL   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const MONTH_NAMES= ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const REST_DAYS  = ['Sun'];
    const START      = new Date(2026,5,1);   // Jun 1
    const END        = new Date(2026,6,26);  // Jul 26
    const TODAY      = (() => { const d=new Date(); d.setHours(0,0,0,0); return d; })();

    const WEEKLY_ROTATION = {
      Mon: { subject: 'ML/AI', key: 'ml', coding: 'HackerRank', aptitude: 'Quantitative Aptitude' },
      Tue: { subject: 'Cloud/DevOps', key: 'cloud', coding: 'HackerEarth', aptitude: 'Verbal Ability' },
      Wed: { subject: 'Frameworks & Tools', key: 'frameworks', coding: 'CodeChef', aptitude: 'Logical Reasoning' },
      Thu: { subject: 'Core CS Subjects', key: 'core', coding: 'HackerRank', aptitude: 'Quantitative Aptitude' },
      Fri: { subject: 'Web & App Dev', key: 'web', coding: 'HackerEarth', aptitude: 'Verbal Ability' },
      Sat: { subject: 'Projects + GitHub', key: 'projects', coding: 'CodeChef', aptitude: 'Logical Reasoning' },
      Sun: { subject: 'Certifications', key: 'cert', coding: 'Review all solutions', aptitude: 'Mixed Revision' },
    };

    // WEEK-SPECIFIC TOPICS for each subject
    const WEEK_SUBJECT_TOPICS = [
      // Week 1
      {
        dsa:         'Arrays, Strings, Time & Space Complexity',
        ml:          'Supervised Learning: Linear Regression + Logistic Regression',
        cloud:       'AWS: EC2, S3, IAM basics + free tier hands-on',
        frameworks:  'Pandas + NumPy — DataFrames, Series, array operations, data cleaning, slicing, groupby, merge. Build: load a CSV, clean nulls, compute stats, plot with Matplotlib.',
        core:        'Operating Systems: Processes, Threads, CPU Scheduling, Memory Management',
        web:         'HTML5 + CSS3: Semantic elements, Flexbox, Grid, Responsive Design',
        projects:    'Set up GitHub profile, create project repo, write README',
        cert:        'Choose your certification — set up account, complete first module',
        aptQuant:    'Numbers | LCM and HCF | Simplification and Approximation',
        aptVerbal:   'Passage/Sentence Rearrangement | Error Detection and Correction',
        aptLogical:  'Series (Missing Numbers, Odd One Out) | Data Sufficiency',
      },
      // Week 2
      {
        dsa:         'Hash Map (2 days), Stack (4 days)',
        ml:          'Decision Trees, SVM, KNN — when to use each',
        cloud:       'AWS: Lambda, RDS + Docker basics: Dockerfile, images vs containers',
        frameworks:  'Django — Models, Views, Templates, URLs, Admin Panel, ORM queries, migrations. Build: a simple blog or to-do web app with CRUD operations.',
        core:        'DBMS: ER Diagrams, Normalization (1NF–BCNF), ACID, Transactions',
        web:         'HTML5+CSS3 Advanced: Animations, CSS Variables, Media Queries',
        projects:    'Start Project 1 — basic structure, first commit, README update',
        cert:        'Certification — complete modules 2-3',
        aptQuant:    'Simplification and Approximation | Work and Wages',
        aptVerbal:   'Fill in the Blanks | Comprehension Passages',
        aptLogical:  'Alphanumeric Series | Assumptions and Conclusions',
      },
      // Week 3
      {
        dsa:         'Queue (2 days), Linked List (3 days), Trees (1 day)',
        ml:          'Feature Engineering: Selection, Encoding, Scaling, Missing Data',
        cloud:       'Cloud Architecture: VPC, Load Balancers, Auto Scaling',
        frameworks:  'Flask + FastAPI — Flask: routing, Jinja2, REST endpoints. FastAPI: async routes, Pydantic models, auto Swagger docs. Build: one REST API in each and compare.',
        core:        'Computer Networks: OSI Model, TCP/IP, DNS, HTTP/HTTPS, Sockets',
        web:         'JavaScript: DOM, Events, Fetch API, ES6+ features',
        projects:    'Project 1 — core feature complete, push to GitHub',
        cert:        'Certification — complete modules 4-5',
        aptQuant:    'Pipes and Cisterns | Time Speed Distance',
        aptVerbal:   'Cloze Test | Jumbled Words and Paragraphs',
        aptLogical:  'Courses of Action | Puzzles',
      },
      // Week 4
      {
        dsa:         'Trees (4 days), Trie (2 days)',
        ml:          'NLP: Tokenization, TF-IDF, Word2Vec, Sentiment Analysis',
        cloud:       'Network Security: SSL/TLS, OAuth 2.0, JWT Tokens',
        frameworks:  'FastAPI Advanced + MySQL/PostgreSQL — Connect FastAPI to a database, SQLAlchemy ORM, CRUD endpoints, JOINs, indexing, transactions. Build: a fully working REST API with DB.',
        core:        'System Design: Scalability, Load Balancing, Caching, Microservices',
        web:         'JavaScript Advanced: ES6+, Promises, Async/Await, Modules',
        projects:    'Project 1 — complete + deploy. Start planning Project 2',
        cert:        'Certification — complete modules 6-7',
        aptQuant:    'Trains | Boats and Streams',
        aptVerbal:   'Antonyms and Synonyms | Idioms and Phrases',
        aptLogical:  'Blood Relations | Syllogism',
      },
      // Week 5
      {
        dsa:         'Sorting (4 days), Recursion (2 days)',
        ml:          'LLMs: Transformer Architecture, Attention Mechanism, GPT, Prompt Engineering',
        cloud:       'Testing Techniques: Unit Testing, Integration Testing, TDD, pytest',
        frameworks:  'Scikit-learn — Linear Regression, Logistic Regression, Decision Trees, KNN, SVM, train/test split, confusion matrix, model evaluation. Build: a simple classification or price prediction project.',
        core:        'Software Engineering: Agile, Scrum, Design Patterns (Singleton, Factory, Observer), SOLID',
        web:         'React Basics: Components, Props, State, useState, useEffect, React Router',
        projects:    'Project 2 — initial setup, first working feature, push to GitHub',
        cert:        'Certification — complete modules 8-9',
        aptQuant:    'Percentages | Ratio Proportion and Partnership',
        aptVerbal:   'Vocabulary and Grammar | One Word Substitution',
        aptLogical:  'Cubes | Calendars',
      },
      // Week 6
      {
        dsa:         'Recursion (3 days), Heap (3 days)',
        ml:          'CNN: Convolutional Layers, Pooling, Fully Connected Layers, Image Classification',
        cloud:       'CI/CD: GitHub Actions, Automated Testing Pipeline, Deployment workflow',
        frameworks:  'TensorFlow + PyTorch — TF: Dense layers, Conv2D, model.compile, model.fit, evaluate. PyTorch: Tensors, Autograd, custom training loop. Build: one image classifier in each framework.',
        core:        'Digital Logic & COA: Logic Gates, CPU Architecture, Memory Hierarchy, Instruction Cycle',
        web:         'React Advanced: Custom Hooks, Router, Context API, mini project',
        projects:    'Project 2 — core features done, styling complete, push to GitHub',
        cert:        'Certification — complete modules 10-11, mock test',
        aptQuant:    'Mixtures and Alligation | Algebra',
        aptVerbal:   'Vocabulary Building | Full Verbal Revision',
        aptLogical:  'Reasoning Analogy | Clocks',
      },
      // Week 7
      {
        dsa:         'Graphs (6 days)',
        ml:          'N8N: Workflow Automation, API Integration, no-code AI Pipelines',
        cloud:       'Full Cloud Revision: AWS + Docker + Security + Testing + CI/CD',
        frameworks:  'BeautifulSoup + Boto3 — BeautifulSoup: scrape a website, extract tables, save to CSV. Boto3: connect to AWS S3, upload/download files, list buckets, automate tasks. Build: a scraper that saves data to S3.',
        core:        'Core CS Revision I: OS + DBMS + Computer Networks — mock interview Q&A',
        web:         'Backend: Node.js + Express, REST API design, connect to database',
        projects:    'Project 2 — deploy live, update portfolio page with both projects',
        cert:        'Certification — final modules, prepare for exam',
        aptQuant:    'Average | Age Problems',
        aptVerbal:   'Full Verbal Revision — all topics',
        aptLogical:  'Dices | Deductive Reasoning',
      },
      // Week 8
      {
        dsa:         'Graphs (2 days), Bit Manipulation (2 days), Range Structures (2 days)',
        ml:          'Full ML/AI Revision: All topics + Deep Learning overview + Unsupervised Learning intro',
        cloud:       'Full Cloud/DevOps Revision — Mock Q&A across all topics',
        frameworks:  'LangChain + Requests Automation — LangChain: chains, prompts, agents, memory, connect to LLM API. Requests: automated API calls, headers, auth, JSON parsing. Build: a simple AI agent or chatbot using LangChain.',
        core:        'Core CS Revision II: System Design + Software Engg + DLCA + Full Mock Q&A',
        web:         'Full Stack Integration: React + Flask/FastAPI + DB + Flutter intro',
        projects:    'Final Portfolio Update: Resume finalized, GitHub cleaned, LinkedIn updated with all achievements',
        cert:        'Certification exam / final assessment — submit completed certification',
        aptQuant:    'Permutation and Combination | Probability | Geometry',
        aptVerbal:   'Full Verbal Mock Practice — timed mock',
        aptLogical:  'Reasoning Analogy Revision | Mixed Logical Mock',
      },
    ];

    const WEEK_DSA_DAILY = [
      {
        Mon: 'Arrays, Strings, Time & Space Complexity',
        Tue: 'Arrays, Strings, Time & Space Complexity',
        Wed: 'Arrays, Strings, Time & Space Complexity',
        Thu: 'Arrays, Strings, Time & Space Complexity',
        Fri: 'Arrays, Strings, Time & Space Complexity',
        Sat: 'Arrays, Strings, Time & Space Complexity',
        summary: 'Arrays, Strings, Time & Space Complexity'
      },
      {
        Mon: 'Hash Map', Tue: 'Hash Map',
        Wed: 'Stack', Thu: 'Stack', Fri: 'Stack', Sat: 'Stack',
        summary: 'Hash Map & Stack'
      },
      {
        Mon: 'Queue', Tue: 'Queue',
        Wed: 'Linked List', Thu: 'Linked List', Fri: 'Linked List',
        Sat: 'Trees',
        summary: 'Queue, Linked List & Trees'
      },
      {
        Mon: 'Trees', Tue: 'Trees', Wed: 'Trees', Thu: 'Trees',
        Fri: 'Trie', Sat: 'Trie',
        summary: 'Trees & Trie'
      },
      {
        Mon: 'Sorting', Tue: 'Sorting', Wed: 'Sorting', Thu: 'Sorting',
        Fri: 'Recursion', Sat: 'Recursion',
        summary: 'Sorting & Recursion'
      },
      {
        Mon: 'Recursion', Tue: 'Recursion', Wed: 'Recursion',
        Thu: 'Heap', Fri: 'Heap', Sat: 'Heap',
        summary: 'Recursion & Heap'
      },
      {
        Mon: 'Graphs', Tue: 'Graphs', Wed: 'Graphs', Thu: 'Graphs', Fri: 'Graphs', Sat: 'Graphs',
        summary: 'Graphs'
      },
      {
        Mon: 'Graphs', Tue: 'Graphs',
        Wed: 'Bit Manipulation', Thu: 'Bit Manipulation',
        Fri: 'Range Structures', Sat: 'Range Structures',
        summary: 'Graphs, Bit Manipulation & Range Structures'
      }
    ];

    function getWeekNum(date) {
      return Math.min(Math.floor((date - START) / (7*864e5)), 7);
    }

    function buildTasks(date) {
      const dShort = DAY_SHORT[date.getDay()];
      const wn     = getWeekNum(date);           // 0-indexed
      const wd     = wn + 1;                     // 1-indexed display
      const isRest = REST_DAYS.includes(dShort); // Sun is REST for fitness
      const isSun  = dShort === 'Sun';
      const isOdd  = wd % 2 === 1;
      const isBi   = isSun && [2,4,6,8].includes(wd);
      const wt     = WEEK_SUBJECT_TOPICS[Math.min(wn, 7)];
      const rot    = WEEKLY_ROTATION[dShort];

      // ── HAIR (UNCHANGED) ─────────────────────────────────────────
      const hair = [];
      if(dShort==='Mon') hair.push({t:'Hot Oil Treatment — Warm coconut oil + curry leaves. Apply all over, focus front damaged section. Leave 2 hours.'});
      if(dShort==='Tue') hair.push({t:'HEAD BATH #1 — Dilute shampoo in mug, wash gently. Apply Vatika conditioner on lengths only. Rinse with COLD water.'});
      if(dShort==='Wed') hair.push({t:'Light oil — Small amount coconut oil on ends only before sleep.'});
      if(dShort==='Thu') hair.push({t:'Hot Oil Treatment (Overnight) — Same as Monday. Apply before sleep. Leave overnight.'});
      if(dShort==='Fri') hair.push({t:'HEAD BATH #2 + Rice Water Rinse — Shampoo gently → Pour rice water, massage 5 min, leave 10 min, cold rinse. NO conditioner today.'});
      if(dShort==='Sat') hair.push({t:'Light oil — Small amount coconut oil on ends only before sleep.'});
      if(isSun) {
        if(isOdd) hair.push({t:'🥚 PROTEIN MASK — Mix 1 egg + 2 tbsp coconut oil + 1 tbsp curd. Apply, cover with polythene bag, leave 45 min, rinse COLD water, then shampoo.'});
        else      hair.push({t:'🍌 MOISTURE MASK — Mash ½ ripe banana smooth + 2 tbsp coconut oil + 1 tsp honey. Apply, cover, leave 1 hour, rinse lukewarm, then shampoo.'});
      }
      hair.push({t:'Night hair care — Apply tiny amount coconut oil on ends. Sleep on cotton pillow, hair loosely tied or open.'});

      // ── FITNESS (UNCHANGED) ──────────────────────────────────────
      const fitness = [];
      fitness.push({t:'Wake up. Drink pre-jog juice: Carrot+Beetroot+Lemon+Ginger+Black salt. Drink 20-25 min before jog.'});
      fitness.push({t:'Morning jog (Wk1-2: 2km walk+1km jog | Wk3-4: 1km+2.5km | Wk5-6: 4km | Wk7-8: 5km)'});
      fitness.push({t:'Immediately eat 1 banana after jog. Stops muscle breakdown before tuition.'});
      if(!isRest){
        fitness.push({t:'Evening workout session. Start with 3-min warm up, then your day\'s exercises, end with 2-min cool down.'});
      } else {
        fitness.push({t:'REST DAY — No evening workout. Light walk or stretch only. Muscles grow on rest days.'});
      }
      fitness.push({t:'Post-workout meal: 2 boiled eggs + water OR 1 glass milk + jaggery OR handful peanuts.'});
      fitness.push({t:'SLEEP. 7-8 hours mandatory. Fat burns and brain consolidates learning during sleep.'});
      if(!isRest){
        const workouts={
          Mon:'Push-Ups 3×15-25 | Wide Push-Ups 3×12-15 | Decline Push-Ups 2×10-12 | Plank 2×1min | Mountain Climbers 3×40 | Crunches 3×25',
          Tue:'Normal Squats 3×20 | Jumping Squats 3×15 | Calf Raises 3×30 | Leg Raises 3×25 | Bicycle Crunches 2×30 | Plank 1×1min',
          Thu:'Push-Ups 4×20-25 | Wide Push-Ups 3×15 | Diamond Push-Ups 2×10 | Arm Circles 3×30s | Shoulder Shrugs 3×20 | Mountain Climbers 2×40',
          Fri:'Crunches 4×25 | Leg Raises 4×25 | Bicycle Crunches 3×30 | Mountain Climbers 3×40 | Plank 3×1min | Jumping Jacks 2×45s',
          Sat:'Jumping Squats 4×15 | Normal Squats 3×20 | High Knees 3×45s | Calf Raises 3×30 | Burpees 3×10 | Plank 1×1min'
        };
        if(workouts[dShort]) fitness.push({t:`Today's exercises: ${workouts[dShort]}`});
      }

      // ── FOOD (UNCHANGED) ─────────────────────────────────────────
      const food = [];
      food.push({t:'Post-jog proper meal: Idli (4-5) + coconut chutney + 2 boiled eggs OR Egg Dosa + chutney + 2 eggs. ❌ No sambar.'});
      food.push({t:'Mid-morning snack: 1 banana OR handful peanuts OR 1 glass milk.'});
      food.push({t:'Lunch: Mom\'s food — eat 50% less rice, more daal + sabzi. 1 bowl curd after lunch.'});
      food.push({t:'Drink 1 glass warm jeera water. Boosts metabolism, burns belly fat.'});
      food.push({t:'Pre-workout: 1 banana + water or banana milkshake. Eat 30 min before workout.'});
      food.push({t:'Dinner: Mom\'s food — more daal/sabzi, less rice. No eating after 9:30 PM.'});
      food.push({t:'Soak 1 tsp methi seeds overnight in water glass. Drink soaked water first thing tomorrow morning.',time:'Night'});

      // ── TECH (REDESIGNED: COMPULSORY + 1 SUBJECT PER DAY) ──────────────────
      const tech = [];


      // 1. COMPULSORY: DSA
      if (isSun) {
        const dsaSummary = WEEK_DSA_DAILY[Math.min(wn, 7)].summary;
        tech.push({ t: `🔁 DSA REVISION — ${dsaSummary} — Revisit all week's topics. Solve 3-5 mixed problems.` });
      } else {
        const dsaDailyTopic = WEEK_DSA_DAILY[Math.min(wn, 7)][dShort];
        tech.push({ t: `🧩 DSA (Daily Topic) — ${dsaDailyTopic}` });
      }

      // 2. COMPULSORY: Aptitude & English
      const dailyAptSchedule = {
        // ── WEEK 1 ──────────────────────────────────────────────
        '2026-06-01': { topic: 'Quant: Numbers — Types, Properties, Divisibility Rules' },
        '2026-06-02': { topic: 'Verbal: Passage / Sentence Rearrangement — jumbled sentence ordering' },
        '2026-06-03': { topic: 'Logical: Series — Missing Numbers and Odd One Out patterns' },
        '2026-06-04': { topic: 'Quant: LCM and HCF — problems and shortcuts' },
        '2026-06-05': { topic: 'Verbal: Error Detection and Correction — grammar and sentence errors' },
        '2026-06-06': { topic: 'Logical: Data Sufficiency — is the given data enough to answer?' },
        '2026-06-07': { topic: 'SUNDAY REVISION — Week 1: Numbers, LCM/HCF | Passage Rearrangement, Error Detection | Series, Data Sufficiency. Solve 10 mixed problems. Read 1 English article.' },

        // ── WEEK 2 ──────────────────────────────────────────────
        '2026-06-08': { topic: 'Quant: Simplification and Approximation — BODMAS and fast calculation' },
        '2026-06-09': { topic: 'Verbal: Fill in the Blanks — articles, prepositions, conjunctions' },
        '2026-06-10': { topic: 'Logical: Alphanumeric Series — letter-number pattern problems' },
        '2026-06-11': { topic: 'Quant: Work and Wages — Time and Work problems' },
        '2026-06-12': { topic: 'Verbal: Comprehension Passages — reading, inference and tone' },
        '2026-06-13': { topic: 'Logical: Assumptions and Conclusions — statement-based reasoning' },
        '2026-06-14': { topic: 'SUNDAY REVISION — Week 2: Simplification, Work & Wages | Fill Blanks, Comprehension | Alphanumeric Series, Assumptions. Solve 10 mixed problems. Read 1 English article.' },

        // ── WEEK 3 ──────────────────────────────────────────────
        '2026-06-15': { topic: 'Quant: Pipes and Cisterns — time to fill/empty tank problems' },
        '2026-06-16': { topic: 'Verbal: Cloze Test — fill the blanks in a paragraph' },
        '2026-06-17': { topic: 'Logical: Courses of Action — best action for a given situation' },
        '2026-06-18': { topic: 'Quant: Time Speed Distance — formulas and word problems' },
        '2026-06-19': { topic: 'Verbal: Jumbled Words and Paragraphs — rearrange to make sense' },
        '2026-06-20': { topic: 'Logical: Puzzles — seating arrangement and floor-based puzzles' },
        '2026-06-21': { topic: 'SUNDAY REVISION — Week 3: Pipes, Time-Speed | Cloze Test, Jumbled Words | Courses of Action, Puzzles. Solve 10 mixed problems. Read 1 English article.' },

        // ── WEEK 4 ──────────────────────────────────────────────
        '2026-06-22': { topic: 'Quant: Trains — relative speed, crossing problems' },
        '2026-06-23': { topic: 'Verbal: Antonyms and Synonyms — vocabulary depth practice' },
        '2026-06-24': { topic: 'Logical: Blood Relations — family tree and coded relations' },
        '2026-06-25': { topic: 'Quant: Boats and Streams — upstream and downstream problems' },
        '2026-06-26': { topic: 'Verbal: Idioms and Phrases — meanings and usage in context' },
        '2026-06-27': { topic: 'Logical: Syllogism — Venn diagram method and all/some/no conclusions' },
        '2026-06-28': { topic: 'SUNDAY REVISION — Week 4: Trains, Boats & Streams | Antonyms, Idioms | Blood Relations, Syllogism. Solve 10 mixed problems. Read 1 English article.' },

        // ── WEEK 5 ──────────────────────────────────────────────
        '2026-06-29': { topic: 'Quant: Percentages — percentage change, successive, reverse' },
        '2026-06-30': { topic: 'Verbal: Vocabulary and Grammar — rules, common errors, tenses' },
        '2026-07-01': { topic: 'Logical: Cubes — painting, cutting and face identification' },
        '2026-07-02': { topic: 'Quant: Ratio Proportion and Partnership — sharing problems' },
        '2026-07-03': { topic: 'Verbal: One Word Substitution — single word for a phrase' },
        '2026-07-04': { topic: 'Logical: Calendars — finding day of week, odd days method' },
        '2026-07-05': { topic: 'SUNDAY REVISION — Week 5: Percentages, Ratio | Vocabulary, One Word Sub | Cubes, Calendars. Solve 10 mixed problems. Read 1 English article.' },

        // ── WEEK 6 ──────────────────────────────────────────────
        '2026-07-06': { topic: 'Quant: Mixtures and Alligation — weighted average and mixing problems' },
        '2026-07-07': { topic: 'Verbal: Vocabulary Building — root words, prefixes, suffixes, word families' },
        '2026-07-08': { topic: 'Logical: Reasoning Analogy — word pairs, number pairs, figure analogy' },
        '2026-07-09': { topic: 'Quant: Algebra — linear equations, quadratic, inequalities' },
        '2026-07-10': { topic: 'Verbal: Full Verbal Revision — Passage, Error Detection, Fill Blanks, Comprehension' },
        '2026-07-11': { topic: 'Logical: Clocks — angle between hands, time problems' },
        '2026-07-12': { topic: 'SUNDAY REVISION — Week 6: Mixtures, Algebra | Vocabulary Building, Verbal Revision | Reasoning Analogy, Clocks. Solve 10 mixed problems. Read 1 English article.' },

        // ── WEEK 7 ──────────────────────────────────────────────
        '2026-07-13': { topic: 'Quant: Average — mean, weighted average, combined average' },
        '2026-07-14': { topic: 'Verbal: Full Verbal Revision — Cloze Test, Jumbled Words, Antonyms, Idioms' },
        '2026-07-15': { topic: 'Logical: Dices — opposite faces, rotation and orientation rules' },
        '2026-07-16': { topic: 'Quant: Age Problems — present-past-future age equations' },
        '2026-07-17': { topic: 'Verbal: Full Verbal Revision — One Word Sub, Vocabulary, Grammar rules' },
        '2026-07-18': { topic: 'Logical: Deductive Reasoning — drawing valid conclusions from premises' },
        '2026-07-19': { topic: 'SUNDAY REVISION — Week 7: Average, Age | All Verbal Revision | Dices, Deductive Reasoning. Solve 10 mixed problems. Read 1 English article.' },

        // ── WEEK 8 ──────────────────────────────────────────────
        '2026-07-20': { topic: 'Quant: Profit and Loss — SP, CP, discount, marked price problems' },
        '2026-07-21': { topic: 'Verbal: Full Mixed Mock — all verbal topics timed (30 min)' },
        '2026-07-22': { topic: 'Logical: Statement Analysis — evaluate truth, false, uncertain' },
        '2026-07-23': { topic: 'Quant: Simple Interest and Compound Interest — formula and applications' },
        '2026-07-24': { topic: 'Verbal: Full Mixed Mock — second timed session, focus on weak areas' },
        '2026-07-25': { topic: 'Logical: Full Logical Mock — all logical topics mixed, timed (30 min)' },
        '2026-07-26': { topic: 'FINAL SUNDAY — Take 2 full-length aptitude mock tests under timed exam conditions. Analyze results. Revisit all weak topics. Quick review of all key formulas and strategies.' },
      };

      const todayDs = dateStr(date);
      const aptTopicForToday = dailyAptSchedule[todayDs]
        ? dailyAptSchedule[todayDs].topic
        : 'Aptitude Practice — solve 10 mixed problems from any previous topic';

      const aptTopicMap = {
        Mon: aptTopicForToday,
        Tue: aptTopicForToday,
        Wed: aptTopicForToday,
        Thu: aptTopicForToday,
        Fri: aptTopicForToday,
        Sat: aptTopicForToday,
        Sun: aptTopicForToday,
      };

      tech.push({ t: `🧠 Aptitude — ${aptTopicForToday} | English: Read 1 article from The Hindu or a Tech Blog` });

      // 3. COMPULSORY: Coding Platform
      if (dShort === 'Mon' || dShort === 'Thu') {
        tech.push({ t: `💻 HackerRank Coding — Practice 1-2 problems on HackerRank.` });
      } else if (dShort === 'Tue' || dShort === 'Fri') {
        tech.push({ t: `💻 HackerEarth Coding — Practice 1-2 problems on HackerEarth.` });
      } else if (dShort === 'Wed' || dShort === 'Sat') {
        tech.push({ t: `💻 CodeChef Coding — Practice 1-2 problems on CodeChef.` });
      } else if (dShort === 'Sun') {
        tech.push({ t: `🔁 Coding Platforms — Review all solutions & revise weak patterns.` });
      }

      // 4. DEEP FOCUS: The 7 Subjects Spread Evenly (1 per day)
      tech.push({ t: `📚 ${rot.subject} (Deep Focus) — Week ${wd}: ${wt[rot.key]}` });

      if (isBi) {
        tech.push({ t: `⭐ BIWEEKLY UPDATE — Full 1-hour session: Resume + Portfolio + GitHub cleanup.` });
      }

      return { hair, fitness, food, tech };
    }

    let todoState = {};
    async function loadTodoState(){
      try{
        const result = await window.storage.get('mpt_todo', true);
        todoState = (result && result.value) ? JSON.parse(result.value) : {};
        if (!todoState || typeof todoState !== 'object') {
          todoState = {};
        }
      }catch(e){ todoState={}; }
    }
    async function saveTodoState(){
      try{
        await window.storage.set('mpt_todo', JSON.stringify(todoState), true);
      }catch(e){ console.error('Failed to save todo state:', e); }
    }
    function todoKey(ds,cat,idx){ return `${ds}__${cat}__${idx}`; }

    let activeTodoCat   = 'all';
    let activeTodoMonth = 1;
    let selectedDayDs   = null;
    let openTodoDays    = new Set();


    function parseTime(timeStr) {
      if (!timeStr) return 9999;
      if (timeStr.includes('5:45')) return 545;
      if (timeStr.includes('6:00')) return 600;
      if (timeStr.includes('Morning')) return 700;
      if (timeStr.includes('Afternoon')) return 1300;
      if (timeStr.includes('Evening')) return 1800;
      if (timeStr.includes('Night')) return 2100;
      
      const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
      if (match) {
        let h = parseInt(match[1]);
        let m = parseInt(match[2]);
        const ampm = match[3].toUpperCase();
        if (ampm === 'PM' && h < 12) h += 12;
        if (ampm === 'AM' && h === 12) h = 0;
        return h * 100 + m;
      }
      return 9999;
    }

    function formatTaskBody(task) {
      const tText = task.t;
      
      // 1. If it's a coding task (HackerRank, HackerEarth, CodeChef, or general Coding Platforms)
      if (tText.includes('Coding') && (tText.includes('HackerRank') || tText.includes('HackerEarth') || tText.includes('CodeChef') || tText.includes('Platforms'))) {
        let platformName = 'Coding Platforms';
        let platformIcon = 'fas fa-laptop-code';
        let platformColor = '#00d2ff'; // default tech color
        
        if (tText.includes('HackerRank')) {
          platformName = 'HackerRank';
          platformIcon = 'fas fa-code';
        } else if (tText.includes('HackerEarth')) {
          platformName = 'HackerEarth';
          platformIcon = 'fas fa-terminal';
        } else if (tText.includes('CodeChef')) {
          platformName = 'CodeChef';
          platformIcon = 'fas fa-trophy';
        } else if (tText.includes('Platforms')) {
          platformName = 'Coding Platforms';
          platformIcon = 'fas fa-sync-alt';
        }

        const cleanText = tText.replace(/💻\s*/, '').replace(/🔁\s*/, '');
        
        return `
          <div class="task-card-wrapper coding-task">
            <div class="task-card-header"><i class="${platformIcon} header-icon" style="color: ${platformColor}"></i> ${platformName}</div>
            <div class="inner-cards-container">
              <div class="inner-card-detail" style="border-left: 3px solid ${platformColor}; background: linear-gradient(90deg, rgba(255,255,255,0.01), transparent);">${cleanText}</div>
            </div>
          </div>
        `;
      }
      
      // 2. DSA Task
      if (tText.includes('DSA')) {
        let title = '🧩 Data Structures & Algorithms';
        let subtitle = '';
        let details = '';
        
        if (tText.includes('DSA (Daily Topic)')) {
          title = '🧩 DSA Daily Study';
          const parts = tText.split('—');
          if (parts.length > 1) {
            const subParts = parts[1].split(':');
            subtitle = subParts[0].trim(); // "Week X"
            details = subParts.slice(1).join(':').trim(); // "[Topics]"
          } else {
            details = tText;
          }
        } else if (tText.includes('DSA REVISION')) {
          title = '🔁 DSA Weekly Revision';
          const parts = tText.split('—');
          if (parts.length > 2) {
            subtitle = parts[1].trim(); // topics
            details = parts.slice(2).join('—').trim();
          } else if (parts.length > 1) {
            details = parts[1].trim();
          } else {
            details = tText;
          }
        } else {
          details = tText;
        }
        
        return `
          <div class="task-card-wrapper dsa-task">
            <div class="task-card-header">${title}</div>
            <div class="inner-cards-container">
              ${subtitle ? `<div class="inner-card-badge">${subtitle}</div>` : ''}
              <div class="inner-card-detail">${details}</div>
            </div>
          </div>
        `;
      }
      
      // 3. Aptitude & English Task
      if (tText.includes('Aptitude')) {
        const mainParts = tText.split('|');
        let aptPart = mainParts[0] || '';
        let engPart = mainParts[1] || '';
        
        aptPart = aptPart.replace(/🧠\s*Aptitude\s*—\s*/, '').trim();
        engPart = engPart.replace(/English:\s*/, '').trim();
        
        return `
          <div class="task-card-wrapper aptitude-task">
            <div class="task-card-header"><i class="fas fa-brain header-icon"></i> Aptitude & English</div>
            <div class="inner-cards-container double-grid">
              <div class="inner-sub-card apt-sub">
                <div class="sub-card-label">🧠 Quantitative & Logical</div>
                <div class="sub-card-content">${aptPart}</div>
              </div>
              ${engPart ? `
              <div class="inner-sub-card eng-sub">
                <div class="sub-card-label">📖 English Language</div>
                <div class="sub-card-content">${engPart}</div>
              </div>` : ''}
            </div>
          </div>
        `;
      }
      
      // 4. Deep Focus Subject Task
      if (tText.includes('(Deep Focus)')) {
        let title = '📚 Deep Focus Study';
        let subtitle = '';
        let details = '';
        
        const parts = tText.split('—');
        if (parts.length > 1) {
          title = parts[0].trim();
          const subParts = parts[1].split(':');
          subtitle = subParts[0].trim(); // "Week X"
          details = subParts.slice(1).join(':').trim(); // "[Topics]"
        } else {
          details = tText;
        }
        
        return `
          <div class="task-card-wrapper deep-focus-task">
            <div class="task-card-header">${title}</div>
            <div class="inner-cards-container">
              ${subtitle ? `<div class="inner-card-badge">${subtitle}</div>` : ''}
              <div class="inner-card-detail">${details}</div>
            </div>
          </div>
        `;
      }

      // 5. Biweekly Update Task
      if (tText.includes('BIWEEKLY UPDATE')) {
        const parts = tText.split('—');
        const details = parts.slice(1).join('—').trim();
        return `
          <div class="task-card-wrapper biweekly-task">
            <div class="task-card-header">⭐ BIWEEKLY UPDATE</div>
            <div class="inner-cards-container">
              <div class="inner-card-detail">${details}</div>
            </div>
          </div>
        `;
      }
      
      return `
        <div class="task-card-wrapper generic-task">
          <div class="inner-card-detail">${tText}</div>
        </div>
      `;
    }

    function dateStr(d){ return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
    function addDays(d,n){ const r=new Date(d); r.setDate(r.getDate()+n); return r; }
    function getDayLabel(date){ return `${date.getDate()} ${MONTH_NAMES[date.getMonth()]}`; }

    function tasksDoneForDay(ds){
      const d = new Date(ds);
      const cats = buildTasks(d);
      let done=0,total=0;
      cats.tech.forEach((t,i)=>{
        total++;
        if (t.problemId) {
          if (checked[t.problemId]) done++;
        } else {
          if (todoState[todoKey(ds,'tech',i)]) done++;
        }
      });
      return {done,total};
    }

    function calcStreak(){
      let s=0, d=new Date(TODAY);
      while(d>=START){
        const ds=dateStr(d);
        const {done,total}=tasksDoneForDay(ds);
        if(total>0 && done===total){ s++; d=addDays(d,-1); }
        else break;
      }
      return s;
    }

    function updateGlobalStats(){
      let done=0,total=0;
      let d=new Date(START);
      while(d<=END){
        const r=tasksDoneForDay(dateStr(d));
        done+=r.done; total+=r.total;
        d=addDays(d,1);
      }
      const gd = document.getElementById('g-done');
      const gt = document.getElementById('g-total');
      const gp = document.getElementById('g-pct');
      const gs = document.getElementById('g-streak');
      if(gd) gd.textContent=done;
      if(gt) gt.textContent=total;
      if(gp) gp.textContent=total?Math.round(done/total*100):0;
      if(gs) gs.textContent=calcStreak();
    }

    function buildHeatmap(){
      const hl=document.getElementById('hm-labels');
      if(hl) hl.innerHTML=DAY_SHORT.map(d=>`<div class="hm-day-label">${d}</div>`).join('');
      const grid=document.getElementById('heatmap-grid');
      if(!grid) return;
      grid.innerHTML='';
      const start= activeTodoMonth===1 ? new Date(2026,5,1) : new Date(2026,5,29);
      const end  = activeTodoMonth===1 ? new Date(2026,5,28) : new Date(2026,6,26);
      const pad=start.getDay();
      for(let i=0;i<pad;i++){ const e=document.createElement('div'); grid.appendChild(e); }
      let d=new Date(start);
      while(d<=end){
        const ds=dateStr(d);
        const {done,total}=tasksDoneForDay(ds);
        const isRest=REST_DAYS.includes(DAY_SHORT[d.getDay()]);
        const isToday=d.getTime()===TODAY.getTime();
        const cell=document.createElement('div');
        cell.className='hm-cell'+(isToday?' today-cell':'')+(selectedDayDs===ds?' selected-cell':'')+(isRest?' rest-cell':done===total&&total>0?' done':done>0?' partial':'');
        cell.textContent=d.getDate();
        cell.title=`${DAY_FULL[d.getDay()]} ${getDayLabel(d)} — ${done}/${total} done`;
        cell.onclick=(()=>{const _ds=ds,_d=new Date(d); return ()=>{ jumpToDay(_ds,_d); };})();
        grid.appendChild(cell);
        d=addDays(d,1);
      }
    }

    function jumpToDay(ds,date){
      selectedTasks.clear(); // Clear selections when jumping
      updateActionBar();
      const m = date <= new Date(2026,5,28) ? 1 : 2;
      activeTodoMonth=m;
      selectedDayDs = ds;
      document.querySelectorAll('.month-pill').forEach((p,i)=>p.classList.toggle('active',i+1===m));
      renderMonthBody();
      buildHeatmap();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function setCat(cat,el){
      activeTodoCat=cat;
      document.querySelectorAll('.cat-tab').forEach(t=>t.classList.remove('active'));
      el.classList.add('active');
      renderMonthBody();
    }

    function clearSelection() {
      selectedDayDs = null;
      renderMonthBody();
      buildHeatmap();
    }

    function switchMonth(m,el){
      activeTodoMonth=m;
      selectedDayDs = null; // Clear day view when switching month
      document.querySelectorAll('.month-pill').forEach(p=>p.classList.remove('active'));
      el.classList.add('active');
      renderMonthBody();
      buildHeatmap();
    }

    let selectedTasks = new Set(); // keys like ds__cat__idx

    function updateActionBar(){
      const bar = document.getElementById('todo-action-bar');
      if(!bar) return;
      const cnt = selectedTasks.size;
      // Show action bar as soon as a day is selected, regardless of task count
      if(!selectedDayDs){
        bar.classList.add('hidden');
      } else {
        const {done, total} = tasksDoneForDay(selectedDayDs);
        if(total > 0 && done === total){
          bar.classList.add('hidden');
        } else {
          bar.classList.remove('hidden');
          const countEl = bar.querySelector('.action-bar-count');
          if(countEl) countEl.innerHTML = `<span>${cnt}</span> task${cnt===1?'':'s'} selected`;
          
          const btnReset = bar.querySelector('.btn-reset');
          const btnConfirm = bar.querySelector('.btn-confirm');
          if(btnReset) btnReset.style.display = '';
          if(btnConfirm) btnConfirm.style.display = '';
        }
      }
    }

    function renderMonthBody(){
      const body=document.getElementById('month-body');
      if(!body) return;
      body.innerHTML='';

      if(!selectedDayDs) {
        // EMPTY INITIAL STATE
        body.innerHTML = `
          <div style="text-align:center; padding: 60px 20px; color:rgba(255,255,255,0.2); font-weight:800; border: 1px dashed rgba(255,255,255,0.08); border-radius: 20px; margin-top: 10px;">
            <i class="fas fa-calendar-day" style="font-size:32px; margin-bottom:15px; opacity:0.3;"></i><br>
            SELECT A DAY IN THE HEATMAP<br>TO VIEW TASKS
          </div>`;
        updateGlobalStats();
        buildHeatmap();
        return;
      }

      // Single Day View (Tech Only)
      const date = new Date(selectedDayDs);
      const cats = buildTasks(date);
      const ds = selectedDayDs;
      const dFull = DAY_FULL[date.getDay()];
      
      const header = document.createElement('div');
      header.className = 'day-detail-header';
      header.innerHTML = `
        <div class="day-detail-title">${dFull}, ${getDayLabel(date)}</div>
        <button class="btn-back" onclick="clearSelection()"><i class="fas fa-arrow-left"></i> Back to Month</button>
      `;
      body.appendChild(header);

      // Tech tasks only
      let techTasks = [];
      const config = { tech: { label: 'TECH', class: 'cat-tech' } };

      cats.tech.forEach((t, i) => {
        techTasks.push({ ...t, cat: 'tech', idx: i, meta: config.tech });
      });

      techTasks.sort((a, b) => parseTime(a.time) - parseTime(b.time));

      const renderGroup = (title, tasks, icon, color) => {
        if (tasks.length === 0) return null;
        
        const groupWrap = document.createElement('div');
        groupWrap.style.marginBottom = '35px';
        
        if (title) {
          const groupTitle = document.createElement('div');
          groupTitle.innerHTML = `<i class="${icon}"></i> ${title}`;
          groupTitle.style.fontSize = '18px';
          groupTitle.style.fontWeight = '900';
          groupTitle.style.color = color;
          groupTitle.style.marginBottom = '15px';
          groupTitle.style.textTransform = 'uppercase';
          groupTitle.style.letterSpacing = '1px';
          groupTitle.style.display = 'flex';
          groupTitle.style.alignItems = 'center';
          groupTitle.style.gap = '8px';
          groupTitle.style.paddingBottom = '8px';
          groupTitle.style.borderBottom = `2px solid rgba(255,255,255,0.05)`;
          groupWrap.appendChild(groupTitle);
        }

        const tl = document.createElement('div');
        tl.className = 'task-list';
        
        tasks.forEach(task => {
          const k = todoKey(ds, task.cat, task.idx);
          const isDone = !!todoState[k];
          const isSel = selectedTasks.has(k);
          const item = document.createElement('div');
          item.className = `task-item ${task.meta.class} ${isDone ? 'checked' : ''} ${isSel ? 'selected' : ''}`;
          
          const displayLabel = formatTaskBody(task);

          item.innerHTML = `
            <div class="check-box">${isDone ? '<i class="fas fa-check"></i>' : isSel ? '<i class="fas fa-check-square"></i>' : ''}</div>
            <div class="task-body">
              <div class="task-label">${displayLabel}</div>
            </div>
            <div class="cat-badge ${task.meta.class}">${task.meta.label}</div>
          `;
          item.onclick = (e) => {
            if (selectedTasks.has(k)) {
              selectedTasks.delete(k);
              item.classList.remove('selected');
              item.querySelector('.check-box').innerHTML = isDone ? '<i class="fas fa-check"></i>' : '';
            } else {
              selectedTasks.add(k);
              item.classList.add('selected');
              item.querySelector('.check-box').innerHTML = '<i class="fas fa-check-square"></i>';
            }
            updateActionBar();
          };
          tl.appendChild(item);
        });
        
        groupWrap.appendChild(tl);
        return groupWrap;
      };

      const techEl = renderGroup('', techTasks, '', '');
      if (techEl) {
        body.appendChild(techEl);
      } else {
        const noTask = document.createElement('div');
        noTask.innerHTML = '<div style="text-align:center;padding:40px;color:rgba(255,255,255,0.3);font-weight:800;">No tech tasks today.</div>';
        body.appendChild(noTask);
      }
      updateGlobalStats();
      buildHeatmap();
      updateActionBar();
    }

    function buildDayRow(date){
      const ds     = dateStr(date);
      const dShort = DAY_SHORT[date.getDay()];
      const isRest = REST_DAYS.includes(dShort);
      const isToday= date.getTime()===TODAY.getTime();
      const {done,total} = tasksDoneForDay(ds);
      const pct = total?Math.round(done/total*100):0;
      let ringCls='status-ring', ringIcon='';
      if(pct===100){ ringCls+=' done-ring'; ringIcon='<i class="fas fa-check"></i>'; }
      else if(pct>0){ ringCls+=' partial-ring'; ringIcon=`<span style="font-size:10px;font-weight:900;">${pct}%</span>`; }
      else if(isRest){ ringCls+=' rest-ring'; ringIcon='<i class="fas fa-moon"></i>'; }
      let rowCls='day-row'+(isToday?' is-today':'')+(pct===100?' is-done':'')+(isRest?' is-rest':'');
      let nameColor=isToday?'var(--primary-todo)':isRest?'var(--rest-todo)':'#fff';
      const cats={tech:'var(--tech-todo)'};
      const dots=Object.entries(cats).map(([c,col])=>{
        const cat=buildTasks(date);
        const cDone=cat[c].filter((_,i)=>todoState[todoKey(ds,c,i)]).length;
        const cTotal=cat[c].length;
        const isDone=cTotal>0&&cDone===cTotal;
        return `<div class="mcd${isDone?' done-mcd':''}" style="background:${col}" title="${c}: ${cDone}/${cTotal}"></div>`;
      }).join('');
      const isOpen=openTodoDays.has(ds)||isToday;
      const row=document.createElement('div');
      row.className=rowCls;
      row.id=`day-${ds}`;
      row.innerHTML=`
        <div class="day-trigger${isOpen?' open':''}" id="dt-${ds}" onclick="toggleDayRow('${ds}',this)">
          <div class="${ringCls}" id="ring-${ds}">${ringIcon}</div>
          <div class="day-meta">
            <div class="day-name-row">
              <div class="day-fullname" style="color:${nameColor}">${DAY_FULL[date.getDay()]}</div>
              ${isToday?'<div class="today-badge">TODAY</div>':''}
              ${isRest?'<div class="rest-badge">REST</div>':''}
            </div>
            <div class="day-date-str">${date.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</div>
          </div>
          <div class="day-right">
            <div class="mini-cat-dots">${dots}</div>
            <div class="day-count"><span>${done}</span>/${total}</div>
            <i class="fas fa-chevron-down chevron" id="chv-${ds}"></i>
          </div>
        </div>
        <div class="task-panel${isOpen?' open':''}" id="tp-${ds}"></div>`;
      if(isOpen){ fillPanel(ds, date, row.querySelector(`#tp-${ds}`)); }
      return row;
    }

    function toggleDayRow(ds,trigger){
      const panel=document.getElementById(`tp-${ds}`);
      const triggerEl = document.getElementById(`dt-${ds}`);
      if(!panel) return;
      const isOpen=panel.classList.contains('open');
      if(isOpen){
        panel.classList.remove('open');
        if(triggerEl) triggerEl.classList.remove('open');
        openTodoDays.delete(ds);
      } else {
        panel.classList.add('open');
        if(triggerEl) triggerEl.classList.add('open');
        openTodoDays.add(ds);
        const date=new Date(ds);
        fillPanel(ds,date,panel);
      }
      buildHeatmap();
    }

    function openDayPanel(ds,force){
      const panel=document.getElementById(`tp-${ds}`);
      const trigger=document.getElementById(`dt-${ds}`);
      if(!panel) return;
      if(force||!panel.classList.contains('open')){
        panel.classList.add('open');
        if(trigger) trigger.classList.add('open');
        openTodoDays.add(ds);
        const date=new Date(ds);
        fillPanel(ds,date,panel);
        buildHeatmap();
      }
    }

    function fillPanel(ds,date,panel){
      panel.innerHTML='';
      const cats=buildTasks(date);
      const isRest=REST_DAYS.includes(DAY_SHORT[date.getDay()]);
      let total=0,done=0;
      cats.tech.forEach((t,i)=>{
        total++;
        if (t.problemId) {
          if (checked[t.problemId]) done++;
        } else {
          if (todoState[todoKey(ds,'tech',i)]) done++;
        }
      });
      const pct=total?Math.round(done/total*100):0;
      const pp=document.createElement('div');
      pp.className='panel-progress';
      pp.id=`pp-${ds}`;
      pp.innerHTML=`<span class="pp-label">Tech Progress</span><div class="pp-bar"><div class="pp-fill" style="width:${pct}%" id="ppf-${ds}"></div></div><span class="pp-pct" id="pppct-${ds}">${done}/${total} — ${pct}%</span>`;
      panel.appendChild(pp);
      
      const catConfig=[
        {id:'tech',  label:'💻 Tech Learning',color:'var(--tech-todo)',bg:'rgba(0,210,255,0.10)',   icon:'fas fa-laptop-code'},
      ];
      catConfig.forEach(({id,label,color,bg,icon})=>{
        const tasks=cats[id];
        if(!tasks.length) return;
        const cDone=tasks.filter((task,i)=>{
          if (task.problemId) {
            return !!checked[task.problemId];
          } else {
            return !!todoState[todoKey(ds,id,i)];
          }
        }).length;
        const cTotal=tasks.length;
        const sec=document.createElement('div');
        sec.className='cat-section';
        sec.id=`cs-${ds}-${id}`;
        sec.innerHTML=`
          <div class="cat-header">
            <div class="cat-icon" style="background:${bg};color:${color}"><i class="${icon}"></i></div>
            <div class="cat-title" style="color:${color}">${label}</div>
            <div class="cat-done-count" style="background:${bg};color:${color}" id="cdc-${ds}-${id}">${cDone}/${cTotal}</div>
          </div>
          <div class="task-list" id="tl-${ds}-${id}"></div>`;
        const tl=sec.querySelector(`#tl-${ds}-${id}`);
        tasks.forEach((task,i)=>{
          const k=todoKey(ds,id,i);
          const isDone = task.problemId ? !!checked[task.problemId] : !!todoState[k];
          const item=document.createElement('div');
          item.className='task-item cat-' + id + (isDone?' checked':'');
          item.id=`ti-${ds}-${id}-${i}`;
          
          const displayLabel = formatTaskBody(task);

          item.innerHTML=`
            <div class="check-box">${isDone?'<i class="fas fa-check"></i>':''}</div>
            <div class="task-body">
              <div class="task-label">${displayLabel}</div>
            </div>`;
          item.onclick=()=>toggleTask(ds,id,i,tasks.length,date);
          tl.appendChild(item);
        });
        panel.appendChild(sec);
      });
    }

    function confirmToggleTask(ds, cat, idx, date) {
      // single task quick-toggle (kept for compat)
      toggleTask(ds, cat, idx, 0, date);
      renderMonthBody();
    }

    function confirmBulk(){
      const count = selectedTasks.size;
      if(count === 0) {
        Swal.fire({ toast:true, position:'top-end', icon:'info', title:'Please select at least one task first.', showConfirmButton:false, timer:2000, background:'#0d0d1a', color:'#fff' });
        return;
      }
      Swal.fire({
        title: `Mark ${count} task${count>1?'s':''} as Done?`,
        text: 'This will register all selected tasks as completed.',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: '✅ Yes, Mark Done!',
        cancelButtonText: 'Cancel',
        background: '#0d0d1a',
        color: '#fff',
        confirmButtonColor: '#00ff87',
        cancelButtonColor: 'rgba(255,255,255,0.1)'
      }).then(async r => {
        if(r.isConfirmed){
          let updatedProblems = false;
          selectedTasks.forEach(k => {
            todoState[k] = true;
            const parts = k.split('__');
            if (parts.length === 3) {
              const ds = parts[0];
              const cat = parts[1];
              const idx = parseInt(parts[2]);
              const d = new Date(ds);
              const cats = buildTasks(d);
              const task = cats[cat][idx];
              if (task && task.problemId) {
                checked[task.problemId] = true;
                updatedProblems = true;
              } else if (task && task.problems) {
                task.problems.forEach(p => {
                  checked[p.id] = true;
                });
                updatedProblems = true;
              }
            }
          });
          await saveTodoState();
          if (updatedProblems) {
            await saveCheckedState();
            updateScore();
            renderCodingPlatforms();
          }
          selectedTasks.clear();
          renderMonthBody();
          Swal.fire({ 
            toast:true, position:'top-end', icon:'success', 
            title:`${count} tasks marked complete!`, 
            showConfirmButton:false, timer:1500, 
            background:'#0d0d1a', color:'#fff' 
          });
        }
      });
    }

    function resetBulk(){
      const count = selectedTasks.size;
      if(count === 0) {
        Swal.fire({ toast:true, position:'top-end', icon:'info', title:'Please select at least one task first.', showConfirmButton:false, timer:2000, background:'#0d0d1a', color:'#fff' });
        return;
      }
      Swal.fire({
        title: `Reset ${count} task${count>1?'s':''}?`,
        text: 'This will mark all selected tasks as incomplete.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: '🔄 Yes, Reset',
        cancelButtonText: 'Cancel',
        background: '#0d0d1a',
        color: '#fff',
        confirmButtonColor: '#ff416c',
        cancelButtonColor: 'rgba(255,255,255,0.1)'
      }).then(async r => {
        if(r.isConfirmed){
          let updatedProblems = false;
          selectedTasks.forEach(k => {
            todoState[k] = false;
            const parts = k.split('__');
            if (parts.length === 3) {
              const ds = parts[0];
              const cat = parts[1];
              const idx = parseInt(parts[2]);
              const d = new Date(ds);
              const cats = buildTasks(d);
              const task = cats[cat][idx];
              if (task && task.problemId) {
                checked[task.problemId] = false;
                updatedProblems = true;
              } else if (task && task.problems) {
                task.problems.forEach(p => {
                  checked[p.id] = false;
                });
                updatedProblems = true;
              }
            }
          });
          await saveTodoState();
          if (updatedProblems) {
            await saveCheckedState();
            updateScore();
            renderCodingPlatforms();
          }
          selectedTasks.clear();
          renderMonthBody();
          Swal.fire({ 
            toast:true, position:'top-end', icon:'info', 
            title:`${count} tasks reset`, 
            showConfirmButton:false, timer:1500, 
            background:'#0d0d1a', color:'#fff' 
          });
        }
      });
    }

    async function toggleTask(ds,cat,idx,catLen,date){
      const k=todoKey(ds,cat,idx);
      const cats=buildTasks(date);
      const task = cats[cat][idx];
      let isDone;
      if (task.problemId) {
        checked[task.problemId] = !checked[task.problemId];
        await saveCheckedState();
        isDone = checked[task.problemId];
        todoState[k] = isDone;
        await saveTodoState();
        updateScore();
        renderCodingPlatforms();
      } else if (task.problems) {
        todoState[k] = !todoState[k];
        isDone = todoState[k];
        await saveTodoState();
        task.problems.forEach(p => {
          checked[p.id] = isDone;
        });
        await saveCheckedState();
        updateScore();
        renderCodingPlatforms();
      } else {
        todoState[k]=!todoState[k];
        await saveTodoState();
        isDone = todoState[k];
      }
      const item=document.getElementById(`ti-${ds}-${cat}-${idx}`);
      if(item){
        item.className = 'task-item' + (isDone ? ' checked' : '');
        item.querySelector('.check-box').innerHTML=isDone?'<i class="fas fa-check"></i>':'';
      }
      const cDone=cats[cat].filter((t2,i)=>{
        if (t2.problemId) return !!checked[t2.problemId];
        return !!todoState[todoKey(ds,cat,i)];
      }).length;
      const cdc=document.getElementById(`cdc-${ds}-${cat}`);
      if(cdc) cdc.textContent=`${cDone}/${cats[cat].length}`;
      let total=0,done=0;
      ['tech'].forEach(c=>{
        cats[c].forEach((t2,i2)=>{
          total++;
          if (t2.problemId) {
            if (checked[t2.problemId]) done++;
          } else {
            if (todoState[todoKey(ds,c,i2)]) done++;
          }
        });
      });
      const pct=total?Math.round(done/total*100):0;
      const ppf=document.getElementById(`ppf-${ds}`);
      const pppct=document.getElementById(`pppct-${ds}`);
      if(ppf) ppf.style.width=pct+'%';
      if(pppct) pppct.textContent=`${done}/${total} — ${pct}%`;
      const ring=document.getElementById(`ring-${ds}`);
      if(ring){
        const isRest=REST_DAYS.includes(DAY_SHORT[date.getDay()]);
        ring.className='status-ring'+(pct===100?' done-ring':pct>0?' partial-ring':isRest?' rest-ring':'');
        ring.innerHTML=pct===100?'<i class="fas fa-check"></i>':pct>0?`<span style="font-size:10px;font-weight:900;">${pct}%</span>`:isRest?'<i class="fas fa-moon"></i>':'';
      }
      const dayCount=document.querySelector(`#day-${ds} .day-count`);
      if(dayCount) dayCount.innerHTML=`<span>${done}</span>/${total}`;
      const miniDots=document.querySelector(`#day-${ds} .mini-cat-dots`);
      if(miniDots){
        const colors={tech:'var(--tech-todo)'};
        miniDots.innerHTML=Object.entries(colors).map(([c,col])=>{
          const cd=cats[c].filter((t2,i2)=>{
            if (t2.problemId) return !!checked[t2.problemId];
            return !!todoState[todoKey(ds,c,i2)];
          }).length;
          const ct=cats[c].length;
          return `<div class="mcd${ct>0&&cd===ct?' done-mcd':''}" style="background:${col}" title="${c}: ${cd}/${ct}"></div>`;
        }).join('');
      }
      const dayRow=document.getElementById(`day-${ds}`);
      if(dayRow) dayRow.classList.toggle('is-done',pct===100);
      updateGlobalStats();
      buildHeatmap();
    }

    async function initTracker() {
      await loadTodoState();
      // Auto-load today's date if within mission range
      if(TODAY >= START && TODAY <= END){
        const ds = dateStr(TODAY);
        const cutoff = new Date(2026, 5, 28); // June 28
        const m = TODAY <= cutoff ? 1 : 2;
        activeTodoMonth = m;
        document.querySelectorAll('.month-pill').forEach((p,i) => p.classList.toggle('active', i+1 === m));
        selectedDayDs = ds;
      }
      renderMonthBody();
      buildHeatmap();
      updateActionBar();
    }

    // ================= NOTEPAD LOGIC =================
    let notes = [];
    async function loadNotes() {
      try {
        const result = await window.storage.get('mpt_notes', true);
        notes = (result && result.value) ? JSON.parse(result.value) : [];
        if (!Array.isArray(notes)) {
          notes = [];
        }
      } catch(e) { notes = []; }
      renderNotes();
    }
    async function saveNotes() {
      try {
        await window.storage.set('mpt_notes', JSON.stringify(notes), true);
      } catch(e) { console.error('Failed to save notes:', e); }
      renderNotes();
    }
    async function saveNote() {
      const input = document.getElementById('notepad-input');
      const text = input.value.trim();
      const editId = document.getElementById('notepad-edit-id').value;
      if (!text) {
        Swal.fire({ toast:true, position:'top-end', icon:'error', title:'Cannot save empty note.', showConfirmButton:false, timer:2000, background:'#0d0d1a', color:'#fff' });
        return;
      }
      
      const now = new Date();
      const dateStr = now.toLocaleDateString('en-US', {month:'short', day:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit'});

      if (editId) {
        const idx = notes.findIndex(n => n.id === editId);
        if (idx !== -1) {
          notes[idx].text = text;
          notes[idx].date = dateStr;
        }
        document.getElementById('notepad-edit-id').value = '';
        Swal.fire({ toast:true, position:'top-end', icon:'success', title:'Note updated!', showConfirmButton:false, timer:1500, background:'#0d0d1a', color:'#fff' });
      } else {
        notes.unshift({ id: 'note_' + Date.now(), text: text, date: dateStr });
        Swal.fire({ toast:true, position:'top-end', icon:'success', title:'Note saved!', showConfirmButton:false, timer:1500, background:'#0d0d1a', color:'#fff' });
      }
      
      input.value = '';
      await saveNotes();
    }
    function editNote(id) {
      const note = notes.find(n => n.id === id);
      if (note) {
        document.getElementById('notepad-input').value = note.text;
        document.getElementById('notepad-edit-id').value = note.id;
        document.getElementById('notepad-input').focus();
        window.scrollTo({ top: document.getElementById('notepad').offsetTop - 100, behavior: 'smooth' });
      }
    }
    function deleteNote(id) {
      Swal.fire({
        title: 'Delete this note?',
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ff416c',
        cancelButtonColor: 'rgba(255,255,255,0.1)',
        confirmButtonText: 'Yes, delete it!',
        background: '#0d0d1a',
        color: '#fff'
      }).then((result) => {
        if (result.isConfirmed) {
          notes = notes.filter(n => n.id !== id);
          saveNotes();
          Swal.fire({ toast:true, position:'top-end', icon:'success', title:'Note deleted', showConfirmButton:false, timer:1500, background:'#0d0d1a', color:'#fff' });
        }
      });
    }
    function renderNotes() {
      const container = document.getElementById('notepad-entries');
      if (!container) return;
      if (notes.length === 0) {
        container.innerHTML = '<div style="text-align:center; padding: 40px; color:rgba(255,255,255,0.3); border: 1px dashed rgba(255,255,255,0.1); border-radius: 12px;">No notes yet. Start writing above!</div>';
        return;
      }
      container.innerHTML = notes.map(n => `
        <div class="gbox" style="position: relative; padding-top: 40px;">
          <div style="position: absolute; top: 15px; left: 15px; font-size: 11px; color: #f9d423; font-weight: 800; background: rgba(249,212,35,0.1); padding: 4px 10px; border-radius: 6px; border: 1px solid rgba(249,212,35,0.2);">
            <i class="fas fa-calendar-alt"></i> ${n.date}
          </div>
          <div style="position: absolute; top: 15px; right: 15px; display: flex; gap: 8px;">
            <button onclick="editNote('${n.id}')" style="background: rgba(0,210,255,0.1); border: 1px solid rgba(0,210,255,0.3); color: #00d2ff; width: 28px; height: 28px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s;" onmouseover="this.style.background='#00d2ff'; this.style.color='#000';" onmouseout="this.style.background='rgba(0,210,255,0.1)'; this.style.color='#00d2ff';"><i class="fas fa-edit"></i></button>
            <button onclick="deleteNote('${n.id}')" style="background: rgba(255,65,108,0.1); border: 1px solid rgba(255,65,108,0.3); color: #ff416c; width: 28px; height: 28px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s;" onmouseover="this.style.background='#ff416c'; this.style.color='#fff';" onmouseout="this.style.background='rgba(255,65,108,0.1)'; this.style.color='#ff416c';"><i class="fas fa-trash"></i></button>
          </div>
          <div style="font-size: 15px; color: #fff; white-space: pre-wrap; line-height: 1.6;">${n.text.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
        </div>
      `).join('');
    }

    window.addEventListener('beforeunload', () => {
      if (_savePending && _saveTimer) {
        clearTimeout(_saveTimer);
        const record = _remoteCache || {};
        if (typeof todoState !== 'undefined') record['mpt_todo'] = JSON.stringify(todoState);
        if (typeof notes !== 'undefined') record['mpt_notes'] = JSON.stringify(notes);
        navigator.sendBeacon(
          `https://api.jsonbin.io/v3/b/${JSONBIN_BIN_ID}`,
          new Blob([JSON.stringify(record)], { type: 'application/json' })
        );
      }
    });
  