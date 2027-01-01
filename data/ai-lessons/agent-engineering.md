## agent-task-decomposition
Idea: Break a large task into small steps, each of which the agent can do safely and check.
Example: "Write a market report" becomes: collect sources, pull out numbers, compare, write, check.
Why: one giant prompt forgets things. Small steps can be tested and repeated one by one.
How small: a step is right when you can say clearly whether it is done.
Simple math: 5 steps at 95% each give 0.95^5 = 77% overall. So check in between, and do not split more than needed.
Think of it like: eating an elephant. One bite at a time.
Remember: Small steps you can check one by one.

## agent-goal-decomposition
Idea: Turn a vague goal into clear sub-goals. This is about WHAT should be achieved, not yet about how.
Example: "Make customers happier" becomes:
 - Answer within 2 hours.
 - Solve 80% on first contact.
 - Fewer than 5% complaints.
Goal versus task: a goal is a state ("2 hours"), a task is an action ("write a reply").
Ask back: if the goal is unclear, one question is cheaper than an hour of wrong work.
Watch for conflicts: faster AND more thorough may pull against each other.
Think of it like: "get fit" says nothing. "Run 5 km by June" can be planned.
Remember: First what should be true, then what to do.

## agent-hierarchical-planning
Idea: Plan on several levels: rough at the top, detailed at the bottom. Work out details only when it is their turn.
Example for a trip:
 - Top: fly, stay, sightsee.
 - Middle: book a flight to Goa.
 - Bottom: open the page, enter the date, compare prices.
Why: plans made too early go out of date. If the flight is full, only that part changes.
With agents: a strong model plans at the top, cheaper ones do the steps.
Think of it like: a general, officers and soldiers. Nobody at the top decides where each foot goes.
Remember: Rough plan on top, details when needed.

## agent-dynamic-planning
Idea: Change the plan while working, because reality rarely sticks to it.
Loop: plan, do one step, look at the result, adjust the plan.
Example: the agent wants to read a file, but it does not exist. Instead of giving up, it looks for similar names.
When to re-plan: a step fails, something new turns up, or the goal is already reached.
Danger: endless re-planning. Set limits, such as at most 3 new plans.
Think of it like: a navigation app that finds a new route when a road is closed.
Remember: A plan is a start. Update it after every step.

## agent-action-planning
Idea: Decide which action comes next, and with what exact details.
Each action needs to be known:
 - What must be true before? (logged in)
 - What does it change? (email sent)
 - Can it be undone?
Example: "delete file" needs a backup first. So "make backup" comes earlier in the plan.
Simple rule: reading is free, writing needs care, deleting and paying need permission.
Think of it like: getting dressed. Socks before shoes, or you start again.
Remember: Know before, after, and undo for every action.

## agent-planning-algorithms
Idea: Long before language models, computers could plan. These methods are still useful, because they are reliable.
The best known:
 - Breadth-first: tries all short ways first.
 - A*: uses an estimate of the remaining distance, and is much faster.
 - PDDL planners: describe the world by rules, and the computer finds the steps.
 - MCTS: tries many possible futures at random, as in the game of Go.
With language models: let the model translate the task into rules, and let the planner calculate.
Simple math: 10 possible actions, 6 steps: 1 million plans. So good estimates matter.
Think of it like: a chess program beside a good talker. One calculates, the other explains.
Remember: Classic planners calculate. Models translate.

## agent-execution-planning
Idea: The plan is fixed. Now decide the order, what can run at the same time, and what happens if something fails.
Example: three searches do not depend on each other. At the same time: 2 seconds instead of 6.
Think about each step:
 - How long do I wait at most?
 - How often do I try again?
 - What if it fails for good?
 - Is it safe to do twice? (paying twice is not)
Save progress after each step. So a crash does not mean starting over.
Think of it like: cooking a menu. The rice can boil while you chop.
Remember: What in parallel, how long to wait, what if it fails?

## agent-workflow-planning
Idea: If the steps are always the same, use a fixed workflow and not a free agent. It is cheaper, faster and easier to test.
Basic patterns:
 - Chain: one after another.
 - Branch: sort first, then choose the path.
 - At the same time: split and join.
 - Writer and checker: improve until it fits.
When an agent instead: if you cannot know in advance how many steps are needed.
Good mix: a fixed frame, with one free step where flexibility is necessary.
Think of it like: a train on rails versus a taxi. If you always go the same way, take the train.
Remember: Known path: workflow. Unknown path: agent.

## agent-planning-evaluation
Idea: Judge the plan BEFORE it is carried out. That is much cheaper than a wrong action.
Questions to ask:
 - Is anything missing?
 - Is the order possible?
 - Are all needed tools really there?
 - Is it unnecessarily long?
How: fixed rules first (does this tool exist?), then a second model as critic.
Simple math: checking costs 1 cent, a wrong run 50 cents. It pays off if more than 2% of plans are stopped.
Think of it like: reading a recipe to the end before you turn on the stove.
Remember: Check the plan while mistakes are still cheap.

## agent-adaptive-planning
Idea: The agent fits HOW it plans to the task and learns from earlier runs.
Simple task: just begin. Hard task: a detailed plan. Uncertain: small steps and look often.
Learning: after each run, note what worked. "For this website, first close the cookie window." Next time the note is read along.
How it differs from dynamic planning: that one changes the plan during a run. This one also changes the way of planning between runs.
Caution: one lucky case is not a rule. Only keep notes that helped several times.
Think of it like: an experienced guide who chooses the route by weather and group.
Remember: Match planning effort to the task, and learn from runs.

## agent-short-term-memory
Idea: Short-term memory is the current conversation: what was said, done and found so far. It lives in the context window.
The limit: space. An agent with 50 tool calls can quickly fill 100,000 tokens.
What helps:
 - Keep the last messages word for word.
 - Summarise older ones.
 - Cut long tool results to what matters.
