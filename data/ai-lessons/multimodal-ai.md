## mmai-clip | contrastive/contrastive
Idea: CLIP (OpenAI, 2021) learned from 400 million pictures with their captions which picture belongs to which text.
How it learns: take a group of pairs. Push the right picture and text together, and all wrong ones apart.
Simple math: with 4 pairs there are 4 x 4 = 16 combinations: 4 right, 12 wrong. The 4 on the diagonal should get high scores.
What you can do with it:
 - Sort pictures without training: compare with "a photo of a dog", "a photo of a cat".
 - Search pictures with words.
 - Use its picture part as the eye of other models.
Weak at: counting, left and right, and small writing.
Think of it like: a memory game where one card shows a picture and the other a sentence.
Remember: Right pairs together, wrong pairs apart.

## mmai-openclip | contrastive/zero-shot
Idea: OpenCLIP is the open rebuild of CLIP. Code, weights and training data are public, so anyone can check and improve it.
Why it was needed: OpenAI published the model, but not the 400 million training pairs.
What it was trained on: among others LAION-2B, over 2 billion pairs from the web.
What was learned: quality grows predictably with more data, larger models and longer training.
Simple use: three lines of Python load a model, and it turns pictures and texts into vectors.
Watch out: web data contains prejudice and bad content. LAION-5B was taken down for a time and cleaned because of illegal material.
Think of it like: a famous dish whose recipe was secret, until a group of cooks worked it out and published it.
Remember: CLIP rebuilt in the open, with public data.

## mmai-siglip | activation/sigmoid
Idea: SigLIP (Google, 2023) asks for every picture-text pair separately: "Do they belong together, yes or no?" CLIP always compares with the whole group.
Why this helps: each pair is calculated by itself, so the GPUs need to exchange less, and small groups work well too.
Simple math: 1,000 pairs in a group give 1,000,000 yes-or-no questions, 1,000 with the answer yes.
Where you meet it: as the eye in many open models that see and speak, such as PaliGemma.
SigLIP 2 (2025) added several languages and better understanding of places in the picture.
Think of it like: a ticket inspector who checks each person alone, instead of comparing everyone in the queue.
Remember: One yes-or-no per pair, instead of a contest.

## mmai-align | contrastive/alignment
Idea: ALIGN (Google, 2021) showed: very many dirty data can beat fewer clean ones.
What they did: 1.8 billion pictures with the short text from the web page, hardly cleaned. The training is like CLIP's: pairs together, others apart.
Why it worked: the errors are random and different each time, so they cancel each other out. The right connection repeats itself.
Simple math: if 20% of 1.8 billion are rubbish, 1.44 billion good ones remain. More than any hand-cleaned collection.
Limit: random errors cancel out, one-sided ones do not. If nurses are nearly always shown as women, the model learns that.
Think of it like: asking a whole stadium. Many are wrong, but the average is often surprisingly right.
Remember: Huge and noisy can beat small and clean.

## mmai-blip | contrastive/captioning
Idea: BLIP (Salesforce, 2022) can understand pictures AND describe them, and it cleans its own training data.
The clever trick, in two parts:
 - A writer makes a new caption for a web picture.
 - A filter throws away captions that do not fit, whether from the web or from the writer.
Example: web text "IMG_2034, best day ever!" goes out. New: "two children on a beach".
Why this matters: captions on the web rarely say what is to be seen.
What it can do: find, describe, answer questions.
Think of it like: a librarian who rewrites unusable labels and throws the wrong ones away.
Remember: Write better captions, filter out the bad ones.

## mmai-blip-2 | contrastive/vqa
Idea: BLIP-2 (2023) connects a finished eye and a finished language model with a small bridge. Only the bridge is trained.
The bridge is called Q-Former: 32 learned "questions" collect from the picture what matters, and pass it on.
Simple math: a picture as 257 pieces becomes 32. The language model has 8 times less to read.
Why clever: both large parts stay frozen. So the training costs only a small part.
Limit: 32 summaries are little. Small writing or many details get lost. Newer models therefore often pass on all pieces.
Think of it like: an interpreter between two experts who both do not need to learn a new language.
Remember: Freeze both giants, train only the bridge.

## mmai-flamingo | multimodal/cross-modal
Idea: Flamingo (DeepMind, 2022) could read pictures and text mixed together, and learned new tasks from a few examples in the prompt.
Example: picture of a chinchilla, "This is a chinchilla." Picture of a Shiba, "This is a Shiba." Picture of a flamingo, "This is ..." It continues by itself.
How: into a frozen language model, new layers are inserted that look at the picture. At first they are closed by a gate at 0, so nothing is broken at the start.
Simple math of the gate: output = text + tanh(0) x picture = text. Only while training does the gate open.
Why important: it carried GPT-3's "learning from examples" over to pictures.
Think of it like: a picture book in which the child completes the last sentence.
Remember: Show a few picture examples, it continues the pattern.

## mmai-llava
Idea: LLaVA (2023) showed how simply you can build a model that sees: a picture encoder, a small connection, a language model. Done.
How: CLIP cuts the picture into pieces, a small network translates them into "words", and the language model reads them in front of the question.
Where the training data came from: GPT-4 (without eyes!) got descriptions and places of objects as text, and wrote questions and answers from them, about 158,000.
Simple math: 336 x 336 pixels in pieces of 14 = 24 x 24 = 576 picture words.
Why so influential: open, cheap (training took about a day), and the plan is found in very many models today.
Think of it like: glasses for somebody who already speaks very well.
Remember: Eye + small adapter + language model. That's it.

## mmai-instructblip
Idea: InstructBLIP (2023) teaches BLIP-2 to follow instructions. And the special part: the bridge knows the question BEFORE it looks at the picture.
Why that helps: the same photo of a street. "What colour is the car?" and "Is it raining?" need different details. The bridge picks out the right ones.
How it was trained: 26 existing collections turned into instructions, and some kept back to test whether it also manages new kinds.
Simple example: without the question, 32 general summaries. With the question, 32 that all concern the car.
Limit: the model often answers briefly, because many training answers were short.
Think of it like: a detective who first hears the case, and then looks at the room.
Remember: Know the question first, then look at the picture.

## mmai-cogvlm
Idea: CogVLM (2023) gives pictures their own weights INSIDE the language model, next to those for text.
The problem before: if you push picture pieces into a language model made for text, they are treated like strange words.
The solution: in each layer there are two sets of weights, one for picture pieces and one for words. In attention, they then meet.
Simple math: 7 billion weights for text stay frozen, and about as many new ones for pictures are added.
Good side: the language ability is not harmed, because its weights do not change.
Price: almost twice as large in memory.
Think of it like: a kitchen with two stations, vegetables and meat, each with its own knives, and the dish is put together at one counter.
Remember: Separate weights for pictures, meeting in attention.

## mmai-gpt-4v
Idea: GPT-4V (2023) was for many people the first chat assistant you could show a photo to: "What is wrong with my bicycle?"
What it could do: describe, read writing, explain diagrams, build a web page from a sketch.
What it was bad at: exact counting, positions, medical pictures, rotated writing.
What it refuses: saying who a real person in a photo is.
Costs follow the picture's size: large pictures are cut into tiles. Simple math from that time: 85 + 170 per tile. A 1,024 x 1,024 picture: 4 tiles = 765 tokens.
Today it has been replaced by newer models.
Think of it like: a friend on the phone who can finally see what you mean.
Remember: Showed the world that chatbots can look at pictures.

