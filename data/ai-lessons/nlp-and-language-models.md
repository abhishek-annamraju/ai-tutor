## nlp-word2vec-cbow
Idea: CBOW (continuous bag of words) learns word meanings by guessing a missing word from its neighbours.
Example: "the cat ___ on the mat". From the words around the gap, guess "sat".
How it works: average the vectors of the neighbours, then predict the middle word. The vectors improve with every guess.
Why "bag": the order of the neighbours is ignored.
Good at: speed and common words. Rare words get blurred in the average.
Think of it like: a fill-in-the-blank exercise, repeated a billion times.
Remember: Neighbours in, missing word out.

## nlp-word2vec-skipgram
Idea: Skip-gram turns the exercise around: given one word, guess the words around it.
Example: from "king", guess "queen", "throne", "crown".
Simple math: in "the cat sat on the mat" with a window of 2, "sat" gives four training pairs: (sat, the), (sat, cat), (sat, on), (sat, the).
Compared with CBOW: slower, but better with rare words, because each pair is its own lesson.
Known result: king - man + woman lands near queen.
Think of it like: hearing one word and naming the company it usually keeps.
Remember: One word in, its neighbours out.

## nlp-negative-sampling
Idea: Predicting one word out of 100,000 is slow. Negative sampling asks an easier question: is this a real pair or a fake one?
How it works: for each real pair, such as (cat, sat), draw 5 to 20 random words as fakes, such as (cat, tax). Learn to say yes to the real one and no to the fakes.
Simple math: with 5 fakes, you update 6 word vectors instead of 100,000.
How fakes are drawn: by frequency to the power of 0.75, so rare words get a slightly better chance.
Think of it like: learning to spot fake notes by comparing one real note with five forgeries, not with every note in the world.
Remember: One real pair, a few fakes, no giant softmax.

## nlp-glove
Idea: GloVe counts how often words appear together in the WHOLE text collection, then finds vectors that explain those counts.
The key insight: ratios carry meaning. "Ice" appears with "solid" far more than "steam" does. Both appear equally with "water".
How it differs: Word2Vec learns from one small window at a time. GloVe starts from the full count table.
In practice: both give similar quality. GloVe was popular because ready-made vectors were free to download.
Think of it like: studying the whole town's friendship list, instead of watching one café table at a time.
Remember: Count everything first, then fit the vectors.

## nlp-fasttext
Idea: FastText builds a word's vector from its pieces, so it can handle words it has never seen.
Example: "where" becomes <wh, whe, her, ere, re>. The word vector is the sum of the pieces.
Why it helps:
 - New words and typing errors still get a sensible vector.
 - Languages with many word forms, such as Hindi, Turkish or Finnish, work much better.
Price: more memory, because there are millions of pieces.
Think of it like: guessing the meaning of "unbreakable" from un + break + able.
Remember: Words are made of pieces, so new words still work.

## nlp-doc2vec
Idea: Doc2Vec gives a whole paragraph or document its own vector, learned in the same way as word vectors.
How it works: add one extra vector for the document, which helps to guess each missing word. It ends up storing what the words alone do not say: the topic.
Used for: finding similar documents, grouping articles.
Weak points: a new document needs a short extra training step. Simply averaging word vectors is often nearly as good.
Today: sentence transformers have mostly replaced it.
Think of it like: a label on a folder that is rewritten until it describes everything inside.
Remember: One extra vector that learns the topic.

## nlp-static-embeddings
Idea: In static embeddings every word has exactly one vector, whatever the sentence says.
The problem: "bank" by the river and "bank" with your money get the same vector, a mix of both.
Examples: Word2Vec, GloVe, FastText.
Still useful when:
 - You need tiny and fast models.
 - You want to compare how words change over decades.
 - There is no GPU.
Simple math: 100,000 words x 300 numbers x 4 bytes = 120 MB, and a lookup takes almost no time.
Think of it like: a passport photo. Always the same picture, whatever mood you are in.
Remember: One word, one vector, whatever the sentence.

## nlp-contextual-embeddings
Idea: Here a word's vector depends on its sentence. "Bank" gets one vector by the river and another with money.
How: the whole sentence goes through a network, and each word comes out changed by its neighbours.
History: ELMo (2018) used LSTMs. BERT (2018) used transformers and became the standard.
What changed: many tasks improved at once, because word meaning was finally clear from context.
Price: you need to run a network for each sentence, not just look something up.
Think of it like: an actor. The same person, but a different character in every film.
Remember: Same word, new vector in each sentence.

## nlp-sentence-embeddings
Idea: One vector for a whole sentence, so that sentences with the same meaning lie close together, even with different words.
Example: "How do I reset my password?" and "I forgot my login" should be neighbours, though they share almost no words.
How to get one: average the word vectors of a transformer, after training it specially for this task.
A trap: plain BERT without this training gives poor sentence vectors.
Limit: "I love it" and "I do not love it" can come out surprisingly close.
Think of it like: a one-line summary in a secret number language.
Remember: Same meaning, nearby vectors, even with other words.

## nlp-embedding-evaluation
Idea: How do you know that word vectors are good? Test them in two ways.
Inside tests, quick:
 - Similarity: do humans and vectors agree that "car" is closer to "bus" than to "banana"?
 - Analogies: Paris is to France as Rome is to ...?
Outside tests, more honest: put the vectors into a real task, such as search or sentiment, and see whether it improves.
Warning: good analogies do not promise good search. Always test on your own task.
Also test for prejudice: is "doctor" closer to "he" than to "she"?
Think of it like: judging a cricketer. Net practice tells you something, the match tells you more.
Remember: Inside tests are quick, the real task decides.

