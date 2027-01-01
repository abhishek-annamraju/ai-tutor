## rag-fixed-chunking
Idea: Cut every document into pieces of the same length, such as 500 tokens, no matter what the text says.
Why cut at all: a search should return the right paragraph, not a 200-page book.
Simple math: a 10,000-token document in 500-token pieces gives 20 pieces.
Good: simple, fast, predictable cost. Always a fair first try.
Weak: it can cut a sentence in half, or split a question from its answer.
Think of it like: slicing bread with a machine. Every slice is equal, even if it goes through the raisin.
Remember: Equal slices. Simple, but it cuts through meaning.

## rag-sliding-window-chunking
Idea: Cut pieces that overlap, like a window moving along the text, so nothing important falls exactly on a cut.
Simple math: window 500, step 400. Piece 1 covers 0-500, piece 2 covers 400-900. 100 tokens appear in both.
Price: a 10,000-token text now gives 25 pieces instead of 20, so more storage and some near-duplicates in the results.
Clean up: if two neighbours are both found, join them before giving them to the model.
Think of it like: panorama photos. Each picture overlaps the last, so no tree is missing.
Remember: Overlap, so no sentence is lost at a cut.

## rag-semantic-chunking
Idea: Cut where the TOPIC changes, not after a fixed number of words.
How it works:
 1. Turn each sentence into a vector.
 2. Compare neighbours.
 3. Where the similarity drops sharply, cut.
Example: three sentences on refunds, then one on opening hours. The cut goes between them.
Price: every sentence must be embedded first, so it is slower. Pieces have very different lengths.
Is it better: sometimes. In several tests, simple cutting was nearly as good. Measure on your own data.
Think of it like: a film editor who cuts when the scene changes, not every 30 seconds.
Remember: Cut where the topic changes.

## rag-recursive-chunking
Idea: Try the most natural cut first. Only if a piece is still too long, use the next finer cut.
The order: chapters, then paragraphs, then sentences, then words.
Example: limit 500. A paragraph with 300 stays whole. One with 900 is split at its sentences.
Why it is the usual standard: nearly as simple as fixed cutting, but it respects paragraphs.
For code or Markdown: use other marks, such as functions or headings.
Think of it like: breaking chocolate. First along the big grooves, and only then along the small ones.
Remember: Big natural breaks first, finer ones only if needed.

## rag-hierarchical-chunking
Idea: Keep small pieces for searching and large ones for reading. Search finds the small piece, and the model receives its big parent.
Why: small pieces match a question precisely. But to answer, the model needs the surroundings.
Simple math: search in pieces of 150 tokens, deliver the section of 1,000 around it.
If several small pieces of the same section are found: deliver the section once.
Price: you must store who belongs to whom.
Think of it like: a street search. You look for the house number, but you are shown the whole neighbourhood.
Remember: Search small, read big.

## rag-late-chunking
Idea: First let the model read the WHOLE document, and only then cut. So each piece already knows its context.
The problem before: "It has 3.8 million inhabitants." Who is "it"? Alone, the piece cannot say. Berlin was named two paragraphs earlier.
How it works: run the long text through the embedding model, get one vector per word, and then average the vectors for each piece.
Condition: an embedding model that can read long texts, such as 8,000 tokens.
Good: no extra language model calls.
Think of it like: reading the whole book before writing notes on each chapter.
Remember: Read everything first, cut afterwards.

## rag-agentic-chunking
Idea: A language model decides where to cut, like a careful editor. It may also give each piece a title or summary.
How: show it the text and ask: "Which sentences belong together as one self-contained statement?"
Good: the best understanding of the content, useful for messy documents.
Weak:
 - Expensive and slow: every document goes through a large model.
 - Not always the same result twice.
Simple math: 100,000 pages x 700 tokens = 70 million tokens, just for cutting.
When: for a small number of very valuable documents, such as contracts.
Think of it like: a human editor instead of a paper cutter.
Remember: An editor cuts. Best sense, highest price.

## rag-contextual-chunking
Idea: Before storing each piece, put a short note in front that says where it comes from and what it is about.
Before: "Revenue grew by 3%."
After: "From the 2023 annual report of firm X, second quarter: Revenue grew by 3%."
Who writes the note: a cheap language model that sees the whole document.
Result: in Anthropic's tests, failed searches fell by 35%, together with keyword search by 49%, and with reranking by 67%.
Cost: bearable, if the document is stored in the prompt cache.
Think of it like: writing the date and place on the back of each old photo.
Remember: Label each piece with where it came from.

## rag-chunk-overlap
Idea: How many words should neighbouring pieces share? Enough that no thought is torn apart, and not so much that you store everything twice.
Usual: 10 to 20%. With 500 tokens, that is 50 to 100.
Simple math: with 50% overlap you store about twice as many pieces. With 10%, about 11% more.
Too little: answers fall between two pieces.
Too much: the top 5 results say nearly the same thing and push out others.
If you cut at paragraphs: you often need no overlap at all.
Think of it like: roof tiles. They overlap just enough that no rain gets through.
Remember: 10-20% is a good start. Then measure.

## rag-chunk-evaluation
Idea: Which way of cutting is best? Do not argue, measure it with your own questions.
How:
 1. Collect 50 to 100 real questions, and mark the passage with the answer.
 2. Cut the documents in different ways.
 3. Count how often the right passage is among the first 5.
Simple math: 300 tokens find 82 of 100, 1,000 tokens find 74. But look at the final answers too, because small pieces may lack context.
Change only ONE thing at a time.
Think of it like: trying on shoes. The size on the box does not tell you whether they fit.
Remember: Same questions, different cuts, count the hits.

## rag-text-embeddings | distance/cosine
Idea: A text embedding turns a passage into a list of numbers, so the computer can search by MEANING instead of by words.
Example: "How do I get my money back?" finds "Refund policy", although no word is the same.
Comparing: cosine similarity. 1 means the same direction, 0 means unrelated.
Simple math: 1 million pieces x 1,024 numbers x 4 bytes = about 4 GB.
Weak points: article numbers such as "XK-4711", and "not". Keyword search helps there.
Think of it like: shelves in a shop. Related things stand close together, whatever their name.
Remember: Search by meaning, not by spelling.