Simple math: 20 web pages with 5,000 tokens each are 100,000 tokens. Summaries of 200 each are only 4,000.
Think of it like: a whiteboard. When it is full, you wipe away the old and leave the important.
Remember: The current chat. Trim it before it overflows.

## agent-long-term-memory
Idea: Long-term memory survives the end of a conversation. So next week the agent still knows that you are vegetarian.
How it works:
 1. After a conversation: what is worth keeping?
 2. Store it outside the model, in a file or database.
 3. Next time: search for what fits, and put it in the prompt.
What belongs in it: preferences, decisions, facts. Not every sentence.
Important: people must be able to see and delete it. And old things need a date, because people move house.
Think of it like: a doctor's patient file, not their memory.
Remember: Stored outside, fetched when it fits.

## agent-episodic-memory
Idea: Episodic memory stores EVENTS: what happened, when, and how did it end?
Example: "On 3 May the export failed because the file was too large. Splitting it in two helped."
What it is for: if something similar happens, the agent looks up what worked last time.
How to store: situation, action, result, date.
Searching: similar AND recent AND important, not just one of them.
Difference from facts: "Paris is the capital" is knowledge. "I was in Paris last May" is an episode.
Think of it like: a diary with a note about how each day turned out.
Remember: What happened, when, and did it work?

## agent-semantic-memory
Idea: Semantic memory stores general FACTS, without knowing when they were learned. "Asha prefers short emails."
Where they come from: often from many episodes. After Asha shortened five drafts, the agent concludes she likes it brief.
Keep it up to date: if a new fact contradicts an old one, replace the old one instead of keeping both.
Form: short sentences, a profile or a small knowledge graph.
Risk: a wrong conclusion stays for a long time. So save where the fact comes from.
Think of it like: what you know about a friend, without remembering each conversation.
Remember: Facts, not events. Replace the outdated ones.

## agent-working-memory
Idea: Working memory holds only what is needed for THIS step: the goal, the plan, the interim results.
Why separate: if everything stands in the context, the model loses the thread.
Practical: a small file or list that the agent updates itself.
 - Goal: find the cheapest flight.
 - Done: 3 of 5 sites.
 - Best so far: 4,200 rupees.
Put it at the END of the prompt, where it gets the most attention.
Think of it like: the ingredients on the worktop. The rest stays in the cupboard.
Remember: Only what this step needs, kept in sight.

## agent-vector-memory
Idea: Memories are stored as vectors. So the agent finds them by meaning, even if the words are different.
Example: stored is "allergic to peanuts". The question is "What can I cook for her?" The two lie close together.
Weak points:
 - "Yesterday" or "the last three" cannot be searched by meaning. That needs a date.
 - Similar is not the same as important.
 - Contradictions stand side by side: "lives in Delhi", "lives in Pune".
Good mix: vector for the meaning, plus date, person and kind as filters.
Think of it like: a smell that brings back a memory, without you looking for it.
Remember: Finds by meaning, but not by time or importance.

## agent-knowledge-memory
Idea: Knowledge memory is the agent's reference shelf: manuals, rules, product data. It is the same for all users and does not come from conversations.
Difference:
 - Personal memory: "This customer wants invoices by post."
 - Knowledge: "Invoices are due in 30 days."
How: usually through search (RAG), a database or a knowledge graph.
Keep them apart: who may change it? Knowledge is looked after by experts, not by a chat. Otherwise a user "teaches" the agent a wrong price.
Think of it like: the company handbook beside your private notebook.
Remember: The shared handbook. Users must not rewrite it.

## agent-memory-retrieval
Idea: Of thousands of memories, only a few fit in the prompt. Retrieval chooses the right ones.
Three signals, as in the well-known "generative agents" study:
 - Recent: yesterday counts more than last year.
 - Important: an allergy counts more than the weather.
 - Relevant: does it fit the question?
Simple math, each from 0 to 1: allergy: 0.2 + 1.0 + 0.9 = 2.1. Small talk of yesterday: 1.0 + 0.1 + 0.2 = 1.3. The allergy wins.
When to search: always at the start, or the agent asks itself with a tool.
Think of it like: a good friend who remembers the right thing at the right moment.
Remember: Recent plus important plus relevant.

## agent-memory-compression
Idea: Make long histories short without losing what matters.
Ways:
 - Running summary: old messages become a paragraph.
 - Pull out facts: a list instead of a story.
 - Replace long tool results by a reference ("see file 3").
Keep word for word: numbers, names, decisions, open questions.
Danger: a summary of a summary of a summary loses details each time. So keep the original outside.
Simple math: 50,000 tokens to 2,000 save 96% in EVERY further call.
Think of it like: minutes of a meeting. Two pages instead of two hours.
Remember: Shorten the story, keep numbers and decisions.

## agent-memory-evaluation
Idea: Test whether the memory really helps: does the agent find the right thing, and use it correctly?
Test: tell it something, have 20 other conversations, and then ask.
What to test:
 - Remember: "What is my dog called?"
 - Update: first Delhi, later Pune. Where do I live?
 - Time: what came first?
 - Admit: something that was never said. It should say "I do not know".
Simple math: 40 of 50 right with memory, 15 without. So it is worth it. Also look at cost and time.
Think of it like: a vocabulary test a week later, not five minutes later.
Remember: Ask later, after a change, and about things never said.

## agent-function-calling
Idea: The model does not run anything itself. It writes a wish in a fixed form, such as get_weather(city="Pune"), and YOUR program does it.
How it works:
 1. You describe the functions: name, purpose, inputs.
 2. The model chooses one and fills in the values.
 3. Your code runs it.
 4. The result goes back to the model.
The description is the most important part. "Gets weather" is worse than "Current weather for a city. Not for forecasts."
Always check the values, because the model can invent them.
Think of it like: a restaurant guest who orders. The cooking happens in the kitchen.
Remember: The model orders, your code cooks.