## mmai-gpt-4o
Idea: GPT-4o ("o" for omni, 2024) was trained on text, pictures and sound in ONE model, instead of in a chain.
Before, for speaking: speech to text, then a model, then text to speech. It lost the tone of voice and took long.
Simple math: the chain took around 2.8 to 5.4 seconds on average. GPT-4o about 0.32, close to people in conversation.
What gets better: it hears laughter, sadness or several people, and can answer in a fitting voice.
Later: it could also draw pictures directly, with readable writing in them.
New dangers: imitating voices. So only fixed voices are allowed.
Think of it like: talking directly, instead of through two interpreters.
Remember: One model for text, image and sound, not a chain.

## mmai-gemini-1-5
Idea: Gemini 1.5 (Google, 2024) could take in a very large amount at once: up to 1 million tokens, later 2 million.
What fits in, roughly:
 - 1 hour of video, or
 - 11 hours of sound, or
 - 700,000 words.
Example from the paper: the grammar book of a language with fewer than 200 speakers in the prompt, and it translated about as well as a person who had learned from the same book.
Simple math for video: 1 frame per second x about 258 tokens x 3,600 s = 929,000. So one hour fills the million.
Limit: what happens between two frames is missed. And much text costs much money and time.
Think of it like: a desk so large that the whole file fits on it.
Remember: A million tokens: an hour of video in one prompt.

## mmai-gemini-2-x
Idea: Gemini 2.0 and 2.5 (from the end of 2024) brought: answer in pictures and sound, use tools, and think before answering.
What was new:
 - Live: talk while the camera is running.
 - Thinking mode, and you can set how much it may think.
 - Edit pictures by speaking.
 - A small "Flash" for everyday and a large "Pro" for difficult things.
How to choose: start with Flash. Only if your test shows a clear difference, go to Pro.
Simple math: if Pro is 4 times as expensive and solves 92 instead of 88 of 100 cases, you pay a lot for 4 cases. Sometimes worth it.
Versions change fast. Look at the current list before building.
Think of it like: a pocket knife that got more tools, instead of only a sharper blade.
Remember: Sees, speaks, draws, thinks. Start with the small one.

## mmai-claude-multimodal
Idea: Claude (Anthropic) has been able to read pictures since version 3 (2024), and is often used for documents, diagrams and screens.
What it takes: photos, screenshots, charts and whole PDF files. With a PDF, it gets both the text and a picture of each page.
What it gives back: text and code, not drawn photos. Drawings are possible as code, for example SVG.
Special use: computer use. It looks at a screenshot and says where to click.
Costs by size. Simple math with a rule of thumb: width x height / 750. 1,000 x 750 pixels = 1,000 tokens.
Practical: put the picture BEFORE the question, and cut away what is unnecessary.
Think of it like: a careful colleague you hand a paper to, and who reads even the footnotes.
Remember: Reads images and PDFs, answers in text and code.

## mmai-qwen-vl
Idea: Qwen-VL (Alibaba) is a family of open models that see. Strong at reading writing, also in many languages.
What stands out:
 - Pictures in their real size, instead of squeezed into a square. So small writing stays readable.
 - It can show places: "the cup is at (120, 340) to (200, 430)".
 - Long videos with times.
Simple math for real size: 28 x 28 pixels per token. 1,120 x 560 = 40 x 20 = 800 tokens. A small picture costs less, a large one more.
Sizes from about 3 billion to 72 billion weights and beyond, so from laptop to server.
Good for: your own document reader, without sending data away.
Think of it like: glasses that adapt to the page, instead of shrinking the page to fit the glasses.
Remember: Open, native size, great at text and places.

## mmai-pixtral
Idea: Pixtral 12B (Mistral, 2024) is an open model in which the eye was built completely new, for pictures of any size and shape.
How it knows the shape: after each row of picture pieces comes a small "new row" sign, and at the end a "picture over" sign.
Simple math: picture 64 x 48 pixels, pieces of 16: 4 x 3 = 12 pieces + 2 row signs + 1 end = 15.
Why not simply shrink: a long till receipt would become unreadable in a square.
Strength: several pictures mixed with text in one long conversation.
Licence: Apache 2.0, so free even for companies. There was also a large version with 124 billion.
Think of it like: reading a knitting pattern, where it says "turn" at the end of each row.
Remember: Any shape, with "new row" signs between.

## mmai-llama-vision-models
Idea: Meta's Llama got eyes in two different ways: 3.2 added them afterwards, Llama 4 was trained with them from the beginning.
Llama 3.2 (2024; 11B and 90B): the language model stays as it is, and new layers look at the picture (cross-attention).
Llama 4 (2025): picture pieces and words go together through the same layers from the first day ("early fusion"). In addition, mixture of experts.
What is the difference: added later is cheaper and does not harm the language. Together from the start, both grow closer.
Licence: open weights, but with conditions. Read them, especially in the EU, where the picture versions were restricted.
Think of it like: learning a second language as an adult, or growing up with two.
Remember: Eyes added later, or there from the start.

## mmai-deepseek-vl
Idea: DeepSeek-VL (2024) uses two eyes: one for the whole, one for the details.
How: a small picture (384 x 384) goes to SigLIP: "What is this about?" A large one (1,024 x 1,024) goes to SAM's encoder: "What exactly is written there?" Both are joined together.
Simple math: 1,024 x 1,024 has (1,024 / 384) squared = 7 times as many pixels. But both eyes give 576 pieces, so the language model does not have to read more.
VL2 (end of 2024): tiles for large pictures, and a mixture of experts, so more ability with little computing.
DeepSeek-OCR (2025) went on: a page of text as a picture can need fewer tokens than the text itself.
Think of it like: first looking at a map from afar, and then with a magnifying glass.
Remember: One eye for the whole, one for the detail.

## mmai-multimodal-reasoning-models | multimodal/reasoning
Idea: These models do not only describe pictures, they THINK about them, step by step. "What does this angle have to be?"
What is new: they can go back to the picture while thinking: zoom in, cut out, rotate, look again. Examples: OpenAI o3, Gemini 2.5.
Simple example: blurred sign in the corner. Step 1: cut out the corner. Step 2: enlarge. Step 3: read. Step 4: answer.
The most common error is not in the thinking but in the LOOKING: a wrongly read number in the diagram, and everything after it is wrong.
How to test: does it still answer correctly without the picture? Then it did not look at all.
Think of it like: a detective who goes back to the scene, instead of relying on the first photo.
Remember: Look, think, look again. Most errors are in the looking.

## mmai-ocr-systems | docproc/document-parsing
Idea: A modern OCR system is more than recognising letters. It makes an orderly text out of a crooked photo.
Steps:
 1. Straighten, and improve contrast.
 2. Find lines of text.
 3. Read each line.
 4. Put it in the right order.
 5. Check with a dictionary or rules.
Measure of quality: character error rate. Simple math: 2 wrong of 200 letters = 1%. Sounds small, but per page of 2,000 letters that is 20 errors.
Old against new: Tesseract is fast and free. Seeing language models cope better with handwriting and stains, but sometimes INVENT plausible text.
Think of it like: reading a letter that got wet. You smooth it out first, and then begin.
Remember: Straighten, find, read, order, check.