## nlp-markov-models
Idea: A Markov model guesses the next word from only the last one (or last few). Everything earlier is forgotten.
Simple math: after "good" came "morning" 6 times and "night" 4 times. So the chance of "morning" is 0.6.
Order: with two words of memory it is a second-order model. More memory means better text but far more combinations to count.
Weak point: "The keys to the cabinet ... are". By the time it gets to the verb, "keys" is forgotten.
Think of it like: a person with a very short memory finishing your sentences.
Remember: Only the last step counts.

## nlp-hidden-markov-models
Idea: You see the words, but not the hidden states behind them, such as noun or verb. A hidden Markov model guesses the hidden chain.
Two tables:
 - How often does one state follow another? (noun, then verb)
 - How often does a state produce a word? (verb gives "run")
Finding the best chain: the Viterbi algorithm keeps only the best path to each state at each step, instead of trying all paths.
Simple math: 10 words with 5 possible states are 5^10, nearly 10 million paths. Viterbi needs about 10 x 25 = 250 steps.
Think of it like: guessing the weather in another city from whether your friend there carries an umbrella each day.
Remember: See the words, guess the hidden chain behind them.

## nlp-language-modeling | llm/next-token-prediction
Idea: A language model gives a probability to text. In practice: which word comes next?
Example: "I drink a cup of ..." gives tea 40%, coffee 35%, sand 0.001%.
How to measure: perplexity. It says between how many words the model is hesitating, on average. Lower is better.
Simple math: if the model always gives the right word a chance of 1/20, perplexity is 20.
Why it is so powerful: to guess the next word really well, you need grammar, facts and some logic.
Think of it like: the word suggestions on your phone, taken to the extreme.
Remember: Guess the next word. Everything else follows.

## nlp-rnn
Idea: A recurrent neural network reads word by word and carries a memory along, called the hidden state.
The formula: new memory = f(old memory, new word). The same weights are used at each step.
Good side: any length of text works with a fixed number of weights.
Weak points:
 - Old words fade from the memory.
 - It must read in order, so it is hard to speed up with GPUs.
Where it still lives: small devices and live signals.
Think of it like: reading a novel while keeping only one sticky note, which you rewrite after every word.
Remember: One note, rewritten after every word.

## nlp-rnn-training
Idea: To train an RNN, unroll it over time: 20 words become a 20-layer network whose layers all share the same weights. Then send the error back through all steps.
Name: backpropagation through time.
The problem: at each step back, the signal is multiplied by almost the same number.
Simple math: 0.9 to the power of 50 is 0.005, so it vanishes. 1.1 to the power of 50 is 117, so it explodes.
Remedies:
 - Clip large gradients.
 - Go back only a limited number of steps (truncated).
 - Use LSTM or GRU.
Think of it like: finding out who started a rumour by asking back along a chain of 50 people.
Remember: Unroll in time, and the signal fades or explodes.

## nlp-lstm
Idea: An LSTM has a second memory line that runs almost untouched through time. Gates decide what goes in, what stays and what comes out.
Three gates:
 - Forget: what may go?
 - Input: what new thing should be stored?
 - Output: what do I need right now?
Why it works: the memory is changed by ADDING, not by multiplying again and again. So the learning signal survives.
Simple math: a forget gate of 0.99 still keeps 0.99^50 = 60% after 50 steps.
It ruled: translation and speech from about 2014 to 2018.
Think of it like: a conveyor belt with three workers who take things off, put things on and read what is there.
Remember: A memory belt with three gates.

## nlp-gru
Idea: A GRU is a simpler LSTM. It has two gates instead of three and only one memory.
The gates:
 - Update: how much of the old do I keep, how much new do I take?
 - Reset: how much of the past do I use for the new suggestion?
Simple math: about 25% fewer weights than an LSTM of the same size (3 blocks instead of 4).
Which is better: usually nearly equal. GRU is faster, and LSTM is sometimes stronger on long sequences. Try both.
Think of it like: a two-button remote that does nearly everything the three-button one does.
Remember: Two gates, one memory, almost as good as LSTM.

## nlp-bidirectional-rnns
Idea: Two RNNs read the same sentence, one from left to right and one from right to left. Their notes are put side by side.
Why: "He said Teddy was a great president" or "... a great toy". Only the words AFTER "Teddy" tell you what it means.
Good for: finding names, tagging words, understanding whole sentences.
Not possible for: writing text or live subtitles, because the future is not known yet.
Price: twice the work, and you must wait until the sentence ends.
Think of it like: solving a crossword with letters from both sides of the gap.
Remember: Read both ways, if the whole sentence is there.

## nlp-encoder-decoder
Idea: One network reads the input and understands it (encoder). A second one writes the output (decoder).
Why two: input and output may have different lengths. "I am hungry" has 3 words, "Mujhe bhookh lagi hai" has 4.
The old weakness: the encoder squeezed everything into ONE vector. For long sentences that was too little space.
The solution: attention, which lets the decoder look back at every input word.
Used for: translation, summaries, speech to text.
Think of it like: an interpreter who listens to the whole sentence first and then speaks.
Remember: One reads, one writes.

## nlp-seq2seq
Idea: Sequence-to-sequence learning turns one sequence into another: a sentence into a translation, a question into an answer.
How it is trained: with teacher forcing. While practising, the decoder gets the RIGHT previous word, even if it guessed wrong.
The catch: in real use, it gets its own words, including mistakes. One error can lead to the next.
Writing the answer:
 - Greedy: always take the best word.
 - Beam search: keep the best few sentence beginnings. With 4 beams, 4 candidates run side by side.
Think of it like: learning to ride with a parent holding the saddle. One day, they let go.
Remember: Practise with the right words, then walk alone.

## nlp-attention-mechanism
Idea: Instead of remembering everything in one vector, the model looks back at all input words and picks what it needs right now.
How it works:
 1. Score each input word: how useful is it now?
 2. Softmax turns the scores into shares.
 3. Mix the word vectors by these shares.
Simple math: scores 2, 1, 0 give shares of about 0.67, 0.24 and 0.09.
Why it was a breakthrough: long sentences suddenly became much easier to translate.
Think of it like: an open-book exam. You do not learn everything by heart, you look at the right page.
Remember: Look back and take what you need now.

