/* 문제: head(시작 코드 앞부분) + body(학생이 채움) + report_src(채점 함수) + sol(모범 풀이) + cases(시험 입력) */
window.PROBLEMS = {};
const R = String.raw;
function P(id, o) { window.PROBLEMS[id] = Object.assign({ id }, o); }

/* ───── 유형 1: 이진 탐색 트리 순회 ───── */
const TREE = (cmp, note) => R`class Node:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def insert(root, val):             # ${note}
    if root is None:
        return Node(val)
    if val ${cmp} root.val:
        root.left = insert(root.left, val)
    else:
        root.right = insert(root.right, val)
    return root


def build(values):
    root = None
    for v in values:
        root = insert(root, v)
    return root
`;
const TREE_CASES = (ex) => R`
rnd = random.Random(7)
CASES = ${ex} + [
    ("경계", "빈 트리", ([],)),
    ("경계", "노드 한 개", ([7],)),
    ("경계", "같은 값 여러 개", ([4, 4, 4, 4],)),
    ("경계", "오름차순(한쪽으로 긴 트리)", (list(range(90)),)),
    ("경계", "내림차순(한쪽으로 긴 트리)", (list(range(90, 0, -1)),)),
    ("경계", "음수와 중복", ([0, -5, 3, -5, 3, 0, -9],)),
    ("큰 입력", "무작위 2,000개", ([rnd.randrange(10**6) for _ in range(2000)],)),
    ("큰 입력", "중복이 많은 1,000개", ([rnd.randrange(200) for _ in range(1000)],)),
]
`;

P("t1a", { type: 1, title: "전위·중위·후위 순회", kind: "기출 유형", report: "tree_report",
  desc: `<p>세 순회 함수를 <b>재귀</b>로 완성하세요. 각 함수는 값을 <code>out</code>의 뒤에 추가하고 <code>out</code>을 돌려줘요.</p>
<ul><li><code>preorder</code>: 나 → 왼쪽 → 오른쪽</li><li><code>inorder</code>: 왼쪽 → 나 → 오른쪽</li><li><code>postorder</code>: 왼쪽 → 오른쪽 → 나</li></ul>
<p>제약: 값 0~2,000개, 트리 높이 100 이하. 이 문제의 <code>insert</code>는 같은 값을 <b>오른쪽</b>으로 보내요.</p>`,
  head: TREE("<", "같은 값은 오른쪽으로 간다"),
  body: R`def preorder(node, out):
    pass


def inorder(node, out):
    pass


def postorder(node, out):
    pass
`,
  report_src: R`def tree_report(values):           # 고치지 않는다
    root = build(values)
    return [preorder(root, []), inorder(root, []), postorder(root, []),
            inorder(root, [])]
`,
  sol: R`def preorder(node, out):
    if node is None:
        return out
    out.append(node.val)
    preorder(node.left, out)
    preorder(node.right, out)
    return out


def inorder(node, out):
    if node is None:
        return out
    inorder(node.left, out)
    out.append(node.val)
    inorder(node.right, out)
    return out


def postorder(node, out):
    if node is None:
        return out
    postorder(node.left, out)
    postorder(node.right, out)
    out.append(node.val)
    return out
`,
  cases: TREE_CASES(`[("예시", "[50,30,70,20,40]", ([50, 30, 70, 20, 40],))]`) });

