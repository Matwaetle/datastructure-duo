import ast, copy, io, json, random, time, contextlib


def static_check(src, rules, names):
    """코드 모양 검사. 어긴 점을 문장 목록으로 돌려준다."""
    bad = []
    tree = ast.parse(src)
    funcs = {n.name: n for n in tree.body if isinstance(n, ast.FunctionDef)}
    for name in names:
        f = funcs.get(name)
        if f is None:
            bad.append(name + " 함수가 없어요. 함수 이름을 바꾸지 마세요.")
        elif any(isinstance(d, (ast.List, ast.Dict, ast.Set)) for d in f.args.defaults):
            bad.append(name + ": 기본값을 리스트·딕셔너리로 두면 호출 사이에 값이 남아요.")
    calls = {k: {c.func.id for c in ast.walk(f) if isinstance(c, ast.Call) and isinstance(c.func, ast.Name)}
             for k, f in {n.name: n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)}.items()}
    if rules.get("norec"):
        for name in calls:
            seen, stack = set(), list(calls[name])
            while stack:
                x = stack.pop()
                if x == name:
                    bad.append(name + ": 재귀를 쓰면 안 돼요. 큐와 반복문으로 바꾸세요.")
                    break
                if x in calls and x not in seen:
                    seen.add(x)
                    stack += calls[x]
    for name in rules.get("nosort", []):
        if name in funcs:
            for c in ast.walk(funcs[name]):
                if isinstance(c, ast.Call) and (
                        (isinstance(c.func, ast.Name) and c.func.id == "sorted") or
                        (isinstance(c.func, ast.Attribute) and c.func.attr in ("sort", "nlargest", "nsmallest"))):
                    bad.append(name + ": 정렬이나 nlargest·nsmallest 대신 크기 k인 힙을 직접 유지하세요.")
                    break
    for mod in rules.get("need", []):
        used = any(isinstance(n, ast.Name) and n.id.startswith("heap") for n in ast.walk(tree))
        if not used:
            bad.append(mod + "의 heappush·heapreplace를 사용해야 해요.")
    return bad


def short(v):
    s = repr(v)
    return s if len(s) <= 200 else s[:200] + " …"


def grade(job_json, emit):
    job = json.loads(job_json)
    out = io.StringIO()
    try:
        sol_ns, ns = {}, {}
        exec(job["head"] + "\n" + job["sol"] + "\n" + job["report_src"], sol_ns)
        cases_ns = {"random": random}
        exec(job["cases"], cases_ns)
        names = [n.name for n in ast.parse(job["body"]).body if isinstance(n, ast.FunctionDef)]
        with contextlib.redirect_stdout(out):
            bad = static_check(job["code"], job.get("rules") or {}, names)
            exec(job["code"], ns)
            exec(job["report_src"], ns)       # 채점 함수는 항상 원본을 쓴다
    except BaseException as e:
        emit(json.dumps({"fatal": type(e).__name__ + ": " + str(e), "line": getattr(e, "lineno", None)}))
        return
    emit(json.dumps({"rules": bad, "total": len(cases_ns["CASES"])}))
    fn = job["report"]
    for group, label, args in cases_ns["CASES"]:
        emit(json.dumps({"start": label, "group": group}))
        a1, a2 = copy.deepcopy(args), copy.deepcopy(args)
        t = time.perf_counter()
        want = sol_ns[fn](*a1)
        ref = time.perf_counter() - t
        limit = max(1.5, ref * 6 + 0.5)
        res = {"case": label, "group": group, "limit": round(limit, 1)}
        t = time.perf_counter()
        try:
            with contextlib.redirect_stdout(io.StringIO() if group == "큰 입력" else out):
                got = ns[fn](*a2)
            res["time"] = round(time.perf_counter() - t, 2)
            res["ok"] = got == want
            if not res["ok"]:
                res["got"], res["want"] = short(got), short(want)
                if group != "큰 입력":
                    res["args"] = short(args)
            elif res["time"] > limit:
                res["ok"], res["slow"] = False, True
        except BaseException as e:
            res.update(ok=False, err=type(e).__name__ + ": " + str(e)[:200])
        emit(json.dumps(res))
    emit(json.dumps({"done": True, "stdout": out.getvalue()[:3000]}))


def run(code):
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        try:
            exec(code, {"__name__": "__main__"})
        except BaseException as e:
            print(type(e).__name__ + ": " + str(e))
    return out.getvalue()[:5000]