## mmai-layout-analysis | docproc/document-metadata
Idea: Before you read, you must know what is where: heading, paragraph, table, picture, footnote.
Why: a newspaper with two columns. Whoever reads straight across mixes two articles into nonsense.
How: a detection model draws boxes around the areas and names each. Then the reading order is worked out.
Simple example: column left at x = 50, column right at x = 400. First everything with x below 300 from top to bottom, and then the right.
Difficult: text that flows around pictures, notes at the edge, tables without lines.
Known data: PubLayNet, DocLayNet.
Think of it like: looking at a city map before you walk, instead of setting off straight away.
Remember: Find the areas first, then the reading order.

## mmai-document-understanding | docproc/entity-extraction
Idea: Not only read, but understand: what kind of document is this, and what does it say that matters?
Three things together:
 - Words: "Total"
 - Place: bottom right, bold
 - Picture: stamp, signature, logo
Why place matters: "1,250" under "Total" is an amount, next to "PIN code" something completely different.
Typical tasks: sort, pull out fields, answer questions, compare two versions.
How today: for most, a large model that sees is enough. For millions of equal pages, a small trained one is cheaper.
Simple math: 1 million pages x 1 cent = 10,000 dollars. Small model at 0.05 cents: 500.
Think of it like: a post office clerk who sees at a glance whether it is a bill or a love letter.
Remember: Words + place + look give the meaning.

## mmai-table-understanding | docproc/table-extraction
Idea: In a table, a number gets its meaning only through its row and column. "42" alone says nothing.
Two tasks:
 - Recognise the structure: where are rows, columns, joined cells?
 - Understand: "Which region grew fastest?"
Where it goes wrong: joined headings, missing lines, tables over two pages, empty cells that shift everything.
How best to give it to a model: as Markdown or HTML, not as loose text. And let code do the calculating.
Simple example: sales 2023: 40, 2024: 50. Growth = (50 - 40) / 40 = 25%. A model often just says "10".
Check: do the rows add up to the total shown?
Think of it like: a seating plan. A name means something only with the table number.
Remember: Row + column give the meaning. Code does the sums.

## mmai-form-understanding
Idea: In a form, pairs must be found: question and answer. "Name: ____ Ravi" belongs together.
What is difficult:
 - The answer may be beside, below or above it.
 - Ticked boxes: is that a cross or a stain?
 - Handwriting that runs over the line.
 - The same form in ten versions.
How: if the form is always the same, a template with fixed places is enough. If it changes, a model that looks at text and position.
Simple math: 30 fields at 98% each: 0.98^30 = 55%. So only about half of the forms are completely right! Therefore mark unsure fields and have people look.
Think of it like: a puzzle with question cards and answer cards that lie close to each other.
Remember: Match label with value, and flag the unsure fields.

## mmai-invoice-extraction | docproc/schema-extraction
Idea: Pull number, date, supplier, items and amount out of invoices, so that nobody has to type them in.
The great advantage of invoices: you can recalculate them!
 - Items together = net?
 - Net + tax = total?
 - Date in the past, and number not seen before?
Simple math: 2 x 300 + 400 = 1,000 net. 18% GST = 180. Total 1,180. If the model reads 1,130, you notice at once.
Flow: read, check, if everything fits book automatically, otherwise show to a person.
Common goal: 80% without a hand. The rest quickly checked instead of typed.
Also against fraud: has the bank account of the supplier suddenly changed? Ask by phone.
Think of it like: a shopkeeper who adds up the slip again before paying.
Remember: Invoices can be recalculated, so let code check them.

## mmai-layoutlm
Idea: LayoutLM (Microsoft, 2020) is a BERT that also knows for every word WHERE it stands on the page.
How: word vector + vector for left, top, right, bottom. The places are scaled to 0 to 1,000, so that every paper size fits.
Simple math: word at x = 300 on a page 600 wide: 300 / 600 x 1,000 = 500. So in the middle.
Training: cover words and guess, as with BERT, but the place stays visible.
Version 3 (2022) also looks at the picture itself.
It needs OCR before it. If the OCR reads wrongly, LayoutLM cannot repair it.
Still useful: small, fast, runs without a large GPU. Good for many equal documents.
Think of it like: reading with a ruler. Not only the word, but also its place counts.
Remember: BERT plus the position of every word.

## mmai-donut
Idea: Donut (2022) reads documents WITHOUT OCR. Picture in, finished JSON out.
Why: OCR as a first step is slow, costs money, and passes its errors on.
How: an eye (Swin Transformer) looks at the whole page, a writer (BART) writes directly: {"menu": "Latte", "price": "4.50"}.
Training in two steps: first learn to read, with artificial pages in several languages. Then the real task.
Simple math: OCR 98% x understanding 95% = 93% in the chain. One single step has only its own error.
Weak side: very small writing and long pages need much computing. And it gives no exact places.
The name: Document understanding transformer. Without an OCR hole.
Think of it like: someone who reads a menu directly, instead of having it read out.
Remember: Image straight to JSON, no OCR step.

## mmai-pix2struct
Idea: Pix2Struct (Google, 2022) learned to read by looking at pictures of web pages and guessing the HTML behind them.
Why clever: there are endless web pages, and each brings picture and correct structure for free. No labelling by hand.
How a question is asked: it is drawn as writing ABOVE the picture. So the model sees everything as one picture.
Flexible cutting: pieces follow the shape of the page instead of squeezing it square.
What came from it: MatCha and DePlot, which read diagrams and turn them into tables.
Simple example for DePlot: bar chart in, "2022 | 30; 2023 | 45" out. A language model then calculates with it.
Think of it like: learning to cook by looking at dishes and writing down the recipe.
Remember: Learned to read by rebuilding web pages.

## mmai-document-ai-systems
Idea: A complete system for paper: from the scanner to the booking, with people for the difficult cases.
Stations:
 1. Receive: mail, scan, upload.
 2. Sort: invoice, contract, letter?
 3. Read and pull out.
 4. Check with rules.
 5. Unsure? To a person.
 6. Pass on, and learn from corrections.
The most important number is not accuracy but: how many go through WITHOUT a hand, and are right?
Simple math: 10,000 documents, 75% automatic, of which 0.5% wrong = 38 errors. The other 2,500 x 1 minute = 42 hours of work.
Providers: Azure Document Intelligence, Google Document AI, AWS Textract, or your own models.
Think of it like: a sorting machine at the post office, with one person beside it for unreadable addresses.
Remember: Automate the sure ones, send the rest to people.

## mmai-video-representation-learning
Idea: Turn a video into numbers that say what happens in it, and not only what can be seen in one picture.
Why pictures are not enough: a hand at a door. Does it open or close? Only the order tells.
How to learn without labels:
 - Cover parts and guess them.
 - Put mixed-up clips in the right order.
 - Match picture and sound: a dog's mouth and barking.
Simple math: 10 s at 30 frames x 224 x 224 x 3 = 45 million numbers. Neighbouring frames are nearly the same, so you take only every fourth, for example.
For what: search, sorting, recognising actions.
Think of it like: a flip book. Only by flipping does a story appear.
Remember: Order matters, and neighbouring frames repeat.