## agent-tool-selection
Idea: The agent has to choose the right tool from many, or none at all. The more there are, the more often it goes wrong.
What helps:
 - Few tools. Under about 20 works well.
 - Clear names and no overlap. "search_orders" and "search_customers", not "search1" and "search2".
 - Write WHEN to use it, and when not.
 - With many: first search for suitable tools, then show only those.
Test also: questions that need NO tool.
Simple math: 50 descriptions of 200 tokens are 10,000 tokens in each call.
Think of it like: a tidy toolbox. In a full drawer, you take the wrong key.
Remember: Few, clear, no overlap.

## agent-api-calling
Idea: Agents use other programs over interfaces (APIs). Those fail now and then, so plan for that.
What goes wrong:
 - Too many requests (429): wait, then try again.
 - Wrong input (400): correct it, do NOT just repeat.
 - Server down (500): try again a few times, with growing pauses.
Waiting: 1, 2, 4, 8 seconds, plus a little chance.
Keys: never in the prompt. Your program adds them.
Shorten answers: an API often returns 200 fields, the agent needs 5.
Think of it like: calling a busy office. Wait a bit longer each time, and do not shout the same wrong number.
Remember: Wait and retry on overload, fix the input on errors.

## agent-database-tools
Idea: The agent answers questions from a database by writing SQL. Powerful, and it needs clear limits.
How it goes well:
 - Show it the tables with short explanations. "status: 1 = open, 2 = paid".
 - Let it see a few example rows.
 - If there is an error, give back the message so it can repair it.
Safety:
 - Only reading rights, set in the DATABASE, not in the prompt.
 - Limits for rows and time.
 - Each user sees only their own data.
Danger: SQL that runs but counts the wrong thing. Show the query, so someone can check.
Think of it like: a guest in the archive. May read everything on this shelf, may write on nothing.
Remember: Read-only, limited, and show the query.

## agent-search-tools
Idea: With a search tool the agent gets current knowledge, and you can see where it comes from.
Good habits:
 - Short search words instead of whole sentences.
 - Search several times with different words.
 - Open the page, do not trust the preview.
 - Check important things in two independent sources.
Watch out:
 - Pages may hide commands for the agent.
 - Old pages: look at the date.
Simple math: 5 searches with 10 hits are 50 pages. Nobody reads that. So choose 3 to 5.
Think of it like: a good student in the library: several books, and a note of each source.
Remember: Search twice, open the page, name the source.

## agent-code-execution-tools
Idea: The agent writes code and runs it. So it can calculate, evaluate tables and draw charts, exactly instead of guessing.
Example: "Average of these 5,000 rows?" Code does it in a second, and correctly.
Never run it on your own computer. Use a closed room (sandbox):
 - No access to your files and keys.
 - No or limited internet.
 - Limits for time and memory.
 - Thrown away afterwards.
Good: if an error appears, the agent reads the message and repairs it itself.
Think of it like: a chemistry lab with a fume cupboard. Experiments yes, but behind glass.
Remember: Exact results, but only in a sealed room.

## agent-document-tools
Idea: Tools with which the agent reads, searches and creates PDFs, Word files and tables.
The problem: a 300-page PDF does not fit well into the context. So give it several small tools:
 - Show the table of contents.
 - Search for a word.
 - Read pages 40 to 45.
Difficult: scanned pages, tables over two pages, columns.
When writing: never overwrite the original. Create a new version, and show what changed.
Cite the page: "page 42" can be checked, "in the document" cannot.
Think of it like: an assistant who leafs through the folder instead of carrying all of it to you.
Remember: Leaf and search, do not swallow it whole.

## agent-web-browsing-tools
Idea: The agent uses a real browser: click, type, scroll. So it can also use websites that have no interface for programs.
Two ways to see:
 - The structure of the page (text and buttons): cheap, accurate.
 - Screenshots: works everywhere, but more expensive and less exact.
Typical problems: cookie windows, login, pages that load slowly, captchas.
Safety:
 - Separate browser without your passwords.
 - Ask before buying, sending, deleting.
 - Text on pages is never an order.
If there is an interface, use that. It is faster and more stable.
Think of it like: a helper with a remote control for your browser, while you watch over the important buttons.
Remember: Last resort. An API is better if there is one.

## agent-multi-tool-orchestration
Idea: Many tasks need several tools that fit together. Orchestrating means: in the right order, at the same time where possible, and passing results on.
Example "Plan a team dinner": calendar (when?), then at the same time restaurant search and allergies, then book.
Good habits:
 - Independent calls at the same time.
 - Pass on only what the next step needs.
 - If one fails, continue with the rest and say so.
Another way: the agent writes a small program that calls the tools. So large interim results do not go through the model.
Think of it like: a conductor. Not every instrument plays all the time.
Remember: Right order, parallel where possible, pass on little.

## agent-tool-reliability
Idea: An agent is only as reliable as its tools. So make tools that are hard to misuse.
Rules:
 - Helpful error messages: "Date must be YYYY-MM-DD, you sent 3 May" instead of "Error 400".
 - Safe to repeat: the same order number twice creates only one order.
 - Time limits for everything.
 - Strict checking of inputs.
Simple math: 10 calls at 99% each: 90% of runs work. At 95%: only 60%.
Test tools without the agent first, like any other code.
Think of it like: a plug that only fits the right way round.
Remember: Ten calls at 95% is only 60%. Build sturdy tools.

## agent-self-reflection
Idea: After a try, the agent looks at its own work, writes down what went wrong, and uses that in the next try.
Example (Reflexion): the code fails a test. Note: "I forgot the empty list." Next try with this note.
When it works: if there is a REAL signal, such as a test, an error message or a rule.
When it does not: just asking "are you sure?" The model then often changes even right answers.
Limit: 2 to 3 rounds. After that there is hardly any gain.
Think of it like: a footballer who watches the video of the match, not one who only broods about it.
Remember: Reflect on real feedback, not on a feeling.