## nlp-bahdanau-attention
Idea: The first famous attention (2014). Before writing each word, the decoder asks: which input words matter right now?
The score: a small neural network compares the decoder's state with each input word. Because it adds the two together, it is called "additive".
What they could see: a picture showing which French word belongs to which English one, even when the order differs.
Result: quality no longer collapsed for sentences over about 30 words.
Small detail: it uses the decoder's state BEFORE the new step.
Think of it like: a translator with a finger on the source text, sliding to the right word each time.
Remember: A small network scores each word. Additive, 2014.

## nlp-luong-attention
Idea: Luong attention (2015) makes the scoring simpler and faster: just multiply the two vectors.
Scores:
 - Dot: multiply directly.
 - General: with one learned matrix in between.
Simple math: state (1, 2) and word (3, 1) give 1 x 3 + 2 x 1 = 5.
Local attention: look only at a window of words around a guessed position, which is cheaper for long texts.
Why it matters: multiplying runs extremely fast on GPUs. That is the path that led to the transformer.
Think of it like: checking how well two people fit by comparing their answers directly, not by asking a third person.
Remember: Just multiply. Simpler, faster, closer to transformers.

## nlp-self-attention
Idea: In self-attention, the words of ONE sentence look at each other. Each word updates its meaning using the others.
Example: "The animal did not cross the street because it was tired." The word "it" looks mostly at "animal".
How it works: each word makes a query, a key and a value, all from itself.
Good sides:
 - Word 1 and word 100 are directly connected.
 - All words are computed at the same time.
Price: 1,000 words are 1,000,000 pairs. Twice as long means four times as much.
Think of it like: a round table where everyone listens to everyone before speaking again.
Remember: Words of one sentence look at each other.

## nlp-scaled-dot-product-attention
Idea: This is the exact formula at the heart of every transformer.
The formula: softmax(Q x K / sqrt(d)) x V. Here d is the length of the key vectors.
Why divide by the root of d: in long vectors, the products become large. Then softmax gives almost everything to one word, and learning stalls.
Simple math: with d = 64, divide by 8. Scores of 16 and 8 become 2 and 1. Shares become 0.73 and 0.27, instead of 0.9997 and 0.0003.
Think of it like: turning down the microphone so one loud voice does not drown the rest.
Remember: Multiply, divide by the root of d, softmax, mix.

## nlp-multi-head-attention
Idea: Several attentions run side by side, and each can look for something different.
For example: one head links verbs with their subjects, another follows "it" back to its noun, another looks at the word before.
Simple math: 512 numbers with 8 heads gives each head 64. So the total work stays about the same as with one large head.
At the end: put the 8 results side by side and mix them with one matrix.
Good to know: many heads can be removed after training with hardly any loss.
Think of it like: eight readers with different coloured markers working on the same text.
Remember: Several heads, several kinds of links.

## nlp-causal-attention
Idea: When writing, a word may only look at words BEFORE it. Causal attention hides the future.
How: set all scores for later words to minus infinity. After softmax, their share is exactly 0.
Simple math, with 4 words: word 1 sees 1, word 2 sees 2, word 3 sees 3, word 4 sees 4. That is 10 of 16 pairs.
Why it is necessary: in training the whole sentence is there. Without the mask, the model would simply copy the next word.
Nice effect: one text with 1,000 words gives 1,000 exercises at once.
Think of it like: covering the rest of the page with a sheet of paper while reading.
Remember: No peeking at the future.

## nlp-cross-attention
Idea: In cross-attention, one text looks at ANOTHER. The question comes from one side, the answers from the other.
Who gives what:
 - Query: from the text being written.
 - Key and value: from the text being read.
Example: while writing the Hindi word, the decoder looks at the English sentence.
Also used: in image generators. The picture asks, the description answers.
Compared with self-attention: there, all three come from the same text.
Think of it like: a student writing an essay who keeps looking at the source book beside the page.
Remember: Ask from one side, answers from the other.

## nlp-attention-visualization
Idea: Draw the attention shares as a heat map or as lines between words, to see who looks at whom.
What people found in BERT: some heads look at the next word, some link objects with their verbs, and many look only at special marks such as [SEP].
How to read a heat map: each row is one word and adds up to 100%. Dark fields show where it is looking.
Tools: BertViz draws it interactively.
Simple math: 12 layers x 12 heads = 144 pictures per sentence. Choose carefully, or you will find whatever you hope to find.
Think of it like: eye tracking. You see where someone looks, but not what they think.
Remember: It shows where it looks, not what it thinks.

## nlp-attention-interpretability
Idea: Does attention explain WHY a model decided something? Only partly. Be careful.
The argument against:
 - Often you can change the attention strongly, and the answer stays the same.
 - Information also flows through other parts, such as the shortcuts and feed-forward layers.
The argument for: it does give hints, above all when many heads and layers are considered together.
Better tests: take something away and see whether the answer changes. That shows cause, not just coincidence.
Think of it like: a person looked at the clock before leaving. Was the time the reason? Perhaps. Perhaps not.
Remember: A hint, not a proof. Test by taking things away.

## nlp-transformer-architecture
Idea: The transformer (2017) threw out step-by-step reading. Attention connects all words at once, so GPUs can work at full speed.
One block:
 1. Attention: words exchange information.
 2. Feed-forward: each word thinks for itself.
 Around both: a shortcut and a normalization.
Three families:
 - Encoder only: understand (BERT).
 - Decoder only: write (GPT).
 - Both: translate (T5).
Paper: "Attention Is All You Need".
Think of it like: a meeting. First everyone talks, then everyone thinks alone, and then the next round begins.
Remember: Talk, think, repeat. All words at once.