P("t1b", { type: 1, title: "큰 값부터 · 잎 · 높이", kind: "연습 문제", report: "tree_report",
  desc: `<ul><li><code>inorder_desc(node, out)</code>: 오른쪽 → 나 → 왼쪽 순서로 값을 <code>out</code>에 추가하고 <code>out</code>을 돌려줘요.</li>
<li><code>leaf_values(node, out)</code>: <b>잎</b>(왼쪽·오른쪽 자식이 모두 없는 노드)의 값을 왼쪽에서 오른쪽 순서로 추가하고 돌려줘요.</li>
<li><code>height(node)</code>: 뿌리에서 가장 깊은 노드까지의 <b>노드 수</b>. 빈 트리는 0이에요.</li></ul>
<p>제약: 값 0~2,000개, 트리 높이 100 이하. 이번 <code>insert</code>는 같은 값을 <b>왼쪽</b>으로 보내요.</p>`,
  head: TREE("<=", "이번에는 같은 값이 왼쪽으로 간다"),
  body: R`# 오른쪽 → 나 → 왼쪽 순서로 값을 out 뒤에 추가하고 out을 돌려준다
def inorder_desc(node, out):
    pass


# 잎 노드의 값을 왼쪽에서 오른쪽 순서로 out에 추가하고 out을 돌려준다
def leaf_values(node, out):
    pass


# 트리의 높이: 뿌리에서 가장 깊은 노드까지의 노드 수. 빈 트리는 0
def height(node):
    pass
`,
  report_src: R`def tree_report(values):           # 고치지 않는다
    root = build(values)
    return [inorder_desc(root, []), leaf_values(root, []), height(root)]
`,
  sol: R`def inorder_desc(node, out):
    if node is None:
        return out
    inorder_desc(node.right, out)
    out.append(node.val)
    inorder_desc(node.left, out)
    return out


def leaf_values(node, out):
    if node is None:
        return out
    if node.left is None and node.right is None:
        out.append(node.val)
        return out
    leaf_values(node.left, out)
    leaf_values(node.right, out)
    return out


def height(node):
    if node is None:
        return 0
    return 1 + max(height(node.left), height(node.right))
`,
  cases: TREE_CASES(`[("예시", "[50,30,70,20,40,60,80,45]", ([50, 30, 70, 20, 40, 60, 80, 45],)), ("예시", "[5,5,3]", ([5, 5, 3],))]`) });

P("t1c", { type: 1, title: "노드 수 · 합 · 깊이 d의 값", kind: "변형", report: "tree_report",
  desc: `<ul><li><code>count_nodes(node)</code>: 노드 수. 빈 트리는 0.</li><li><code>total(node)</code>: 모든 값의 합. 빈 트리는 0.</li>
<li><code>level_values(node, d, out)</code>: <b>깊이</b>(뿌리를 1로 세는 층 번호)가 <code>d</code>인 노드의 값을 왼쪽부터 <code>out</code>에 추가하고 돌려줘요.</li></ul>
<p>제약: 값 0~2,000개, 트리 높이 100 이하. 같은 값은 오른쪽으로 가요.</p>`,
  head: TREE("<", "같은 값은 오른쪽으로 간다"),
  body: R`def count_nodes(node):
    pass


def total(node):
    pass


def level_values(node, d, out):
    pass
`,
  report_src: R`def tree_report(values):           # 고치지 않는다
    root = build(values)
    return [count_nodes(root), total(root)] + [level_values(root, d, []) for d in range(1, 6)]
`,
  sol: R`def count_nodes(node):
    if node is None:
        return 0
    return 1 + count_nodes(node.left) + count_nodes(node.right)


def total(node):
    if node is None:
        return 0
    return node.val + total(node.left) + total(node.right)


def level_values(node, d, out):
    if node is None:
        return out
    if d == 1:
        out.append(node.val)
        return out
    level_values(node.left, d - 1, out)
    level_values(node.right, d - 1, out)
    return out
`,
  cases: TREE_CASES(`[("예시", "[50,30,70,20,40]", ([50, 30, 70, 20, 40],))]`) });