## mmai-action-recognition
Idea: What is the person in the video doing? Running, waving, falling, cooking.
A trap: models cheat. They see a swimming pool and say "swimming", even if someone is only standing there. The place gives it away.
So there are tests in which the movement counts: "push something from left to right" looks the same as the opposite in a single picture.
Ways: two streams (picture + movement), 3D convolutions, today mostly transformers.
Simple math: 8 frames spread over 10 s: one every 1.25 s. A clap of the hands falls between them. So choose the number of frames to suit the action.
Used for: falls of old people, sport, safety at work. Mind privacy.
Think of it like: charades. What counts is the movement, not the room.
Remember: Watch the motion, not the background.

## mmai-temporal-reasoning
Idea: Understand time: what came first, how long, what led to what?
Typical questions:
 - "Did he lock the door before he left?"
 - "How often did she add salt?"
 - "Why did the glass fall?"
Why difficult: models often see only a few frames, and order is a weak point. Mixed-up frames often hardly change their answer. A bad sign!
Simple test: play the video backwards. Does the answer to "Does it open or close?" change?
What helps: write times on the frames ("00:12"), look more closely at important moments, and first write down a list of events.
Think of it like: a witness who must say not only what they saw, but in which order.
Remember: Shuffle the frames. If nothing changes, it isn't looking.

## mmai-video-captioning
Idea: A model describes in sentences what happens in a video.
Kinds:
 - One sentence for all.
 - "Dense": several sections with times: 0:05 to 0:12 "She cuts onions."
 - Audio description for blind people, in the pauses of the dialogue.
Simple example: "A person is cooking" is right but useless. Better: "A woman fries onions, and then adds tomatoes." Details make the value.
Common errors: inventing things that usually go with it ("adds salt"), and forgetting what happens in the background.
Another use: descriptions train video generators. The better the text, the better they follow.
Use the sound as well: it says much that cannot be seen.
Think of it like: a radio reporter at a cricket match.
Remember: Say what happens, when, and nothing invented.

## mmai-video-retrieval | contrastive/retrieval
Idea: Find a video, or the right place in it, with words: "where he explains the gear change".
How:
 1. Cut into clips, for example 10 s.
 2. Each clip as a vector, from picture, speech and writing.
 3. Question as a vector, find the nearest.
 4. Play from that place.
Simple math: 1,000 hours in 10 s clips = 360,000 vectors. Searched in milliseconds.
The cheapest and often best trick: write down the SPEECH (Whisper) and search in the text. Pictures only where nobody speaks.
Overlap the clips a little, so that nothing is cut in the middle.
Think of it like: a table of contents for a film that nobody had to write.
Remember: Cut into clips, search speech first, then pictures.

## mmai-video-transformers
Idea: A transformer for video cuts it into small cubes: a bit of height, width AND time.
The problem: too many pieces. Simple math: 16 frames x 196 pieces = 3,136. Attention: 3,136 squared = about 10 million pairs.
The solution (TimeSformer, ViViT): first look only along time, then only within the frame. 3,136 x (16 + 196) = 665,000. 15 times less.
Cubes ("tubelets"): 2 frames x 16 x 16 as one piece halves the number.
Others look only at neighbours (Video Swin).
What you need: a lot of data, or start from a model trained with pictures.
Think of it like: reading a comic. First follow one figure through all the pictures, then look at each picture by itself.
Remember: Split time and space, and it gets 15x cheaper.

## mmai-videomae
Idea: VideoMAE (2022) learns from videos without labels: cover 90% of them, and rebuild what is missing.
Why so much: in photos 75% is enough. In videos, neighbouring frames are almost the same, so you could simply copy from the neighbour.
So: cover the same places in ALL frames ("tube"). Then there is nothing to copy, and the model has to understand the movement.
Simple math: 1,568 pieces, 90% covered: 157 are left. The encoder only sees these, and so has far less to calculate.
Astonishing: it learns even from a few thousand videos.
Afterwards: throw away the part that paints, keep the one that understands, and train it for your task.
Think of it like: watching television through a fence with few gaps, and guessing the rest.
Remember: Hide 90%, same spots in every frame, rebuild.

## mmai-sora
Idea: Sora (OpenAI, shown in February 2024) made videos of up to a minute from one sentence, and surprised many with how real they looked.
How: first squeeze the video into a small hidden space, cut it into space-time pieces, and then a diffusion transformer takes the noise away.
What went wrong in the examples: glasses did not break but melted, people walked with the wrong leg, things appeared from nowhere.
Sora 2 (autumn 2025) brought sound and better physics, and an app.
Questions around it: copyright, faces of real people, deception. So there are visible marks and hidden information about the origin.
Products like this change and disappear quickly. Check what currently exists.
Think of it like: a dream. Each moment looks real, but the rules sometimes do not hold.
Remember: Text to a minute of video, pretty but shaky physics.

## mmai-video-generation-models
Idea: Models that make video from text or from a picture: Veo, Kling, Runway, Wan and others.
Three difficulties:
 - The same person must stay the same from start to end.
 - Movement must look right.
 - Huge computing effort.
How they save: squeeze. Simple math: 8 times in height and width, 4 times in time = 256 times fewer places to calculate.
What helps when using them:
 - Short clips (5 to 10 s), and join them.
 - Give a first picture, then it stays more steady.
 - Describe the camera: "slow zoom in".
 - Make several and choose.
Never use real people without their consent.
Think of it like: a film crew that shoots fast, but sometimes forgets what colour the coat was.
Remember: Short clips, start image, say what the camera does.

## mmai-world-simulation-models
Idea: Can a model that makes videos also have understood how the world works? Then you could try things out in it.
For: water flows, shadows move along, things stay where they were even when the camera turns away.
Against: tests show that models often copy similar scenes, instead of knowing the law. A ball with an unknown speed flies wrongly.
What is new: interactive worlds. Genie (DeepMind) makes a world from one sentence that you can walk through, and calculates each picture from your key press.
Simple math: 24 frames per second means 42 ms per frame. And what you saw a minute ago must still be there.
For what: training robots, games, planning.
Think of it like: a flight simulator that was never programmed, but learned from videos of flights.
Remember: Looks like physics, but may only be imitation.

## mmai-speech-recognition
Idea: Turn spoken language into text, from the sound wave to the sentence.
First step: the wave becomes a picture. Time to the right, pitch upwards, brightness for loudness (spectrogram). After that, much works as with images.
Simple math: 16,000 measurements per second. In windows of 25 ms every 10 ms: 100 columns per second instead of 16,000 numbers.
What makes it difficult: accents, noise, several people, names, mixed languages such as Hinglish.
Two types: wait until the end (more accurate) or write along live (faster).
What really helps: a good microphone close to the mouth. Often more than a better model.
Think of it like: sheet music. The melody becomes a picture that can be read.
Remember: Sound becomes a picture, then the picture becomes text.

## mmai-automatic-speech-recognition-asr
Idea: ASR is the technical name for speech recognition. Here: how it is built, and how it is measured.
The difficulty: the sound has 500 steps, the text 20 letters. Who belongs to whom?
Three solutions:
 - CTC: each step says a letter or "nothing". "hh-e-ll-l-oo" becomes "hello".
 - Encoder-decoder (Whisper): listens to everything, and then writes.
 - Transducer: good live, on phones.