## rag-sentence-embeddings
Idea: For search, a whole sentence or paragraph needs ONE vector. Special models are trained exactly for that.
How one vector is made from many: take the average of all word vectors, or the vector of a special first word.
Use the same way as in training. The wrong one quietly ruins quality.
Questions and answers look different: "How high is Everest?" and "Everest is 8,849 m high". So good search models train with real question-answer pairs.
Think of it like: a one-line label for a moving box. Short, but you know what is inside.
Remember: One passage, one vector, pooled the trained way.

## rag-bge-models
Idea: BGE is a family of free embedding models from BAAI in Beijing. It is a popular choice if you want to run everything yourself.
Sizes: small (384 numbers), base (768), large (1,024).
BGE-M3 can do three things at once:
 - Normal meaning vectors.
 - Word weights, like a keyword search.
 - One vector per word for fine comparison.
It also covers over 100 languages and reads up to 8,192 tokens.
Good to know: some older versions want a short instruction in front of the QUESTION, but not the documents.
Think of it like: a Swiss army knife for searching.
Remember: Free, many languages, three searches in one.

## rag-e5-models
Idea: E5 models (Microsoft) learned from a huge number of natural text pairs on the web, such as question and answer, or title and article.
The most important rule: write "query: " before questions and "passage: " before documents. If you forget it, results get worse without an error message.
Versions:
 - Multilingual: about 100 languages.
 - E5-Mistral: a large language model as the base. Very good, but 4,096 numbers and slow.
Good to know: the similarity scores are usually high, often 0.7 to 1. What counts is the ORDER, not the number.
Think of it like: a club with a password at the door. Without it you get in badly or not at all.
Remember: Never forget "query:" and "passage:".

## rag-openai-embeddings
Idea: OpenAI offers embeddings as a service: send text, get numbers back. No server of your own.
Two sizes: text-embedding-3-small (1,536 numbers, cheap) and -large (3,072, better).
A nice trick: you may simply shorten the list, for example from 3,072 to 1,024, and lose only a little quality. That saves storage. (The idea is called Matryoshka.)
Simple math: 10 million tokens at 2 cents per million cost 20 cents. So embedding is rarely the expensive part.
Consider:
 - Your texts leave your house.
 - If you change model, everything must be recalculated.
Think of it like: a laundry service. Convenient, but your clothes go out of the door.
Remember: Easy and cheap, and the vectors can be shortened.

## rag-cohere-embeddings
Idea: Cohere offers embeddings made for search in companies. You tell it whether a text is a question or a document.
The setting: input_type is "search_query" or "search_document". The model treats them differently.
Strong points:
 - Over 100 languages. A Hindi question finds an English document.
 - Small formats: 8 bits or even 1 bit per number.
 - Newer versions also take images and document pages.
Simple math: 1,024 numbers need 4,096 bytes, with 1 bit only 128. That is 32 times less. Then sort the best hits again with exact numbers.
Think of it like: a post office with separate counters for sending and collecting.
Remember: Say if it is a question or a document.

## rag-multilingual-embeddings
Idea: Texts in different languages, but with the same meaning, get nearly the same vector. So a question in one language finds answers in another.
How it is learned: with translated pairs. "Good morning" and "Suprabhat" should lie together.
Example: an Indian bank has rules in English, and customers ask in Tamil.
Watch out:
 - Small languages are weaker. Test each one.
 - Mixed writing such as Hinglish is hard.
 - Results in the language of the question are often preferred, even if they are worse.
Alternative: translate the question first. Simple, and often surprisingly good.
Think of it like: a map. The mountain stays in the same place, whatever you call it.
Remember: Same meaning, same place, any language.

## rag-image-embeddings | multimodal/joint-embedding
Idea: Images also get a vector, so you can search for similar pictures, or for pictures by text.
In RAG: diagrams, product photos and scanned pages hold knowledge that pure text search never sees.
Three ways:
 - Describe each image with a model and search the description.
 - Embed the image directly.
 - Embed whole document pages as pictures (ColPali), without OCR.
Which one: descriptions are easy to check. Direct vectors keep more detail.
Think of it like: an archive where you can also search the photos, not only the letters.
Remember: Pictures hold answers too. Describe or embed them.

## rag-clip-embeddings | contrastive/retrieval
Idea: CLIP puts pictures and words in the SAME space. So you can type "red bicycle at the beach" and find the photo.
How you use it: embed all pictures once. Embed the question as text. Take the closest pictures.
Simple math: with the original CLIP, a text may have only 77 tokens. So long descriptions are cut off.
What it is bad at: text inside images, numbers in charts, "the cat LEFT of the dog".
An oddity: matching image and text often have a similarity of only about 0.3, because both groups lie a little apart. Compare image-text scores only with each other.
Think of it like: a shared language for photographers and writers.
Remember: Type words, find pictures. Not for charts.

## rag-embedding-evaluation
Idea: Choose the embedding model with your own questions, not by the ranking list.
The list (MTEB): good for a shortlist. But some models were tuned for it, and your data is different.
Your own test: 100 real questions with the right document. Measure:
 - Recall@5: is the right one among the first five?
 - MRR: how far up?
Simple math for MRR: right at place 1, 2 and 4: (1 + 0.5 + 0.25) / 3 = 0.58.
Also compare: speed, price, vector size, languages, licence.
No questions yet? Let a model write some for your documents, and check them by hand.
Think of it like: a test drive on your own roads, not on the maker's race track.
Remember: Shortlist from MTEB, decide on your own questions.

## rag-chromadb
Idea: Chroma is a small vector database you can start with two lines of Python. Ideal for learning and first trials.
What it does: it stores texts, vectors and extra data, and can even make the vectors itself.
Example: collection.add(documents=[...], ids=[...]) and then collection.query(query_texts=["refund"]).
Where it runs: inside your program, as a server, or in Chroma's cloud.
When to change: with many millions of vectors, many users at the same time or strict rules, look at larger systems.
Think of it like: a bicycle. You are off at once, but you would not move house with it.
Remember: Two lines to start. Great for prototypes.

