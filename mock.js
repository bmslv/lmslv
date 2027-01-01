// Content for the DSA Mock Test: original practice questions, not taken from any college exam.
const q = (id, text, options, answer, explain, code) => ({ id, text, options, answer, explain, code })
export const QUIZ = [
  q('q1', 'A queue is built from two stacks, moving items across only when the output stack is empty. What is the amortised cost of a dequeue?', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 0, 'Each item is moved between the stacks at most once, so n operations cost O(n) in total.'),
  q('q2', 'What does removing the smallest item from a binary min-heap of n items cost?', ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], 1, 'The last item moves to the root and sifts down at most the height of the heap.'),
  q('q3', 'Which traversal visits the keys of a binary search tree in increasing order?', ['Preorder', 'Postorder', 'Inorder', 'Level order'], 2, 'Inorder visits the left subtree, then the node, then the right subtree.'),
  q('q4', 'Quick sort always picks the first item as pivot. What is its running time on an already sorted array?', ['O(n)', 'O(n log n)', 'O(log n)', 'O(n²)'], 3, 'Every partition removes only one item, giving n + (n-1) + … steps.'),
  q('q5', 'Consider this postfix expression:', ['11', '16', '13', '10'], 0, '3 × 2 = 6 is worked out first, then 5 + 6 = 11.', '5 3 2 * +'),
  q('q6', 'A hash table uses chaining. What is the worst-case time to look up a key among n keys?', ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], 2, 'All keys may fall into one bucket, leaving a list of length n to scan.'),
  q('q7', 'How much extra space does the slow-and-fast pointer method need to detect a cycle in a linked list?', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 0, 'Only two pointers are kept, whatever the length of the list.'),
  q('q8', 'A binary tree has height h, where a single node has height 0. What is the most nodes it can have?', ['2^h', '2^h - 1', '2^(h+1) - 1', 'h²'], 2, 'Level i holds up to 2^i nodes; adding levels 0 to h gives 2^(h+1) - 1.'),
  q('q9', 'When can Dijkstra’s algorithm give a wrong shortest path?', ['When the graph has a cycle', 'When some edge weight is negative', 'When the graph is directed', 'When two paths are equally long'], 1, 'It never revisits a settled vertex, which is only safe when edges cannot reduce a distance.'),
  q('q10', 'A program defines:', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 2, 'Each call waits for the next one, so n frames are open at once.', 'int f(int n) {\n    if (n <= 1) return 1;\n    return n * f(n - 1);\n}'),
  q('q11', 'Which pair of structures gives an LRU cache O(1) get and put?', ['Array and stack', 'Hash map and doubly linked list', 'Heap and queue', 'Binary search tree and array'], 1, 'The map finds the node, and the list moves it to the front in constant time.'),
  q('q12', 'Which balance factors are allowed at a node of an AVL tree?', ['0 only', '-1, 0 and 1', '-2 to 2', 'Any value'], 1, 'A difference of 2 or more triggers a rotation.'),
  q('q13', 'Which of these sorting methods is stable in its standard form?', ['Heap sort', 'Quick sort', 'Selection sort', 'Merge sort'], 3, 'When two items are equal, merging takes the one from the left half first.'),
  q('q14', 'A circular queue of array size N keeps one slot empty. Which condition means it is full?', ['front == rear', '(rear + 1) % N == front', 'rear == N - 1', '(front + 1) % N == rear'], 1, 'If advancing rear would land on front, no free slot remains.'),
  q('q15', 'What does building a heap from n unsorted items bottom-up cost?', ['O(n)', 'O(n log n)', 'O(log n)', 'O(n²)'], 0, 'Most nodes are near the leaves and sift down only a short way; the total is linear.'),
  q('q16', 'Which structure does Kruskal’s algorithm use to avoid making a cycle?', ['Stack', 'Priority queue', 'Disjoint set union', 'Hash table'], 2, 'An edge is skipped when both ends are already in the same set.'),
  q('q17', 'Fibonacci is computed recursively with memoisation. How does the number of computed subproblems grow with n?', ['Constant', 'Linear', 'Quadratic', 'Exponential'], 1, 'Each value from 0 to n is worked out once and then reused.'),
  q('q18', 'Which traversal suits freeing every node of a binary tree?', ['Preorder', 'Inorder', 'Postorder', 'Level order'], 2, 'Both children are freed before their parent, so no pointer is lost.'),
  q('q19', 'Consider this code:', ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], 1, 'The outer loop runs log n times and the inner loop n times.', 'for (int i = 1; i < n; i *= 2)\n    for (int j = 0; j < n; j++)\n        count++;'),
  q('q20', 'What does looking up a word of length L in a trie holding n words cost?', ['O(n)', 'O(n log L)', 'O(log n)', 'O(L)'], 3, 'One step is taken per letter, regardless of how many words are stored.'),
]
const seq = n => Array.from({ length: n }, (_, i) => i + 1).join(' ')
const p = (id, title, difficulty, statement, walkthrough, task, inputFormat, outputFormat, constraints, tests, explanation) => ({ id, title, difficulty, points: 100, statement, walkthrough, task, inputFormat, outputFormat, constraints, explanation, tests: tests.map(([input, output], i) => ({ input, output, sample: i < 2 })) })
Object.assign(QUIZ.find(x => x.id === 'q5'), { ask: 'What is its value?' })
Object.assign(QUIZ.find(x => x.id === 'q10'), { ask: 'How much call-stack space does f(n) use?' })
Object.assign(QUIZ.find(x => x.id === 'q19'), { ask: 'What is its running time?' })
for (const x of QUIZ.slice(0, 3)) x.section = 'Technical Aptitude'
for (const x of QUIZ.slice(-2)) x.section = 'Analytical & Logical Reasoning'
export const PROBLEMS = [
  p('p1', 'Shelf Rotation', 'Beginner', 'A shelf holds `N` books in a row. Each day the last book is moved to the front.', 'books: 1 2 3 4 5, K = 2\nday 1: 5 1 2 3 4\nday 2: 4 5 1 2 3', 'Print the row of books after `K` days.', 'Line 1: N and K.\nLine 2: N integers, the books from left to right.', 'One line: the N books after K days.', '1 <= N <= 100000\n0 <= K <= 10^9', [['5 2\n1 2 3 4 5', '4 5 1 2 3'], ['3 3\n7 8 9', '7 8 9'], ['1 1000000000\n4', '4'], ['4 5\n1 2 3 4', '4 1 2 3'], ['2 0\n6 9', '6 9'], [`100000 1\n${seq(100000)}`, `100000 ${seq(99999)}`]], 'After N days the shelf looks the same again, so only `K mod N` days matter.'),
  p('p2', 'Matching Lids', 'Beginner', 'Boxes are written as ( [ { and their lids as ) ] }. The most recently opened box must be closed first, with its own kind of lid.', '( [ ] )  -> every lid fits\n( [ ) ]  -> ) arrives while [ is open', 'Print `YES` if every box is closed correctly, otherwise `NO`.', 'One line: the string S.', 'YES or NO.', '1 <= length of S <= 100000', [['([])', 'YES'], ['([)]', 'NO'], ['(((', 'NO'], ['{}[]()', 'YES'], [')', 'NO'], ['{[()()]}', 'YES'], ['('.repeat(50000) + ')'.repeat(50000), 'YES'], ['['.repeat(50000) + ')'.repeat(50000), 'NO']], 'In the second example the round lid arrives while the square box is still open.'),
  p('p3', 'Next Taller Tree', 'Intermediate', '`N` trees stand in a line. Standing at a tree and looking right, you see the first tree that is strictly taller.', 'heights: 4 2 5 1\n4 -> 5\n2 -> 5\n5 -> none\n1 -> none', 'For each tree print the height of the first taller tree to its right, or `-1` if there is none.', 'Line 1: N.\nLine 2: N integers, the heights.', 'One line with N integers.', '1 <= N <= 100000\n1 <= height <= 10^9', [['4\n4 2 5 1', '5 5 -1 -1'], ['3\n3 3 3', '-1 -1 -1'], ['5\n1 2 3 4 5', '2 3 4 5 -1'], ['5\n5 1 2 3 6', '6 2 3 6 -1'], ['1\n7', '-1'], [`100000\n${seq(100000).split(' ').reverse().join(' ')}`, Array(100000).fill(-1).join(' ')]], 'Trees of equal height do not count as taller.'),
  p('p4', 'Way Out', 'Intermediate', 'A floor plan is a grid. A dot is open floor and # is a wall. You can move up, down, left or right.', '. . #\n# . .\n# # .\npath: right, down, right, down = 4 moves', 'Print the fewest moves from the top-left to the bottom-right cell, or `-1` if there is no way.', 'Line 1: R and C.\nNext R lines: the plan, C characters each.', 'One integer.', '1 <= R, C <= 300\nThe top-left and bottom-right cells are open.', [['3 3\n..#\n#..\n##.', '4'], ['2 2\n.#\n#.', '-1'], ['1 1\n.', '0'], ['3 4\n....\n.##.\n....', '5'], ['1 5\n..#..', '-1'], ['2 3\n...\n##.', '3'], [`300 300\n${('.'.repeat(300) + '\n').repeat(300)}`, '598']], 'In the second example walls block both ways out.'),
  p('p5', 'Lights On', 'Intermediate', 'A hall has `N` bookings. The lights are on whenever at least one booking is running.', '1 to 4 and 3 to 6 overlap  -> on from 1 to 6\n8 to 9 stands alone        -> on from 8 to 9\ntotal: 5 + 1 = 6 hours', 'Print the total time the lights are on.', 'Line 1: N.\nNext N lines: the start and end of a booking.', 'One integer.', '1 <= N <= 100000\n0 <= start < end <= 10^9', [['3\n1 4\n3 6\n8 9', '6'], ['2\n1 5\n5 7', '6'], ['3\n1 10\n2 3\n4 5', '9'], ['1\n0 1000000000', '1000000000'], ['2\n2 4\n2 4', '2'], [`50000\n${Array.from({ length: 50000 }, (_, i) => `${2 * i} ${2 * i + 1}`).join('\n')}`, '50000']], 'Overlapping hours are counted only once.'),
  p('p6', 'Exact Fare', 'Advanced', 'A ticket machine accepts `N` kinds of coin, and you have plenty of each kind.', 'coins: 1 5 6, fare: 10\n6 + 1 + 1 + 1 + 1 = 5 coins\n5 + 5             = 2 coins', 'Print the fewest coins that add up to exactly the fare, or `-1` if it cannot be done.', 'Line 1: N and the fare F.\nLine 2: N coin values.', 'One integer.', '1 <= N <= 50\n0 <= F <= 10000', [['3 10\n1 5 6', '2'], ['1 3\n2', '-1'], ['2 0\n3 4', '0'], ['3 11\n1 4 5', '3'], ['1 7\n7', '1'], ['2 1\n5 9', '-1'], ['3 9999\n1 2 3', '3333'], ['1 10000\n1', '10000']], 'Always taking the biggest coin first does not work in the first example.'),
]
export const MOCK_ID = 'dsa-mock-test'
export const MOCK_TITLE = 'CCO SEE L to V Section January 2027'
export const mockContest = (title = MOCK_TITLE) => ({
  id: MOCK_ID, mock: true, title, description: 'A practice test in two stages: a DSA quiz, then coding problems.',
  startTime: new Date().toISOString(), endTime: new Date(Date.now() + 150 * 6e4).toISOString(), createdAt: new Date().toISOString(), duration: 150,
  participants: 724, problemCount: PROBLEMS.length, submissionLimit: 5, languages: ['PYTHON'],
  proctoring: { noPaste: true, noTabSwitch: true, fullscreen: true }, organizer: 'Demo', category: 'Practice',
  registered: true, finished: false, problems: structuredClone(PROBLEMS), submissions: [], events: [],
  quiz: { minutes: 30, questions: structuredClone(QUIZ), answers: {}, startedAt: null, done: false },
})