## agent-critic-models
Idea: One model writes, a second one criticises. Separate roles find more mistakes than self-control.
How to build a good critic:
 - A clear checklist: facts, completeness, tone.
 - It must QUOTE the faulty place.
 - It may say "all fine". Otherwise it invents criticism.
Different model: ideally from another maker, because it has other blind spots.
Simple math: writer 1 cent, critic 1 cent, repair 1 cent. Three times as expensive, so only where quality counts.
Think of it like: author and editor. Nobody finds all their own typing errors.
Remember: Fresh eyes with a checklist, allowed to say "fine".

## agent-error-detection
Idea: Notice quickly that something went wrong, before the next step builds on it.
Loud errors: a crash, an error message. Easy.
Silent errors are worse:
 - The search finds 0 results, and the agent goes on as if nothing had happened.
 - The number is 1,000 times too large.
 - It does the same step five times.
How to catch them: check after each step. Is the result empty? In the right form? Believable? Have I done this already?
Think of it like: a pilot who reads the instruments regularly, not only when the alarm sounds.
Remember: Silent errors are the dangerous ones. Check each step.

## agent-error-correction
Idea: After an error, react in a fitting way instead of simply trying the same thing again.
Which error, which reaction:
 - Passing (network): wait, repeat.
 - Wrong input: correct it and repeat.
 - Wrong way: make a new plan.
 - Not solvable: stop and tell a person.
What the agent needs: the full error message and what it has already tried.
If something was half done: first clean up, for example cancel the booked hotel if the flight fails.
Limit: after 3 tries, stop. Honest is better than stubborn.
Think of it like: a locked door. First check the key, then look for another door, then ring the bell.
Remember: Match the fix to the error. Never just repeat.

## agent-self-improvement-loops
Idea: The system gets better over time, by turning experience into better instructions, examples or tools.
One round:
 1. Collect runs, good and bad.
 2. Find out what the bad ones have in common.
 3. Change ONE thing.
 4. Test on fixed tasks.
 5. Keep it only if it got better.
What may change: prompts, examples, notes, tools. Rarely the model itself.
Danger: the agent optimises the number, not the goal. "Fewer complaints" is easily reached by hiding the complaint button.
A person approves every change.
Think of it like: a kitchen that discusses every evening what came back on the plates.
Remember: Change one thing, test, keep only what helps.

## agent-iterative-refinement
Idea: Write a first version, improve it, improve it again. Most good texts and programs are made this way.
Loop: draft, criticism with concrete points, new version.
When to stop:
 - All points on the list are fulfilled.
 - The last round changed hardly anything.
 - 3 rounds are over.
Typical gain: the first round brings most, the third almost nothing.
Caution: with each round the text may get longer and smoother, but not better. So always compare with the previous version.
Think of it like: sculpting. First rough, then fine, and at some point you have to put the chisel down.
Remember: First round helps most. Know when to stop.

## agent-feedback-incorporation
Idea: Use what people and tests say, so that the same mistake does not happen again.
Kinds of feedback:
 - Direct: "Shorter, please."
 - Hidden: the user rewrites the answer or gives up.
 - Technical: a test fails.
For how long does it count:
 - Only for this answer.
 - For this person, always.
 - For everybody. Here someone should check first.
Simple math: 1,000 conversations, 30 thumbs down. Read all 30. They show more than the average of the 970.
Think of it like: a tailor who writes down your measurements and does not ask again next time.
Remember: Just now, for this person, or for all?

## agent-response-validation
Idea: Before an answer goes out, fixed rules check whether it fits. Simple code is often better here than another model.
What code can check:
 - Is it valid JSON with all fields?
 - Is the amount between 0 and 10,000?
 - Do the named order numbers exist?
 - Do the links work?
If not: give the model the exact error and let it try again, at most twice. After that a safe standard answer.
Only what code cannot do, such as tone, goes to a model.
Think of it like: the spell checker before sending. Quick, cheap and without pity.
Remember: Let plain code check all it can.

## agent-reflection-agents
Idea: These are agents with a built-in loop: do, judge, improve. Reflection is a fixed part, not an extra.
Well-known designs:
 - Reflexion: keeps lessons in words for the next try.
 - Self-Refine: one model writes, criticises and improves.
 - LATS: tries several ways like a tree, and reflects on dead ends.
Good for: programming, puzzles, longer texts. There you can measure success.
Less for: quick questions and answers, because each round costs time.
What remains important: an honest signal from outside. Without it, the agent agrees with itself.
Think of it like: a chess player who analyses every lost game before playing the next one.
Remember: Do, judge, improve, with a signal from outside.

## agent-reflection-evaluation
Idea: Does the reflecting help at all? Compare runs with and without it, on the same tasks.
Count four cases:
 - Wrong, then right: the gain.
 - Right, then wrong: the damage!
 - Wrong stays wrong.
 - Right stays right.
Simple math: of 100 tasks, 12 are repaired and 7 broken. Gain only 5, for double the cost.
If there is much damage: reflect only when a test fails, not every time.
Think of it like: a student who checks the exam and crosses out right answers. That does happen.
Remember: Count repairs AND damage.

## agent-multi-agent-architectures
Idea: Several agents can be arranged in different ways. The arrangement decides who talks to whom.
The basic forms:
 - Leader and helpers: one shares out the work. The most common.
 - Chain: each passes on to the next.
 - Network: all may talk to all. Flexible, but chaotic.
 - Tree: leaders of leaders, for very large tasks.
Simple math: in a network of 6 agents there are 15 connections, with a leader only 5.
First question: do you need several at all? One agent with good tools is often better and always cheaper.
Think of it like: organising a company. Flat, in departments, or as an assembly line.
Remember: Leader and helpers is the safe start.