## rag-pinecone
Idea: Pinecone is a vector database as a pure cloud service. You take care of nothing: no servers, no updates.
How you pay: for storage, reading and writing (serverless). Little use costs little.
Useful: namespaces separate customers neatly. Customer A never sees data from customer B, and each search is smaller and cheaper.
Against it:
 - Your data lies with the provider.
 - It cannot run on your own computer.
 - With constant heavy use it can get expensive.
Think of it like: a hotel instead of your own flat. Comfortable, but every night costs money.
Remember: Nothing to run yourself, and you pay for that.

## rag-weaviate
Idea: Weaviate is an open vector database that combines meaning search and keyword search out of the box.
Hybrid search: a setting called alpha mixes both. 0 is only keywords, 1 is only meaning, 0.5 is half and half.
Also built in: modules that make vectors themselves, and strict separation of many customers.
Run it yourself or book it as a cloud service.
To consider: you describe your data in a schema. That takes more thought at the start, and keeps order later.
Think of it like: a kitchen machine with many attachments. It can do a lot, but read the manual first.
Remember: Hybrid search built in, with one mixing dial.

## rag-milvus
Idea: Milvus was built for very large amounts: from hundreds of millions to billions of vectors.
How it manages that: searching, storing and indexing run as separate services. If searching gets tight, you add only search machines.
Three sizes: Lite (in Python), Standalone (one computer), Distributed (Kubernetes).
Choice of index: many kinds, also on the GPU or on disk.
The price: the large version consists of many parts, and someone must look after them. Zilliz offers it as a service.
Think of it like: a container port. Wonderful for huge ships, too much for a rowing boat.
Remember: Made for billions, heavy to run.

## rag-qdrant
Idea: Qdrant is a fast open vector database in Rust. It is strong when you search AND filter at the same time.
Example: "similar shoes, but only size 42, under 3,000 rupees, in stock".
Why that is hard: if you filter afterwards, of 10 hits perhaps none remain. Qdrant respects the filter WHILE it walks through the index.
Also good: shrinks vectors to save memory, and supports word weights for hybrid search.
How to start: one Docker container, or directly in Python for trying out.
Think of it like: a shop assistant who only brings shoes in your size, instead of showing all and then apologising.
Remember: Filters during the search, not after it.

## rag-faiss | knn/approximate-nearest-neighbors
Idea: FAISS (Meta) is not a database but a LIBRARY for extremely fast vector search, also on the GPU.
The most important index types:
 - Flat: compares everything. Exact, slow with many.
 - IVF: sorts into groups, and searches only the closest ones.
 - HNSW: a network of neighbours. Fast, needs memory.
 - PQ: shrinks vectors strongly.
Simple math for IVF: 1 million vectors in 1,000 groups, search 10: compares about 10,000 instead of 1 million.
What is missing: saving texts, filters, users, backups. You have to build that around it.
Think of it like: an engine without a car. Very powerful, but you need the rest too.
Remember: The engine, not the car.

## rag-lancedb
Idea: LanceDB keeps vectors in files on disk or in cloud storage, not in memory. So it is cheap and needs no server.
Comparable to: SQLite. It runs inside your program.
Why that works: the file format Lance is made for fast jumping to single rows.
Good for:
 - Images, sound and text together with their vectors.
 - Large amounts for little money.
 - Programs on your own computer.
 - Going back to older versions of the data.
Less good: very many searches per second with the shortest waiting time.
Think of it like: a well-sorted cellar instead of an expensive shop window.
Remember: Files instead of a server. Big data, small bill.

## rag-pgvector
Idea: pgvector is an add-on for PostgreSQL. You keep vectors in the same database as your other data.
Example: SELECT title FROM docs WHERE customer = 7 ORDER BY embedding <=> $1 LIMIT 5;
The great advantage: no second system. Rights, backups, joins and transactions work as usual. Delete a customer, and the vectors go too.
Index: HNSW (better search) or IVFFlat (faster to build).
How far: several million vectors are usually fine. For hundreds of millions, look at special systems.
Limit: the normal vector type can be indexed up to 2,000 numbers. Longer ones need half precision.
Think of it like: adding a room to your house instead of renting a second flat.
Remember: Already have Postgres? Start here.

## rag-indexing-strategies | knn/nearest-neighbor-search
Idea: An index makes search fast by not looking at everything. In return it may sometimes miss a hit.
The main kinds:
 - None (flat): up to about 100,000 vectors often fast enough, and always exact.
 - HNSW: like motorways and side roads between neighbours. Fast and accurate, needs much memory.
 - IVF: in groups. Smaller, but must be rebuilt when data changes a lot.
 - On disk (DiskANN): for huge amounts.
The dial: search wider = more accurate and slower.
Simple math: 1 million x 768 numbers x 4 bytes = 3 GB. HNSW needs more on top for its links.
Think of it like: a train network. The fast line first, then the local one, then walk.
Remember: Speed for a little accuracy. You set the dial.

## rag-vectordb-benchmarking
Idea: Every maker is the fastest in its own test. So measure with YOUR data and YOUR questions.
Always look at these together:
 - Recall: how many of the true nearest are found?
 - Waiting time, especially the slowest 1% (p99).
 - Searches per second.
 - Memory and price.
The trick in many adverts: a speed without recall says nothing. Anyone can be fast and wrong.
Fair test: set all to the same recall, such as 95%, and then compare speed. Test WITH filters and while new data is coming in.
Think of it like: cars in an advert that only drive downhill.
Remember: Speed means nothing without recall beside it.

## rag-dense-retrieval
Idea: Dense retrieval searches by vectors: question and passages become lists of numbers, and the closest win.
"Dense": nearly every one of the numbers is filled. With word lists, almost all are zero.
Strength: finds other words for the same thing. "Car won't start" finds "Ignition problems".
Weakness:
 - Names, codes, rare terms.
 - Fields it does not know from training.
 - It ALWAYS returns something, even if nothing fits. So set a lower limit.
