## aiinfra-data-parallelism
Idea: On the hardware side, data parallelism lives or dies by one operation: all GPUs must add up their gradients after every step (all-reduce).
How that is done: in a ring. Each GPU sends a piece to its neighbour, so no single one becomes the bottleneck.
Simple math: 1 billion weights x 2 bytes = 2 GB of gradients per step. Over a link of 50 GB/s in a ring: about 0.08 s. Over a 10 Gbit network (1.25 GB/s): over 3 s.
Lesson: the same program is fast inside one machine and may be hopeless over a normal network.
Trick: start sending while the backward pass is still running.
Think of it like: neighbours passing buckets in a circle, so everyone ends up with a bit of all the water.
Remember: All-reduce every step, so the link speed decides.

## aiinfra-model-parallelism
Idea: The model does not fit on one GPU, so its weights are spread over several. The question is where to cut.
Options:
 - Between layers (pipeline): little talking, but waiting.
 - Inside layers (tensor): no waiting, but much talking.
 - Both together, plus data parallelism: "3D".
Typical rule: tensor cuts within a machine (fast links), pipeline cuts between machines (slower links).
Simple math: 64 GPUs = 4 (tensor) x 4 (pipeline) x 4 (data).
First check: is the model really too big, or only the optimizer? Then FSDP is easier.
Think of it like: moving a huge wardrobe. Carry it in parts by floor, or several people lift each part.
Remember: Cut inside machines by tensor, between them by layer.

## aiinfra-tensor-parallelism | linalg/factorization
Idea: One single large matrix is split over several GPUs. Each calculates its part, and then they are put together.
Simple math: a matrix of 4,096 x 16,384 on 4 GPUs: each keeps 4,096 x 4,096. A quarter of the memory, a quarter of the work.
Two cuts that fit together: the first matrix by columns, the next by rows. So only ONE exchange is needed at the end instead of two.
Known from: Megatron-LM.
Price: exchange in every layer. With 80 layers that is 160 times per pass. So only with NVLink, hardly over the normal network.
Think of it like: four people painting one wall at the same time. Fast, but they have to match at the edges.
Remember: Split the matrix itself. Needs very fast links.

## aiinfra-pipeline-parallelism
Idea: Each GPU has a few layers, and the data moves from one to the next like on an assembly line.
The problem: while GPU 1 works, GPU 2 to 4 wait.
The solution: cut the batch into micro-batches. As soon as GPU 1 is done with the first, it takes the second.
Simple math: 4 GPUs, 1 batch: 25% used. With 16 micro-batches: 16 / (16 + 3) = 84%.
Formula: m / (m + p - 1), with m micro-batches and p stations.
Good: little traffic, so it also works between machines.
Difficult: all stations should take the same time.
Think of it like: a car factory. Worth it only if many cars are on the belt.
Remember: More micro-batches, less waiting.

## aiinfra-sequence-parallelism
Idea: Split the LENGTH of the text over several GPUs. GPU 1 has words 1 to 1,000, GPU 2 words 1,001 to 2,000.
Why: with long texts the interim results need the most memory, not the weights.
What works without talking: normalization and feed-forward, because each word is calculated by itself.
What needs talking: attention, because words look at each other.
In Megatron: a small version, where only the parts between attention are split. Together with recomputing it saves a lot of memory.
Another (Ulysses): exchange before attention, so that each GPU gets all words but only some heads.
Think of it like: a long scroll that several people read, each a section.
Remember: Split the text, not the weights. Attention must talk.

## aiinfra-context-parallelism
Idea: Also split the ATTENTION over the length, so that texts with hundreds of thousands of words become possible.
How (ring attention): each GPU keeps its queries, while keys and values travel around in a ring. After one round, everyone has seen everything.
Simple math: 1 million words on 8 GPUs: 125,000 each. Without splitting, one GPU would need all keys and values.
Clever: calculate while the next piece is already on the way. Then sending costs hardly any extra time.
Balance: with causal attention, later words have more work. So distribute them mixed.
Difference from sequence parallelism: there mostly the easy parts are split, here the attention itself.
Think of it like: a round table where files go round, until everyone has read each.
Remember: Keys travel in a ring, so texts can be huge.

## aiinfra-fsdp
Idea: FSDP (fully sharded data parallel) is part of PyTorch. Each GPU keeps only a slice of weights, gradients and optimizer, and fetches the rest when needed.
How: layer 5 is next. Collect its slices, calculate, throw away again.
Simple math: 7 billion weights with Adam: weights 28 GB + gradients 28 + Adam 56 = 112 GB (32 bits). On 8 GPUs: 14 GB each.
Good: hardly any change to the model. It is usually the first choice when a model becomes too big.
Price: more traffic. If the network is slow, training becomes slow.
FSDP2 (the newer version) is more flexible and easier to combine.
Think of it like: a book club where everyone has one chapter and lends it out just before it is read.
Remember: Everyone holds a slice, borrows the rest per layer.

## aiinfra-deepspeed
Idea: DeepSpeed (Microsoft) is a library that makes training very large models possible and affordable.
What is in it:
 - ZeRO: spread memory over GPUs.
 - Offload: move parts to main memory or even to the SSD.
 - Pipeline, mixed precision, fast inference.
How: a JSON file with settings, and a few lines in the code. Hugging Face can use it directly.
FSDP or DeepSpeed: FSDP is built into PyTorch and simpler. DeepSpeed offers more, above all offload.
Simple math: one 24 GB card, model needs 60 GB: the rest lies in main memory. It works, but is several times slower.
Think of it like: a small kitchen with a big cellar. You cook everything, but you run up and down a lot.
Remember: Spread it or move it to the cellar. Big models on less.

## aiinfra-zero-optimization
Idea: In normal data parallelism, every GPU stores the same thing. ZeRO removes this waste step by step.
Three stages:
 1. Spread the optimizer's memory.
 2. Plus gradients.
 3. Plus the weights themselves.
Simple math: 10 billion weights, 8 GPUs, 16 bytes per weight (with Adam, mixed precision) = 160 GB normally on EACH GPU. Stage 3: 20 GB each.
Traffic: stages 1 and 2 cost hardly anything extra. Stage 3 about 50% more.
So: take the lowest stage at which it fits.
ZeRO++ and offload go further still.
Think of it like: eight flatmates who used to have eight drills each. Now they share the tools.
Remember: Stop storing copies. Use the lowest stage that fits.

## aiinfra-distributed-checkpointing
Idea: Save the state of a huge training quickly, although it is spread over hundreds of GPUs.
Bad: send everything to one computer and save it there. It takes forever and does not fit.
Better: every GPU writes ITS slice at the same time, plus a table of contents.
Simple math: 1 TB through one computer at 2 GB/s: 500 s. 64 writing at the same time: about 8 s, if the storage can take it.
Even better: copy to main memory first (seconds), let training continue, and write in the background.
Also needed: loading with a different number of GPUs, for example 512 before and 480 after a failure.
How often: weigh up the time for saving against the work lost.
Think of it like: a class where each child packs their own bag, instead of the teacher packing 30.
Remember: Everyone saves their slice, in the background.

