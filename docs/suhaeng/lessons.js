/* 유형별 개념 카드와 확인 질문. q: [질문, [보기…], 정답 번호(0부터), 해설] */
window.LESSONS = [
{ n: 0, title: "시험 방식", cards: [
  ["무엇이 나오나요", `<p>코딩 다섯 문항, 90분이에요. 유형은 ① 트리 순회 ② heapq ③ 그래프 ④ 격자 BFS ⑤ bisect예요.</p><p>배점: 정답·요구사항 40, 시간 복잡도 30, 코드 완성도 30. <b>시간 복잡도</b>는 입력이 커질 때 계산 횟수가 얼마나 빨리 늘어나는지를 말해요.</p>`],
  ["문항이 나오는 모습", `<ul><li>시작 코드에는 함수 첫 줄과 <code>pass</code>, 그리고 맨 아래 <b>채점 함수</b>(<code>…_report</code>)가 있어요. 채점 함수는 고치지 마세요.</li><li>함수 이름, 돌려주는 형식, 금지 사항을 하나라도 어기면 오답이에요.</li><li><b>숨은 테스트</b>(화면에 보이지 않는 시험 입력)는 예시와 달라요. 빈 입력, 한 개, 같은 값 여러 개, 맨 앞·맨 뒤, 큰 입력을 확인하세요.</li></ul>`],
  ["90분 배분", `<ul><li>처음 5분: 다섯 문제를 훑고 풀 순서를 정해요.</li><li>문항당 12~15분: 읽기 3분 → 풀기 8분 → 확인 3분.</li><li>끝 15분: 막힌 문항으로 돌아가요. 미완성이어도 실행되는 코드를 남기세요.</li><li>시험 화면에서는 붙여넣기가 막히고, 탭을 벗어나면 기록돼요.</li></ul>`]],
  quiz: [
  ["큰 입력에서 느리지만 답은 맞는 풀이는 어떻게 될까요?", ["만점", "감점", "채점하지 않음"], 1, "시간 복잡도 영역(30점)에서 감점돼요."],
  ["채점 함수 …_report는 어떻게 해야 하나요?", ["필요하면 고친다", "지운다", "그대로 둔다"], 2, "고치면 안 돼요."]] },
{ n: 1, title: "이진 탐색 트리 순회", cards: [
  ["용어", `<p><b>노드</b>: 값 하나와 왼쪽·오른쪽 자식을 담은 칸. <b>뿌리</b>: 맨 위 노드. <b>잎</b>: 자식이 하나도 없는 노드.</p><p><b>이진 탐색 트리</b>: 작은 값은 왼쪽, 큰 값은 오른쪽에 넣는 트리. 같은 값이 어느 쪽인지는 <code>insert</code> 코드를 읽어야 알 수 있어요.</p><p><b>순회</b>: 모든 노드를 정해진 순서로 한 번씩 방문하는 것.</p>`],
  ["세 순회", `<p>세 순회는 <b>‘나’를 <code>out</code>에 넣는 줄의 위치</b>만 달라요.</p><pre>def inorder(node, out):
    if node is None:            # 기저 조건
        return out
    inorder(node.left, out)     # 왼쪽
    out.append(node.val)        # 나
    inorder(node.right, out)    # 오른쪽
    return out</pre><p>전위는 ‘나’가 맨 앞, 후위는 맨 뒤예요. <b>기저 조건</b>은 재귀를 멈추는 조건이에요.</p>`],
  ["자주 틀리는 점", `<ul><li><code>def f(node, out=[])</code>처럼 쓰면 앞에서 부른 결과가 남아요.</li><li>같은 <code>out</code>을 계속 넘기면 돼요. 반환값을 <code>+=</code>로 붙이지 마세요.</li><li><b>높이</b>는 노드 수로 세요. 빈 트리 0, 노드 하나 1. 식: <code>1 + max(왼쪽 높이, 오른쪽 높이)</code></li></ul>`]],
  quiz: [
  ["[5, 3, 8]을 차례로 넣은 트리의 후위 순회 결과는?", ["[5, 3, 8]", "[3, 8, 5]", "[3, 5, 8]"], 1, "왼쪽(3) → 오른쪽(8) → 나(5)예요."],
  ["빈 트리의 높이는?", ["0", "1", "-1"], 0, "이 시험에서는 노드 수로 세요."],
  ["insert가 if val <= root.val: 이면 같은 값은 어디로 가나요?", ["왼쪽", "오른쪽", "버려짐"], 0, "<= 이므로 같은 값도 왼쪽 가지로 가요."]] },
{ n: 2, title: "heapq와 k번째 값", cards: [
  ["용어", `<p><b>최소 힙</b>: 가장 작은 값을 <code>h[0]</code>에서 바로 볼 수 있는 리스트. <code>h[0]</code> 말고 나머지는 정렬돼 있지 않아요.</p><ul><li><code>heappush(h, x)</code>: x를 넣어요.</li><li><code>heappop(h)</code>: 가장 작은 값을 꺼내요.</li><li><code>heapreplace(h, x)</code>: 가장 작은 값을 꺼내고 x를 넣어요.</li></ul>`],
  ["크기 k인 힙", `<p>큰 값 k개만 남기면 <code>h[0]</code>이 k번째로 큰 값이에요.</p><pre>h = []
for x in nums:
    if len(h) < k:
        heapq.heappush(h, x)
    elif x > h[0]:
        heapq.heapreplace(h, x)</pre><p>값 하나당 O(log k), 전체 O(N log k)예요.</p>`],
  ["자주 틀리는 점", `<ul><li>heapq에는 최소 힙만 있어요. 최대 힙이 필요하면 <code>-x</code>를 넣고, 꺼낼 때 다시 <code>-</code>를 붙여요.</li><li><code>nums.sort()</code>는 입력을 바꿔서 오답이에요.</li><li>같은 값도 각각 하나로 세요.</li></ul>`]],
  quiz: [
  ["[7,2,9,4]에서 큰 값 2개를 남긴 최소 힙의 h[0]은?", ["9", "7", "2"], 1, "남는 값은 7과 9이고 작은 쪽인 7이 h[0]이에요."],
  ["k번째로 ‘작은’ 값을 구할 때 힙에 넣는 것은?", ["x", "-x", "x*x"], 1, "-x를 넣으면 남은 값 중 가장 큰 x가 뿌리에 와요."],
  ["크기 k인 힙 풀이의 시간 복잡도는?", ["O(N log k)", "O(N k)", "O(N²)"], 0, "값 N개를 각각 O(log k)에 처리해요."]] },
{ n: 3, title: "그래프 만들기와 이웃", cards: [
  ["용어", `<p><b>그래프</b>: 노드(점)와 간선(점을 잇는 선)의 모임. <b>이웃</b>: 간선으로 바로 이어진 노드. <b>차수</b>: 이웃의 수.</p><p><b>방향 그래프</b>는 a→b 한쪽으로만, <b>무방향 그래프</b>는 양쪽으로 갈 수 있어요.</p><p><b>제너레이터</b>: <code>yield</code>로 값을 하나씩 내주는 함수. <code>list(…)</code>로 값을 모두 꺼내 볼 수 있어요.</p>`],
  ["핵심 코드", `<pre>def build_graph(edges, directed=False):
    g = defaultdict(list)
    for a, b in edges:
        g[a].append(b)
        if not directed:
            g[b].append(a)
    return g

def neighbors(g, u):
    for v in g.get(u, ()):   # g[u]가 아니라 get
        yield v</pre>`],
  ["조회만 했는데 그래프가 바뀌는 까닭", `<p><code>defaultdict</code>는 없는 키를 <code>g[u]</code>로 <b>읽기만 해도</b> 그 키를 만들어요. 조회할 때는 <code>g.get(u, ())</code>나 <code>u in g</code>를 쓰세요.</p><p>간선 10만 개를 질의마다 처음부터 훑으면 시간 초과예요. 이웃 목록 <code>g</code>를 이용하세요.</p>`]],
  quiz: [
  ["g = defaultdict(list) 뒤에 len(g['Z'])를 실행하면 len(g)는?", ["0", "1", "오류"], 1, "읽기만 해도 키 'Z'가 생겨요."],
  ["yield가 있는 함수를 print(f())로 출력하면?", ["값 목록", "제너레이터 객체", "None"], 1, "값은 list(f())로 꺼내요."],
  ["방향 간선 ['A','B']를 넣을 때 추가하는 것은?", ["g['A']에 'B'", "g['B']에 'A'", "둘 다"], 0, "방향은 a의 목록에만 넣어요."]] },
{ n: 4, title: "격자 BFS", cards: [
  ["용어", `<p><b>BFS</b>(너비 우선 탐색): 시작 칸에서 가까운 칸부터 차례로 방문해요. <b>큐</b>: 먼저 넣은 것을 먼저 꺼내는 줄. 파이썬에서는 <code>deque</code>의 <code>append</code>와 <code>popleft</code>를 써요.</p><p><b>섬</b>: 상하좌우로 이어진 땅 칸의 덩어리. 대각선은 이어진 것이 아니에요.</p>`],
  ["최단 거리", `<p>거리 기록은 <b>큐에 넣을 때</b> 해요. 그래야 같은 칸이 두 번 들어가지 않아요.</p><pre>dist = {start: 0}
q = deque([start])
while q:
    cur = q.popleft()
    if cur == goal:
        return dist[cur]
    for nxt in grid_neighbors(grid, cur[0], cur[1], "SE."):
        if nxt not in dist:
            dist[nxt] = dist[cur] + 1
            q.append(nxt)
return -1</pre>`],
  ["섬 탐색", `<p>모든 칸을 돌면서, 아직 방문하지 않은 땅을 만나면 그 칸에서 BFS를 해 덩어리 전체에 방문 표시를 해요.</p><ul><li>섬의 개수: BFS를 시작한 횟수</li><li>가장 큰 섬: BFS에서 꺼낸 칸 수의 최댓값</li></ul><p><b>재귀는 쓰지 마세요.</b> 큰 섬에서 <code>RecursionError</code>(재귀 깊이 초과 오류)가 나요. <code>DIRS</code> 순서는 문제마다 다를 수 있어요.</p>`]],
  quiz: [
  ["방문 표시는 언제 해야 하나요?", ["큐에 넣을 때", "큐에서 꺼낼 때", "탐색이 끝난 뒤"], 0, "꺼낼 때 하면 같은 칸이 큐에 여러 번 들어가요."],
  ["['10','01']의 섬은 몇 개인가요?", ["1", "2", "4"], 1, "두 땅은 대각선으로만 닿아 있어요."],
  ["행 범위를 검사할 때 쓰는 길이는?", ["len(grid)", "len(grid[0])"], 0, "행은 len(grid), 열은 len(grid[0])예요."]] },
{ n: 5, title: "bisect 활용", cards: [
  ["용어", `<p><b>bisect</b>: 정렬된 리스트에서 절반씩 범위를 좁혀 위치를 찾는 모듈. 돌려주는 것은 값이 아니라 <b>인덱스</b>(0부터 세는 위치)예요.</p><ul><li><code>bisect_left(a, x)</code>: 처음으로 x <b>이상</b>인 값이 나오는 위치</li><li><code>bisect_right(a, x)</code>: 처음으로 x<b>보다 큰</b> 값이 나오는 위치</li></ul><pre>a = [2, 4, 4, 6, 9]
bisect_left(a, 4), bisect_right(a, 4)   # 1, 3
bisect_left(a, 5), bisect_right(a, 5)   # 3, 3</pre>`],
  ["개수와 가까운 값", `<ul><li>x와 같은 개수: <code>right(x) - left(x)</code></li><li>[lo, hi]에 드는 개수: <code>right(a, hi) - left(a, lo)</code> (lo &gt; hi이면 0)</li><li>x보다 큰 개수: <code>len(a) - right(x)</code></li><li>x 이하의 최대: <code>i = right(x)</code> → <code>a[i-1]</code> (i == 0이면 없음)</li><li>x 이상의 최소: <code>i = left(x)</code> → <code>a[i]</code> (i == len(a)이면 없음)</li></ul>`],
  ["자주 틀리는 점", `<ul><li>i가 0일 때 <code>a[i-1]</code>은 맨 뒤 원소를 가리켜요. <code>i &gt; 0</code>을 먼저 확인하세요.</li><li>i가 <code>len(a)</code>이면 <code>a[i]</code>는 범위 밖이에요.</li><li><code>a.count(x)</code>나 <code>for</code>로 전부 보면 큰 입력에서 시간 초과예요.</li></ul>`]],
  quiz: [
  ["a = [1,3,3,3,7]에서 bisect_right(a, 3)은?", ["1", "3", "4"], 2, "3보다 큰 첫 값 7의 위치는 4예요."],
  ["x 이하의 가장 큰 값을 찾을 때 쓰는 것은?", ["bisect_right 위치의 앞 칸", "bisect_left 위치", "bisect_right 위치"], 0, "i = bisect_right(a, x)이면 a[i-1]이에요."],
  ["x보다 ‘작은’ 원소의 개수는?", ["bisect_left(a, x)", "bisect_right(a, x)", "len(a) - bisect_left(a, x)"], 0, "처음으로 x 이상이 나오는 위치가 x 미만의 개수예요."]] }
];