Think of it like: a librarian who knows what you MEAN, but is bad with shelf numbers.
Remember: Understands meaning, stumbles over codes.

## rag-sparse-retrieval
Idea: Sparse retrieval searches by words. Each text is a long list, with one place per word in the vocabulary, and nearly all are zero.
How it is so fast: a reverse index, like at the back of a book. "Refund: pages 3, 17, 42."
Strength: exact words, article numbers, names. And you can see WHY something was found.
Weakness: "car" does not find "automobile".
Learned versions: SPLADE adds related words by itself.
Simple math: 30,000 words in the vocabulary, 100 in the text: 99.7% zeros.
Think of it like: the index at the back of a textbook.
Remember: Exact words, fast, and easy to explain.

## rag-bm25
Idea: BM25 is the classic formula for keyword search, from the 1990s, and still hard to beat.
It counts three things:
 - How often does the word appear? More is better, but with less and less effect.
 - How rare is it overall? "Mitochondria" says more than "the".
 - How long is the text? Long ones get no unfair advantage.
Simple picture: 10 mentions are not 10 times as good as 1. The gain flattens.
Settings: k1 about 1.2 to 2 and b = 0.75. They rarely need changing.
Always measure it first. If your clever search does not beat BM25, something is wrong.
Think of it like: a detective who pays more attention to a rare footprint than to a common one.
Remember: Rare words count more, repeats count less and less.

## rag-hybrid-search
Idea: Use keyword search and meaning search together, and combine both lists. They make different mistakes, so together they are better.
How to combine: reciprocal rank fusion (RRF). Only the PLACE counts: 1 / (60 + place).
Simple math: document A is 1st and 5th: 1/61 + 1/65 = 0.0318. B is 2nd and 2nd: 1/62 + 1/62 = 0.0323. B wins.
Why places and not points: BM25 may give 23.7 and the vector search 0.81. They cannot be added.
In practice: for most companies the most useful improvement after the first version.
Think of it like: asking a strict accountant and an intuitive colleague, and trusting what both recommend.
Remember: Words plus meaning, joined by rank.

## rag-query-expansion
Idea: Make the question richer before searching, by adding related words or other versions of it.
Example: "laptop slow" becomes "laptop slow, computer performance, memory full, speed up".
Ways:
 - Synonym list: simple, under your control.
 - A model writes 3 to 5 versions. Search all, combine the results.
 - Take useful words from the first hits and search again.
Danger: too many words pull the search in the wrong direction. "Apple" plus "fruit" does not help if you mean the firm.
Price: 5 versions are 5 searches plus one model call.
Think of it like: calling a lost cat by all its nicknames.
Remember: Ask in several ways, catch more.

## rag-query-rewriting
Idea: People ask unclearly and refer to what came before. Rewrite the question so it makes sense alone, and then search.
Example in a chat:
 - "What does the Pro plan cost?"
 - "And for students?"
 - Rewritten: "What does the Pro plan cost for students?"
Without this step, the search looks for "And for students?" and finds nothing useful.
Also useful: split double questions, remove filler words, correct typing errors.
Take a small, fast model. And keep the original question for the answer.
Think of it like: a good receptionist who turns "about that thing from yesterday" into a clear request.
Remember: Make the question stand on its own.

## rag-metadata-filtering
Idea: Limit the search by facts such as date, department, language or customer, before comparing meanings.
Example: "What is the current holiday rule?" Filter: department = HR, valid = yes. So the old version from 2019 does not appear at all.
Before or after: if you filter AFTER the search, perhaps nothing is left of 10 hits. So filter before or during.
Where the facts come from: folder, file name, or a model that reads them out. Plan them when loading, because adding them later is tiring.
For rights, filters are a MUST, not a comfort.
Think of it like: booking a hotel. First city and date, then look for the nicest.
Remember: Narrow by facts first, then search by meaning.

## rag-multi-vector-retrieval
Idea: Give a document several vectors instead of one. A long text has many topics, and one average blurs them all.
What you can embed:
 - Each small piece.
 - A summary.
 - Questions that the text answers.
All point to the same document.
Example: for a table, store a description in words. The search finds the description, and the model gets the real table.
Extreme: one vector per WORD (ColBERT). Very accurate, much storage.
Price: 5 vectors per document are 5 times the storage.
Think of it like: a shop with several doors. Whichever street you come from, you get in.
Remember: Many doors lead to one document.

## rag-multi-hop-retrieval
Idea: Some questions need several searches in a row, because the second depends on the first answer.
Example: "How old is the boss of the company that makes the iPhone?"
 1. Who makes the iPhone? Apple.
 2. Who leads Apple?
 3. When was that person born?
A single search does not find this, because no text holds everything.
How: a model breaks up the question, searches, reads, and decides whether anything is missing.
Simple math: each step right 90% of the time, 3 steps: 0.9^3 = 73%. Errors add up.
Limit: at most 3 to 5 rounds.
Think of it like: a treasure hunt. Each clue leads to the next.
Remember: One answer leads to the next search.

## rag-retrieval-evaluation
Idea: Test the SEARCH separately from the answer. If the right passage is not found, the best model cannot help.
Numbers:
 - Recall@k: is the right one among the first k?
 - Precision@k: how many of the k are useful?
 - MRR: how high is the first right one?
 - nDCG: is the whole order good?
Simple math: 5 found, 2 useful, 4 useful ones exist. Precision 2/5 = 40%, recall 2/4 = 50%.
What matters most in RAG: recall. A missing passage is worse than one too many.
Think of it like: a shopping helper. First check whether the right ingredients are in the bag, and only then judge the cooking.
Remember: Check the search before blaming the model.

## rag-cross-encoders
Idea: A cross-encoder reads question and passage TOGETHER and says how well they fit. More accurate than comparing two vectors, but much slower.
The difference:
 - Two separate vectors: prepared in advance, compared in an instant.
 - Cross-encoder: every pair must be read live.