/* ───── 유형 2: heapq ───── */
const HEAP_CASES = (ex) => R`
rnd = random.Random(11)
CASES = ${ex} + [
    ("경계", "원소 하나", ([3], 1)),
    ("경계", "k = 1", ([4, 1, 9, 2], 1)),
    ("경계", "k = 전체 개수", ([4, 1, 9, 2], 4)),
    ("경계", "모두 같은 값", ([6] * 10, 4)),
    ("경계", "음수 섞임", ([-3, 0, -10, 5, -3, 8], 3)),
    ("큰 입력", "200,000개, k=100,000", ([rnd.randrange(-10**9, 10**9) for _ in range(200000)], 100000)),
    ("큰 입력", "200,000개, k=5", ([rnd.randrange(-10**9, 10**9) for _ in range(200000)], 5)),
]
`;
const KEEP_BIG = R`    h = []
    for x in nums:
        if len(h) < k:
            heapq.heappush(h, x)
        elif x > h[0]:
            heapq.heapreplace(h, x)
`;
P("t2a", { type: 2, title: "k번째로 큰 값", kind: "기출 유형", report: "heap_report",
  desc: `<p><code>kth_largest(nums, k)</code>: <code>nums</code>에서 k번째로 큰 값(숫자 하나)을 돌려주세요. <b>크기 k인 최소 힙</b>(가장 작은 값이 <code>h[0]</code>에 오는 구조)을 써야 해요.</p>
<ul><li>같은 값은 각각 따로 세요. <code>[5,5,3]</code>의 2번째로 큰 값은 5예요.</li><li><code>nums</code>를 바꾸면 안 돼요.</li><li>정렬(<code>sort</code>, <code>sorted</code>)로 풀면 안 돼요.</li></ul>
<p>제약: 1 ≤ k ≤ 개수 ≤ 200,000, 값은 −10⁹ 이상 10⁹ 이하.</p>`,
  head: "import heapq\n",
  body: R`def kth_largest(nums, k):
    pass
`,
  report_src: R`def heap_report(nums, k):          # 고치지 않는다
    before = list(nums)
    result = kth_largest(nums, k)
    return [result, nums == before]
`,
  sol: "def kth_largest(nums, k):\n" + KEEP_BIG + "    return h[0]\n",
  rules: { nosort: ["kth_largest"], need: ["heapq"] },
  cases: HEAP_CASES(`[("예시", "[7,2,9,4,11,5], k=2", ([7, 2, 9, 4, 11, 5], 2))]`) });

P("t2b", { type: 2, title: "k번째로 작은 값 · 큰 값 k개", kind: "연습 문제", report: "heap_report",
  desc: `<ul><li><code>kth_smallest(nums, k)</code>: k번째로 작은 값. 크기 k인 힙에 작은 값 k개만 남겨요. 값에 <code>-</code>를 붙여 <b>최대 힙</b>(가장 큰 값이 먼저 나오는 힙)처럼 써요.</li>
<li><code>top_k(nums, k)</code>: 큰 값 k개를 큰 순서 리스트로 돌려줘요. 크기 k인 최소 힙에 남긴 뒤 그 힙만 정렬해요.</li>
<li>두 함수 모두 <code>nums</code>를 바꾸면 안 돼요.</li></ul><p>제약: 1 ≤ k ≤ 개수 ≤ 200,000.</p>`,
  head: "import heapq\n",
  body: R`def kth_smallest(nums, k):
    pass


def top_k(nums, k):
    pass
`,
  report_src: R`def heap_report(nums, k):          # 고치지 않는다
    before = list(nums)
    result = [kth_smallest(nums, k), top_k(nums, k)]
    return result + [nums == before]
`,
  sol: R`def kth_smallest(nums, k):
    h = []                      # 작은 값 k개를 음수로 담는다
    for x in nums:
        if len(h) < k:
            heapq.heappush(h, -x)
        elif -x > h[0]:
            heapq.heapreplace(h, -x)
    return -h[0]


def top_k(nums, k):
` + KEEP_BIG + "    return sorted(h, reverse=True)\n",
  rules: { nosort: ["kth_smallest"], need: ["heapq"] },
  cases: HEAP_CASES(`[("예시", "[7,2,9,4,11,5], k=2", ([7, 2, 9, 4, 11, 5], 2)), ("예시", "[5,5,5,2], k=3", ([5, 5, 5, 2], 3))]`) });

P("t2c", { type: 2, title: "하나씩 들어오는 값의 k번째", kind: "변형", report: "stream_report",
  desc: `<p><code>kth_stream(nums, k)</code>: 값이 하나씩 들어올 때마다, <b>지금까지 들어온 값 중</b> k번째로 큰 값을 결과 리스트에 추가해 돌려주세요. 아직 k개가 안 되면 <code>None</code>을 추가해요.</p>
<p>예: <code>[4,1,7,3]</code>, k=2 → <code>[None, 1, 4, 4]</code></p><p>제약: 1 ≤ k ≤ 값의 개수 ≤ 200,000. <code>nums</code>를 바꾸면 안 돼요.</p>`,
  head: "import heapq\n",
  body: R`def kth_stream(nums, k):
    pass
`,
  report_src: R`def stream_report(nums, k):        # 고치지 않는다
    before = list(nums)
    result = kth_stream(nums, k)
    return [result, nums == before]
`,
  sol: R`def kth_stream(nums, k):
    h, out = [], []
    for x in nums:
        if len(h) < k:
            heapq.heappush(h, x)
        elif x > h[0]:
            heapq.heapreplace(h, x)
        out.append(h[0] if len(h) == k else None)
    return out
`,
  rules: { nosort: ["kth_stream"], need: ["heapq"] },
  cases: HEAP_CASES(`[("예시", "[4,1,7,3], k=2", ([4, 1, 7, 3], 2))]`) });