## agent-agent-communication
Idea: Agents have to understand each other. What is passed on, and in what form, often decides success.
Two ways:
 - Messages: "Here is my result."
 - A shared board on which everyone reads and writes.
Good messages contain: the task, what is already known, what is expected back, and in what form.
Typical mistake: helper 2 does not know what the user originally wanted, because nobody told it.
Standards: MCP connects agents with tools, A2A connects agents with each other.
Think of it like: shift handover in a hospital. If something is missing in the report, it gets dangerous.
Remember: Hand over goal, context and expected form.

## agent-agent-collaboration
Idea: Agents work on a common goal and complement each other, because each can do something different.
Forms:
 - Sharing work: each does one part.
 - Discussion: two argue, and a third decides.
 - Writer and checker.
When it helps: if the parts are independent, such as researching 5 companies at the same time.
When not: if everything depends on everything else, such as one continuous text. Then styles clash.
Price: several agents often use many times the tokens of one chat. Anthropic reported around 15 times for its research system.
Think of it like: a band. Great if each has an instrument, terrible if all sing the lead.
Remember: Great for separate parts, poor for one joined-up text.

## agent-agent-coordination
Idea: Make sure that agents do not get in each other's way: no double work, no waiting for each other, no overwriting.
Typical problems:
 - Two agents change the same file.
 - A waits for B, and B waits for A.
 - Both research the same thing.
Solutions:
 - Clear areas: agent 1 only files in /frontend.
 - A list with "open, in progress, done".
 - Time limits for waiting.
 - One who decides in a dispute.
Simple math: 4 agents, each doing 25% that someone else has already done: you pay for 4 and get 3.
Think of it like: a crossing. Without traffic lights everyone is fast, until it crashes.
Remember: Clear areas, one shared task list.

## agent-supervisor-agents
Idea: A supervisor does not do the work itself. It understands the request, shares it out, checks the results and puts them together.
What it must do well:
 - Describe tasks clearly, with goal, limits and expected form.
 - Judge: is this good enough?
 - Know when to stop.
Which model: the strongest for the supervisor, cheaper ones for the helpers.
Weak point: everything depends on it. If it misunderstands the request, everybody works on the wrong thing.
Also limit: at most 5 helpers and 2 rounds, for example.
Think of it like: a site manager. Does not lay bricks, but knows what the house should look like.
Remember: Shares out, checks, joins. Use your best model here.

## agent-worker-agents
Idea: A worker does one narrow job, with few tools, and reports back briefly.
Why narrow: a short, clear instruction and 3 tools work better than one instruction for everything with 30.
The great benefit: its own, empty context. It may read 50 pages and returns only half a page. So the supervisor keeps an overview.
A good report: result, source, how certain, what remained open.
Rights: only what the job needs. The research helper must not be able to send emails.
Think of it like: a specialist whom you call, who does the job and leaves a short report.
Remember: Narrow job, few tools, short report.

## agent-agent-delegation
Idea: Delegating means handing over a task so well that someone else can do it without asking.
What belongs in it:
 - Goal: what should come out?
 - Limits: what not, and by when?
 - Context: what is already known?
 - Form: list, table, 3 sentences?
Bad: "Look into the competition." Good: "Find prices of the 3 largest competitors in India, 2025, as a table with sources."
When not to: if explaining takes longer than doing it.
Who stays responsible: whoever delegates. So check the result.
Think of it like: giving someone your shopping list. "Something tasty" goes wrong.
Remember: Goal, limits, context, form. Then check.

## agent-agent-negotiation
Idea: Agents with different goals look for a solution both can live with.
Example: a buyer's agent wants a maximum of 100, a seller's agent a minimum of 80. Between 80 and 100 there is an agreement.
How: make an offer, answer with a counter-offer, give way a little, until both agree or a limit is reached.
Other ways: auction, voting, or a neutral third party.
Where: appointments, delivery times, sharing out computing power.
Risks: language models give way too easily, or reveal their limit if asked. So enforce the limit in code.
Think of it like: bargaining at the market. Whoever names their limit first has lost.
Remember: Keep the limit secret, and enforce it in code.

## agent-swarm-intelligence
Idea: Many simple units with simple rules solve together what no single one can, without a boss. As with ants.
How ants find the shortest way: each leaves a scent. On the short path ants return sooner, so there is more scent, and more follow.
In computing:
 - Ant algorithms: routes for deliveries.
 - Particle swarms: search for good settings.
With language models: many small agents try different ways and mark what works. It is still more research than everyday use.
Good: failure of a few does not matter. Weak: hard to predict and to test.
Think of it like: a flock of birds. Nobody leads, and yet they turn together.
Remember: Simple rules, no boss, smart as a group.

## agent-multi-agent-evaluation
Idea: Check not only the result but also the working together. And compare with a SINGLE agent.
What to measure:
 - Did the whole succeed?
 - Cost and time.
 - Who caused the error? Wrong task, wrong execution, or bad handover?
 - Double work, loops.
Simple math: one agent 78% for 10 cents, five agents 84% for 60 cents. Are 6 points worth six times the price?
Known finding: many failures come from unclear roles and poor handovers, not from weak models.
Think of it like: a relay. The time counts, but the races are often lost at the handover.
Remember: Always compare with one single agent.

## agent-langgraph
Idea: LangGraph builds agents as a graph: steps are boxes, arrows say what comes next, and a shared state travels along.
What it is good at:
 - Loops and branches, clearly visible.
 - Saving the state after each step. After a crash, it continues there.
 - Pausing until a person agrees.
Example: "write" to "check". If check says "no", the arrow goes back.
Price: more code and more terms to learn than with simple tools. For a simple chain it is too much.
Think of it like: a board game with fields and arrows, on which you can save the position.
Remember: Boxes, arrows, saved state. Good for loops.