Simple math: 1 million passages at 5 ms each are 83 minutes. 50 passages are 0.25 seconds.
So: first fetch 50 to 100 quickly, then sort these with the cross-encoder, and keep 5.
Why more accurate: it notices "not", "before" or "except", because every word of the question sees every word of the passage.
Think of it like: a job interview instead of comparing CVs.
Remember: Reads both together. Precise, so only for the top few.

## rag-bge-reranker
Idea: BGE reranker is a free cross-encoder from BAAI. You run it yourself, and your texts stay in-house.
Versions: base and large (small, fast) and v2-m3 (many languages).
How you use it: give it pairs of question and passage, get a number for each, and sort.
About the number: it is not a percentage. It can be negative. Use a sigmoid if you want 0 to 1.
Speed: 50 pairs take well under a second on a GPU, often several seconds on a CPU.
Think of it like: your own tester in the kitchen, instead of sending samples to a lab.
Remember: Free reranker that runs in your own house.

## rag-cohere-rerank
Idea: Cohere Rerank is sorting as a service. You send the question and the hits, and get them back in a better order.
Why it is popular: one call, often a few lines of code, and existing search gets clearly better, even an old keyword search.
What it can do: over 100 languages, longer texts, and partly tables and JSON.
What to consider:
 - One more network call, often 100 to 300 ms.
 - Price per search.
 - Texts go to a provider. For strict cases there are versions in your own cloud.
Think of it like: a sommelier who puts the bottles you already have in the right order.
Remember: One call that re-sorts what you already found.

## rag-colbert
Idea: ColBERT keeps one vector for EVERY WORD, not one for the whole passage. So fine details survive.
How it compares (MaxSim): for each word of the question, look for the best match in the passage, and add up these best values.
Simple math: question words "cheap" and "flight". Best matches 0.9 and 0.8. Sum 1.7.
In between two worlds: more accurate than one vector, much faster than a cross-encoder, because the passages are prepared in advance.
Price: storage. 200 words x 128 numbers per passage. ColBERTv2 shrinks this strongly.
Think of it like: comparing two puzzles piece by piece, not just by the picture on the box.
Remember: One vector per word, best matches added up.

## rag-splade
Idea: SPLADE is a keyword search that has learned to think along. It gives each word a weight and adds related words.
Example: "car repair" becomes: car 2.1, repair 1.9, vehicle 1.2, garage 0.9, engine 0.7.
Good:
 - Finds synonyms, yet stays explainable: you see the words.
 - Works with an ordinary reverse index.
Weak:
 - Needs a neural network for each text.
 - More entries per text, so a slower index than BM25.
Like most models, it is best in the language it was trained on.
Think of it like: a book index that also lists "see also".
Remember: Keyword search that adds the right extra words.

## rag-late-interaction
Idea: "Late interaction" means: question and passage are read separately, and only at the very end do their words meet.
Three ways compared:
 - Early (cross-encoder): together from the first layer. Best, slow.
 - None (one vector each): only the two sums meet. Fast, coarse.
 - Late (ColBERT): prepared separately, compared word by word.
Newer uses: ColPali does this with pictures of document pages. Each part of the page has its vector. So you need no OCR, and see which part matched.
Think of it like: two teams that prepare separately and only discuss the details at the meeting.
Remember: Prepare apart, compare word by word at the end.

## rag-relevance-scoring
Idea: Each hit gets a number: how well does it answer the question? You need a limit below which you show nothing.
The trap: numbers from different systems cannot be compared. 0.8 may be excellent in one and average in another.
How to find the limit: take 100 questions, mark good and bad hits, and choose the number that separates them best.
Example: above 0.7, 90% are useful. Below 0.5, hardly any. So cut in between.
If nothing passes: say honestly "I found nothing about that". That is better than an invented answer.
Think of it like: a pass mark in an exam. Without one, everybody passes.
Remember: Find your own cut-off, and dare to return nothing.

## rag-document-ranking
Idea: Put hits in an order that puts the most useful at the top. Nobody reads page two.
Usually in steps:
 1. Fetch 1,000 quickly.
 2. Sort 100 better.
 3. Sort 10 very carefully.
What counts besides the text: how new, how reliable, how often clicked, whom does it belong to?
Measuring with nDCG: a good hit at place 1 counts fully, at place 3 only half. (1 / log2(place + 1))
Simple math: place 1: 1 / log2(2) = 1. Place 3: 1 / log2(4) = 0.5.
Think of it like: a newspaper. The most important thing belongs on the front page.
Remember: The top places count most.

## rag-context-ranking
Idea: Not only WHICH passages the model gets matters, but also in which ORDER. Things in the middle are overlooked more easily.
What was found ("lost in the middle"): with 20 documents, models answered best when the right one came first or last.
So:
 - Best passage first, second best last.
 - Rather 5 good ones than 20 average ones.
 - Throw out near-duplicates.
Simple math: 20 passages x 500 tokens are 10,000 tokens per question. 5 passages are 2,500. Cheaper, faster, often better.
Think of it like: a speech. People remember the beginning and the end.
Remember: Best passages at the edges, and not too many.

## rag-reranking-evaluation
Idea: Is the reranker worth its time and money? Compare with and without it, using the same questions.
Numbers: nDCG@5 or MRR before and after, plus the waiting time.
Simple math: right passage in the top 5: 70% before, 84% after. Extra time: 150 ms. For most uses that is a good deal.
First check the upper limit: if the right one is not among the 50 candidates, the reranker cannot save it. So also measure recall@50.
And at the end: do the ANSWERS get better too?
Think of it like: hiring an editor. Worth it if the texts improve more than the editor costs.
Remember: A reranker cannot find what search missed.

## rag-graphrag
Idea: GraphRAG (Microsoft, 2024) first builds a network of people, things and relations from the texts. So it can answer questions about the WHOLE collection.
The problem: "What are the main topics in these 1,000 reports?" No single passage holds the answer.
How it works:
 1. A model pulls out entities and relations.
 2. Groups that belong together are found.
 3. Each group gets a summary.
 4. A broad question is answered from the summaries.
Price: building is expensive, since every text goes through a model. Cheaper versions exist, such as LazyGraphRAG.
For simple factual questions, normal RAG is enough.
Think of it like: a map of the whole city instead of single street photos.
Remember: Build a map first, to answer big-picture questions.