## nlp-encoder-stack
Idea: The encoder reads the WHOLE text at once and gives each word a vector that knows its context.
Inside: 6 to 24 equal blocks, one above the other. Each has self-attention without a mask, so every word sees left and right.
What the layers do: lower ones look at word forms and grammar, higher ones more at meaning.
What you do with it: classify, find names, search, compare sentences.
What it cannot do well: write long text, because it never learned to go word by word.
Think of it like: a careful reader who goes through a letter six times and understands a little more each time.
Remember: Reads everything, both ways, to understand.

## nlp-decoder-stack
Idea: The decoder writes, one word after another. Each word may look only at what is already there.
Inside one block of the original:
 1. Masked self-attention: look at your own text so far.
 2. Cross-attention: look at the input.
 3. Feed-forward.
GPT-type models: leave out step 2. Question and answer simply form one long text.
How it writes: predict a word, add it, predict again. 100 words need 100 passes.
Think of it like: a storyteller who never goes back to change a word.
Remember: Writes word by word, looks only back.

## nlp-positional-encoding
Idea: Attention by itself does not know the order. "Dog bites man" and "man bites dog" would be the same. So each word needs a place number.
Ways:
 - Waves of different length, added to the word vector (2017 original).
 - Learned place vectors (BERT, GPT-2). But they end at a fixed length.
 - RoPE: rotate the vectors by an angle depending on the place. Used in most newer models.
Why RoPE is popular: what counts is the DISTANCE between two words, not the absolute place.
Think of it like: seat numbers in a theatre. Without them, you know who is there but not who sits where.
Remember: Without places, "dog bites man" equals "man bites dog".

## nlp-residual-connections
Idea: In a transformer each part ADDS its result to the word's vector instead of replacing it. One line runs through the whole network, called the residual stream.
The formula: x = x + Attention(x), then x = x + FeedForward(x).
Why it is important:
 - The original word is never lost.
 - The learning signal reaches the lowest layer.
A helpful picture: each layer reads from the line and writes a note on it. Later layers can read the notes of earlier ones.
Without it: deep transformers hardly learn at all.
Think of it like: a shared document to which everyone adds comments and from which nobody deletes.
Remember: Every layer adds a note, none erases.

## nlp-layer-normalization
Idea: In a transformer, each word's vector is rescaled before it goes on, so that numbers do not run wild over dozens of layers.
How: for EACH word separately, subtract the mean and divide by the spread, then apply a learned scale and shift.
Why not over the batch: sentences have different lengths and are padded with empty places. These would falsify the averages.
Where: older models after each part (post-norm), newer ones before it (pre-norm), because that trains more stably.
Newer: RMSNorm skips the mean and is a little faster. Llama uses it.
Think of it like: adjusting each singer's microphone separately before the choir starts.
Remember: Each word is rescaled by itself.

## nlp-masked-language-modeling
Idea: Cover some words and let the model guess them, using the words on BOTH sides.
Example: "The [MASK] barked at the postman." Answer: dog.
BERT's recipe, for the 15% of chosen words:
 - 80% are replaced by [MASK].
 - 10% by a random word.
 - 10% stay as they are.
Why this mix: in real use there is no [MASK], so the model must pay attention to every word.
Simple math: of 100 words, 15 are tested: 12 masked, 1 or 2 random, 1 or 2 unchanged.
Good for: understanding. Not for writing long text.
Think of it like: a cloze test at school, with help from both sides.
Remember: Hide 15%, guess from both sides.

## nlp-next-sentence-prediction
Idea: BERT also practised a second task: does sentence B really follow sentence A, or is it a random one?
Example: A: "I went to the bakery." B: "I bought bread." Yes. B: "Penguins cannot fly." No.
Why: some tasks need two sentences, such as question and answer.
What came out: it helped little. The random sentence usually had another topic, so the task was too easy. RoBERTa left it out and became better.
Better version: ALBERT asks whether two real neighbours are in the right ORDER. That needs real understanding.
Think of it like: an exam question so easy that everyone passes. It teaches nothing.
Remember: Too easy a task. RoBERTa dropped it.

## nlp-autoregressive-lm
Idea: The model writes word by word, and each new word is based on everything written so far, including its own words.
The formula: P(text) = P(w1) x P(w2 | w1) x P(w3 | w1, w2) and so on.
Simple math: three words with chances of 0.5, 0.4 and 0.9 give the sentence a probability of 0.18.
Choosing the word:
 - Temperature: low is careful, high is creative.
 - Top-p: choose only from the best words that together make up, say, 90%.
Weak point: it cannot take a word back. An early mistake stays and may grow.
Think of it like: writing in ink. Each word stands, and you go on from there.
Remember: Each word builds on all the ones before.

## nlp-transformer-scaling
Idea: Transformers keep getting better when you make them larger and give them more text. That is predictable, and it changed the whole field.
Three dials: number of weights, amount of text, computing power. All three must grow together.
Simple math: GPT-2 had 1.5 billion weights, GPT-3 had 175 billion. About 117 times more in one year.
Rule of thumb (Chinchilla): about 20 tokens of text for each weight. So 70 billion weights want about 1.4 trillion tokens.
Limits: cost, electricity, and good text is running short. So data quality and thinking time at use are becoming more important.
Think of it like: a growing child who needs more food, more sleep and more space, not just one of them.
Remember: Grow size, text and compute together.

## nlp-bert
Idea: BERT (Google, 2018) reads text in both directions at once and understands each word from its full surroundings.
How it was trained: fill in hidden words, on books and Wikipedia. Then a short fine-tuning on the real task.
Sizes: Base has 12 layers and 110 million weights. Large has 24 layers and 340 million.
What it changed: it beat the best results on 11 language tasks at once.
Limits: at most 512 tokens, and it does not write text.
Still in use: for search, sorting and finding names, because it is small, fast and cheap.
Think of it like: a well-read person who is great at understanding but never writes stories.
Remember: Reads both ways. Understands, does not write.