/* ───── 유형 3: 그래프 ───── */
const G_HEAD = "import inspect\nfrom collections import defaultdict\n";
const G_CASES = R`
rnd = random.Random(5)
ex = [["A","B"],["A","C"],["B","D"]]
q = [["A","B"],["D","A"],["Z","A"]]
def _mk(n, m):
    seen, e = set(), []
    while len(e) < m:
        a, b = rnd.randrange(n), rnd.randrange(n)
        if a != b and (a, b) not in seen and (b, a) not in seen:
            seen.add((a, b)); e.append([a, b])
    return e
CASES = [
    ("예시", "무방향 예시", (ex, q, False)),
    ("예시", "방향 예시", (ex, q, True)),
    ("경계", "간선 없음", ([], [["A","B"]], False)),
    ("경계", "질의 없음", (ex, [], False)),
    ("경계", "도착 쪽에만 나오는 노드(방향)", ([["X","Y"],["Z","Y"]], [["Y","X"],["X","Z"],["Q","Y"]], True)),
    ("경계", "이웃 순서", ([[1,9],[1,3],[1,7],[2,1],[2,7],[2,9]], [[1,2],[2,1],[3,1]], False)),
    ("큰 입력", "간선 100,000개, 질의 50,000개", (_mk(40000, 100000), _mk(40000, 50000), False)),
]
`;
const BUILD = R`def build_graph(edges, directed=False):
    g = defaultdict(list)
    for a, b in edges:
        g[a].append(b)
        if not directed:
            g[b].append(a)
    return g
`;
P("t3a", { type: 3, title: "그래프 만들기 · 이웃 제너레이터", kind: "기출 유형", report: "graph_report",
  desc: `<ul><li><code>build_graph(edges, directed=False)</code>: <code>defaultdict(list)</code>를 돌려줘요. <b>무방향</b>(양쪽으로 갈 수 있는 간선)이면 양쪽 목록에, <b>방향</b>이면 a의 목록에만 b를 넣어요. 입력 순서대로 쌓아요.</li>
<li><code>neighbors(g, u)</code>: u의 <b>이웃</b>(간선으로 바로 이어진 노드)을 <code>yield</code>로 하나씩 내주는 <b>제너레이터</b>. 없는 u는 이웃이 없고, 조회해도 <code>g</code>에 키가 생기면 안 돼요.</li></ul>
<p>제약: 간선 100,000개 이하.</p>`,
  head: G_HEAD,
  body: R`def build_graph(edges, directed=False):
    pass


def neighbors(g, u):
    pass
`,
  report_src: R`def graph_report(edges, queries, directed):     # 고치지 않는다
    g = build_graph(edges, directed)
    if getattr(g, "default_factory", None) is not list:
        raise TypeError("build_graph는 defaultdict(list)를 돌려주어야 합니다")
    if queries and not inspect.isgenerator(neighbors(g, queries[0][0])):
        raise TypeError("neighbors는 yield를 쓰는 제너레이터여야 합니다")
    got = [list(neighbors(g, u)) for u, v in queries]
    return [got, len(g), sorted((str(k), [str(x) for x in v]) for k, v in g.items())]
`,
  sol: BUILD + R`

def neighbors(g, u):
    for v in g.get(u, ()):
        yield v
`,
  cases: G_CASES });