## rag-raptor
Idea: RAPTOR builds a tree of summaries: small pieces at the bottom, ever broader overviews above.
How:
 1. Group similar pieces.
 2. Summarise each group.
 3. Group and summarise the summaries again, until only a few are left.
Searching: in all levels at once. A detail question hits the leaves, an overview question hits the top.
Simple math: 1,000 pieces, groups of 10: 100 + 10 + 1 = 111 summaries on top.
Weak point: if documents change often, parts of the tree must be rebuilt.
Think of it like: a book with sentences, chapter summaries and a blurb.
Remember: A tree from details up to the overview.

## rag-self-rag
Idea: In Self-RAG the model decides itself WHETHER to search, and then checks its own answer.
It asks itself:
 - Do I need to look something up?
 - Is this passage useful?
 - Is my sentence supported by it?
 - Is the answer helpful overall?
How: these judgements are special words the model learned in training.
Example: "Write a poem about rain." No search. "Who won yesterday?" Search.
Price: the model must be trained for it. Much of it can also be imitated with prompts.
Think of it like: a careful student who knows when to open the book and marks the source beside each sentence.
Remember: Do I need to look? Is it really supported?

## rag-crag
Idea: Corrective RAG checks the hits BEFORE answering. If they are bad, it looks elsewhere.
Three cases:
 - Good: use them, and cut out what is not needed.
 - Bad: throw away and search the web, for example.
 - Unclear: combine both.
Who judges: a small, fast model.
Why it helps: normal RAG believes whatever the search brings, even nonsense.
Be careful: the web is less reliable than your own documents. In companies, "I do not know" is often the better plan B.
Think of it like: a cook who smells the fish before frying it, and goes shopping again if necessary.
Remember: Check the hits first, have a plan B.

## rag-adaptive-rag
Idea: Not every question needs the same effort. A small sorter chooses the path first.
Three paths:
 - Simple: answer directly. "What is 2 + 2?"
 - Medium: one search. "What is our refund period?"
 - Hard: several searches in a row. "Compare the contracts of 2022 and 2024."
Simple math: 50% simple (0.1 cents), 40% medium (1 cent), 10% hard (5 cents): average 0.95 cents. All on the hard path: 5 cents.
Risk: the sorter is wrong, and a hard question gets a thin answer. So when in doubt, take the larger path.
Think of it like: triage in a hospital. A plaster for a scratch, an operating theatre for an emergency.
Remember: Choose the effort to fit the question.

## rag-agentic-rag
Idea: An agent controls the search. It decides where to look, whether the result is enough, and searches again if not.
Difference: normal RAG is a fixed line: search, answer. Agentic RAG is a loop.
Example: "Why did sales fall in May?" Look at the sales database, then find news about it, then check the stock.
Good: hard questions, several sources.
Weak:
 - Slower and more expensive, often 5 to 10 times.
 - Harder to test, because each run is different.
Limit it: at most 5 rounds, clear stopping rule.
Think of it like: a researcher instead of a vending machine.
Remember: A loop that searches until it is enough.

## rag-hyde
Idea: HyDE lets a model first INVENT an answer, and then searches with this answer instead of the question.
Why that works: a question looks different from an answer. An invented answer looks like the real document, even if details are wrong.
Example: "Why do cats purr?" becomes "Cats purr when relaxed, by vibrating their vocal cords ...". This is close to the real article.
The invented text is thrown away. Only the real hit is used for the answer.
Good: if you have no training data. Weak: if the model knows nothing of your field, it guides the search the wrong way.
Think of it like: drawing a sketch of the lost dog, so others recognise it.
Remember: Search with a made-up answer, keep only real ones.

## rag-knowledge-augmented
Idea: Add secured knowledge to the text search: databases, tables, term lists, knowledge graphs.
Why: some facts do not stand in any text, or must be exactly right. The price belongs to the database, not to a PDF from last year.
Example: "May I take ibuprofen with my blood thinner?" The text search explains, the interaction database gives the secured fact.
How: recognise what the question is about, ask the right source, and give both to the model with a label.
If they contradict each other: decide beforehand which source wins.
Think of it like: a journalist who reads articles but also calls the land registry.
Remember: Texts explain, databases know the exact facts.

## rag-multi-agent
Idea: Several specialised agents share the work: one searches, one checks, one writes.
Example: a question about a takeover. Agent 1 reads contracts, agent 2 the finances, agent 3 the news, and a leader puts it together.
Good: each has its own tools and clear instructions. They can work at the same time.
Weak:
 - Expensive: many calls.
 - Errors are passed on.
 - Hard to find out who was wrong.
First try one agent with good tools. Only split when it really reaches its limit.
Think of it like: a newsroom with reporter, fact checker and editor.
Remember: Split roles only when one agent is not enough.

## rag-enterprise-patterns
Idea: In companies, RAG rarely fails because of the model. It fails because of rights, old documents and missing responsibility.
Patterns that work:
 - Rights travel with every document, and are checked when searching.
 - Every answer shows its source, with a link and date.
 - Changes are taken over within minutes or hours, including DELETIONS.
 - "I do not know" is allowed.
 - A named person looks after each source.
Start small: one department, one kind of question, 100 test questions.
Simple math: 5 versions of the same rule in the system: in the worst case, 4 out of 5 hits are wrong.
Think of it like: moving into a new office. The chairs are easy, the keys are the hard part.
Remember: Rights, sources, freshness, owner. Then the model.

## rag-kg-basics
Idea: A knowledge graph stores facts as a network: things are points, relations are arrows between them.
A fact has three parts: (Marie Curie) - [born in] -> (Warsaw).
Why: you can follow arrows. "Which Nobel Prize winners were born in Poland?" goes from person to city to country.
Compared with a table: tables are good for equal rows, graphs for many different connections.
Known: Google's info box beside the search results, and Wikidata with over 100 million entries.
Think of it like: a pinboard in a crime series, with photos and threads between them.
Remember: Points and arrows: thing, relation, thing.