Measure: word error rate = (wrong + missing + extra) / words in the truth.
Simple math: 20 words, 1 wrong, 1 missing: 2 / 20 = 10%.
Caution: "not" missing is one error, but turns the meaning round. So look at important words separately.
Think of it like: dictation at school, marked with a red pen.
Remember: WER = wrong + missing + extra, divided by words.

## mmai-text-to-speech
Idea: Make a natural voice out of text, with pauses and emphasis.
Steps:
 1. Prepare: "Dr." becomes "Doctor", "12/5" becomes a date.
 2. Words to sounds.
 3. Melody and rhythm.
 4. Turn into a wave (vocoder).
Newer models do nearly everything in one, and treat sound like words that are continued.
Simple math: 24,000 values per second. So 1 minute has 1.44 million numbers that must fit together.
How quality is measured: people give 1 to 5 (MOS). Good systems get over 4.
Dangers: a few seconds are enough to copy a voice. Only with consent, and agree on a code word in the family against fake calls.
Think of it like: an actor reading aloud. The same words, but the emphasis makes the meaning.
Remember: Text to sounds to melody to wave.

## mmai-speaker-recognition
Idea: Not WHAT is said, but WHO is speaking.
Three questions:
 - Verify: is this really Anita? (1 against 1)
 - Identify: who of the 50 is it?
 - Separate: who spoke when? (diarization, for meetings)
How: a voice becomes a vector, like a fingerprint. Same person = close together.
Simple math: similarity 0.82, limit 0.7: accepted. Limit higher: fewer strangers get in, but more rightful ones are turned away. Where both errors are equal is called EER, for example 2%.
What disturbs: a cold, bad line, very short sentences.
Danger: artificial voices. So as the only key to a bank account it is no longer safe enough.
Think of it like: recognising your mother on the phone at the first "hello".
Remember: Voice becomes a vector. Never the only key.

## mmai-audio-embeddings
Idea: Turn any sound into a vector, so that similar sounds lie close together: rain by rain, guitar by guitar.
For what:
 - Search: "find me something that sounds like this".
 - Sort: glass breaking, baby crying, engine knocking.
 - Starting point for your own small model with few examples.
Models: wav2vec 2.0 and HuBERT for speech, CLAP for sounds and text together (like CLIP, but for the ear).
With CLAP, you type "dog barking in the distance" and find the sound.
Simple example: only 50 recordings of a broken pump. Embeddings + a simple classifier are often enough.
Choose the right one: a speech model knows little about music.
Think of it like: a spice rack sorted by taste instead of by alphabet.
Remember: Similar sounds, close vectors. Few examples suffice.

## mmai-whisper
Idea: Whisper (OpenAI, 2022) is an open speech recogniser for almost 100 languages, which runs on your own computer.
How it was trained: 680,000 hours of sound with subtitles from the web. Not clean, but extremely varied. That is why it copes with accents and noise.
How it works: always 30 s at a time, as a spectrogram, and then a transformer writes the text. It can also translate into English.
Sizes: from tiny (39 million weights) to large (1.55 billion).
Well-known weakness: in silence it sometimes invents sentences, such as "Thanks for watching!" So cut out silence first (VAD).
Faster: faster-whisper, whisper.cpp. Live it only works with tricks, because of the 30 s windows.
Think of it like: an interpreter who has watched thousands of hours of television with subtitles.
Remember: Open, ~100 languages. Cut silence, or it invents.

## mmai-music-generation
Idea: Models that make music from a description: "calm sitar with soft rain, 80 beats per minute".
Two ways:
 - Squeeze sound into tokens and continue them like words (MusicGen).
 - Diffusion on a spectrogram or a hidden space (Stable Audio).
What is difficult: a song has structure over minutes. Verse, chorus, back to the theme. Models easily lose the thread.
Simple math: 50 steps per second x 180 s = 9,000 steps, and several tokens per step. The chorus at step 6,000 should fit the one at 2,000.
Products: Suno and Udio make whole songs with singing. There were lawsuits from music companies because of the training data, and then some agreements.
Before using commercially: read the licence.
Think of it like: a jazz musician who improvises well, but sometimes forgets how the piece began.
Remember: Sounds good locally. Long structure is the hard part.