P("t3b", { type: 3, title: "차수와 간선 확인", kind: "연습 문제", report: "graph_report",
  desc: `<ul><li><code>build_graph(edges, directed=False)</code>: <code>defaultdict(list)</code>를 돌려줘요. 무방향은 양쪽에, 방향은 a의 목록에만 넣어요.</li>
<li><code>neighbors(g, u)</code>: u의 이웃을 <code>yield</code>로 내주는 제너레이터.</li><li><code>degree(g, u)</code>: u의 <b>차수</b>(이웃 수). 없는 u는 0.</li><li><code>has_edge(g, u, v)</code>: u에서 v로 가는 간선이 있으면 True, 없으면 False.</li></ul>
<p>조회 함수 셋은 <code>g</code>에 키를 새로 만들면 안 돼요. 같은 간선은 두 번 나오지 않아요. 제약: 간선 100,000개, 질의 50,000개 이하.</p>`,
  head: G_HEAD,
  body: R`def build_graph(edges, directed=False):
    pass


def neighbors(g, u):
    pass


def degree(g, u):
    pass


def has_edge(g, u, v):
    pass
`,
  report_src: R`def graph_report(edges, queries, directed):     # 고치지 않는다
    g = build_graph(edges, directed)
    if getattr(g, "default_factory", None) is not list:
        raise TypeError("build_graph는 defaultdict(list)를 돌려주어야 합니다")
    nb = neighbors(g, queries[0][0]) if queries else iter(())
    if queries and not inspect.isgenerator(nb):
        raise TypeError("neighbors는 yield를 쓰는 제너레이터여야 합니다")
    deg = [degree(g, u) for u, v in queries]
    has = [has_edge(g, u, v) for u, v in queries]
    first = list(nb)
    return [deg, has, first, len(g)]
`,
  sol: BUILD + R`

def neighbors(g, u):
    for v in g.get(u, ()):
        yield v


def degree(g, u):
    return len(g.get(u, ()))


def has_edge(g, u, v):
    return v in g.get(u, ())
`,
  cases: G_CASES });

P("t3c", { type: 3, title: "들어오는 차수 · 공통 이웃", kind: "변형", report: "graph_report",
  desc: `<ul><li><code>build_graph(edges, directed=False)</code>: 앞 문제와 같아요.</li>
<li><code>in_degrees(edges)</code>: 방향 간선 목록에서 각 노드로 <b>들어오는</b> 간선 수를 <code>dict</code>로 돌려줘요. 간선에 나온 모든 노드가 키에 있어야 해요(0 포함).</li>
<li><code>common(g, u, v)</code>: u의 이웃 중 v의 이웃이기도 한 노드를, u의 이웃 순서대로 <code>yield</code>해요. <code>g</code>에 키를 만들면 안 돼요.</li></ul>`,
  head: G_HEAD,
  body: R`def build_graph(edges, directed=False):
    pass


def in_degrees(edges):
    pass


def common(g, u, v):
    pass
`,
  report_src: R`def graph_report(edges, queries, directed):     # 고치지 않는다
    g = build_graph(edges, directed)
    if queries and not inspect.isgenerator(common(g, *queries[0])):
        raise TypeError("common은 yield를 쓰는 제너레이터여야 합니다")
    got = [list(common(g, u, v)) for u, v in queries]
    deg = in_degrees(edges)
    return [got, dict(deg), len(g)]
`,
  sol: BUILD + R`

def in_degrees(edges):
    d = {}
    for a, b in edges:
        d.setdefault(a, 0)
        d[b] = d.get(b, 0) + 1
    return d


def common(g, u, v):
    other = set(g.get(v, ()))
    for w in g.get(u, ()):
        if w in other:
            yield w
`,
  cases: G_CASES });