## rag-ontologies
Idea: An ontology is the rule book for a knowledge graph: what kinds of things exist, and which relations are allowed between them?
Example:
 - Kinds: person, company, city.
 - Rule: "works at" goes from person to company.
 - Rule: every doctor is a person.
What it is good for: recognise errors ("a city works at ...") and draw conclusions. If Asha is a doctor, she is also a person, without anyone writing it down.
Do not overdo it: many projects plan the perfect rule book for months. Start with 10 kinds.
Use what exists: schema.org, or SNOMED CT in medicine.
Think of it like: the rules of a board game. Without them, you only have figures and a board.
Remember: The rule book: which things, which links.

## rag-rdf
Idea: RDF is a worldwide standard for writing facts as three parts: subject, predicate, object. So data from different places can be joined.
The trick: everything has a web address as its name. So "Paris" the city and "Paris" the person are never mixed up.
Asking: with the language SPARQL. SELECT ?p WHERE { ?p bornIn Warsaw }
Compared with Neo4j:
 - RDF: standard, good for exchange and open data.
 - Neo4j: more practical for programs, properties directly on arrows.
Where: Wikidata, libraries, medicine, authorities.
Think of it like: international postal addresses. A letter arrives, whichever country it comes from.
Remember: Three-part facts with worldwide unique names.

## rag-neo4j
Idea: Neo4j is the best-known graph database. It stores points and arrows directly, so following relations is fast.
The language Cypher draws patterns: MATCH (p:Person)-[:WORKS_AT]->(c:Company {name: "Tata"}) RETURN p.name
Why not a normal database: "friends of friends of friends" needs several joins there and gets slow. Here it is just following arrows.
For RAG: it can also store vectors. First find the start point by meaning, then walk along the arrows.
Be careful with language models that write Cypher: give only reading rights and check the query.
Think of it like: a metro map. You follow the line, instead of searching through a list of all stations.
Remember: Draw the pattern, follow the arrows.

## rag-entity-resolution
Idea: Find out whether two entries mean the same thing. "J. Smith", "John Smith" and "Smith, John" may be one person, or three.
Steps:
 1. Compare only likely pairs (for example, same postcode).
 2. Calculate similarity: name, birthday, address.
 3. Decide: same, different, or ask a person.
Simple math: 1 million entries are 500 billion pairs. Groups of 100 by postcode give only about 50 million.
Two kinds of error: merging two people (bad, hard to undo) or keeping one twice. When in doubt, do not merge.
Think of it like: cleaning up your phone contacts after ten years.
Remember: Same or not? Wrong merges hurt most.

## rag-graph-embeddings
Idea: Every point in a graph gets a vector that says where it stands in the network. Similar surroundings, similar vectors.
Well-known ways:
 - Node2Vec: wander randomly through the graph, and treat the paths like sentences.
 - TransE: head + relation should give tail. Paris + "capital of" is about France.
 - Graph networks: each point gathers information from its neighbours.
What for: guess missing arrows ("these two probably know each other"), find similar things, detect fraud.
Simple math for TransE: (2, 1) + (1, 3) = (3, 4). If France is at (3.1, 3.9), the fact is probably true.
Think of it like: judging people by their circle of friends.
Remember: A point is known by its neighbours.

## rag-knowledge-fusion
Idea: Bring together facts from several sources into one graph, and decide what is true when they contradict each other.
Example: source A says 500 employees, source B says 650. Which?
What helps to decide:
 - How reliable is the source?
 - How new is it?
 - How many independent sources say the same?
Caution: ten websites that copied from each other are ONE source.
Good practice: save with each fact where and when it comes from. So you can go back.
Maybe both are right: 500 in 2022, 650 in 2024. Then save the date as well.
Think of it like: a judge with three witnesses, who asks who really saw it.
Remember: Weigh sources, keep the origin, note the date.

## rag-graph-reasoning
Idea: Derive new facts from known ones by following the arrows or applying rules.
Example: Priya is the mother of Ravi. Ravi is the father of Meera. So Priya is Meera's grandmother. Nobody wrote that down.
Three ways:
 - Rules: safe and explainable, but someone must write them.
 - Learned vectors: guess what is missing, with a probability.
 - Language models: walk from point to point and decide where to go next.
Advantage over pure text: you can show the path. "I know this because A to B to C."
Risk: one wrong arrow leads to many wrong conclusions.
Think of it like: a family tree in which you can read relations nobody mentioned.
Remember: Follow arrows to facts nobody wrote down.

## rag-graph-search
Idea: Find things in a graph by walking from point to point, not by comparing words.
Ways:
 - Neighbourhood: everything within 2 steps of this customer.
 - Shortest path: how are these two firms connected?
 - Important points: who has the most important connections? (PageRank)
Be careful with the number: with 50 neighbours each, 1 step gives 50, 2 steps 2,500, 3 steps 125,000 points.
So: limit the steps, and allow only certain kinds of arrow.
In RAG: first find the starting point by meaning, then collect its surroundings.
Think of it like: asking friends of friends for a flat. Two rounds are enough, after that it is half the city.
Remember: Walk few steps. Neighbours multiply fast.

## rag-kg-rag
Idea: The model gets its knowledge from a graph as well as from texts. That gives clear facts and connections over several steps.
How it works:
 1. Recognise what the question is about ("Tata Motors").
 2. Find this point in the graph.
 3. Fetch its surroundings, 1 to 2 steps.
 4. Write the facts as short sentences for the model.
Another way: the model writes a query itself (text to Cypher). Powerful, but it can go wrong.
Good for: relations, lists, "who with whom". Less for: explanations and opinions, where texts are better.
Price: someone must build the graph and keep it up to date.
Think of it like: an encyclopedia plus a family tree on the same table.
Remember: Graph for links, text for explanations.

## rag-observability
Idea: For every answer you must be able to see how it came about: which question, which hits, which prompt, which answer.
What to record per request:
 - The original and the rewritten question.
 - Found passages with their scores.
 - What really went to the model.
 - Answer, time and cost per step.