## nlp-roberta
Idea: RoBERTa (Meta, 2019) is the same network as BERT, only trained properly. That was enough to beat nearly all newer designs at the time.
What they changed:
 - 10 times more text: 160 GB instead of 16.
 - Larger batches, longer training.
 - No next sentence prediction.
 - New masks each time, instead of fixed ones.
The lesson: before you invent something new, train the old thing well.
Think of it like: the same recipe with better ingredients and enough time in the oven.
Remember: Same BERT, more data, better training.

## nlp-albert
Idea: ALBERT (2019) makes BERT much smaller by letting all layers share the same weights.
Two tricks:
 - One layer's weights, used 12 times.
 - A smaller word table, enlarged by a second matrix.
Simple math for the table: 30,000 x 768 = 23 million. With 128 in between: 30,000 x 128 + 128 x 768 = 3.9 million.
Result: Base has 12 million weights instead of 110.
The catch: it is NOT nine times faster. All 12 layers are still calculated. It only saves memory.
Think of it like: one tool used twelve times, instead of buying twelve tools. The work takes just as long.
Remember: Shared weights save memory, not time.

## nlp-distilbert
Idea: DistilBERT is a small student that learned from BERT. It has half the layers.
Numbers: 40% smaller, 60% faster, and it keeps about 97% of BERT's language understanding.
How: it learns from BERT's full probabilities, not only from the right words. It starts with every second layer of its teacher.
When to take it: many requests, little money, or no GPU.
When not: if the last 1 or 2% of quality matter.
Think of it like: the short version of a textbook, written by someone who knows the long one well.
Remember: Half the layers, 97% of the skill.

## nlp-electra
Idea: ELECTRA does not guess hidden words. It plays detective: which words in this text have been swapped?
How it works: a small model replaces some words with plausible ones. ELECTRA says for EACH word: original or replaced?
Example: "The chef ate the meal" instead of "cooked". Which word is false?
Why it is efficient: BERT learns from only 15% of the words, ELECTRA from all 100%.
Result: as good as larger models with a fraction of the computing time.
After training: the small forger is thrown away, and only the detective stays.
Think of it like: finding mistakes in a friend's text, which sharpens your eye on every single word.
Remember: Spot the swapped word. Learns from every word.

## nlp-deberta
Idea: DeBERTa (Microsoft, 2020) keeps WHAT a word is and WHERE it stands in two separate vectors.
Why: "deep" and "learning" belong together when they stand side by side, less so when 20 words lie between them. So meaning and distance should be weighed separately.
How: attention adds up three parts: meaning to meaning, meaning to place, place to meaning.
Result: passed the human baseline on the SuperGLUE tests. Version 3 added ELECTRA's detective method and is still a strong choice for sorting text.
Think of it like: an address book that keeps name and street in separate columns, so you can search by either.
Remember: Meaning and place kept apart.

## nlp-mpnet
Idea: MPNet (Microsoft, 2020) combines two ways of learning: guessing hidden words as BERT does, and guessing them one after another in random order.
What was missing in BERT: the hidden words do not know about each other. If "New" and "York" are both hidden, each is guessed alone.
What MPNet does: words already guessed help with the next one.
Why you may know it: "all-mpnet-base-v2" was for years one of the most popular models for sentence vectors, with 768 numbers.
Think of it like: a crossword. Every word you fill in helps with the next one.
Remember: Guessed words help with the next guess.

## nlp-sentence-bert
Idea: Sentence-BERT (2019) makes BERT good at comparing sentences, and very fast.
The problem: with plain BERT, you must put every PAIR through the network together.
Simple math: among 10,000 sentences there are about 50 million pairs. That took BERT around 65 hours. With one vector per sentence: 10,000 runs, about 5 seconds.
How: two copies with the same weights. Similar sentences are trained to have close vectors.
Limit: for the finest differences, reading pairs together is still better. So often both are combined: search fast, then check carefully.
Think of it like: giving every guest a name badge, instead of introducing every pair to each other.
Remember: One vector each, then compare. Hours become seconds.

## nlp-embedding-models
Idea: An embedding model is built for one job: turn text into a vector that is good for search and comparison.
How it is trained: question and right answer close together, wrong answers far away. The best wrong examples are the ones that are ALMOST right.
Good to know:
 - Some want a hint such as "query:" or "passage:" before the text. If you forget it, quality drops.
 - Question and document must use the SAME model.
 - If you change the model, all documents must be converted again.
Comparison table: MTEB. But test on your own data.
Think of it like: a postal code for meaning. It only works if all letters use the same system.
Remember: Same model for question and document, always.

## nlp-retrieval-models
Idea: A retrieval model finds the right texts among millions. There are three kinds, and the best systems combine them.
The three:
 - Sparse (BM25): counts shared words. Strong for names and numbers.
 - Dense: compares meaning vectors. Understands other words for the same thing.
 - Cross-encoder: reads question and text together. Most accurate, but slow.
A good order: find 100 quickly, then sort them carefully, and show 5.
How to measure: recall@10, whether the right text is among the first ten.
Think of it like: hiring. First sort the applications quickly, then interview the best few.
Remember: Search wide and fast, then read a few closely.

## nlp-gpt-1
Idea: GPT-1 (OpenAI, 2018) showed a simple plan: first learn to guess the next word from thousands of books, then adapt briefly to each task.
Numbers: 117 million weights, 12 layers, about 7,000 unpublished books.
What was new: one model for many tasks, instead of building a new one for each.
How tasks were entered: turned into plain text with special marks between the parts.
Historical: BERT came a few months later and was better at understanding. But GPT's path, writing, turned out to lead further.
Think of it like: a child who reads a whole library first and only then takes the school exam.
Remember: Read first, then specialise. 117 million weights.