/* ───── 유형 4: 격자 BFS ───── */
const GRID_CASES = R`
def _serp(n):
    g = []
    for r in range(n):
        if r % 2 == 0:
            g.append(["."] * n)
        else:
            row = ["#"] * n
            row[n - 1 if (r // 2) % 2 == 0 else 0] = "."
            g.append(row)
    g[0][0] = "S"
    g[n - 2][0 if (n // 2 - 1) % 2 else n - 1] = "E"
    return ["".join(x) for x in g]
openm = ["S" + "." * 399] + ["." * 400] * 398 + ["." * 399 + "E"]
CASES = [
    ("예시", "작은 미로", (["S..#", "...#", "#.E."], ["1100", "1001", "0011"])),
    ("예시", "바로 옆이 도착", (["SE"], ["0"])),
    ("경계", "벽에 막힘", (["S#E"], ["1"])),
    ("경계", "대각선으로만 닿은 땅", (["S.E"], ["101", "010", "101"])),
    ("경계", "정사각형이 아닌 격자", (["S....", "###.#", "E...."], ["11111", "00000", "11101"])),
    ("경계", "도착할 수 없음", (["S..", "...", "###", "..E"], ["000", "000"])),
    ("큰 입력", "1×1500 한 줄", (["S" + "." * 1498 + "E"], ["1" * 1500])),
    ("큰 입력", "400×400 빈 미로, 땅 한 덩어리", (openm, ["1" * 400] * 400)),
    ("큰 입력", "400×400 긴 뱀 모양 길, 바둑판 땅", (_serp(400), ["10" * 200, "01" * 200] * 200)),
]
`;
const NB = R`def grid_neighbors(grid, r, c, passable):
    for dr, dc in DIRS:
        nr, nc = r + dr, c + dc
        if 0 <= nr < len(grid) and 0 <= nc < len(grid[0]) and grid[nr][nc] in passable:
            yield (nr, nc)


def shortest_path_len(grid, start, goal):
    dist = {start: 0}
    q = deque([start])
    while q:
        cur = q.popleft()
        if cur == goal:
            return dist[cur]
        for nxt in grid_neighbors(grid, cur[0], cur[1], "SE."):
            if nxt not in dist:
                dist[nxt] = dist[cur] + 1      # 큐에 넣을 때 기록
                q.append(nxt)
    return -1
`;
const ISLAND = (upd) => R`    seen = set()
    best = 0
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if grid[r][c] == "1" and (r, c) not in seen:
                seen.add((r, c))
                q = deque([(r, c)])
                size = 0
                while q:
                    cur = q.popleft()
                    size += 1
                    for nxt in grid_neighbors(grid, cur[0], cur[1], "1"):
                        if nxt not in seen:
                            seen.add(nxt)
                            q.append(nxt)
                ${upd}
    return best
`;
[["t4a", "섬 세기", "기출 유형", "count_islands", "[(1, 0), (-1, 0), (0, 1), (0, -1)]", "하 상 우 좌",
  "<code>count_islands(grid)</code>: <code>'1'</code>은 땅, <code>'0'</code>은 바다. 상하좌우로 이어진 땅 덩어리의 <b>개수</b>.", "best += 1"],
 ["t4b", "가장 큰 섬", "연습 문제", "max_island_size", "[(-1, 0), (0, 1), (1, 0), (0, -1)]", "상 우 하 좌",
  "<code>max_island_size(grid)</code>: <code>'1'</code>은 땅, <code>'0'</code>은 바다. 상하좌우로 이어진 땅 덩어리 중 가장 큰 것의 <b>칸 수</b>. 없으면 0.", "best = max(best, size)"],
 ["t4c", "칸이 2개 이상인 섬", "변형", "count_big", "[(0, -1), (1, 0), (0, 1), (-1, 0)]", "좌 하 우 상",
  "<code>count_big(grid)</code>: 칸 수가 <b>2 이상</b>인 땅 덩어리의 개수.", "best += size >= 2"]
].forEach(([id, title, kind, fn, dirs, dn, third, upd]) => P(id, { type: 4, title: "최단 거리 · " + title, kind, report: "grid_report",
  desc: `<ul><li><code>grid_neighbors(grid, r, c, passable)</code>: 격자 안이고 글자가 <code>passable</code>에 드는 상하좌우 칸 <code>(행, 열)</code>을 <code>DIRS</code> 순서(${dn})로 <code>yield</code>해요.</li>
<li><code>shortest_path_len(grid, start, goal)</code>: 최소 이동 횟수. 닿을 수 없으면 -1, 같은 칸이면 0. 지나갈 수 있는 칸은 <code>S</code>, <code>E</code>, <code>.</code>이에요. <b>큐</b>(먼저 넣은 것을 먼저 꺼내는 줄)를 쓰는 <b>BFS</b>(가까운 칸부터 넓혀 가는 탐색)로 써요.</li><li>${third}</li></ul>
<p>제약: 행·열 400 이하. <b>재귀를 쓰면 안 돼요.</b> 입력 격자를 바꾸면 안 돼요.</p>`,
  head: "import inspect\nfrom collections import deque\n\nDIRS = " + dirs + "\n",
  body: "def grid_neighbors(grid, r, c, passable):\n    pass\n\n\ndef shortest_path_len(grid, start, goal):\n    pass\n\n\ndef " + fn + "(grid):\n    pass\n",
  report_src: R`def grid_report(maze, land):                       # 고치지 않는다
    start = goal = None
    for r, row in enumerate(maze):
        for c, ch in enumerate(row):
            if ch == "S":
                start = (r, c)
            elif ch == "E":
                goal = (r, c)
    it = grid_neighbors(maze, start[0], start[1], ".SE")
    if not inspect.isgenerator(it):
        raise TypeError("grid_neighbors는 제너레이터여야 합니다")
    first = [list(p) for p in it]
    steps = shortest_path_len(maze, start, goal)
    return [first, steps, ` + fn + "(land)]\n",
  sol: NB + "\n\ndef " + fn + "(grid):\n" + ISLAND(upd), rules: { norec: true }, cases: GRID_CASES }));