// Python starter for each problem: the input is read for you, then a TODO. The worked answer replaces the TODO.
const main = (read, todo) => `import sys\n\n\ndef main():\n${read.map(l => '    ' + l + '\n').join('')}\n    # TODO: ${todo}\n\n\nmain()\n`
const DATA = 'data = sys.stdin.read().split()'
const STARTERS = {
  p1: main([DATA, 'n = int(data[0])', 'k = int(data[1])', 'books = data[2:2 + n]'], 'print the row of books after k days'),
  p2: main(['s = sys.stdin.readline().strip()'], 'print YES if every box is closed correctly, otherwise NO'),
  p3: main([DATA, 'n = int(data[0])', 'h = [int(tok) for tok in data[1:1 + n]]'], 'print the next taller height for each tree, or -1'),
  p4: main([DATA, 'r = int(data[0])', 'c = int(data[1])', 'grid = data[2:2 + r]'], 'print the fewest moves to the bottom-right cell, or -1'),
  p5: main([DATA, 'n = int(data[0])', 's = [int(tok) for tok in data[1:1 + 2 * n:2]]', 'e = [int(tok) for tok in data[2:2 + 2 * n:2]]'], 'print the total time the lights are on'),
  p6: main([DATA, 'n = int(data[0])', 'fare = int(data[1])', 'coins = [int(tok) for tok in data[2:2 + n]]'], 'print the fewest coins that make the fare, or -1'),
}
for (const x of PROBLEMS) x.starter = STARTERS[x.id]
const ANSWERS = {
  p1: `k %= n
print(*(books[n - k:] + books[:n - k]))`,
  p2: `pairs = {')': '(', ']': '[', '}': '{'}
stack = []
for ch in s:
    if ch in '([{':
        stack.append(ch)
    elif not stack or stack.pop() != pairs[ch]:
        print('NO')
        return
print('NO' if stack else 'YES')`,
  p3: `answer = [-1] * n
waiting = []
for i in range(n):
    while waiting and h[waiting[-1]] < h[i]:
        answer[waiting.pop()] = h[i]
    waiting.append(i)
print(*answer)`,
  p4: `moves = {(0, 0): 0}
queue = [(0, 0)]
for x, y in queue:
    for a, b in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
        if 0 <= a < r and 0 <= b < c and grid[a][b] == '.' and (a, b) not in moves:
            moves[a, b] = moves[x, y] + 1
            queue.append((a, b))
print(moves.get((r - 1, c - 1), -1))`,
  p5: `total = 0
lit_until = 0
for start, end in sorted(zip(s, e)):
    total += max(0, end - max(start, lit_until))
    lit_until = max(lit_until, end)
print(total)`,
  p6: `best = [0] + [10 ** 9] * fare
for amount in range(1, fare + 1):
    for coin in coins:
        if coin <= amount:
            best[amount] = min(best[amount], best[amount - coin] + 1)
print(best[fare] if best[fare] < 10 ** 9 else -1)`,
}
// Worked answers for the "Fill answer" demo menu. Never sent with the contest itself.
export const SOLUTIONS = Object.fromEntries(Object.entries(ANSWERS).map(([id, a]) => [id, STARTERS[id].replace(/    # TODO.*\n/, () => a.split('\n').map(l => '    ' + l + '\n').join(''))]))