## nlp-gpt-2
Idea: GPT-2 (2019) was ten times larger and could do tasks nobody had trained it for, simply by continuing text.
Numbers: 1.5 billion weights, 40 GB of text from 8 million web pages.
Zero-shot: write "TL;DR:" after an article, and it writes a summary, because it has seen that on the web.
The discussion: OpenAI held back the large version at first, for fear of fake news. It was released about nine months later.
Quality: good paragraphs, but it lost the thread over a page.
Think of it like: a parrot that has heard so many conversations that it suddenly answers sensibly.
Remember: 1.5 billion weights, tasks without training.

## nlp-gpt-3
Idea: GPT-3 (2020) learned tasks from a few examples in the question itself. No retraining needed. That is called few-shot learning.
Example: "sea => mer, sky => ciel, tree => ?" and it answers "arbre".
Numbers: 175 billion weights. At 2 bytes each, that is 350 GB just to store them.
What it changed: people began to PROGRAM with text. Prompting was born.
Weak points: invented facts, did not follow instructions reliably, and continued your text instead of answering.
Think of it like: a talented temp worker. Show two examples, and they carry on.
Remember: Show a few examples, no retraining.

## nlp-gpt-4
Idea: GPT-4 (2023) made a clear jump in reliability, understood images too, and passed difficult exams.
Known example: in the US bar exam, OpenAI reported a result in about the top 10%, where GPT-3.5 was in the bottom 10%. Later checks put it lower, depending on whom you compare it with.
What is not known: size, structure and training data were not published.
What stayed: it still invents things, and its knowledge ends at a certain date.
Why it mattered: with it, many companies began to build real products.
Think of it like: a brilliant new colleague whose CV is secret. You judge by the work.
Remember: Big jump in reliability, details kept secret.

## nlp-instructgpt
Idea: InstructGPT (2022) taught GPT-3 to do what people actually ask for, instead of just continuing text.
Three steps:
 1. People write good sample answers, and the model imitates them.
 2. People rank several answers. A reward model learns their taste.
 3. The model practises to please the reward model.
The surprise: people preferred the answers of the small version with 1.3 billion weights over those of the 175 billion GPT-3.
What followed: ChatGPT used the same method a few months later.
Think of it like: a gifted but stubborn student who finally learns to answer the question that was asked.
Remember: Trained to follow. Small and polite beat huge.

## nlp-t5
Idea: T5 (Google, 2019) turns EVERY language task into the same form: text in, text out.
Examples:
 - "translate English to German: That is good." gives "Das ist gut."
 - "summarize: ..." gives a summary.
 - Even a rating comes out as the text "3.8".
How it practised: whole pieces of text were cut out and had to be filled in.
Numbers: up to 11 billion weights, trained on C4, a cleaned web collection of about 750 GB.
Why it is good: one model, one loss, one way of working for everything.
Think of it like: one plug that fits every socket.
Remember: Everything is text in, text out.

## nlp-flan-t5
Idea: FLAN-T5 (2022) is T5 after an intensive course: over 1,800 different tasks, written as instructions.
What it gained: it also solves NEW tasks that were not in the course, because it learned what following an instruction means.
Extra: some examples showed the steps of thinking, which helped with calculation tasks.
Why it is popular: free, from 80 million to 11 billion weights, and small versions run on an ordinary computer.
Good for: short answers, sorting, pulling out facts. Not for long conversations.
Think of it like: a trainee who has worked in 1,800 departments and finds their way in the next one at once.
Remember: 1,800 tasks taught it to follow new ones.

## nlp-bart
Idea: BART (Meta, 2019) damages text in many ways and learns to rebuild the original. It reads like BERT and writes like GPT.
How text is damaged:
 - Hide words or whole pieces.
 - Shuffle the sentences.
 - Delete words without leaving a mark.
What worked best: hiding pieces of different length with a single mark, so it must also guess HOW MANY words are missing.
Strong at: summaries. "bart-large-cnn" is still a common choice.
Think of it like: restoring a torn letter in which parts are missing and the pages are in the wrong order.
Remember: Tear the text, then restore it. Good at summaries.

## nlp-ul2
Idea: UL2 (Google, 2022) asks: why choose ONE way of practising? It mixes three, and a mark at the start says which one is on.
The three:
 - R: fill short gaps, for understanding.
 - S: continue a text, for writing.
 - X: fill long gaps, which is very hard.
The benefit: one model is good at both understanding and writing. Later you can choose the mode with the mark.
Size: 20 billion weights, released openly.
Think of it like: training with sprints, long runs and hill runs, instead of only one of them.
Remember: Three kinds of practice, one mark to switch.

## nlp-encoder-decoder-llms
Idea: Large language models can have two halves (reader and writer) or just a writer. Why did the single half win?
Two halves, such as T5:
 - Good when input and output are clearly separate: translation, summaries.
 - The input is read once, in both directions.
Writer only, such as GPT:
 - Simpler to build and to scale.
 - Every piece of text is an exercise, without preparation.
 - Conversations are one long text anyway.
Today: nearly all chat models are writers only. Two halves live on in translation and speech, such as Whisper.
Think of it like: a team of reader and writer, against one person who does both at one desk.
Remember: Writer-only won because it is simpler to scale.

## nlp-llama
Idea: LLaMA (Meta, 2023) showed that smaller models trained on more text can beat much larger ones. And researchers could get the weights.
Numbers: 7 to 65 billion weights, 1.4 trillion tokens of public text. The 13 billion version beat GPT-3 (175 billion) on most tests.
Building blocks that many copied: RMSNorm, SwiGLU, RoPE.
What followed: the weights leaked within about a week. Soon there was Alpaca, and a version that ran on a laptop. An open movement began.
Think of it like: a small, well-trained athlete overtaking a heavyweight.
Remember: Smaller, more text, and it started the open wave.

## nlp-llama-2
Idea: Llama 2 (2023) came with a licence that allowed most companies to use it, and with a version ready for chatting.
What was new:
 - 40% more training text: 2 trillion tokens.
 - Twice the context: 4,096 tokens.
 - A chat version, trained with over one million human ratings.