Why: a user reports a wrong answer. Was the passage not found, or was it there and the model misread it? Without records you can only guess.
Be careful: questions may contain private data. Hide it, limit the time it is stored, and who may look.
Think of it like: an aircraft's flight recorder.
Remember: Record each step, so you can see where it broke.

## rag-monitoring
Idea: Watch the running system for slow changes, before users complain.
Signs:
 - More "I do not know" answers: documents missing?
 - Scores of the hits are falling: new kinds of question?
 - More thumbs down.
 - Longer waiting time, higher cost.
Simple math: "nothing found" rises from 5 to 12%. With 10,000 questions a day these are 700 more disappointed people.
Useful: every week look at 20 random and 20 bad conversations yourself.
And: is the index up to date? Set an alarm if the last update is older than a day.
Think of it like: a fever thermometer. It does not say what is wrong, but that something is.
Remember: Watch the trend, and read 20 real chats a week.

## rag-latency-optimization
Idea: A RAG answer consists of several steps. Measure each, and begin with the slowest.
A typical example:
 - Embed the question: 50 ms
 - Search: 30 ms
 - Rerank: 200 ms
 - Write the answer: 3,000 ms
So faster searching brings almost nothing here. Shorter answers and streaming bring a lot.
More ideas:
 - Do independent steps at the same time.
 - Fewer, shorter passages.
 - Store frequent questions.
 - Skip the search when it is not needed.
Think of it like: a relay team. Train the slowest runner, not the fastest.
Remember: Usually writing is slow, not searching.

## rag-cost-optimization
Idea: The costs of RAG hide mainly in the passages you send along with EVERY question.
Simple math: 10 passages x 500 tokens = 5,000 tokens. With 100,000 questions a month: 500 million tokens. At 1 dollar per million: 500 dollars. With 4 good passages: 200.
Levers:
 1. Fewer but better passages (reranker).
 2. A small model for simple questions.
 3. Store repeated answers and beginnings.
 4. Smaller vectors, if you have many millions.
 5. Only re-embed documents that changed.
Keep an eye on quality: a cheap wrong answer that lands at support is expensive.
Think of it like: luggage on a flight. You pay for every kilo, each time.
Remember: Send fewer, better passages. Every time.

## rag-cache-strategies
Idea: Do not calculate the same thing twice. In RAG there are several places where you can store.
From safe to risky:
 - Embeddings: the same text always gives the same vector.
 - Search results: valid until documents change.
 - Prompt beginnings: the provider stores them.
 - Whole answers to the SAME question.
 - Whole answers to a SIMILAR question (semantic).
Danger with similar: "flight to Delhi" and "flight FROM Delhi" are close, but the answer is wrong.
Never forget: store separately by rights. Otherwise an employee sees the boss's answer.
Simple math: 30% from storage saves about 30% of the model costs.
Think of it like: cooking ahead. Handy, but write the date on it and who may eat it.
Remember: Cache with expiry date and access rights.

## rag-security-access-control
Idea: The search may only find what THIS person is allowed to see. The check belongs in the search, never in the prompt.
Wrong: "Please do not tell about salaries." The model has already seen them and can be tricked.
Right: every passage carries its rights. The filter works before the model sees anything.
More dangers:
 - Rights change: someone leaves the team. Update quickly.
 - Poisoned documents with hidden commands.
 - Logs and caches contain the same secrets.
Test: ask as an intern about the salary of the board. Nothing may come, not even a hint.
Think of it like: a cinema. The ticket is checked at the door, not after the film.
Remember: Filter before the model sees it, not after.

## rag-evaluation-frameworks | rag/rag-evaluation
Idea: Tools such as Ragas, TruLens or DeepEval measure RAG automatically, mostly with a language model as judge.
The usual questions:
 - Faithful: does the answer follow from the passages?
 - Relevant: does it answer the question?
 - Precision of the hits: are they useful?
 - Recall of the hits: is anything missing?
Simple math for faithful: the answer has 5 statements, 4 are supported: 0.8.
How to read: faithful high, but the answer wrong? Then the search brought the wrong thing.
Trust only after checking: compare the judge with 50 human judgements first.
Think of it like: a blood test. Several values together show where the problem is.
Remember: Separate scores tell you which part to fix.

## rag-human-in-the-loop
Idea: People check where mistakes are expensive, and their corrections make the system better.
Where to bring people in:
 - Before sending: medicine, law, large sums.
 - When uncertain: few or weak hits.
 - Afterwards: samples.
Simple math: 1,000 answers a day, 8% uncertain: 80 to check. At 2 minutes each that is under 3 hours.
Use the corrections: every repaired answer becomes a new test question, and often shows a missing document.
Be careful: if 99 of 100 are right, people soon just click "OK". Mix in known mistakes now and then.
Think of it like: a pilot beside the autopilot, who has to stay awake.
Remember: People check the risky ones, and every fix is a test.

## rag-enterprise-search
Idea: One search for everything in the company: emails, wiki, tickets, files, chats. With an answer, not just a list of links.
What it takes:
 - Connectors to each system, for example SharePoint, Jira, Slack.
 - Rights from each system.
 - One way to recognise people and projects everywhere.
 - Ranking by person: a developer means something different by "deploy" than a lawyer.
What is hard: connectors and rights usually take more work than the AI.
What it brings: if 1,000 people save 10 minutes a day each, that is about 167 hours every day.
Think of it like: a concierge who knows every room, but only opens the doors you may enter.
Remember: One search, many systems, each person's own rights.

## rag-system-design
Idea: A whole RAG system consists of two lines: one prepares documents, the other answers questions.
Line 1, in the background: fetch, read out, cut, label, embed, store with rights.
Line 2, live: understand the question, filter, search (words and meaning), rerank, answer with sources, check.
Around it: tests, records, costs, rights.
How to begin:
 1. 100 test questions.
 2. The simplest version.
 3. Measure what fails most often, and improve only that.
Simple math: search right 90%, answer right 90%: together 81%. So both parts must be good.
Think of it like: a restaurant. The kitchen prepares in the morning, in the evening it has to go fast.
Remember: Prepare offline, answer online, measure both.