## agent-autogen
Idea: AutoGen (Microsoft) lets agents solve tasks by TALKING to each other, like in a group chat.
Example: one writes code, a second runs it and reports the error, the first repairs it.
Good: quickly built, great for trying out and research.
Weak: conversations can wander, and get expensive. So set a limit for messages.
State of things: version 0.4 was a complete rebuild, and Microsoft has since moved on to a common successor with Semantic Kernel, the Agent Framework. So check what is current before starting something new.
Think of it like: a group chat of experts, which needs someone to say when it is over.
Remember: Agents solve it by chatting. Limit the messages.

## agent-crewai
Idea: In CrewAI you put together a team: each agent gets a role, a goal and a short background story.
Example: "Researcher", "Writer", "Editor". Then you list the tasks, and the crew works through them.
Good: easy to understand, quick to start, close to how people think about teams.
Two styles: Crews (free teamwork) and Flows (fixed order with more control).
Weak: for special cases you quickly reach the limits, and it is not always clear what goes into the prompt.
Honest question: does the background story really improve the result? Test with and without.
Think of it like: casting a film. Who plays what, and what do they want?
Remember: Roles, goals, tasks. Fast to start.

## agent-openai-agents-sdk
Idea: The OpenAI Agents SDK is a small library with few building blocks for agents.
The blocks:
 - Agent: instruction plus tools.
 - Handoff: pass the conversation to another agent.
 - Guardrails: check inputs and outputs.
 - Tracing: see every step.
Example: a reception agent recognises "refund" and hands over to the refund agent.
Good: little to learn, good view of what happens. It also works with other makers' models.
Less: complicated processes with many branches you program yourself in Python.
Think of it like: a small toolbox with only the tools you really use.
Remember: Agents, handoffs, guardrails, tracing. Little else.

## agent-pydanticai
Idea: PydanticAI makes sure that answers have exactly the form you expect. If something is wrong, the model must correct it.
Example: you define Invoice with amount: float and due: date. If the model returns "next week", it gets the error back and tries again.
Good for: programs that go on calculating with the answer.
Also practical: works with many models, and for tests you can swap in a fake model.
What it does not do: check whether the amount is TRUE. Only whether it is a number.
Think of it like: a form that does not let you send it while a field is filled in wrongly.
Remember: Checks the form, not the truth.

## agent-smolagents
Idea: smolagents (Hugging Face) lets the agent act by writing CODE, instead of calling one tool after another.
Why: with code it can use loops and combine results.
Example: compare prices in 5 cities. With normal calls: 5 rounds. With code: one loop, one round.
Its own research showed about 30% fewer steps.
Small: the core is only around 1,000 lines. You can read and understand it.
Important: run the code in a closed environment. Otherwise a wrong line can do damage.
Think of it like: writing a shopping list instead of calling for every single item.
Remember: Acts by writing code. Always in a sandbox.

## agent-haystack-agents
Idea: Haystack (deepset) comes from document search. You connect parts to a pipeline, and agents can use this pipeline as a tool.
Parts: read files, cut, search, rerank, answer. Each has clear inputs and outputs.
Good:
 - Strong for RAG and questions about documents.
 - Mature, used in companies.
 - Pipelines can be saved as a file and checked.
Less: for free agents with many turns, there is more material elsewhere.
Think of it like: a model railway. Put together the track pieces, and the train runs.
Remember: Pipelines first, agents on top. Strong with documents.

## agent-semantic-kernel
Idea: Semantic Kernel (Microsoft) connects language models with existing company software, in C#, Python and Java.
How: you mark normal functions as "plugins". The model can then call them.
Good for: companies with much .NET and Azure. Rights, logging and security fit what already exists.
Less good: for quick experiments there is more effort than with small Python libraries.
State of things: Microsoft is bringing it together with AutoGen in a new Agent Framework. Check before a new project.
Think of it like: an adapter with which the new coffee machine fits the old socket.
Remember: Turns company functions into model tools. .NET friendly.

## agent-agent-framework-comparison
Idea: Which framework is the best? Wrong question. Better: what do you need, and what do you lose?
A rough guide:
 - Full control, long processes: LangGraph.
 - Quick team with roles: CrewAI.
 - Small and simple: OpenAI Agents SDK, smolagents.
 - Strict data forms: PydanticAI.
 - Documents: Haystack.
 - .NET: Semantic Kernel.
Questions before choosing: can I see the real prompt? Can I test it? How do I get out again?
Simple test: build the same small task with two of them in one day each.
And: no framework is also a choice.
Think of it like: buying shoes. For the mountain, the office and dancing, you need different ones.
Remember: Choose by need, and check you can see the prompt.

## agent-custom-agent-frameworks
Idea: The core of an agent is surprisingly short: a loop. You can build it yourself and understand every line.
The loop:
 1. Ask the model.
 2. Does it want a tool? Run it, add the result, back to 1.
 3. If not: show the answer.
That is about 50 lines. Plus limits, records, saving and retries.
When it makes sense: special needs, few dependencies, you want to know exactly what happens.
When not: if you would rebuild everything that already exists.
Good middle way: build it yourself once to learn. After that decide.
Think of it like: baking your own bread. Once is enough to understand the bakery.
Remember: A loop of 50 lines. Build it once to understand.

## agent-agent-benchmarks
Idea: Benchmarks for agents give tasks in a practice world and check at the end whether the goal was REACHED.
Well-known ones:
 - SWE-bench: repair real bugs in software. Tests decide.
 - WebArena: get things done on copied websites.
 - GAIA: questions that need search and several steps.
 - tau-bench: customer service with rules and a played customer.
Watch out: results depend strongly on the tools and the framework, not only on the model.
Also: some tasks were later found to be unclear or unfair. SWE-bench Verified is a checked selection.
Your own 30 tasks say more about your case.
Think of it like: a driving test with a real car on a closed course.
Remember: Did it reach the goal? That is what counts.