## aiinfra-model-serving
Idea: Under the hood, a serving system is a constant balance between three things: waiting time, throughput and memory.
The layers from top to bottom:
 - Load balancer
 - Interface
 - Queue and scheduler
 - Engine (vLLM, TensorRT-LLM)
 - GPU
Where it usually gets stuck: for language models memory bandwidth and cache space, not computing power.
Simple math: 8 billion weights at 2 bytes = 16 GB must be read for EVERY word. At 2,000 GB/s: 125 words per second at most for one user. Together with others, the reading is shared.
That is why grouping is so powerful.
Think of it like: a ferry. The crossing takes the same time, whether with one car or thirty.
Remember: Each token reads all weights, so share the trip.

## aiinfra-batch-inference
Idea: Get through large amounts with the highest use of the GPU. Nobody is waiting, so everything is optimised for throughput.
How to get the most out of it:
 - Groups as large as possible.
 - Sort by length, so that no space is wasted with padding.
 - Save regularly, so that a crash does not cost everything.
 - Cheap spot machines or night hours.
Simple math: 1 million texts x 500 tokens = 500 million. At 5,000 tokens per second: 28 hours on one GPU, 3.5 on eight.
At providers: batch interfaces often cost half, with an answer within 24 hours.
Think of it like: a freight train. Slow to start, but nothing moves more per litre.
Remember: Big sorted groups, cheap hours, save progress.

## aiinfra-real-time-inference
Idea: Every request gets its answer immediately. The infrastructure always has to keep some reserve for that.
Why reserve: at 95% use the queue explodes. Small fluctuations no longer find a gap.
Simple math (simple queue): waiting grows with use / (1 - use). At 50%: 1. At 80%: 4. At 95%: 19 times.
So plan for about 60 to 70% use.
What helps:
 - Machines near the user.
 - Keep models warm.
 - Short time limits and refuse early instead of making everyone wait.
Think of it like: a motorway. At 95% full, one brake light is enough for a jam.
Remember: Keep a third free, or queues explode.

## aiinfra-token-streaming
Idea: Words travel one by one to the browser, over a connection that stays open. The infrastructure must be made for that.
What can go wrong on the way:
 - A proxy collects everything and sends it at the end. Switch off buffering.
 - Time limits: 30 s are too short for a long answer.
 - The user closes the page, and the GPU goes on calculating. So stop when the connection breaks.
Technology: server-sent events are enough for text. WebSockets for speech in both directions.
Simple math: 1,000 users x 30 s each = many open connections. Old servers with one thread per connection collapse.
Think of it like: a tap with a running stream, instead of a bucket delivered once.
Remember: No buffering on the way, and stop if the user leaves.

## aiinfra-continuous-batching
Idea: The scheduler decides before EVERY word who is in the group. Whoever is finished leaves, whoever waits comes in.
What it has to decide each time:
 - Is there still cache space?
 - May a new question be read now? That briefly holds up everyone.
 - If memory runs out, who is paused?
Chunked prefill: read long questions in pieces of, say, 512 tokens, so that others do not stutter.
Simple math: 32 places. Old way: 60% empty on average. New way: 90% used. So 2 to 3 times more words on the same GPU.
What you can set: maximum group size and tokens per step.
Think of it like: a restaurant that re-seats every table immediately, and not only when all guests have left.
Remember: Re-plan the group at every token.

## aiinfra-request-scheduling
Idea: Who is next? The order decides whether users are happy, even if the GPU is equally fast.
Ways:
 - First come, first served: fair, but one long request blocks many short ones.
 - Short ones first: best average, but long ones may starve.
 - By priority: paying customers first.
 - Share per customer, so that nobody takes everything.
Simple math: requests of 10, 1 and 1 s. In this order they finish after 10, 11, 12: average 11. Short first: 1, 2, 12: average 5.
For language models: nobody knows the length of the answer beforehand, so it is estimated.
Also clever: send requests with the same beginning to the same GPU (cache).
Think of it like: the express checkout for people with three items.
Remember: Short first cuts waiting, but don't starve the long.

## aiinfra-inference-optimization | roofline/bottleneck
Idea: Make the model faster without training it again. First find out which of the three limits is holding you back.
Three brakes:
 - Computing: reading long questions. Helps: faster kernels, smaller numbers.
 - Memory speed: writing words. Helps: fewer bits, larger groups, speculative decoding.
 - Memory size: too many users. Helps: smaller cache, paging.
Order with the best return:
 1. Use a good engine (vLLM).
 2. Continuous batching.
 3. 8 or 4 bits.
 4. Prefix cache.
Simple math: 16 bits to 4 bits: 4 times less to read per word, so up to 4 times faster when writing for one user.
Think of it like: a doctor. Diagnosis first, then the medicine.
Remember: Compute, bandwidth, or capacity? Fix the right one.

## aiinfra-low-latency-serving
Idea: Everything for the shortest waiting time for the individual, even if the GPU is less well used.
What helps:
 - Small groups.
 - Model split over several GPUs (tensor parallel), so that each word comes faster.
 - Separate machines for reading and for writing, so they do not disturb each other.
 - Speculative decoding.
 - Close to the user: 20 instead of 200 ms of network.
Simple math: voice assistant: people notice pauses from about 500 ms. Speech to text 150 + first word 200 + speech output 100 = 450. Hardly any reserve.
Price: cost per word is higher, often 2 to 5 times.
Think of it like: a motorbike courier. Fast and expensive, one letter per trip.
Remember: Small groups, near the user, and it costs more.

## aiinfra-high-throughput-serving
Idea: As many words per second and dollar as possible, over all users together.
What helps:
 - Large groups, as far as the cache allows.
 - Shrink weights and cache, so there is room for more users.
 - Reuse shared beginnings.
 - Always keep the queue full.
Simple math: group of 1: 100 tokens/s. 64: 64 x 45 = 2,880 tokens/s. At 2 dollars an hour: from 5.56 to 0.19 dollars per million tokens.
The curve flattens: above a certain size you gain nothing more, only waiting.
Measure "goodput": only words that arrived within the promised time.
Think of it like: a container ship. Slow per box, but unbeatable per box in price.
Remember: Fill the batch, but count only on-time tokens.

## aiinfra-autoscaling
Idea: The number of machines adjusts by itself to the load. Many requests, more machines. Night, fewer.
By what: for language models queue length or cache use is better than CPU or GPU use. A GPU often shows 100% even with few users.
The problem: starting takes time. Get a machine (2 min), load the container (1 min), load weights (2 min). In 5 minutes, the rush may be over.
What helps:
 - Always keep one or two in reserve.
 - Weights already on the local disk.
 - Scale BEFORE the rush, if it comes every day at 9.
 - Up quickly, down slowly.
Think of it like: a supermarket that opens a second till as soon as three people queue, and not when the queue reaches the door.
Remember: Scale on queue length, and start early.

## aiinfra-kv-cache
Idea: Calculate how much cache your model needs, because that decides which GPU you have to buy.
The formula: 2 x layers x KV heads x size per head x bytes, per token.
Simple math for an 8B model with 32 layers, 8 KV heads, 128 numbers, 2 bytes: 2 x 32 x 8 x 128 x 2 = 131,072 bytes = 128 KB per token.
So: 8,000 tokens = 1 GB per user. An 80 GB GPU minus 16 GB weights minus reserve: about 55 users.
With 32 KV heads (without sharing) it would be 4 times as much, so 14 users.
Where else can it go: to main memory or SSD, if a user pauses.
Think of it like: planning seats in a cinema. First measure a seat, then count how many fit.
Remember: 2 x layers x heads x size x bytes, per token.