Two reward models: one for helpful, one for safe, because these goals sometimes conflict.
Weak point: it was too careful and refused harmless questions, such as how to "kill" a computer process.
Licence: very large companies with over 700 million users need special permission.
Think of it like: a good engine that now came with a steering wheel and seat belts.
Remember: Open for most businesses, tuned for chat.

## nlp-llama-3
Idea: Llama 3 (2024) hardly changed the design. It used far more and better text, and came close to the best closed models.
Numbers:
 - Over 15 trillion tokens, seven times more than Llama 2.
 - 128,000 tokens in the vocabulary instead of 32,000, so text takes fewer pieces.
 - Version 3.1: up to 405 billion weights and 128,000 tokens of context.
Training beyond the rule: the 8 billion version got far more text than "optimal". That costs more once, but use stays cheap.
Lesson: careful cleaning of data is worth as much as new ideas.
Think of it like: the same kitchen with far better ingredients.
Remember: Same design, 7 times the text, much better.

## nlp-mistral
Idea: Mistral 7B (2023), from a small French company, beat Llama 2 with 13 billion weights, although it was only half the size.
Two ideas for speed:
 - Grouped-query attention: several heads share keys and values, which saves memory.
 - Sliding window: each word looks only at the last 4,096. Over several layers, news still travels further.
Simple math: 32 layers x 4,096 gives a theoretical reach of about 131,000 tokens.
Licence: Apache 2.0, free for any use.
Think of it like: a small car with a clever engine that overtakes the bigger one.
Remember: 7 billion weights that beat 13, free for all.

## nlp-mixtral
Idea: Mixtral 8x7B is made of 8 expert networks per layer, but only 2 work for each word. Big knowledge, small bill.
Simple math: 47 billion weights in total, about 13 billion active per word. So it runs at the speed of a 13 billion model.
Why not 8 x 7 = 56: the experts share the attention layers.
Result: level with or better than Llama 2 70B, and about 6 times faster.
The catch: all 47 billion must still be in memory.
What the experts learn: not topics such as "biology", but more patterns in word form and grammar.
Think of it like: a clinic with 8 doctors where each patient sees only 2.
Remember: 8 experts, 2 at work. Fast, but memory-hungry.

## nlp-qwen
Idea: Qwen is Alibaba's family of open models. It is strong in many languages, and comes in many sizes.
What stands out:
 - From under 1 billion to several hundred billion weights.
 - Good in Chinese, English and dozens of other languages.
 - Special versions for code, mathematics, images and sound.
Qwen3 (2025): one model with a switch between quick answers and longer thinking.
Licence: many versions are under Apache 2.0, but check each one.
Why it matters: it is one of the most used bases for people's own fine-tuning.
Think of it like: a tool shop with the same hammer in every size.
Remember: Many sizes, many languages, mostly free to use.

## nlp-deepseek
Idea: DeepSeek showed that top models can be built at much lower cost, through clever engineering.
DeepSeek-V3 (December 2024): 671 billion weights, about 37 billion of them active per word.
Two tricks:
 - Latent attention: squeezes the memory of earlier words.
 - Mixture of experts with many small experts.
The known cost: about 5.6 million dollars for the final training run. This does not include research, tests and staff.
DeepSeek-R1 (January 2025): learned to think step by step mainly through rewards, and was released openly.
Think of it like: winning a race with a clever tactic instead of the most expensive car.
Remember: Clever engineering, far lower training cost.

## nlp-gemma
Idea: Gemma is Google's family of small open models, built with the knowledge behind Gemini.
Sizes: about 1 to 27 billion weights, so they run on one GPU, a laptop or even a phone.
Steps: Gemma 2 learned partly from larger models (distillation). Gemma 3 also understands images and reads up to 128,000 tokens.
Special versions: PaliGemma for images, MedGemma for medicine, CodeGemma for code.
Licence: own rules, which you need to accept.
Good for: private data that must stay on your own machine.
Think of it like: the pocket edition of a big encyclopedia.
Remember: Gemini knowledge in pocket size.

## nlp-phi
Idea: Microsoft's Phi models ask: what if a small model reads only "textbook quality"? The answer: it becomes surprisingly good.
Phi-1: 1.3 billion weights, trained on textbook-like code examples, partly written by a larger model. It wrote code like models ten times its size.
The idea behind it: much web text is noise. Clear explanations teach more per word.
Strong at: logic, mathematics, code for its size.
Weak at: facts about the world. In few weights there is little room for them. Give it documents to look things up.
Think of it like: a student with ten excellent books beats one with a thousand comics.
Remember: Textbook quality beats quantity. Few facts inside.

## nlp-open-source-ecosystem
Idea: Around open models a whole world of tools has grown, so anyone can run and adapt them.
The most important places:
 - Hugging Face: download models and data.
 - vLLM: serve many users quickly.
 - llama.cpp and Ollama: run on your own laptop.
 - PEFT, TRL, Unsloth, Axolotl: fine-tune.
"Open" is not always the same:
 - Open weights: you get the finished model (Llama).
 - Truly open: also data and code (OLMo).
Why open: privacy, no dependence, cheap at high volume. Why not: you run it yourself.
Think of it like: buying a flat instead of renting. More freedom, and you repair the tap yourself.
Remember: Open weights are not always open source.

## nlp-context-window
Idea: The context window is the amount of text a model can see at once: question, documents, conversation and its own answer.
Simple math: 1 token is about 0.75 English words. 128,000 tokens are about 96,000 words, a thick novel. Hindi text often needs more tokens for the same content.
What happens at the limit: the earliest parts must be cut or summarised. The model does not remember them.
Bigger is not always better:
 - More cost and more waiting.
 - Things in the middle are overlooked more easily.
Practical tip: put the important things at the beginning or the end.
Think of it like: a desk. What does not fit on it, you do not see.
Remember: The model's desk. What falls off is gone.