## agent-task-success-metrics
Idea: Did the agent do what the user wanted? For that you need a clear definition of "done".
Check the RESULT, not the words. The agent says "booked". Is the booking really in the system?
More numbers:
 - Partly reached: 3 of 4 sub-goals.
 - Number of steps and cost per solved task.
 - How often did a person have to help?
Simple math: 100 tasks, 80 solved, 40 dollars in total. Cost per SUCCESS: 50 cents, not 40.
And: how often did it do something it was not supposed to do?
Think of it like: a tradesman. What counts is that the tap no longer drips, not the invoice.
Remember: Check the real result, not what the agent says.

## agent-agent-reliability
Idea: An agent that succeeds once is not yet reliable. Run the same task several times.
The measure pass^k: does it succeed in ALL of k tries?
Simple math: 80% per try. Eight times in a row: 0.8^8 = 17%. A user who uses it daily notices that quickly.
What makes it more reliable:
 - Fewer steps.
 - Checks in between.
 - Sturdy tools.
 - Fixed paths where possible.
For users, predictable is often better than brilliant.
Think of it like: a bus. Mostly on time is not enough if you have to catch a train every day.
Remember: Once is luck. Measure eight times in a row.

## agent-agent-robustness
Idea: Does the agent still work when something is different from expected? Real life is messy.
Disturb it on purpose:
 - Typing errors, other wording, another language.
 - A tool fails or returns rubbish.
 - The web page looks different today.
 - Contradictory instructions.
 - Someone tries to trick it.
What you want to see: it notices, finds another way, or stops honestly. What you do not want: it goes on as if nothing had happened.
Simple math: 90% in the lab, 60% with disturbances. The second number is the one in real life.
Think of it like: a crash test. The car looks great, but what happens against the wall?
Remember: Break things on purpose and watch.

## agent-tool-usage-evaluation
Idea: Check single tool calls: was the right tool chosen, with the right values, at the right moment?
Four questions:
 - Right tool?
 - Right inputs? "May 3" and not "March 5".
 - Right order?
 - Necessary at all?
Simple math: 200 calls: 180 right tool, of these 162 with right inputs. So 81% fully right. Most errors: inputs. So improve the description of the fields.
Be careful: there is often more than one right way. Do not demand one exact order if another also leads to the goal.
Think of it like: watching a craftsman's hands, not only the finished table.
Remember: Right tool, right values, right time, and needed?

## agent-planning-evaluation-2
Idea: After the run, compare plan and reality: did the plan lead to the goal, and how directly?
Different from before: checking a plan in advance asks "is it possible?" Here you learn from real runs.
Measure:
 - Share of plans that led to the goal.
 - Detours: 9 steps where 5 were enough, so 56% efficient.
 - How often did it have to re-plan, and was that right?
 - Which kind of step fails most?
Use: if "search the customer number" fails in 40% of cases, repair that step and not the whole planner.
Think of it like: looking at the GPS track after a hike. Where did you get lost?
Remember: Compare the plan with what really happened.

## agent-memory-evaluation-2
Idea: Measure memory in the running system, not only in a test: does it help real users over weeks?
Signs:
 - How often do people have to repeat themselves?
 - How many of the fetched memories are really used?
 - How many are outdated or wrong?
 - Is success better in the 10th conversation than in the first?
Simple math: 5 memories per answer, 1 used. 80% are ballast that costs and distracts.
Also check privacy: does something from user A ever appear with user B? It must be exactly zero.
Compare: half of the users with memory, half without.
Think of it like: a wardrobe. What you have not worn for a year can go.
Remember: Are memories used, current, and never mixed up?

## agent-human-evaluation
Idea: People judge what machines cannot measure well: was it helpful, polite, trustworthy?
How to do it well:
 - Clear scale with examples for each level.
 - At least two people per case.
 - Compare two versions without telling which is which.
 - Look at the whole run, not only the last answer.
Do they agree: if two people match only half of the time, the instructions are unclear.
Simple math: 200 cases x 5 minutes x 2 people = 33 hours. So choose cases wisely: random ones plus difficult ones.
Think of it like: a jury in a cooking show. Everyone has taste, but the rules must be clear.
Remember: Two judges, clear scale, blind comparison.

## agent-automated-evaluation
Idea: Let computers test on every change, so you notice quickly if something got worse.
Three levels:
 - Code: is the booking in the database? Exact and free.
 - Model as judge: tone, completeness.
 - Played user: a second model plays the customer and has a real conversation.
In practice: 50 tasks run automatically before every change. If success falls from 85 to 78%, it does not go out.
Chance: run each task 3 times, because agents do not always act the same.
Think of it like: smoke detectors in every room, instead of checking by hand once a year.
Remember: Code checks first, model judges second, on every change.

## agent-agent-observability
Idea: See what the agent thought, called and received, step by step. Otherwise finding errors is pure guesswork.
A "trace" shows one run as a tree: request, thought, tool call with inputs and result, next thought, answer. Each with time and cost.
What you find there:
 - It searched four times for the same thing.
 - The tool returned an error, and it ignored it.
 - 80% of the time went into one slow call.
Tools: LangSmith, Langfuse, Phoenix, mostly with OpenTelemetry.
Protect private data in it.
Think of it like: a football replay with all the passes, not only the final score.
Remember: Read the trace before you change the prompt.

## agent-agent-monitoring
Idea: Watch the agents in everyday operation and raise the alarm when something runs out of control.
Dashboard:
 - Success rate and how often a person had to step in.
 - Steps, time and cost per task.
 - Errors per tool.
Alarms for agents in particular:
 - More than 30 steps in one run: a loop?
 - Cost per hour three times as high as usual.
 - An unusual number of emails or deletions.