/* ───── 유형 5: bisect ───── */
const S_HEAD = "from bisect import bisect_left, bisect_right\n";
const S_CASES = (mk, ex) => R`
rnd = random.Random(3)
${mk}
big = sorted(rnd.randrange(-10**6, 10**6) for _ in range(300000))
base = [2, 4, 4, 6, 9]
CASES = ${ex} + [
    ("경계", "빈 리스트", ([], _q([], 12))),
    ("경계", "원소 하나", ([5], _q([5], 30))),
    ("경계", "모두 같은 값", ([7] * 6, _q([7] * 6, 30))),
    ("경계", "맨 앞·맨 뒤 바깥, 같은 값", (base, _q(base, 90))),
    ("큰 입력", "300,000개, 질의 100,000개", (big, _q(big, 100000))),
]
`;
const S_REPORT = (a, af, b, bf, cf) => `def sorted_report(a, queries):                     # 고치지 않는다
    before = list(a)
    result = []
    for q in queries:
        if q[0] == "${a}":
            result.append(${af})
        elif q[0] == "${b}":
            result.append(${bf})
        else:
            result.append(${cf})
    return [result, a == before]
`;
const S_Q = (tags) => `def _q(a, n):
    lo, hi = (a[0], a[-1]) if a else (0, 5)
    return [[${tags}[i % 3], rnd.randint(lo - 3, hi + 3)] for i in range(n)]`;

P("t5a", { type: 5, title: "개수 · 구간 개수 · 가까운 값", kind: "기출 유형", report: "sorted_report",
  desc: `<p>오름차순으로 정렬된 리스트 <code>a</code>에서 <code>bisect</code>로 세 함수를 완성하세요. 한 번 부를 때 <b>O(log N)</b>(원소 수가 2배가 되어도 비교가 약 1번만 늘어남)이어야 해요.</p>
<ul><li><code>count_equal(a, x)</code>: x와 같은 원소의 개수.</li><li><code>count_in_range(a, lo, hi)</code>: <b>닫힌 구간</b>(양 끝 포함) <code>[lo, hi]</code>에 드는 원소의 개수. lo &gt; hi이면 0.</li>
<li><code>closest_value(a, x)</code>: x와 차이가 가장 작은 원소의 값. 차이가 같으면 작은 값. 빈 리스트면 None.</li></ul><p>제약: 원소 300,000개, 질의 100,000개 이하.</p>`,
  head: S_HEAD,
  body: R`def count_equal(a, x):
    pass


def count_in_range(a, lo, hi):
    pass


def closest_value(a, x):
    pass
`,
  report_src: S_REPORT("eq", "count_equal(a, q[1])", "range", "count_in_range(a, q[1], q[2])", "closest_value(a, q[1])"),
  sol: R`def count_equal(a, x):
    return bisect_right(a, x) - bisect_left(a, x)


def count_in_range(a, lo, hi):
    if lo > hi:
        return 0
    return bisect_right(a, hi) - bisect_left(a, lo)


def closest_value(a, x):
    if not a:
        return None
    i = bisect_left(a, x)
    if i == 0:
        return a[0]
    if i == len(a):
        return a[-1]
    left, right = a[i - 1], a[i]
    return left if x - left <= right - x else right
`,
  cases: S_CASES(`def _q(a, n):
    lo, hi = (a[0], a[-1]) if a else (0, 5)
    out = []
    for i in range(n):
        x, y = rnd.randint(lo - 3, hi + 3), rnd.randint(lo - 3, hi + 3)
        out.append([["eq", x], ["range", x, y], ["near", x]][i % 3])
    return out`, `[("예시", "[2,4,4,6,9]", ([2, 4, 4, 6, 9], [["eq", 4], ["range", 4, 6], ["near", 5], ["near", 100], ["range", 7, 3]]))]`) });