## nlp-kv-cache
Idea: When writing, the model would have to recalculate all earlier words for each new one. The KV cache stores their keys and values instead.
Simple math: for 1,000 words without a cache: 1 + 2 + ... + 1,000 = about 500,000 word calculations. With it: 1,000.
The price is memory: it grows with every word and every user. For long texts it can be larger than you expect.
Simple math for one model: 32 layers x 2 x 4,096 numbers x 2 bytes is about 0.5 MB per token. So 8,000 tokens are 4 GB.
That is why there are: shared keys (GQA), compression and paging.
Think of it like: keeping notes during a meeting instead of replaying the recording before every sentence.
Remember: Store the past, calculate only the new word.

## nlp-flash-attention
Idea: FlashAttention gives exactly the same result as normal attention, but much faster, because it moves less data.
The real brake: not calculating but fetching. The GPU often waits for its large, slow memory.
How: work in small tiles that fit into the small, fast memory. Do not write the huge table in between at all.
Simple math: for 32,000 words, the full table has about 1 billion fields. At 2 bytes that is 2 GB per head.
Result: 2 to 4 times faster, and much longer texts become possible.
Important: no approximation. The numbers are the same.
Think of it like: cooking with everything beside the stove, instead of running to the cellar for each spice.
Remember: Same answer, less fetching, much faster.

## nlp-moe
Idea: In a mixture of experts (MoE), a small "router" sends each word to only a few of many sub-networks. The model knows much, but calculates little.
Inside: instead of one feed-forward network there are, for example, 8. The router picks the best 2.
What can go wrong: all words run to the same expert. So there is an extra rule that spreads the load.
Good: more knowledge at the same computing cost.
Less good:
 - All experts must be in memory.
 - Harder to train and to spread over several GPUs.
Used in: Mixtral, DeepSeek-V3 and many of the largest models.
Think of it like: a reception desk that sends you to the two right departments, not through the whole building.
Remember: A router picks a few experts per word.

## nlp-long-context
Idea: Long-context models read whole books, long meetings or complete programs at once: 100,000 to over 1 million tokens.
Three hurdles:
 - Work: twice as long is four times as much attention.
 - Memory: the KV cache grows with every word.
 - Places: the model must handle positions it never saw in training.
How it is done: stretching RoPE, splitting over several GPUs, clever attention.
How to test: hide one sentence in a huge text and ask about it ("needle in a haystack"). Harder and more honest: questions that need several places at once.
Long context or search: search is cheaper and shows its source. Long context sees connections.
Think of it like: a huge table. Everything fits on it, but you still have to find it.
Remember: Fitting in is not the same as finding.

## nlp-rag-foundations | rag/what-is-rag
Idea: RAG (retrieval-augmented generation) lets the model look things up before it answers. Its knowledge comes from your documents, not only from memory.
Steps:
 1. Cut documents into pieces and store them as vectors.
 2. Find the pieces that fit the question.
 3. Give them to the model together with the question.
 4. The model answers and names its sources.
Why: current knowledge, your own data, fewer inventions, no retraining.
Where it usually fails: in searching, not in writing. If the right piece is not found, the best model cannot help.
Think of it like: an open-book exam. It only helps if you open the right page.
Remember: Search first, then answer. Search is the weak link.

## nlp-instruction-tuning
Idea: A raw language model only continues text. Instruction tuning shows it thousands of pairs of "task and good answer", so that it learns to help.
Before and after: you ask "What is the capital of France?" A raw model may continue "What is the capital of Spain?". Afterwards it says "Paris".
How many examples: fewer than you think. One study (LIMA) used only 1,000 very good ones. Quality and variety count more than quantity.
What it does not do: it hardly adds new knowledge. It teaches behaviour.
Think of it like: a well-read newcomer who is shown on the first day how to talk to customers.
Remember: Teaches behaviour, not knowledge.

## nlp-reasoning-models | scaling/reasoning-scaling
Idea: Reasoning models think before they answer. They write a long chain of steps, check themselves and try again.
How they are trained: tasks with a checkable answer, such as maths and code. Right solutions are rewarded, and the model finds out itself which way of thinking helps.
Examples: OpenAI o1 (2024), DeepSeek-R1 (2025).
Good for: mathematics, programming, planning with many conditions.
Less suited: simple questions. They cost more and take longer.
Simple math: 200 words of answer after 5,000 words of thinking cost about 26 times as much as the answer alone.
Think of it like: an exam with scrap paper instead of answering straight away.
Remember: Thinks on scrap paper first. Slower, costlier, better.

## nlp-scaling-laws | scaling/scaling
Idea: Scaling laws say how much better a model gets with more weights, text or computing power. They follow a smooth curve, so you can predict it.
The shape: a power law. Every 10 times more brings the loss down by a similar share, but never to zero.
How they are used: train small models, draw the line, and estimate the large one BEFORE spending millions.
Chinchilla (2022): with the same budget, a smaller model with more text beat larger ones. 70 billion weights beat 280 billion.
What they do not say: which new abilities will appear, and whether the answers are true.
Think of it like: a growth chart for children. You can estimate the height, but not the profession.
Remember: Predictable progress, slower with every step.

## nlp-emergent-abilities | llm/emergent-abilities
Idea: Some abilities seem to be missing in small models and to appear suddenly in large ones. That is called emergence.
Example: adding three-digit numbers. For a long time almost nothing, then suddenly most are right.
The doubt: part of this may come from the way we MEASURE. If only completely right answers count, progress looks like a jump.
Simple math: each digit right with 50%, 4 digits: 6%. With 90%: 66%. The digits improved steadily, the result jumps.
Why it matters: if abilities really come suddenly, we cannot foresee dangerous ones.
Think of it like: water that gets warmer for a long time, and suddenly it boils. Or did we only look at the bubbles?
Remember: Sudden jump, or just a harsh ruler?