## aiinfra-paged-attention
Idea: The server manages cache memory like an operating system: a table per request says in which physical blocks its words lie.
What that makes possible:
 - No holes in memory.
 - Shared blocks: 100 users with the same system prompt use the same blocks.
 - Copy on write: only when one branches off is a block copied.
 - If it gets tight: move a request's blocks out, or throw them away and calculate again later.
Simple math: 1,000 tokens of system prompt x 128 KB = 125 MB. For 100 users separately 12.5 GB, shared once 125 MB.
Price: attention must follow the table, so it needs special kernels.
Think of it like: a hotel that hands out free rooms, wherever they are, and keeps a list at reception.
Remember: A page table for the cache, so blocks can be shared.

## aiinfra-flash-attention
Idea: From the hardware's point of view, FlashAttention is about the two kinds of memory on a GPU: small and very fast, large and slow.
Numbers, roughly for an A100: fast memory (SRAM) about 40 MB, large (HBM) 40 to 80 GB, and SRAM is about ten times faster.
What it does: cut the calculation into tiles that fit into SRAM, and calculate softmax tile by tile. The large table is never written to HBM.
What is saved: not calculation steps, but trips to slow memory.
The general lesson: on modern chips moving data is often more expensive than calculating.
Think of it like: a carpenter with a small workbench. Bring only the boards you need now.
Remember: Tiles that fit the fast memory. Moving is the cost.

## aiinfra-speculative-decoding
Idea: Run a small and a large model together so that the GPU's memory reading is used better.
Why it pays off: writing a single word uses only a fraction of the computing power, because most of the time goes into reading weights. Checking 5 words at once costs hardly more.
Variants:
 - Separate small model. Needs extra memory.
 - Medusa, EAGLE: small extra heads on the large one.
 - Copy from the prompt: free, great for summaries and code changes.
When it is not worth it: with large groups the computing power is already used, and then it can even slow things down.
Simple math: acceptance 70%, 4 suggestions: 1 + 0.7 + 0.49 + 0.34 + 0.24 = 2.8 words per pass.
Think of it like: carrying five cups on a tray, since you are going to the kitchen anyway.
Remember: Uses spare compute. Helps little in big batches.

## aiinfra-context-caching
Idea: Save the processed state of a LONG shared text, such as a manual or a video, and ask many questions about it.
How you use it with providers: upload once, get a name, use it for an agreed time. Google's Gemini, for example, offers this explicitly.
Costs: a small price for storage per hour, and read tokens are much cheaper.
Simple math: manual with 100,000 tokens, 1 dollar per million, 200 questions: normally 20 dollars. With cached reading at a tenth: 2 dollars plus storage.
Not worth it: for 2 questions, or if the text always changes.
Difference from prefix caching: there it happens by itself, here you create it on purpose.
Think of it like: reserving a big book at the library desk, so that it does not have to be fetched each time.
Remember: Store the big document once, ask many times.

## aiinfra-prefix-caching
Idea: If two requests begin in exactly the same way, the server reuses the cache of the common beginning automatically.
Condition: the SAME from the first token on. If only one sign in front is different, everything after it is useless.
So order the prompt: fixed first (instruction, examples), changing last (date, question).
Classic mistake: "Today is 3 May, 14:02:17" at the very beginning. No hits at all.
How it is stored: as a tree (radix tree in SGLang) or by fingerprint per block (vLLM).
Simple math: 3,000 shared tokens, 200 own ones: 94% less to read.
With several servers: send the same beginnings to the same server.
Think of it like: a bookmark. You continue reading from there, as long as it is the same book.
Remember: Fixed part first, changing part last.

## aiinfra-prompt-caching
Idea: This is how providers sell prefix caching: repeated beginnings are billed much more cheaply.
How it differs:
 - Some do it automatically.
 - With others you mark where the fixed part ends. Writing then costs a little more, reading often only a tenth.
Usual conditions: a minimum length (often about 1,000 tokens), and storage for some minutes.
Simple math: 10,000 fixed tokens at 3 dollars per million = 3 cents per request. From the cache at a tenth: 0.3 cents. With 10,000 requests: 300 against about 30 dollars.
Check in the answer: the usage shows how many tokens came from the cache. 0? Then something changes at the front.
Think of it like: a monthly ticket. Costs a little at first, then each ride is cheap.
Remember: Mark the fixed part, and check the hit count.

## aiinfra-model-routing
Idea: At the infrastructure level, the router decides which MACHINE and which model takes the request.
By what:
 - Where is the cache for this beginning?
 - Who has the shortest queue?
 - Which region is near, or allowed by law?
 - Which model is enough?
Conflict: sending everything to the cache overloads one machine. So: first the cache, but only if its queue is not too long.
Simple math: machine A has the cache (saves 2 s), but 5 s queue. B is free. So B.
If one fails: recognise it within seconds and redirect.
The router itself must be fast: 1 to 5 ms.
Think of it like: a taxi dispatcher who knows who is near and who already has the route in mind.
Remember: Cache hit or short queue? Weigh both.

## aiinfra-multi-model-inference
Idea: Several models share the same GPUs, so that none of them sits idle.
Ways:
 - Several in memory at the same time, if there is space.
 - Load in turn. Sleeping models lie in main memory and are awake in seconds.
 - One base with many LoRA add-ons. The cheapest.
 - Divide a GPU into fixed parts (MIG).
Simple math: 50 fine-tuned 8B models: separately 50 x 16 = 800 GB. As LoRA: 16 + 50 x 0.1 = 21 GB.
Watch out: who gets how much cache? Without limits, one takes everything.
Mixed groups: a good engine calculates different LoRAs in the same group.
Think of it like: one coffee machine with 50 capsules, instead of 50 machines.
Remember: One base, many LoRAs: 800 GB becomes 21.

## aiinfra-inference-cost-optimization
Idea: The price per million words = price of the GPU per hour / words per hour. So there are only two levers: cheaper hours or more words.
More words:
 - Larger groups, prefix cache, 4 or 8 bits, smaller model.
Cheaper hours:
 - Longer contracts (often 30 to 60% less), spot, older cards.
And the third, often forgotten: higher use over the day.
Simple math: 2 dollars an hour, 2,000 tokens/s = 7.2 million an hour: 0.28 dollars per million. At 30% use: 0.93.
An older card for a third of the price and half the speed is cheaper per word.
Think of it like: a taxi business. Cheap cars, short waiting times, always a passenger.
Remember: GPU price divided by tokens. Raise one, cut the other.

## aiinfra-quantization
Idea: Smaller numbers help the hardware in three ways: less memory, less to read, and cheaper calculating.
Formats:
 - FP16, BF16: 16 bits, standard.
 - FP8: 8 bits with a floating point, on newer NVIDIA cards (H100 onwards).
 - INT8, INT4: whole numbers.