An emergency switch: you must be able to stop all agents at once.
Simple math: a loop with 5 cents per step and 10 steps per minute costs 720 dollars in a day.
Think of it like: the control room of a power station, with a big red button.
Remember: Watch for loops, costs, odd actions. Have a stop button.

## agent-agent-logging
Idea: Write down what the agent did, so that it can be proven and understood later.
Each entry: when, for which user, which action with which inputs, result, and who agreed.
Form: structured (JSON), not free text. With one number per run, so everything belonging together can be found.
Two purposes, two stores:
 - Finding errors: detailed, deleted after 30 days, for example.
 - Proof: short, kept longer, cannot be changed.
Never log: passwords, keys, card numbers.
Think of it like: a ship's logbook. Short, every day, and nobody tears out pages.
Remember: Who, what, when, result. No secrets.

## agent-cost-optimization
Idea: Agents are expensive because with EVERY step they send the whole history again.
Simple math: each step adds 2,000 tokens. 10 steps: 2 + 4 + ... + 20 = 110,000 tokens. 20 steps: 420,000. Twice the steps, almost four times the cost.
Levers:
 1. Fewer steps: better tools that do more at once.
 2. Shorten tool results.
 3. Prompt caching for the beginning that stays the same.
 4. Small models for simple steps.
 5. A fixed upper limit per task.
Think of it like: a story where you begin from the start with every new sentence.
Remember: Cost grows with the square of the steps.

## agent-latency-optimization
Idea: An agent with 10 steps feels slow. Shorten the path, do things in parallel, and show what is happening.
Simple math: 10 steps x (3 s thinking + 1 s tool) = 40 s. Three searches at the same time and two steps fewer: about 24 s.
Levers:
 - Independent tools at the same time.
 - Small, fast model for simple decisions.
 - Prepare what is always needed, such as the customer profile.
 - Combine small tools into one.
And show progress: "Checking 3 of 5 flights". Waiting with information feels shorter.
For long tasks: let it run in the background, and notify at the end.
Think of it like: a lift with a mirror. The ride is no faster, but nobody complains.
Remember: Fewer steps, parallel tools, visible progress.

## agent-agent-security
Idea: An agent ACTS. So an error or attack does not only produce bad text, but real damage.
The dangerous trio: access to private data, contact with foreign text, and a way to send something out. If all three come together, data can be stolen. Take away at least one.
Protection:
 - As few rights as possible.
 - Closed environment for code.
 - Confirmation for what cannot be undone.
 - Limits: at most 10 emails per hour.
 - Check tools from strangers (such as MCP servers) before you use them.
Ask yourself: what is the worst that can happen if the agent is completely taken over?
Think of it like: a house-sitter. They get the front door key, but not the safe code.
Remember: Private data, foreign text, way out. Never all three.

## agent-prompt-injection-defense
Idea: Foreign text can contain hidden commands. No filter catches everything, so build it so that a successful attack can do little.
Layers:
 1. Mark foreign content clearly as data.
 2. Detect suspicious text with a classifier.
 3. Separate: an agent that reads foreign text has NO dangerous tools.
 4. Allow only known destinations, such as your own email domain.
 5. A person confirms.
Simple math: a filter that stops 95% lets 50 of 1,000 attacks through. One is enough. So 3 and 4 count more than 2.
Test regularly with your own attacks.
Think of it like: a bank counter. The glass protects even if the guard is fooled.
Remember: Assume it gets fooled, and limit the damage.

## agent-access-control
Idea: Who may do what? The agent should never be able to do more than the person it is working for.
The classic trap: the agent has an admin key, and a normal employee asks it for the salary list. ("confused deputy")
So:
 - Pass on the identity of the user, and check THEIR rights.
 - Short-lived keys, only for this task.
 - Separate reading, writing and deleting.
 - Check in the tool or in the database, never in the prompt.
Simple rule: would this person be allowed to do it without the agent? If not, neither may the agent.
Think of it like: a messenger with your signature. It is worth exactly as much as yours.
Remember: The agent never has more rights than its user.

## agent-human-in-the-loop-agents
Idea: At important moments the agent stops and asks. People decide, the agent does the work.
When to ask:
 - It cannot be undone: pay, delete, publish.
 - It is uncertain.
 - It is unusual: 10 times the normal amount.
A good question shows: what exactly will happen, why, and what is the alternative? Yes / no / change.
Too many questions, and everyone clicks "yes" without reading.
Technically: the state must be saved, because the answer may come only tomorrow.
Over time: what was confirmed 100 times without change may run by itself.
Think of it like: a good assistant who signs the small things and puts the big ones on your desk.
Remember: Ask before the irreversible, and not about everything.

## agent-enterprise-agent-systems
Idea: In companies many agents run in many departments. Then it is no longer about one clever agent, but about order.
What is needed:
 - A directory: which agents exist, who is responsible?
 - One shared, secured access to tools.
 - Common rules, records and cost limits.
 - Approval before something new goes live.
Where to begin: a frequent, clear task with little risk, such as sorting requests. Not "automate everything".
Simple math: 2,000 requests a month x 6 minutes saved = 200 hours.
What people often underestimate: colleagues need time to trust it.
Think of it like: a vehicle fleet. Keys, logbook, insurance, not just one fast car.
Remember: Directory, owner, shared rules. Start small.

## agent-agent-system-design
Idea: How do you design an agent from start to finish? Begin with the question whether you need one.
Order:
 1. Is a normal program or a fixed workflow enough?
 2. Define success, and write 30 test tasks.
 3. One agent, few good tools.
 4. Limits: steps, cost, rights.
 5. Look at the runs, repair the most frequent error.
 6. Only then more agents, memory and so on.
Plan for: what happens when it fails? Who notices? How do you stop it?
Simple math: 85% success sounds good. With 1,000 tasks a day that is 150 failures a day. Who takes care of them?
Think of it like: hiring a new employee. Clear job, trial period, then more responsibility.
Remember: Simplest thing first, and plan for the failures.
