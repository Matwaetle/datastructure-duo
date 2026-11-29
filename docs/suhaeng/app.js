/* 화면 전환(#/…), 편집기, 파이썬 채점(Pyodide 작업자), 모의 시험, 진행 저장(localStorage) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var app = $("#app"), PS = window.PROBLEMS, LS = window.LESSONS, KEY = "suhaeng-v1";
  var S = { quiz: {}, pass: {}, code: {}, peek: {}, mock: {}, run: null };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
  function el(html) { var d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; }

  /* ── 파이썬 ── */
  var PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";
  var worker = null, ready = null, graderSrc = null;
  function boot() {
    if (ready) return ready;
    ready = fetch("grader.py").then(function (r) { if (!r.ok) throw new Error("grader"); return r.text(); }).then(function (src) {
      graderSrc = src;
      var w = 'importScripts("' + PYODIDE + 'pyodide.js");var py;' +
        'onmessage=async function(e){var m=e.data;try{' +
        'if(m.type==="init"){py=await loadPyodide({indexURL:"' + PYODIDE + '"});py.runPython(m.src);postMessage({ready:1});return;}' +
        'var f=py.globals.get(m.type);' +
        'if(m.type==="grade")f(m.arg,function(s){postMessage({line:s});});else postMessage({out:f(m.arg)});' +
        '}catch(err){postMessage({error:String(err)});}};';
      worker = new Worker(URL.createObjectURL(new Blob([w], { type: "text/javascript" })));
      return new Promise(function (ok, no) {
        worker.onmessage = function () { ok(); };
        worker.onerror = no;
        worker.postMessage({ type: "init", src: graderSrc });
      });
    }).catch(function (e) { kill(); throw e; });
    return ready;
  }
  function kill() { if (worker) worker.terminate(); worker = null; ready = null; }
  var busy = false;
  // limit 초 동안 아무 응답이 없으면 실행을 멈춘다
  function call(type, arg, limit, onMsg) {
    return boot().then(function () {
      return new Promise(function (ok) {
        var t;
        function arm() { clearTimeout(t); t = setTimeout(function () { kill(); ok({ timeout: true }); }, limit * 1000); }
        worker.onmessage = function (e) {
          arm();
          var m = e.data.line ? JSON.parse(e.data.line) : e.data;
          if (onMsg) onMsg(m);
          if (m.done || m.fatal || m.error || m.out !== undefined) { clearTimeout(t); ok(m); }
        };
        arm();
        worker.postMessage({ type: type, arg: arg });
      });
    });
  }

  /* ── 편집기 ── */
  var VS = "https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.52.2/min/vs", monacoP = null;
  function loadMonaco() {
    return monacoP || (monacoP = new Promise(function (ok) {
      var s = document.createElement("script");
      s.src = VS + "/loader.min.js";
      s.onload = function () {
        window.require.config({ paths: { vs: VS } });
        window.MonacoEnvironment = { getWorkerUrl: function () {
          return "data:text/javascript;charset=utf-8," + encodeURIComponent("self.MonacoEnvironment={baseUrl:'" + VS.replace(/\/vs$/, "/") + "'};importScripts('" + VS + "/base/worker/workerMain.min.js');");
        } };
        window.require(["vs/editor/editor.main"], function () { ok(window.monaco); });
      };
      s.onerror = function () { ok(null); };
      document.head.appendChild(s);
    }));
  }
  var editors = [];
  function makeEditor(host, value, onChange, noPaste) {
    var ta = document.createElement("textarea");
    ta.value = value; ta.spellcheck = false; ta.setAttribute("aria-label", "코드 편집기");
    host.appendChild(ta);
    var api = { get: function () { return ta.value; }, set: function (v) { ta.value = v; onChange(v); } };
    ta.addEventListener("input", function () { onChange(ta.value); });
    ta.addEventListener("keydown", function (e) {
      if (e.key === "Tab") { e.preventDefault(); ta.setRangeText("    ", ta.selectionStart, ta.selectionEnd, "end"); onChange(ta.value); }
    });
    // 모의 시험에서는 바깥에서 가져온 글의 붙여넣기를 막는다(실제 시험 화면과 같게)
    if (noPaste) ["paste", "drop"].forEach(function (n) { host.addEventListener(n, function (e) { e.preventDefault(); e.stopPropagation(); }, true); });
    loadMonaco().then(function (m) {
      if (!m || !host.isConnected) return;
      var v = ta.value; ta.remove();
      var ed = m.editor.create(host, { value: v, language: "python", theme: "vs-dark", fontSize: 14, tabSize: 4, insertSpaces: true,
        detectIndentation: false, minimap: { enabled: false }, automaticLayout: true, scrollBeyondLastLine: false, contextmenu: !noPaste });
      ed.getModel().setEOL(m.editor.EndOfLineSequence.LF);
      ed.onDidChangeModelContent(function () { onChange(ed.getValue()); });
      api.get = function () { return ed.getValue(); };
      api.set = function (x) { ed.setValue(x); };
      editors.push(ed);
    });
    return api;
  }

  /* ── 화면 ── */
  function progress(r) { $('#bar').style.visibility = 'visible'; $('#bar i').style.width = r * 100 + '%'; }
  function probs(type) { return Object.keys(PS).map(function (k) { return PS[k]; }).filter(function (p) { return p.type === type; }); }
  var MOCKS = { a: ["t1b", "t2b", "t3b", "t4b", "t5b"], b: ["t1c", "t2c", "t3c", "t4c", "t5c"], c: ["t1a", "t2a", "t3a", "t4a", "t5a"] };
  var MOCK_NAME = { a: "모의 1 (연습 문제)", b: "모의 2 (변형)", c: "모의 3 (기출 유형)" };
  function quizDone(n) { return LS[n].quiz.every(function (_, i) { return S.quiz[n + "." + i]; }); }

  function home() {
    var nq = LS.filter(function (l) { return quizDone(l.n); }).length;
    var np = Object.keys(PS).filter(function (k) { return S.pass[k] === "clean"; }).length;
    var nm = Object.keys(MOCKS).filter(function (k) { return S.mock[k] && S.mock[k].full; }).length;
    var h = "<h1>수행평가 대비 코스</h1><p class='sub'>개념 → 확인 질문 → 기출 유형 → 연습 → 변형 → 90분 모의 순서로 푸세요. 진행 상황은 이 브라우저에만 저장돼요.</p>" +
      "<div class='card'><h3>끝내기 기준</h3><p>확인 질문 " + nq + " / " + LS.length + " · 풀이 안 보고 통과한 문제 " + np + " / " + Object.keys(PS).length + " · 만점 받은 모의 시험 " + nm + " / 3</p>" +
      "<p class='sub'>세 칸을 모두 채우면 이 코스가 다루는 유형은 준비가 끝난 거예요. 실제 문항과 최종 점수는 선생님이 정하므로 점수를 보장하지는 않아요.</p></div>";
    LS.forEach(function (l) {
      h += "<h2>" + (l.n ? "유형 " + l.n + " · " : "안내 · ") + l.title + "</h2><div class='items'>" +
        "<a class='item" + (quizDone(l.n) ? " done" : "") + "' href='#/lesson/" + l.n + "'>개념과 확인 질문</a>" +
        probs(l.n).map(function (p) { return "<a class='item" + (S.pass[p.id] === "clean" ? " done" : "") + "' href='#/p/" + p.id + "'>" + p.kind + ": " + p.title + "</a>"; }).join("") + "</div>";
    });
    h += "<h2>90분 모의 시험</h2><div class='items'>" + Object.keys(MOCKS).map(function (k) {
      return "<a class='item" + (S.mock[k] && S.mock[k].full ? " done" : "") + "' href='#/mock/" + k + "'>" + MOCK_NAME[k] + "</a>";
    }).join("") + "</div>";
    app.innerHTML = h;
  }

  // 개념 카드와 확인 질문을 한 화면에 하나씩 보여 준다
  function lesson(n) {
    var l = LS[n], screens = [];
    app.innerHTML = "";
    l.cards.forEach(function (c) { screens.push(el("<section class='screen'><span class='chip'>" + l.title + "</span><h1>" + c[0] + "</h1><div class='body'>" + c[1] + "</div></section>")); });
    l.quiz.forEach(function (q, i) {
      var box = el("<section class='screen'><span class='chip'>확인 질문 " + (i + 1) + " / " + l.quiz.length + "</span><h1></h1><div class='opts'></div><p class='fb' role='status'></p></section>");
      $("h1", box).textContent = q[0];
      q[1].forEach(function (t, j) {
        var b = document.createElement("button"); b.textContent = t;
        if (S.quiz[n + "." + i] && j === q[2]) b.className = "ok";
        b.onclick = function () {
          Array.prototype.forEach.call(b.parentNode.children, function (x) { x.className = ""; });
          var ok = j === q[2], fb = $(".fb", box);
          b.className = ok ? "ok" : "no";
          fb.className = "fb " + (ok ? "ok" : "no");
          fb.textContent = ok ? "정답이에요. " + q[3] : "다시 생각해 보세요. 앞의 개념 화면을 확인하세요.";
          if (ok) { S.quiz[n + "." + i] = 1; save(); }
        };
        $(".opts", box).appendChild(b);
      });
      screens.push(box);
    });
    var foot = el("<div class='foot'><div><button id='prev'>이전</button><button class='go' id='next'>계속</button></div></div>"), at = 0;
    screens.forEach(function (x) { app.appendChild(x); });
    app.appendChild(foot);
    var next = probs(n)[0];
    function show(i) {
      at = i;
      screens.forEach(function (x, k) { x.hidden = k !== i; });
      $("#prev").disabled = !i;
      $("#next").textContent = i === screens.length - 1 ? (next ? "문제 풀기" : "다음 유형") : "계속";
      progress((i + 1) / screens.length);
      window.scrollTo(0, 0);
    }
    $("#prev", foot).onclick = function () { show(at - 1); };
    $("#next", foot).onclick = function () { if (at < screens.length - 1) show(at + 1); else location.hash = next ? "#/p/" + next.id : "#/lesson/1"; };
    show(0);
  }

  // 채점 결과를 box 에 그리고, 모두 통과했는지 돌려준다
  function grade(p, code, box) {
    if (busy) return Promise.resolve(null);
    busy = true;
    box.innerHTML = "<div>파이썬을 준비하는 중이에요… 처음에는 10초쯤 걸려요.</div>";
    var cases = 0, passed = 0, total = 0, broken = 0, current = "", group = "";
    function line(cls, text) { box.appendChild(el("<div class='" + cls + "'></div>")).textContent = text; }
    return call("grade", JSON.stringify(Object.assign({}, p, { code: code })), 30, function (m) {
      if (m.rules) { box.innerHTML = ""; total = m.total; broken = m.rules.length; m.rules.forEach(function (r) { line("no", "요구사항 위반: " + r); }); }
      else if (m.start) { current = m.start; group = m.group; }
      else if (m.case) {
        cases++; if (m.ok) passed++;
        var t = (m.ok ? "통과" : "실패") + " [" + m.group + "] " + m.case + (m.time !== undefined ? " · " + m.time + "초" : "");
        if (m.slow) t += " — 답은 맞지만 너무 느려요(기준 " + m.limit + "초).";
        else if (m.err) t += " — " + m.err;
        else if (!m.ok) t += (m.args ? "\n입력: " + m.args : "") + "\n내 결과: " + m.got + "\n정답: " + m.want;
        line(m.ok ? "ok" : "no", t);
        box.lastChild.style.whiteSpace = "pre-wrap";
      }
    }).then(function (end) {
      busy = false;
      if (end.timeout) line("no", (current ? "[" + group + "] " + current + ": " : "") + "시간 초과예요. 반복 횟수를 줄이거나 끝나지 않는 반복문이 있는지 확인하세요.");
      if (end.fatal) { box.innerHTML = ""; line("no", "코드를 실행할 수 없어요. " + end.fatal + (end.line ? " (" + end.line + "번째 줄)" : "")); }
      if (end.error) line("no", "채점 중 오류: " + end.error);
      if (end.stdout) line("", "print 출력:\n" + end.stdout);
      var all = !!end.done && passed === total && !broken;
      if (total) line("sum " + (all ? "ok" : "no"), all ? "모두 통과했어요 (" + passed + "/" + total + ")" : "통과 " + passed + "/" + total + (broken ? " · 요구사항 위반 있음" : ""));
      return { all: all, passed: passed, total: total };
    }, function () {
      busy = false; box.innerHTML = ""; line("no", "파이썬을 불러오지 못했어요. 인터넷 연결을 확인한 뒤 다시 누르세요.");
      return null;
    });
  }

  function problem(id) {
    var p = PS[id];
    app.innerHTML = "<h1>" + p.title + "</h1><p class='sub'>유형 " + p.type + " · " + p.kind + (p.kind === "기출 유형" ? " (학습 자료의 설명을 바탕으로 다시 만든 문제예요)" : "") + "</p>" +
      "<section class='screen' id='read'><div class='card'>" + p.desc + "</div></section><section id='work' hidden><div class='editor'></div>" +
      "<div class='row'><button class='go' id='g'>✔ 채점</button><button id='reset'>처음 코드로</button><button id='sol'>풀이 보기</button></div><div class='result' id='res'></div>" +
      "<details class='card'><summary>직접 값을 넣어 실행해 보기</summary><textarea class='try' id='try' aria-label='실행할 코드' placeholder='예: print(" + p.report + "(...))'></textarea><div class='row'><button class='blue' id='run'>▶ 실행</button></div><pre id='out'>(출력)</pre></details><div id='solbox'></div><div class='row' id='nav'></div></section>" +
      "<div class='foot'><div><button id='prev' disabled>문제 보기</button><button class='go' id='next'>코드 작성</button></div></div>";
    function step(work) {
      $("#read").hidden = work; $("#work").hidden = !work;
      $("#prev").disabled = !work; $("#next").hidden = work;
      progress(work ? 1 : 0.5); window.scrollTo(0, 0);
    }
    $("#prev").onclick = function () { step(false); };
    $("#next").onclick = function () { step(true); };
    step(false);
    var ed = makeEditor($(".editor"), S.code[id] || window.starterOf(p), function (v) { S.code[id] = v; save(); });
    var res = $("#res");
    $("#g").onclick = function () {
      grade(p, ed.get(), res).then(function (r) {
        if (r && r.all) { if (S.pass[id] !== "clean") S.pass[id] = S.peek[id] ? "peek" : "clean"; save();
          if (S.pass[id] === "peek") res.appendChild(el("<div>풀이를 본 뒤의 통과는 기준에 넣지 않아요. 다음 날 [처음 코드로]를 누르고 다시 푸세요.</div>")); }
      });
    };
    // 풀이를 본 기록은 다시 처음부터 쓰면 지워진다
    $("#reset").onclick = function () { if (confirm("작성한 코드를 지우고 처음 코드로 돌아갈까요?")) { ed.set(window.starterOf(p)); delete S.peek[id]; save(); $("#solbox").innerHTML = ""; res.innerHTML = ""; } };
    $("#sol").onclick = function () {
      if (!confirm("풀이를 보면, 이번 통과는 ‘풀이 안 보고 통과’에 들어가지 않아요. 볼까요?")) return;
      S.peek[id] = 1; save();
      $("#solbox").innerHTML = "<h2>풀이</h2><pre>" + esc(p.sol) + "</pre>";
    };
    $("#run").onclick = function () {
      if (busy) return; busy = true;
      $("#out").textContent = "실행 중…";
      call("run", ed.get() + "\n\n" + $("#try").value, 30).then(function (m) {
        $("#out").textContent = m.timeout ? "시간 초과" : m.error || m.out || "(출력 없음) print(...)로 결과를 출력해 보세요.";
      }, function () { $("#out").textContent = "파이썬을 불러오지 못했어요."; }).then(function () { busy = false; });
    };
    var ids = Object.keys(PS), nx = ids[ids.indexOf(id) + 1];
    var nextHref = !nx ? "#/mock/a" : PS[nx].type !== p.type ? "#/lesson/" + PS[nx].type : "#/p/" + nx;
    $("#nav").innerHTML = "<a class='item' href='" + nextHref + "'>다음 →</a>";
  }

  /* ── 모의 시험 ── */
  var tick = null;
  function mock(k) {
    var ids = MOCKS[k];
    if (!S.run || S.run.k !== k) {
      app.innerHTML = "<h1>" + MOCK_NAME[k] + "</h1><div class='card'><ul><li>90분 동안 다섯 문제를 풀어요. 시작하면 빈 시작 코드에서 출발해요.</li><li>자료와 풀이를 보지 말고 직접 입력하세요. 붙여넣기는 막혀 있어요.</li><li>[제출하고 채점]을 누르거나 시간이 끝나면 다섯 문제를 한 번에 채점해요.</li><li>권장 시간: 12 · 12 · 15 · 20 · 16분, 검토 15분.</li></ul></div>" +
        (S.run ? "<p>진행 중인 " + MOCK_NAME[S.run.k] + "이 있어요. 새로 시작하면 그 시험은 지워져요.</p>" : "") + "<div class='row'><button class='go' id='start'>시작</button></div>";
      $("#start").onclick = function () { S.run = { k: k, end: Date.now() + 90 * 60000, code: {}, i: 0, left: 0 }; save(); route(); };
      return;
    }
    var run = S.run, id = ids[run.i], p = PS[id];
    app.innerHTML = "<div class='row' id='tabs'></div><h1>" + (run.i + 1) + ". " + p.title + "</h1><div class='row'><button id='vread'>문제</button><button id='vcode'>코드</button></div><div class='card' id='mread'>" + p.desc + "</div><div class='editor' id='mcode'></div>" +
      "<div class='row'><button class='go' id='submit'>제출하고 채점</button><button id='quit'>시험 그만두기</button><span class='sub'>창을 벗어난 횟수: <b id='left'>" + run.left + "</b></span></div><div id='final'></div>";
    ids.forEach(function (_, i) {
      var b = document.createElement("button"); b.textContent = (i + 1) + "번"; if (i === run.i) b.className = "blue";
      b.onclick = function () { run.i = i; save(); route(); };
      $("#tabs").appendChild(b);
    });
    makeEditor($(".editor"), run.code[id] || window.starterOf(p), function (v) { run.code[id] = v; save(); }, true);
    function view(code) {
      run.view = code; $("#mread").hidden = code; $("#mcode").hidden = !code;
      $("#vread").className = code ? "" : "blue"; $("#vcode").className = code ? "blue" : "";
    }
    $("#vread").onclick = function () { view(false); };
    $("#vcode").onclick = function () { view(true); };
    view(false);
    boot().catch(function () {});
    $("#quit").onclick = function () { if (confirm("이 시험을 지우고 목록으로 갈까요?")) { S.run = null; save(); location.hash = "#/"; } };
    $("#submit").onclick = function () { if (confirm("지금 제출할까요? 제출하면 더 고칠 수 없어요.")) finish(); };
    var timer = $("#timer"); timer.hidden = false;
    function update() {
      var s = Math.max(0, Math.round((run.end - Date.now()) / 1000));
      timer.textContent = Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2);
      timer.className = s < 900 ? "low" : "";
      if (!s && !busy) finish();
    }
    tick = setInterval(update, 500); update();
  }
  function finish() {
    if (busy) return;
    clearInterval(tick); $("#timer").hidden = true;
    var run = S.run, ids = MOCKS[run.k], used = Math.min(90, Math.ceil((Date.now() - (run.end - 90 * 60000)) / 60000));
    editors.forEach(function (e) { e.updateOptions({ readOnly: true }); });
    app.innerHTML = "<h1>" + MOCK_NAME[run.k] + " 채점</h1><p class='sub'>걸린 시간 약 " + used + "분 · 창을 벗어난 횟수 " + run.left + "</p><div id='all'></div><div id='sum'></div>";
    var ok = 0, chain = Promise.resolve(), out = $("#all"), sum = $("#sum");
    ids.forEach(function (id, i) {
      var p = PS[id], code = run.code[id] || window.starterOf(p);
      var box = el("<details class='card'><summary></summary><div class='result'></div><pre></pre></details>");
      $("summary", box).textContent = (i + 1) + ". " + p.title + " — 채점 대기";
      $("pre", box).textContent = code; out.appendChild(box);
      chain = chain.then(function () {
        return grade(p, code, $(".result", box)).then(function (r) {
          if (r && r.all) ok++;
          $("summary", box).textContent = (i + 1) + ". " + p.title + " — " + (!r ? "채점하지 못함" : r.all ? "통과" : "실패 (" + r.passed + "/" + r.total + ")");
          if (r) S.code["mock." + id] = code; else throw new Error("nograde");
        });
      });
    });
    chain.then(function () {
      S.mock[run.k] = { full: ok === 5, ok: ok, used: used }; S.run = null; save();
      sum.innerHTML = "<div class='card'><h3>" + ok + " / 5 문제 통과</h3><p>틀린 문제를 펼쳐 어느 경계값에서 틀렸는지 적어 두고, 해당 문제 화면에서 다시 푸세요.</p></div>";
    }, function () {
      sum.innerHTML = "<div class='card'><p>채점하지 못했어요. 작성한 코드는 남아 있어요.</p><button id='again'>다시 채점</button></div>";
      $("#again").onclick = finish;
    });
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && S.run && /^#\/mock\//.test(location.hash)) { S.run.left++; save(); var x = $("#left"); if (x) x.textContent = S.run.left; }
  });

  function route() {
    clearInterval(tick); $("#timer").hidden = true;
    editors.forEach(function (e) { e.getModel().dispose(); e.dispose(); }); editors = [];
    var m = location.hash.slice(2).split("/");
    $("#bar").style.visibility = "hidden";
    $("#x").hidden = !m[0];
    $(".brand").hidden = !!m[0];
    if (m[0] === "lesson" && LS[m[1]]) lesson(+m[1]);
    else if (m[0] === "p" && PS[m[1]]) problem(m[1]);
    else if (m[0] === "mock" && MOCKS[m[1]]) mock(m[1]);
    else home();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  route();
})();