What is shrunk: only weights (simple), also activations (faster, more delicate), also the cache.
Simple math: 70B model: BF16 140 GB = two 80 GB cards. FP8 70 GB = one, but tight. INT4 35 GB = one, with plenty of room for users.
Hardware decides: a format the chip does not support directly saves memory but not time.
Think of it like: smaller boxes in a lorry. More fits in, and it is unloaded faster.
Remember: Less memory, less reading. Check the chip supports it.

## aiinfra-int8-quantization
Idea: INT8 is the standard for CPUs, phones and older accelerators, because nearly every chip can calculate with it directly.
Why it is fast: a CPU calculates in one go with 64 numbers of 8 bits instead of 16 with 32 bits.
Calibration: show the model a few hundred examples and measure how large the activations get. From that come the scales.
Per channel instead of per layer: one scale for each channel, clearly more accurate.
If accuracy falls too much: leave the first and last layer at 16 bits, or consider the rounding already in training.
Typical: image models lose under 1% and become 2 to 4 times faster on CPUs.
Think of it like: a measuring jug with 256 lines. Before use, you check how full it can get.
Remember: Runs on nearly every chip. Calibrate with real data.

## aiinfra-int4-quantization
Idea: INT4 is mainly about memory: large models on small hardware. The weights lie there in 4 bits and are briefly turned back into 16 for calculating.
So: memory falls to a quarter, and reading becomes faster, but the calculation itself does not.
Simple math: 8B model: 4 GB of weights instead of 16. Together with cache it fits on an 8 GB laptop card.
Formats you will meet: GGUF (llama.cpp, for example Q4_K_M), GPTQ, AWQ, and newer FP4 on NVIDIA Blackwell.
When it fits: local use, few users, little memory. For very large groups, FP8 is often faster.
Think of it like: vacuum bags for blankets. Small in the cupboard, and you unpack one before using it.
Remember: Stored in 4 bits, calculated in 16. Saves memory first.

## aiinfra-gptq
Idea: In operation, GPTQ is a finished file format: shrink once on a large GPU, then load it everywhere.
What you have to decide:
 - Bits: usually 4.
 - Group size: 128 is standard. 32 is more accurate but larger.
 - Sample texts: 128 to 512 from your own field.
How long: 8B model about 10 to 30 minutes, 70B several hours.
Before you do it yourself: on Hugging Face there are ready versions of most models. Check who uploaded them.
Engines: vLLM, TGI and others read it directly.
After shrinking ALWAYS run your own test.
Think of it like: a vacuum-packed meal. Some effort in the factory, quick at home.
Remember: Shrink once, serve anywhere. Use your own samples.

## aiinfra-awq
Idea: AWQ models are popular in serving, because they keep quality well and run fast on GPUs.
Against GPTQ in practice:
 - Making it is usually quicker.
 - Less dependent on sample texts.
 - Similar speed, depending on the engine.
Use: in vLLM give the name of an AWQ model, and the engine recognises the format.
Good to know: the original tool AutoAWQ is no longer developed further. vLLM's llm-compressor can produce such models today.
Simple math: 70B in AWQ: about 37 GB. Leaves over 30 GB of an 80 GB card for the cache.
How to choose: try both with your test and your engine. The difference is often smaller than that between two prompts.
Think of it like: two good brands of luggage. Look which one fits your car.
Remember: Good quality, easy to serve. Test against GPTQ.

## aiinfra-pruning
Idea: Hardware only becomes faster from pruning if WHOLE rows, heads or layers are removed. Single zeros help little.
Why: GPUs calculate in blocks. A zero in the middle of a block is calculated along.
What really speeds up:
 - Fewer channels or heads: smaller matrices.
 - Fewer layers: directly proportional.
Simple math: a layer 4,096 wide, cut to 3,072: each matrix then has (3,072 / 4,096) squared = 56% of the weights.
Good recipe (NVIDIA Minitron): cut, then let the large model teach the small one. So an 8B became a 4B model with little loss.
Think of it like: moving to a smaller flat. Empty corners do not save rent, one room less does.
Remember: Remove whole blocks. Scattered zeros don't speed up.

## aiinfra-sparse-models
Idea: To use zeros, you need a suitable storage form and a chip or program that can skip them.
Storing: only the values that are not zero, plus their places.
Simple math: 1 million numbers, 90% zero. Full: 4 MB. Sparse: 100,000 values + 100,000 places = 0.8 MB. At 50% zeros: 4 MB, no gain at all.
Hardware:
 - NVIDIA from Ampere: pattern "2 of 4 are zero", up to 2x.
 - CPUs: good programs can use 80 to 90% zeros.
 - Special chips such as Cerebras.
For language models, sparse in the sense of MoE has become much more important.
Think of it like: a phone book of a village. You only write down houses where somebody lives.
Remember: Pays off only with many zeros and the right chip.

## aiinfra-knowledge-distillation
Idea: For infrastructure, distillation is the strongest lever: a smaller model saves in EVERYTHING: memory, time, electricity, machines.
Simple math: 70B needs 2 cards at 2 dollars an hour each and gives 1,000 tokens/s. 8B needs 1 card and gives 5,000. Cost per million: 1.11 against 0.11 dollars. Ten times less.
What the one-time training costs: produce answers with the large one, for example 100,000 x 1,000 tokens = 100 million tokens, about 110 dollars, plus training.
When worth it: a narrow task with many requests.
Keep the large one as a backup for hard cases.
Combine: distil first, then shrink to 4 bits.
Think of it like: instead of sending the professor to every lesson, they train a good teacher.
Remember: A smaller model saves on everything at once.

## aiinfra-model-compilation
Idea: A compiler translates the model into a program that fits exactly to your chip, and joins steps together.
Example: multiply, add, ReLU. Three trips to memory become one (fusion).
Tools:
 - torch.compile: one line, often 20 to 50% faster.
 - TensorRT: NVIDIA, the most effort, the most speed.
 - XLA: Google TPUs and JAX.
 - ONNX Runtime, TVM, OpenVINO: for various chips.
Traps:
 - The first call takes long, from seconds to minutes.
 - Changing sizes trigger a new translation. So use fixed sizes.
 - if-conditions in Python break up the picture (graph breaks).
Think of it like: a translated, edited book, instead of an interpreter for every sentence.
Remember: Fuses steps for your chip. Keep the shapes fixed.

## aiinfra-tensorrt-optimization
Idea: TensorRT is NVIDIA's tool that gets the most out of an NVIDIA card. For language models there is TensorRT-LLM.
Steps:
 1. Export the model (often via ONNX).
 2. TensorRT tries different kernels ON YOUR card and takes the fastest.
 3. The result is an "engine" for exactly this card type.
Good: often 2 to 5 times faster than plain PyTorch with image models. For language models the lead over vLLM is much smaller.
Price: more effort, some operations are missing, and a new card needs a new engine.
When: large fixed load on NVIDIA cards, where each per cent counts.
Think of it like: a tailor-made suit. Fits perfectly, but only you.
Remember: Fastest on NVIDIA, built for one exact card.

## aiinfra-vllm
Idea: vLLM is the most widely used open server for language models. Start it with one line, and it speaks the same language as OpenAI's interface.
To start: vllm serve Qwen/Qwen2.5-7B-Instruct
What makes it fast: paged attention, continuous batching, prefix cache, many formats, several GPUs.
Three settings that count:
 - gpu-memory-utilization: 0.9 means 90% of memory may be used.
 - max-model-len: shorter = more users.
 - tensor-parallel-size: number of GPUs.