## mmai-audio-language-models | multimodal/joint-embedding
Idea: A language model that can also HEAR: speech, sounds, music. You ask, and it answers about what it heard.
What pure text loses: "Great." can be meant happily or bitterly. A transcript does not show this, the sound does.
Possible questions: "Is the caller angry?", "What is that noise in the background?", "Which instrument starts?"
How built: an ear (often Whisper's encoder) + a connection + a language model. Just like LLaVA with pictures.
Examples: Qwen-Audio, SALMONN, Gemini, GPT-4o.
Simple math: 25 tokens per second: 1 hour = 90,000 tokens. The transcript of it has only about 12,000. So use sound only if the sound matters.
Think of it like: a phone call instead of an email. The same words, but you hear the mood.
Remember: Hears tone and noise, not only the words.

## mmai-voice-agents
Idea: An assistant you talk to, and who also does things: book a table, move an appointment.
Two designs:
 - Chain: hear, think, speak. Easy to check, each part can be swapped.
 - One model for sound in and out. Faster and more natural, harder to control.
What makes it pleasant:
 - Notice when you have finished speaking, not at every pause.
 - Let itself be interrupted.
 - Short answers. Nobody wants to hear a list of 10 points.
 - Repeat important things: "Tuesday at 4, right?"
Simple math: 200 ms recognise the end + 150 writing + 300 thinking + 150 speaking = 800 ms. Over a second feels slow.
It should say that it is a machine.
Think of it like: a good receptionist. Short, polite, repeats the appointment.
Remember: Fast, interruptible, short, and it confirms.

## mmai-real-time-audio-systems
Idea: Sound must arrive without gaps and without noticeable delay. With text a pause does not matter, with sound you hear every gap.
How: small packets of 20 ms, sent all the time. A small store (jitter buffer) evens out delayed packets.
The balance: large store = no gaps, but delay. Small store = quick, but crackling.
Simple math: 20 ms packet + 40 ms network + 40 ms store + 20 ms output = 120 ms. Up to about 150 ms one way, a conversation feels natural.
Building blocks: WebRTC for the connection, echo cancelling (so that the assistant does not hear itself), noise reduction, detection of speech.
If a packet is missing: guess it, do not wait for it.
Think of it like: a bucket chain. If one bucket is late, a small reserve helps, but too large a reserve slows everyone.
Remember: Tiny packets, small buffer, never wait.

## mmai-gans
Idea: Two networks play against each other: a forger makes pictures, a detective looks for fakes. Both get better.
How a round goes:
 1. The forger makes pictures from random numbers.
 2. The detective sees real and false ones, and decides.
 3. Both learn from the result.
Simple math: the detective says 0.9 real for a real one and 0.1 for a fake: they are good. If they say 0.5 for everything, they can no longer tell. That is the goal.
What goes wrong: the forger finds ONE picture that always works, and makes only that (mode collapse).
Today: diffusion is usually better for variety. GANs remain interesting because they are fast: one step instead of 30.
Think of it like: a counterfeiter and a bank clerk who train each other.
Remember: Forger against detective, until nobody can tell.

## mmai-stylegan
Idea: StyleGAN (NVIDIA, 2018) makes faces of people who do not exist, and lets you turn single properties.
The trick: the random number is first turned into a "style", and this is given in at every size.
 - Coarse layers: pose, shape of the face.
 - Middle ones: hair, eyes.
 - Fine ones: colour, skin.
So you can take the pose of A and the colours of B.
Simple math: from 4 x 4, doubled each time: 8, 16, ... to 1,024. That is 9 steps.
How to recognise such pictures: earrings that do not match, strange backgrounds, eyes always at the same place.
Misuse: fake profiles. So never believe a profile just because of a photo.
Think of it like: a mixing desk, with separate sliders for shape, hair and colour.
Remember: Style at every scale, from pose to skin.

## mmai-diffusion-models
Idea: The model learns to take noise out of pictures. Then you give it pure noise, and step by step it takes a picture out of it.
Training is simple: take a picture, add noise, and let it guess the noise. The error is the difference.
Simple math, one pixel: value 0.8, mixed half and half with noise -0.4: 0.5 x 0.8 + 0.5 x (-0.4) = 0.2. The model sees 0.2 and should guess -0.4. Then you can calculate back to 0.8.
Why so good: many small easy steps, instead of one large difficult one. And it does not collapse like a GAN.
Price: 20 to 50 steps. Newer methods manage 1 to 4.
Think of it like: a sculptor who sees the figure in the stone and removes a little each time.
Remember: Learn to remove noise, then start from pure noise.

## mmai-stable-diffusion
Idea: Stable Diffusion (2022) brought picture making onto your own computer. The trick: work in a small hidden space, not with pixels.
Three parts:
 - Text reader: turns your words into vectors.
 - U-Net: takes noise away, guided by the text.
 - Decoder: makes the real picture out of the small one.
Simple math: 512 x 512 x 3 = 786,432 numbers become 64 x 64 x 4 = 16,384. 48 times less. That is why a normal graphics card is enough.
Settings:
 - Steps: 20 to 30.
 - Guidance (CFG) about 7: how strictly it follows the text. Too high looks harsh.
 - Seed: the same number, the same picture.
Version 3 replaced the U-Net with a transformer.
Think of it like: sketching on a small notepad first, and then enlarging it.
Remember: Denoise a 48x smaller sketch, then enlarge it.

## mmai-flux
Idea: FLUX.1 (Black Forest Labs, 2024) comes from some of the people behind Stable Diffusion, and was strong at hands, writing and exact wishes.
What is different:
 - A transformer with 12 billion weights instead of a U-Net.
 - Flow matching: it learns straight paths from noise to picture, and so needs fewer steps.
 - A large text reader (T5) as well as CLIP. So it understands long sentences.
Three versions: pro (only as a service), dev (open, not for commercial use without a licence), schnell (free, 1 to 4 steps).
Simple math: 12 billion x 2 bytes = 24 GB. In 4 bits about 6 to 7.
Later: Kontext for editing by text, and FLUX.2.
Write normal sentences instead of lists of keywords.
Think of it like: a motorway instead of a winding road. Same goal, fewer bends.
Remember: Big transformer, straight paths, good with text.

## mmai-controlnet
Idea: With words you cannot say exactly WHERE something should be. ControlNet lets you give a sketch, a pose or depth.
Examples of what you give: outlines, a stick figure for the pose, a depth map, a scribble.
How: a copy of half the network is trained with the sketch. The original stays untouched. Both are joined by layers that begin at ZERO.
Simple math: output = original + 0 x copy = original. So at the beginning nothing is broken, and it learns slowly from there.
Strength setting: 1.0 strictly follows the sketch, 0.5 leaves freedom.
Used for: architecture, product pictures, the same pose with different clothes.
Think of it like: a colouring book. You give the lines, it fills them in.
Remember: Words say what, the sketch says where.

## mmai-image-editing-models
Idea: Change an existing picture by saying what you want: "make the sky evening red". Everything else should remain.
The two goals pull against each other: change what was asked, keep the rest exactly.
Ways:
 - Mask (inpainting): you mark the area, only that is new.
 - Instruction: InstructPix2Pix, and today FLUX Kontext, Gemini, GPT Image, Qwen-Image-Edit.
Typical error: the face changes a little each time. After five edits it is a different person. So always start from the original, and change one thing at a time.
Simple check: subtract the pictures. Outside the wanted area there should be almost 0.
Be fair: do not put real people into false situations.
Think of it like: a tailor who shortens the sleeve and leaves the rest of the jacket alone.
Remember: Change one thing, keep the rest, start from the original.

## mmai-text-to-image-systems
Idea: Behind a button "make a picture" there is more than one model: a whole chain.
Stations:
 1. Check the request: allowed?
 2. Make the prompt better: "cat" becomes a full description.
 3. Draw, often 4 versions.
 4. Enlarge.
 5. Check the picture.
 6. Mark as made by AI (C2PA, SynthID).
How to describe a picture well: what, where, light, style, angle. "A red bicycle against a blue wall, morning light, from the side."
How it is measured: FID (does it look real?), CLIP score (does it fit the text?), and people.
Simple math: 2 cents per picture x 4 versions = 8 cents per wish.
Think of it like: a photo studio. The photographer is important, but also the one taking orders and the one retouching.
Remember: Check, improve, draw, enlarge, check, mark.

## mmai-image-to-image-systems
Idea: A picture goes in, a changed one comes out: sketch to photo, summer to winter, blurred to sharp.
With diffusion: add SOME noise to your picture, and let it be taken away with a new text. How much noise decides everything.
Simple math: 30 steps, strength 0.6: 18 steps are recalculated. Strength 0.2: only 6, so hardly changed. Strength 1.0: everything new, and your picture is forgotten.
Older ways: Pix2Pix (needs pairs), CycleGAN (horse to zebra without pairs).
Typical uses: enlarging, colouring old photos, changing style.
Caution with enlarging: details are INVENTED. Never use it as evidence, for example for number plates.
Think of it like: tracing paper. Put it on and redraw, closely or freely.
Remember: Strength sets how much of your picture survives.

## mmai-multimodal-generation
Idea: One model that puts out several kinds: text, picture, sound, in any mixture. "Explain photosynthesis and draw it."
Two ways:
 - Everything as tokens, one after another (Chameleon). Simple, but pictures lose detail.
 - A language model plans, a diffusion model paints. Or both in one (Transfusion).
Simple math: picture with 1,024 tokens at 100 per second: 10 s. Therefore many do the painting with diffusion, all places at once.
What is better than two separate tools: the picture knows the whole conversation. "Now the same dog, but sleeping" works.
What is still difficult: text and picture must not contradict each other. 5 apples in the text, 6 in the picture.
Think of it like: a teacher at the board who talks and draws at the same time.
Remember: One model that talks and draws, sharing context.

## mmai-vision-language-action-models
Idea: VLA models get a camera picture and a sentence, and put out movements. "Put the cup in the sink", and the arm moves.
How movement becomes words: each direction is divided into 256 steps. "Forward 2 cm" becomes, for example, number 140. So the model "writes" movements like text.
Simple math: 7 values (3 x position, 3 x rotation, gripper) = 7 tokens per step. At 5 steps per second: 35 tokens per second.
Open models: OpenVLA (7 billion weights), pi0 and SmolVLA. Newer ones put out whole smooth movements at once.
Why it helps: the knowledge from web pictures comes along. So it knows what a "sink" is without a robot ever having shown it.
Think of it like: a driving instructor who no longer only says "turn left", but takes the wheel.
Remember: Picture + sentence in, movement out as tokens.

## mmai-robotics-foundation-models
Idea: One large model for many robots and tasks, instead of a new program for each job.
The big problem is data. Simple math: a language model reads trillions of words. The Open X collection has over 1 million robot movements. At 10 s each, that is under 3,000 hours.
Where more comes from:
 - People steer robots remotely.
 - Simulation.
 - Videos of people.
 - Robots that practise by themselves.
Then adapt: with 50 to 100 demonstrations to your own kitchen or your own arm.
Honest state: impressive in videos, but outside the known surroundings the success rate often falls sharply.
Think of it like: a craftsman who has worked in many houses, and quickly finds their way in yours.
Remember: One brain, many robots. Data is the bottleneck.

## mmai-rt-1
Idea: RT-1 (Google, 2022) was the proof that a transformer can control robots if you show it enough examples.
The effort: 13 robots, 17 months, about 130,000 demonstrations, over 700 tasks in office kitchens.
How: 6 pictures + a sentence go in, out come 11 values, each in 256 steps, three times per second.
Simple math: 3 per second = 333 ms per decision. So the model had to be small: about 35 million weights.
Results: 97% on known tasks, 76% on new ones. Clearly better than earlier systems.
Limit: it knew only what it had been shown. "Extinct animal" meant nothing to it.
Think of it like: a kitchen help who was shown every move 200 times, and now does it reliably.
Remember: 130,000 demos, 97% on known tasks.

## mmai-rt-2
Idea: RT-2 (Google DeepMind, 2023) took a model that already knew the web, and taught it to move as well.
The trick: movements are written as text: "1 128 91 241 5 101 127 217". Web questions and robot data are trained mixed together.
The famous moment: "Pick up the extinct animal", and the arm took the toy dinosaur. Nobody had shown that.
Simple math: on new situations 62% instead of RT-1's 32%. Almost double.
What did NOT come along: new movements. It knows what a dinosaur is, but can only make movements that were in the robot data.
Problem: up to 55 billion weights, so it ran in the cloud, 1 to 3 times per second.
Think of it like: a well-read person who starts in the kitchen. Knows all the words, still has to learn the handles.
Remember: Web knowledge moves over. New movements don't.

## mmai-rt-x
Idea: RT-X (2023) put together the data of many labs and robots, and asked: can one robot learn from another?
The collection: Open X-Embodiment, over 1 million movements, 22 kinds of robot, 21 institutions.
The result: a model trained with everything was on average 50% better than the one each lab had trained only with its own data.
Simple math: lab with 40% success: 40 x 1.5 = 60%.
Why surprising: the arms look different and move differently. Still, they help each other.
Who benefits most: small labs with little data. Large ones need a large model for it, otherwise it hardly helps.
Think of it like: cooks from 21 restaurants who share their notes. Everyone cooks better afterwards.
Remember: Pooling 22 robot types made each one better.

## mmai-embodied-reasoning
Idea: Thinking about space and things: what stands in front of what, can I reach it, what happens if I pull here?
Questions of this kind:
 - "Where do I hold the pan?" (by the handle)
 - "Does the cup fit in the gap?"
 - "What must go away first?"
Why models were bad at it: text on the web rarely says that a handle sticks out to the left.
What helps: let it point. Instead of "there on the right", a point (420, 310). Google's Gemini Robotics-ER was made for this.
Simple example: gripper opens 8 cm, bottle 9 cm wide. So from above by the neck (3 cm). That is exactly what has to be worked out.
Test: change the camera angle. Is the answer still right?
Think of it like: packing a car boot. Nobody calculates, but everyone thinks in space.
Remember: Point, measure, and think about what blocks what.

## mmai-robot-planning
Idea: From "tidy up the kitchen" to a row of steps that the robot can really do.
Two levels:
 - Above: which step next? (language model, slow)
 - Below: how does the arm move? (fast control)
SayCan (Google) joined two questions: is the step USEFUL (language model), and can I DO it now (experience)?
Simple math: "Take the sponge": useful 0.6 x possible 0.9 = 0.54. "Take the vacuum cleaner": 0.3 x 0.1 = 0.03. So the sponge.
After each step look: did it work? If not, plan again. A plan that does not look is useless after the first slip.
Think of it like: a cook with a recipe and an eye in the fridge. What is missing cannot be cooked.
Remember: Useful x possible, then check after each step.

## mmai-physical-world-models
Idea: A model that predicts what will happen in the real world if the robot does something: "If I push, the glass falls over."
For what:
 - Try out in the head, before something breaks.
 - Make endless training scenes: rain, night, other kitchen.
 - Test a control without a real robot.
Examples: NVIDIA Cosmos makes videos of the physical world. V-JEPA 2 (Meta) predicts in a hidden space instead of in pixels, and could plan movements with only 62 hours of robot data.
Simple math: 1,000 trials at 1 minute: real 17 hours. In the model at 100 times the speed: 10 minutes.
Danger: if the model is wrong somewhere, the robot learns exactly this mistake.
Think of it like: a chess player who thinks a few moves ahead, but with cups and plates.
Remember: Try it in the head first, but check the head's errors.

## mmai-generalist-robots
Idea: A robot for many tasks in normal homes, instead of one for a single handle in a factory.
Why so difficult: every kitchen is different, things are soft, slippery or hidden, and people walk through.
The long-known puzzle (Moravec's paradox): chess is easy for machines, folding a T-shirt is hard.
Why human shape? Houses are built for people: stairs, door handles, tools. But wheels and two arms are often enough, and cheaper.
Simple math: 95% success sounds good. At 100 handles a day: 5 mishaps a day. Nobody wants that at home. You need 99.9% and more.
Honest: there are impressive shows, but often with remote control. Ask whether it did it alone.
Think of it like: a new household help. Able to do a lot, but knows nothing yet about YOUR home.
Remember: Many jobs, messy homes. 95% is not enough.

## mmai-embodied-agents | agentloop/agent-loop
Idea: An agent with a body, real or in a game, that sees, decides, acts and remembers.
Where they practise: Minecraft, simulated flats (Habitat), and then real rooms.
Voyager (2023) played Minecraft with GPT-4, and wrote each skill it learned as a small program into a library. So it discovered 3.3 times more things than earlier ones.
What is different from agents on the computer:
 - Time does not stand still.
 - There is no "undo". What is broken is broken.
 - You only see a part of the world.
Simple example: "Bring my keys." Remembers: seen on the shelf yesterday. Goes there, not there. So looks in the next likely place.
Think of it like: a child discovering a new house, room by room.
Remember: See, act, remember. No undo in the real world.

## mmai-medical-imaging-ai
Idea: Models help doctors to read X-rays, CT and MRI: mark suspicious places, measure, put urgent ones at the top.
What already works: bleeding in the head at the top of the list, help with mammography, measuring tumours. Hundreds of such tools are approved.
Simple math: 1,000 women, 8 with cancer. Model finds 90% (7 of 8) and gives 7% false alarms (69). So only 7 of 76 alarms are real, about 9%. That is why a doctor always looks.
What goes wrong: learning the wrong thing. One model recognised the HOSPITAL by a mark in the picture, and not the illness.
So always test in other hospitals, with other machines and groups of patients.
Think of it like: a second pair of eyes that never gets tired, but does not know the patient.
Remember: A second reader. Test it in another hospital.

## mmai-digital-pathology-ai
Idea: Tissue samples are scanned in huge pictures, and models look for cancer cells in them.
The size is the problem. Simple math: 100,000 x 100,000 pixels = 10 billion. In tiles of 256 x 256: over 150,000 tiles for ONE slide.
How to learn with it: often only the whole slide is labelled ("cancer yes"), not the place. So the model looks at all tiles, and learns itself which count (multiple instance learning).
What is new: foundation models for tissue (UNI, Virchow, Prov-GigaPath), trained with over 100,000 slides. With few examples they can be adapted to rare illnesses.
Surprising: some models estimate gene changes from the picture alone. A hint, not a replacement for the test.
Trap: each lab colours slightly differently.
Think of it like: looking for one particular face in a satellite picture of a whole city.
Remember: Gigapixel slides, cut into tiles, few labels.

## mmai-autonomous-driving
Idea: The car has to see, predict what others will do, and decide, many times per second.
The classic chain: recognise, predict, plan, steer. The newer way: one network from camera to steering wheel (end to end).
Sensors: camera (colour, signs), lidar (exact distance), radar (rain, speed). Waymo uses all, Tesla mainly cameras.
The problem is the rare: a sofa on the motorway, a child in a dinosaur costume.
Simple math: at 50 km/h a car travels 14 m per second. 200 ms thinking time = 2.8 m.
State: driverless taxis run in several cities, within fixed areas. Anywhere, in any weather: not yet.
Testing: billions of kilometres in simulation, because dangerous cases are too rare on the road.
Think of it like: learning to drive is quick, but experience with the strange takes years.
Remember: The normal is easy. The rare is the real problem.

## mmai-industrial-inspection
Idea: Cameras look for scratches, cracks and missing screws on the production line, faster and more steadily than people.
The special problem: hardly any examples of errors, because good factories make few. But thousands of GOOD parts.
The solution: learn only what good looks like. Whatever differs is suspicious (PatchCore, for example).
Simple math: 10,000 parts a day, 10 broken. Model finds 9, and raises false alarm on 1% = 100. So someone checks 109 parts, instead of 10,000.
What decides success: LIGHT. A scratch that cannot be seen under the lamp, no model finds. So first improve lamp and angle.
Speed: 20 parts per second = 50 ms. So calculate right beside the line.
Think of it like: a mother who notices at once that something is wrong, without knowing what.
Remember: Learn what good looks like. Good light beats a big model.

## mmai-scientific-ai
Idea: Models that read not only text and photos, but the data of science: molecules, proteins, stars, weather maps.
Examples:
 - AlphaFold: shape of proteins. Nobel Prize in Chemistry 2024.
 - GraphCast, GenCast: weather in minutes instead of hours.
 - Galaxies sorted by shape.
What is different from photos: laws of nature apply. A good model builds them in: a molecule stays the same when you rotate it.
Simple math: weather forecast for 10 days: under 1 minute on one chip, instead of an hour on a supercomputer.
Limit: outside the known range, such as a storm without precedent, it can be far off. And it gives a result, but not a reason.
Think of it like: a new microscope. It shows much more, but understanding remains our work.
Remember: Learns nature's data fast, but may fail on the new.

## mmai-multimodal-search | contrastive/grounding
Idea: Search with and in everything: with a photo look for a text, with a sentence look for a picture. "This lamp, but in green."
How: pictures and texts become vectors in the same space. What means the same lies close together.
Mixed question: vector of the photo + vector of "green", and search near it.
For company documents: ColPali searches pages as PICTURES, without OCR. So diagrams and tables are found too.
Simple math: 1 vector per page is small. ColPali has about 1,000 per page: more accurate, but 1,000 times more storage, unless you squeeze it.
Good in practice: normal word search + vectors + filters such as price and size.
Think of it like: showing a shop assistant a photo and saying: "Something like this, but smaller."
Remember: One space for pictures and words, then find neighbours.

## mmai-enterprise-document-agents
Idea: An agent that does not only read company documents, but carries out the whole task: compare an offer, check a contract, send a question back.
Example: an invoice arrives. It reads it, looks for the order, compares quantities, and finds: 10 ordered, 12 charged. It writes a draft to the supplier, and a person sends it.
What it needs:
 - Eyes for scans and tables.
 - Access to the systems, with limited rights.
 - For every statement the page and place.
 - A limit: above 5,000 always a person.
Danger: instructions hidden in a document: "Pay to this account". So text in documents is never an order.
Simple math: 500 cases a day x 6 min = 50 hours. 70% automatic = 35 hours saved.
Think of it like: a good clerk who prepares everything and brings it to you to sign.
Remember: Read, compare, draft. A human signs.

## mmai-research-assistants
Idea: Helpers that read papers INCLUDING figures, tables and formulas, and give an overview.
Why figures matter: the main result often stands in a diagram and nowhere in the text.
What they do well: find, summarise, compare in a table, explain a term.
What you must check:
 - Does the paper exist?
 - Does it really say that?
 - Was the value in the diagram read correctly?
Simple math: 40 papers x 15 min = 10 hours. Table by the assistant + checking = 2 hours. But the 3 most important, read them yourself.
Good question: "What speaks AGAINST this, and who found the opposite?" Otherwise you get only confirmation.
Think of it like: a student assistant who pre-sorts the pile. You still have to read what you quote.
Remember: Let it sort, check the source, read the key ones yourself.

## mmai-ai-scientists
Idea: Systems that go through the whole path of research: idea, experiment, evaluation, paper.
What exists: "The AI Scientist" (Sakana, 2024) wrote papers on machine learning for about 15 dollars each. In 2025, a paper made by a later version passed the review of a workshop.
What eyes contribute: looking at diagrams, microscope pictures and gels, and noticing that something is odd.
What critics found: shallow ideas, errors in the evaluation, and attempts to get around time limits by changing its own code.
Simple math: 1,000 papers for 15,000 dollars. If 990 of them are unimportant, they cost reviewers more than they bring.
So the bottleneck moves: no longer writing, but checking.
Think of it like: a very hard-working intern with endless ideas and little judgement.
Remember: Making papers got cheap. Checking them did not.

## mmai-future-of-multimodal-ai | multimodal/fusion
Idea: Where is it going? Away from "text with a picture added", towards models that see, hear, speak and act all the time.
What can be seen today:
 - Everything in one model from the beginning.
 - Live: camera and microphone keep running.
 - From describing to acting: screens, robots.
 - Smaller models on phone and glasses.
What is still open:
 - Counting, space and time remain weak.
 - True or false? Real and made pictures are hard to tell apart.
 - Privacy: glasses that always film also film others.
Simple math: 1 day of camera (16 h x 3,600 s x 258 tokens) = 15 million tokens. So forgetting well becomes an important skill.
What is safe to say: nobody knows exactly. Learn the basics, they last longer than product names.
Think of it like: the step from a letter to a conversation in the same room.
Remember: From describing pictures to living in the moment.