P("t5b", { type: 5, title: "큰 원소 수 · 이하의 최대 · 이상의 최소", kind: "연습 문제", report: "sorted_report",
  desc: `<p>오름차순으로 정렬된 <code>a</code>에서 <code>bisect</code>로 완성하세요. 한 번 부를 때 O(log N)이어야 해요.</p>
<ul><li><code>count_greater(a, x)</code>: x보다 큰 원소의 개수.</li><li><code>floor_value(a, x)</code>: x 이하인 원소 중 가장 큰 값. 없으면 None.</li><li><code>ceil_value(a, x)</code>: x 이상인 원소 중 가장 작은 값. 없으면 None.</li></ul>
<p>제약: 원소 0~300,000개, 질의 100,000개 이하.</p>`,
  head: S_HEAD,
  body: R`def count_greater(a, x):
    pass


def floor_value(a, x):
    pass


def ceil_value(a, x):
    pass
`,
  report_src: S_REPORT("gt", "count_greater(a, q[1])", "floor", "floor_value(a, q[1])", "ceil_value(a, q[1])"),
  sol: R`def count_greater(a, x):
    return len(a) - bisect_right(a, x)


def floor_value(a, x):
    i = bisect_right(a, x)
    return a[i - 1] if i > 0 else None


def ceil_value(a, x):
    i = bisect_left(a, x)
    return a[i] if i < len(a) else None
`,
  cases: S_CASES(S_Q('["gt", "floor", "ceil"]'),
    `[("예시", "[2,4,4,6,9]", ([2, 4, 4, 6, 9], [["gt", 4], ["floor", 5], ["ceil", 5], ["floor", 1], ["ceil", 10]]))]`) });

P("t5c", { type: 5, title: "작은 원소 수 · 미만의 최대 · 초과의 최소", kind: "변형", report: "sorted_report",
  desc: `<ul><li><code>count_less(a, x)</code>: x보다 작은 원소의 개수.</li><li><code>below(a, x)</code>: x<b>보다 작은</b> 원소 중 가장 큰 값. 없으면 None.</li><li><code>above(a, x)</code>: x<b>보다 큰</b> 원소 중 가장 작은 값. 없으면 None.</li></ul>
<p>각 함수는 O(log N)이어야 해요. 제약: 원소 0~300,000개, 질의 100,000개 이하.</p>`,
  head: S_HEAD,
  body: R`def count_less(a, x):
    pass


def below(a, x):
    pass


def above(a, x):
    pass
`,
  report_src: S_REPORT("lt", "count_less(a, q[1])", "below", "below(a, q[1])", "above(a, q[1])"),
  sol: R`def count_less(a, x):
    return bisect_left(a, x)


def below(a, x):
    i = bisect_left(a, x)
    return a[i - 1] if i > 0 else None


def above(a, x):
    i = bisect_right(a, x)
    return a[i] if i < len(a) else None
`,
  cases: S_CASES(S_Q('["lt", "below", "above"]'),
    `[("예시", "[2,4,4,6,9]", ([2, 4, 4, 6, 9], [["lt", 4], ["below", 4], ["above", 4], ["below", 2], ["above", 9]]))]`) });

window.starterOf = (p) => p.head + "\n\n" + p.body + "\n\n" + p.report_src;