Comes from: the University of California, Berkeley, today a large community.
Simple advice: begin with vLLM, and only change if measuring shows a reason.
Think of it like: a good standard car. Not the fastest in every race, but right for nearly everything.
Remember: The default choice. Three settings matter.

## aiinfra-sglang
Idea: SGLang is a fast server, strong when many calls share a beginning or must have a fixed form, as with agents.
What stands out:
 - RadixAttention: keeps the cache of all beginnings in a tree, and finds common parts by itself.
 - Fast fixed forms: JSON answers by a compressed state machine.
 - A small language of its own to program several steps, but not a must.
Also speaks the OpenAI interface.
vLLM or SGLang: both are developing fast and take ideas from each other. Measure with your own requests.
Simple math: agent with 10 steps and 4,000 fixed tokens: 40,000 tokens to read without the tree, 4,000 with it.
Think of it like: a family tree of conversations, where common ancestors are stored only once.
Remember: Tree of shared prefixes. Great for agents and JSON.

## aiinfra-tgi-text-generation-inference
Idea: TGI is the server from Hugging Face for language models. It ran many of their own services for years.
What it does: continuous batching, streaming, shrinking, several GPUs, metrics for monitoring. Starts as one Docker container.
Important to know: Hugging Face has put TGI into maintenance mode at the end of 2025 and recommends vLLM or SGLang for new projects. So existing installations go on running, but large new features are not to be expected.
What you can learn from it: a clean division into a fast front part (Rust) and model part (Python).
If you have it: plan the change calmly. Interfaces are similar.
Think of it like: a reliable older car. It drives, but you no longer buy it new.
Remember: Solid but in maintenance. Start new projects elsewhere.

## aiinfra-triton-inference-server
Idea: Triton (NVIDIA) serves ALL kinds of models at the same time: PyTorch, TensorRT, ONNX, images, speech, tables.
Strong points:
 - Dynamic batching: collects requests for a few milliseconds and calculates them together.
 - Several models on one GPU.
 - Ensembles: preparing, model and follow-up in one chain without detours.
 - Good metrics.
Simple math: single requests 10 ms each = 100 per second. Collected for 5 ms into groups of 16, 20 ms calculation: about 640 per second.
Effort: configuration files, and you have to learn it.
When: many different models, high load. For language models alone, vLLM is simpler.
Note: NVIDIA Dynamo is the newer project for large language model clusters.
Think of it like: a railway station for all kinds of trains.
Remember: Any model type, groups requests, many models per GPU.

## aiinfra-ray-serve
Idea: Ray Serve connects several models and normal Python code into one service that grows over many machines.
Example: a request goes to a language check, then to one of three models, then to a filter. Each part has its own number of copies.
How: a class with @serve.deployment, and set the number of copies and GPUs. Also fractions: num_gpus=0.5.
Good: everything in Python, grows part by part, works together with Ray for training and data.
For language models: it can use vLLM inside.
Price: you run a Ray cluster, and have to understand it.
When: several steps with different needs. For a single model it is too much.
Think of it like: Lego for services. Each brick can be there as often as you need it.
Remember: Chain models in Python, scale each part alone.

## aiinfra-kserve
Idea: KServe brings models onto Kubernetes with a short description. You write WHAT you want, and it takes care of the how.
Example: "Model at this address, type PyTorch, 1 to 5 copies, 1 GPU each." About 15 lines of YAML.
What you get:
 - Scaling, also down to zero.
 - Canary: 10% to the new version.
 - The same interface for all model types.
 - Extras: explanations, drift detection.
For language models: uses vLLM, and has special support for it.
Price: needs Kubernetes and several additions. Without people who know this, it is hard.
Think of it like: a building authority with standard forms. Fill in, and the house gets built.
Remember: Describe the model in YAML, Kubernetes does the rest.

## aiinfra-bentoml
Idea: BentoML turns a model and Python code into a finished package (a "Bento") that you can run everywhere.
How:
 1. Write a class with @bentoml.service and a function with @bentoml.api.
 2. bentoml serve: runs locally, with a test page.
 3. bentoml build and containerize: a finished Docker image.
Good: you do not have to write a Dockerfile, and it groups requests by itself. Friendly to people who know Python but not much about servers.
Where to: own server, Kubernetes, or their cloud.
When: small to medium teams that want to go from notebook to service quickly.
Think of it like: a lunch box. Everything in it, closed, and can be taken anywhere.
Remember: Python class in, ready container out.

## aiinfra-mlserver
Idea: MLServer (Seldon) is a light server for classic models such as scikit-learn, XGBoost and LightGBM, with a standard interface.
How: a small file, model-settings.json, says which kind of model and where it lies. mlserver start . and it runs.
What it does well:
 - Speaks the open V2 protocol, as Triton and KServe do. So you can change the server without changing the program.
 - Several models in one process.
 - Groups requests together.
When: table models in companies, often under Seldon or KServe.
Not for: large language models.
Simple math: an XGBoost model answers in 1 to 5 ms on a CPU. A GPU would be a waste.
Think of it like: a small, tidy kiosk, instead of a supermarket.
Remember: Classic models, standard protocol, no GPU needed.

## aiinfra-ollama
Idea: With Ollama you run a language model on your own laptop, in two minutes.
To start: ollama run llama3.2 loads the model and opens a chat. It also offers an interface for programs on port 11434.
Good for:
 - Trying things out without cost.
 - Private texts that stay on the computer.
 - Working without internet.
Inside: models are usually shrunk to 4 bits.
Simple math: rule of thumb for 4 bits: billions of weights x 0.6 = GB. 8B: about 5 GB, 70B: about 42 GB.
Watch out: the default context length is often short. If the model "forgets" the beginning, set it higher.
Not for: many users at the same time. Use vLLM there.
Think of it like: a home coffee machine. Perfect for you, not for a café.
Remember: One command, your laptop, one user.

## aiinfra-openllm
Idea: OpenLLM (from the BentoML makers) starts open language models as a service with one command and a chat page.
How: openllm serve llama3.2:1b, and there is an interface like OpenAI's plus a page to try out.
Where it lies:
 - Ollama: for yourself on the laptop.
 - OpenLLM: for a team or the cloud, with vLLM inside.
 - vLLM directly: most control.
Good: the way from your own computer to the cloud stays the same, because everything is packed as a Bento.
Less: a smaller community. If you already know vLLM, you hardly need it.
Think of it like: a ready-made kit for a small café, including counter and menu.
Remember: One command to serve an open model to a team.

## aiinfra-docker
Idea: Docker packs a program with everything it needs into an image. So it runs the same on every computer.
Three words:
 - Dockerfile: the recipe.
 - Image: the finished package.
 - Container: the running package.
For AI: you need NVIDIA's container toolkit so that the container sees the GPU. docker run --gpus all ...
CUDA is in the image, the driver on the computer. Both must fit together.
Good habits:
 - Do not put weights in the image: 20 GB images are slow.
 - First copy what rarely changes. So rebuilding goes faster.
 - No passwords in the image.
Think of it like: a shipping container. Fits on every ship, whatever is inside.
Remember: Recipe, package, running package. Keep weights outside.

## aiinfra-kubernetes
Idea: Kubernetes looks after hundreds of containers on many computers: start, restart, distribute, connect.
You say what you WANT: "3 copies". If one dies, it starts a new one. By itself, all the time.
Words:
 - Pod: smallest unit, one or a few containers.
 - Deployment: how many copies, which version.
 - Service: fixed address in front of changing pods.
 - Node: a computer.
For GPUs: nvidia.com/gpu: 1 in the description.
Do you need it? For 2 services hardly. For 50 in several teams, yes.
Simple advice: take a managed one (EKS, GKE, AKS), and do not build it yourself.
Think of it like: a conductor for containers. You give the score, it makes sure everyone plays.
Remember: Say what you want, it keeps it that way.

## aiinfra-keda
Idea: KEDA scales Kubernetes by EVENTS, for example by the length of a queue, and also down to zero.
Why: the built-in scaling looks at CPU and memory. With GPU jobs that says little.
Example: 1 worker per 10 waiting jobs, at least 0, at most 20. 55 jobs: 6 workers. 0 jobs: 0 workers, 0 cost.
Sources: Kafka, RabbitMQ, SQS, Prometheus, clock and dozens more.
For language models: scale by "waiting requests" from vLLM via Prometheus.
Be careful with zero: the first request then waits for the start, often minutes with large models. For live services at least 1.
Think of it like: a taxi rank that sends for cars by the length of the queue, not by the heat of the engines.
Remember: Scale on queue length, down to zero for batch jobs.

## aiinfra-helm
Idea: Helm is the package manager for Kubernetes. One command installs a whole application made of many files.
The problem: one service needs 10 YAML files, and for test and live nearly the same ones again.
The solution: a "chart" is a template with gaps. A file values.yaml fills them in.
Example: helm install chat ./llm-chart -f values-live.yaml. Test has 1 copy, live has 6.
Going back: helm rollback chat 3.
Good: ready charts for Prometheus, Grafana, vLLM and hundreds more.
Less: templates get confusing quickly. For simple cases Kustomize is enough.
Always look first: helm template shows what would come out.
Think of it like: an app store for your cluster, with settings.
Remember: One chart, different values, easy rollback.

## aiinfra-service-mesh
Idea: A service mesh takes care of the traffic BETWEEN your services: encryption, retries, measuring, without changing the programs.
How: beside each service sits a small proxy through which everything flows. Or, newer, one per computer.
What you get:
 - Encrypted and proven: who is talking to whom?
 - Time limits and retries in one place.
 - 5% to the new version.
 - Measurements for every connection.
Price: some memory and 1 to 3 ms per step, and one more complicated system.
When: dozens of services or strict safety rules. With 5 services rather not.
For AI: long streams need suitable time limits, otherwise the mesh cuts them off.
Think of it like: a postal service inside the company, so that not every department has to run around itself.
Remember: Handles traffic between services. Only worth it at scale.

## aiinfra-istio
Idea: Istio is the best-known service mesh. With it you control traffic in Kubernetes by rules.
Two words to begin with:
 - VirtualService: where does the request go? "90% to v1, 10% to v2."
 - DestinationRule: how is it handled there? Connections, limits, circuit breaker.
Two ways of working: with a proxy beside each pod (sidecar), or "ambient", which needs fewer resources.
New and important for AI: the Gateway API Inference Extension, with which the gateway can look at queue and cache of the model servers and choose well.
Price: much to learn. Errors in the rules are hard to find. Alternative: Linkerd, simpler.
Think of it like: a traffic control centre with signs that you can change at any time.
Remember: Rules for who goes where. Powerful, and a lot to learn.

## aiinfra-cluster-autoscaling
Idea: Not the number of containers is adjusted, but the number of COMPUTERS in the cluster.
How it works together:
 1. More requests: KEDA wants 3 more pods.
 2. No space: the pods are waiting ("pending").
 3. The cluster autoscaler or Karpenter orders new computers.
 4. Empty computers are given back after about 10 minutes.
For GPUs: count on 3 to 10 minutes, and sometimes none are available at all. So name several types and regions.
Simple trick: placeholder pods with low priority keep one machine warm. When real ones come, they make way.
Karpenter chooses the cheapest fitting type itself.
Think of it like: a hotel that rents an extra building when all rooms are full.
Remember: Pods wait, then machines come. Keep one warm.

## aiinfra-gpu-scheduling
Idea: Which job gets which GPU? Good distribution saves more than new cards.
Problems with the standard:
 - Only whole GPUs are given out, even if a job uses 10%.
 - A training with 8 GPUs gets 5 and waits, and the 5 stand idle.
Solutions:
 - Gang scheduling: all or nothing (Kueue, Volcano).
 - Share: MIG (fixed parts), time slicing (taking turns, no protection).
 - Topology: GPUs with fast links together.
 - Priorities, with pushing out.
Simple math: an A100 can be split into up to 7 parts with MIG. 7 small models on one instead of seven cards.
Think of it like: a restaurant. A group of 8 needs a table for 8, not 5 chairs in the corner and 3 at the window.
Remember: All or nothing for big jobs, share cards for small ones.

## aiinfra-resource-quotas
Idea: Each team gets an upper limit, so that nobody takes everything from the others, on purpose or by mistake.
Two levels:
 - Quota: the whole team at most 16 GPUs.
 - Limit range: one container at most 4, and standard values if nobody gives any.
The problem with fixed limits: team A has 16 and uses 2, team B waits.
Better: borrowing. B may use A's free ones, and gives them back when A needs them (Kueue, Run:ai).
Simple math: 64 GPUs, 4 teams of 16. Without borrowing 45% used, with it 80%. That is like 22 extra cards.
Make visible who uses how much. Often that alone helps.
Think of it like: a family data plan. Everyone has a share, and may borrow.
Remember: Fair limits, with borrowing of what is idle.

## aiinfra-multi-cluster-deployments
Idea: Run the same service in several clusters, in several regions or at several providers.
Reasons:
 - One fails, the others go on.
 - Nearer to the users.
 - Data must stay in the country.
 - GPUs: take them where there are some.
What gets difficult:
 - Same version everywhere? GitOps (Argo CD) makes sure of it.
 - Distribute traffic: by nearness and health.
 - Move large weights everywhere.
 - Data that must be the same everywhere. The hardest part.
Simple math: 2 regions with 99.9% each, independent: 99.9999% in theory. In practice less, because of common errors, such as the same wrong setting.
Think of it like: a chain with several branches. If one burns down, the others are open.
Remember: Regions back each other up. Shared mistakes still hurt.

## aiinfra-aws-sagemaker
Idea: From an infrastructure point of view, SageMaker offers different ways to run a model. The right choice often saves half.
Four ways:
 - Real-time: always on, for steady traffic.
 - Serverless: pay per use, without a GPU, for small models.
 - Asynchronous: large inputs, answer later, can go to zero.
 - Batch: a pile overnight.
More: HyperPod for long trainings with automatic repair, and special chips (Trainium, Inferentia), often cheaper per word, but with effort for adapting.
Do not confuse: Bedrock gives finished language models per token. SageMaker runs YOUR models.
Simple math: 1,000 requests a day at 2 s = 33 minutes of work. An always-on machine is idle 98% of the time.
Think of it like: taxi, rental car, lorry or bus. The same company, different purposes.
Remember: Pick the endpoint type that fits your traffic.

## aiinfra-google-vertex-ai
Idea: From the infrastructure side, Vertex AI is interesting because of TPUs and the closeness to Google's own models.
TPU: a chip only for matrix calculation. Many are connected in "pods" with very fast links. Good for large trainings with JAX, and also for running models with vLLM.
What you choose:
 - Finished models per token (Gemini, and others in the Model Garden).
 - Own models on endpoints with GPU or TPU.
 - Or directly GKE, if you want full control.
For steady load: "provisioned throughput", a fixed price for guaranteed speed.
Consider: code for TPUs does not simply run everywhere. So with TPU you are tied more closely.
Think of it like: a special tool from one maker. Excellent, but only with their screws.
Remember: TPUs and Gemini next door. Mind the lock-in.

## aiinfra-azure-ai
Idea: Azure's AI platform (Foundry) offers OpenAI models and many others inside the company world of Microsoft.
Why companies take it: contracts, login, private networks and data protection already exist.
Two ways to pay:
 - Per token: flexible, but limited, and slower at peak times.
 - Provisioned (PTU): reserved power, steady speed, fixed price.
Simple math: PTU pays off when you use it a lot, often from about half to two thirds use on. Calculate with your own numbers.
Practical: limits apply per region and model. So spread over several regions, and ask for more early.
The names change often. Look at the current documentation.
Think of it like: a VIP lane at the airport. Costs a fixed fee, but you never queue.
Remember: OpenAI models inside Microsoft's rules. Plan your quota.

## aiinfra-databricks
Idea: Databricks connects large data and AI in one place. The idea is called "lakehouse": cheap storage like a lake, orderly like a warehouse.
Building blocks:
 - Spark: calculates on many computers at once.
 - Delta Lake: tables with versions. You can look at yesterday's state.
 - Unity Catalog: rights and origin for data AND models.
 - MLflow, model serving, vector search.
Good if: your data is large, and data and AI teams should work together.
Price: two bills: Databricks (DBU) and the cloud beneath. Clusters that are not switched off are the most expensive trap.
Simple advice: automatic stop after 10 to 20 minutes.
Think of it like: a big workshop where the wood store and the carpentry are under one roof.
Remember: Data and AI in one place. Auto-stop the clusters.

## aiinfra-snowflake-cortex
Idea: With Snowflake Cortex you use language models directly in the database with SQL. The data does not leave its place.
Example: SELECT AI_SENTIMENT(comment) FROM reviews; or AI_COMPLETE('model', 'Summarise: ' || text).
Also: Cortex Search (search over texts) and Cortex Analyst (questions in normal language to tables).
Good if: your data is already in Snowflake, and the people know SQL. Rights apply as always.
Watch the costs: one careless query runs over ALL rows.
Simple math: 10 million reviews x 200 tokens = 2 billion tokens. At 1 dollar per million that is 2,000 dollars for one query. So first LIMIT 100.
Less: for own special models or live applications with a short waiting time.
Think of it like: a calculator built into the filing cabinet.
Remember: AI inside SQL. Test with LIMIT first.

## aiinfra-serverless-inference
Idea: You upload a model and pay only for the time it calculates. No machines to look after, and zero cost when nobody asks.
Simple math: 2,000 requests a day x 3 s = 100 minutes. At 3 dollars per GPU hour: 5 dollars a day. Always on: 72 dollars.
At what point does it turn: serverless costs more per second. Above roughly 30 to 50% use, a fixed machine is cheaper.
The weak point is the cold start: 5 s to several minutes until a large model is ready.
What helps: small models, weights nearby, one warm copy, memory images (snapshots).
Providers: Modal, RunPod, Replicate, Google Cloud Run with GPU and others.
Think of it like: a car-sharing service. Ideal for a few trips, expensive for commuting.
Remember: Pay per second used. Watch the cold start.

## aiinfra-gpu-provisioning
Idea: Get the right GPUs in time and at a good price. Often the hardest part, because they are scarce.
Choose by memory first, then by speed:
 - 24 GB (L4, A10, RTX 4090): up to about 13B with few bits.
 - 80 GB (A100, H100): up to 70B with few bits.
 - 141 to 192 GB and more (H200, B200): large models.
Ways to buy:
 - On demand: flexible, expensive, sometimes sold out.
 - Reserved: 1 to 3 years, much cheaper.
 - Spot: 60 to 90% off, can be gone at any time.
 - Special providers (CoreWeave, Lambda): often cheaper than the big three.
Good mixture: base load reserved, peaks on demand, trainings on spot.
Think of it like: a flat, a hotel and couch surfing. Each for a different length of stay.
Remember: Memory first. Reserve the base, rent the peaks.

## aiinfra-cloud-cost-optimization
Idea: The cloud is paid for what you SWITCH ON, not for what you use. So saving means: find and switch off.
Look here first:
 1. Idle GPUs and notebooks.
 2. Machines that are too large.
 3. Data traffic between regions and out of the cloud.
 4. Old disks and copies.
 5. Base load without a discount contract.
Everything needs a label (tag): team, project, environment. Without labels, nobody knows whose it is.
Simple math: moving out 100 TB at 9 cents per GB = 9,000 dollars. This surprises many.
Rhythm: a weekly look at the 10 biggest items. An alarm at plus 20%.
Think of it like: a leaking tap. Each drop small, and a bathtub full at the end of the month.
Remember: Tag all, kill idle, watch data leaving the cloud.

## aiinfra-hybrid-cloud-ai
Idea: Part runs in your own data centre, part in the cloud. Each where it fits best.
Usual division:
 - In-house: sensitive data, steady load.
 - Cloud: peaks, trials, special chips.
Simple math: own server with 8 GPUs for 300,000 dollars over 4 years plus electricity and care: about 12 dollars an hour. In the cloud 25 to 50. Worth it only with high constant use.
What is difficult:
 - Two worlds, two kinds of knowledge.
 - Moving data: 10 TB over 1 Gbit/s take almost a day.
 - Common login and monitoring.
Kubernetes as a common layer helps.
Think of it like: your own garden for vegetables every day, and the market for everything special.
Remember: Steady and secret in-house, peaks in the cloud.

## aiinfra-multi-cloud-ai
Idea: Use several cloud providers at the same time, for example AWS for data and Google for TPUs.
Good reasons:
 - The best from each.
 - GPUs where there are some.
 - Requirements of customers.
 - Better position in negotiations.
Bad reason: "in case one fails". That rarely works without practice, and costs double.
What it costs: twice the knowledge, twice the security rules, and traffic between the clouds.
How to keep it simple: open building blocks (Kubernetes, containers, open models), and one gateway for all language models.
Honest advice: one main provider, and a second one for a clear purpose.
Think of it like: two languages in everyday life. Enriching, but everything takes a bit longer.
Remember: Have a clear reason. It doubles the effort.

## aiinfra-opentelemetry
Idea: With OpenTelemetry you collect signals from the whole AI infrastructure in the same way: servers, queue, model, GPU.
The path: programs send to a COLLECTOR, which filters, adds labels, and passes on to Prometheus, Grafana, Datadog or others.
Why a collector: changes happen in one place, not in 50 services. Remove private data there, and keep only a sample.
For model servers: vLLM can send traces directly: waiting, reading, writing per request.
Simple math: 1,000 requests/s x 10 spans x 1 KB = 10 MB/s = 860 GB a day. So keep only 1 to 5%, but all errors.
Think of it like: a mail sorting centre. Everything goes in, each letter goes to the right place, advertising is thrown away.
Remember: One collector in the middle. Sample, but keep errors.

## aiinfra-distributed-tracing
Idea: Follow a request through gateway, queue, model server and database, to see where the time goes.
For language models, split the model step further:
 - Queue: 800 ms
 - Reading (prefill): 300 ms
 - Writing (decode): 2,500 ms
Why: "the model is slow" can have three different causes. Queue long: more machines. Reading long: shorter prompts or cache. Writing long: smaller model.
What you need: each service passes on the trace number, also through queues. There it is forgotten most often.
How much: all slow ones and errors, 1% of the rest. Decide at the END of the request (tail sampling).
Think of it like: a doctor who does not just note "pain", but exactly where.
Remember: Split queue, prefill and decode. Each has its own fix.

## aiinfra-metrics-collection
Idea: Numbers over time show the state of the system at a glance. The common pair: Prometheus collects, Grafana draws.
Three kinds:
 - Counter: only goes up. Requests since the start.
 - Gauge: up and down. Queue length now.
 - Histogram: distribution. How many under 100 ms, under 500 ms?
For language models at least: time to first word, time per word, waiting requests, cache use, tokens per second.
Trap: too many labels. user_id as a label with 1 million users makes 1 million series, and Prometheus collapses. Such things belong in logs.
Averages cannot be combined into p95. So use histograms.
Think of it like: a car's dashboard. Few needles, and you see at once if something is wrong.
Remember: Counters, gauges, histograms. Never user IDs as labels.

## aiinfra-log-aggregation
Idea: Logs from hundreds of containers flow to one place where you can search them. Otherwise they are gone as soon as a container dies.
The path: program writes to the output, a collector (Fluent Bit, Vector) picks it up, storage (Loki, Elasticsearch, cloud), search page.
Good logs:
 - As JSON with fields, not as sentences.
 - With a trace number.
 - With levels: error, warning, info.
Simple math: 50 services x 2 GB a day = 100 GB, 3 TB a month. At 0.5 dollars per GB: 1,500 dollars. So write less, and keep details only for 7 days.
Never log whole prompts with private data into the general log.
Think of it like: a central lost property office, instead of searching every bus.
Remember: Structured, searchable, short-lived, no private text.

## aiinfra-gpu-monitoring | roofline/utilization
Idea: Watch the GPUs more closely than with "100% used", because this number misleads.
What it really says: "in this period something was running". Even a tiny program shows 100%.
Better numbers (from NVIDIA DCGM):
 - SM activity: how many computing units are really working?
 - Memory bandwidth use.
 - Memory occupied.
 - Power: 300 of 700 watts? Then it is not really working.
 - Temperature, and whether it is slowing down.
 - Errors (Xid, ECC): signs of a dying card.
Simple math: 100% shown, but 250 of 700 W. A strong hint that the brake lies elsewhere, often in loading data.
Think of it like: an employee who is always at the desk. Present is not the same as working.
Remember: "100% used" can lie. Look at power and bandwidth.

## aiinfra-capacity-planning
Idea: Work out in advance how many GPUs you need for the busiest hour, plus reserve.
Steps:
 1. Requests in the peak: 20 per second.
 2. Tokens each: 300 answer.
 3. So 6,000 tokens/s.
 4. MEASURE what one GPU manages within your time limit: say 1,500.
 5. 6,000 / 1,500 = 4. With 30% reserve: 5.2, so 6. Plus 1 for failures: 7.
Never calculate with advertising numbers. They apply to ideal conditions.
What about growth: 10% more per month is three times as much in a year (1.1^12 = 3.1).
Order early, because delivery takes weeks or months.
Think of it like: chairs for a wedding. Count the guests, add some, and order in time.
Remember: Peak tokens / measured GPU speed, plus reserve.

## aiinfra-sla-management
Idea: Decide what you promise, and translate it into technical goals for each part.
For language models promise separately:
 - Available: 99.9%.
 - First word: 95% under 800 ms.
 - Writing speed: 95% above 20 words/s.
 - For a fixed maximum length! Otherwise someone sends 200,000 tokens and complains.
Chain: 5 parts at 99.9% each give 99.5% together. So each part must be better than the promise.
Classes: gold with reserved machines, free without a promise.
What if you miss it? Usually a credit, and a report on why.
Simple math: 99.9% = 43 minutes a month. An update with 10 minutes of interruption costs almost a quarter of it.
Think of it like: a train company. Promise arrival times only for routes you know.
Remember: Promise per metric, with a length limit, and a margin.

## aiinfra-incident-response
Idea: At night at 3 a GPU node dies and the chat is down. What now? Preparation decides.
Ready beforehand:
 - On-call plan: who is called, who is next?
 - Runbooks: "If X, then do Y", step by step.
 - Quick measures: switch to another region, smaller model, turn off free users.
Typical with AI: GPU error (take the machine out), out of memory (limit length), provider down (backup), overload (refuse early).
During it: one leads, one writes down, others repair.
Afterwards: timeline, causes, 3 to 5 tasks with names. Without blame.
Simple math: 40 minutes of failure, of these 25 to find out WHAT it is. So better displays bring more than faster repair.
Think of it like: an emergency drill on a ship. Everyone knows their place before the water comes.
Remember: Runbooks, one leader, restore first, learn after.

## aiinfra-ai-reliability-engineering
Idea: Reliability for AI systems: not only "is it running?", but also "are the answers still good, and is it affordable?"
Three kinds of goal:
 - Technology: availability, speed.
 - Quality: share of good answers in the sample.
 - Cost: dollars per 1,000 answers.
Special features of AI:
 - GPUs fail more often than normal servers.
 - The same input gives different answers.
 - "200 OK" may be nonsense.
Graceful decline: large model overloaded? Small one. That too? Stored answer. Otherwise: an honest message.
Practise: switch off a GPU on purpose. What happens?
Simple math: with 1,000 GPUs and one failure per card every 3 years, one fails roughly every day.
Think of it like: a hospital at night. Fewer people, but never closed.
Remember: Track uptime, quality and cost. Degrade gracefully.

## aiinfra-end-to-end-ai-infrastructure-design
Idea: Build the whole thing: from the request at the edge to the GPU, and with all that is needed around it.
Layers:
 1. Edge: login, limits, protection.
 2. Gateway: choose model, backup.
 3. Scheduler and model server.
 4. GPUs with autoscaling.
 5. Storage for weights, vectors, logs.
 6. Measuring, alarms, costs.
 7. Delivery: Git, tests, canary.
Questions BEFORE drawing: how many users, how fast, how secret, what budget?
Example: 500 employees, internal: an API plus gateway is enough. 5 million users: own GPUs in 2 regions.
Simple math: 500 people x 20 questions x 1 cent = 100 dollars a day. Your own cluster would cost more than that.
Think of it like: planning a town. First how many people, then the width of the roads.
Remember: Numbers first, then boxes. Start with the smallest.
