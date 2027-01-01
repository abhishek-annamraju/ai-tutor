## dl-gradient-descent | optimization/gradient-descent
Idea: Gradient descent trains a network by nudging every weight a little in the direction that lowers the loss, again and again.
One step:
 1. Run the data through the network and measure the loss.
 2. Backpropagation gives the gradient: how the loss changes if each weight grows a bit.
 3. Move each weight the opposite way: new weight = weight - learning rate x gradient.
Simple math: weight 2.0, gradient 0.5, learning rate 0.1. New weight = 2.0 - 0.1 x 0.5 = 1.95.
Think of it like: walking downhill in fog, feeling the slope under your feet before each step.
In deep networks: the landscape has millions of dimensions, so nobody expects the single lowest point. A wide, low valley is good enough.
Caution: too large a step jumps across the valley. Too small a step takes forever.
Remember: Measure the slope, step the other way, repeat.

## adagrad
Idea: AdaGrad gives every weight its own learning rate. Weights that have been pushed a lot get smaller steps, and rarely touched weights keep big ones.
How it works: it adds up the squares of all past gradients for each weight, then divides the step by the square root of that sum.
Simple math: one weight has seen gradients 3 and 4. The sum of squares is 9 + 16 = 25, the root is 5, so its step is divided by 5. A weight that saw only 0.5 is divided by 0.5, so its step doubles.
Think of it like: a teacher who gives shy students more time to speak, because the talkative ones have already had theirs.
Good for: sparse data, such as words that appear only now and then.
The problem: the sum only grows, so steps shrink towards zero and learning can stop early. RMSProp and Adam fix this by slowly forgetting old gradients.
Remember: Busy weights get small steps, rare ones get big steps.

## weight-initialization
Idea: Before training, every weight needs a starting value. A good start keeps signals at a healthy size as they pass through the layers.
Why not all zeros: every neuron in a layer would compute the same thing and get the same update. They would stay identical forever. Random values break this symmetry.
Why not just any random numbers:
 - Too large: signals grow layer after layer and explode.
 - Too small: signals fade to nothing.
Simple math: if each layer multiplies the signal by 1.5, after 20 layers it is about 3,300 times bigger. With 0.5 it is about a million times smaller.
Think of it like: a whisper passed along a line of people. Each one should repeat it at the same volume.
In practice: biases start at zero, and weights use the Xavier or He rule.
Remember: Random to break symmetry, scaled to keep the volume steady.

## xavier-initialization
Idea: Xavier (or Glorot) initialization picks random weights whose spread depends on how many inputs and outputs a layer has, so the signal keeps about the same size.
The rule: variance of the weights = 2 / (inputs + outputs).
Simple math: a layer with 300 inputs and 100 outputs. 2 / 400 = 0.005, so the standard deviation is about 0.07.
Why divide by the size: each neuron adds up all its inputs. More inputs mean a bigger sum, so each weight must be smaller.
Think of it like: a choir. The more singers there are, the softer each one sings, so the hall hears the same volume.
Best for: layers with tanh or sigmoid, which behave almost like a straight line near zero.
Limit: ReLU throws away half the signal, and Xavier does not account for that. Use He for ReLU.
Remember: More connections, smaller weights. Made for tanh.

## he-initialization
Idea: He initialization is the starting rule for ReLU networks. It uses slightly bigger weights to make up for what ReLU throws away.
The rule: variance of the weights = 2 / inputs.
Why the 2: ReLU turns every negative number into zero, so about half the signal is lost at each layer. Doubling the variance puts it back.
Simple math: 512 inputs. 2 / 512 = 0.0039, so the standard deviation is about 0.0625.
Think of it like: a leaky bucket chain. If each person spills half, fill the next bucket to double.
Why it mattered: it let people train plain ReLU networks with dozens of layers that barely learned at all with older rules.
Name: after Kaiming He, so libraries also call it "Kaiming" initialization.
Remember: ReLU loses half, so He doubles the variance.

## vanishing-gradients | network/gradient-flow
Idea: In a deep network the learning signal travels backwards through every layer. If each layer shrinks it, the first layers receive almost nothing and stop learning.
Why it shrinks: by the chain rule, the gradient is multiplied once per layer. The slope of a sigmoid is never more than 0.25.
Simple math: 0.25 multiplied by itself 10 times is about 0.000001. Ten layers back, the signal is a million times weaker.
Think of it like: a complaint passed up ten levels of management, each one softening it, until the boss hears "all is fine".
How to notice it: the loss hardly moves, and the early layers barely change.
What helps:
 - ReLU-type activations, whose slope is 1 when active.
 - Residual connections, which give the signal a shortcut.
 - Good initialization and normalization layers.
Remember: Many small multiplications leave early layers in the dark.

## exploding-gradients
Idea: The opposite of vanishing. If each layer makes the backward signal larger, it grows until updates are enormous and training falls apart.
Simple math: multiply by 1.5 at each of 30 layers, and the signal is about 190,000 times bigger.
Signs:
 - The loss suddenly jumps.
 - Weights become huge.
 - You see NaN, "not a number".
Think of it like: a microphone too close to its speaker. Each loop makes the sound louder, until it screeches.
Where it happens most: recurrent networks over long sequences, because the same weights are multiplied again and again.
What helps: gradient clipping, a lower learning rate, good initialization, and normalization layers.
Remember: Loss jumps to NaN? Suspect exploding gradients.

## gradient-clipping
Idea: Gradient clipping sets a speed limit. If the gradient is too large, shrink it before updating the weights.
How it works: measure the length (norm) of the whole gradient. If it is above the limit, scale everything down so the length equals the limit. The direction stays the same.
Simple math: the gradient is (6, 8), so its length is 10. The limit is 1. Multiply by 1/10 and get (0.6, 0.8): same direction, length 1.
Think of it like: a speed governor on a bus. You can steer wherever you like, but not at 150 km per hour.
Another version: cut each number separately at a maximum. It is simpler, but it can change the direction.
Where it is used: almost always when training large language models, often with a limit of 1.
Caution: if clipping happens at nearly every step, the learning rate is probably too high.
Remember: Keep the direction, cap the length.

## batch-size-selection
Idea: The batch size is how many examples the network sees before each weight update. It changes speed, memory use, and how noisy learning is.
Small batch, such as 16:
 - Noisy steps, which can help escape poor spots.
 - Needs little memory.
 - Uses the GPU poorly.
Large batch, such as 4,096:
 - Smooth, reliable steps, and fast on big hardware.
 - Needs a higher learning rate and often a warmup.
Simple math: 50,000 images with batch 50 gives 1,000 updates per pass. With batch 500, only 100.
Think of it like: asking people for directions. One person is quick but may be wrong. A hundred agree well, but asking takes time.
A practical start: take the largest batch that fits in memory, then tune the learning rate for it.
Remember: Change the batch size, and re-tune the learning rate.

## epochs-vs-iterations
Idea: An iteration is one weight update, using one batch. An epoch is one full pass through all the training data.
Simple math: 10,000 examples with batch size 100. One epoch = 100 iterations. Five epochs = 500 iterations.
Think of it like: reading a textbook. Each page you study is an iteration. Finishing the whole book once is an epoch.
How many epochs:
 - Small image datasets: often tens to hundreds.
 - Large language models: often about one, because the data is so huge that repeating it is unnecessary.
Why data is shuffled: a new order in each epoch stops the network from learning the order itself.
Common confusion: "more epochs" does not always mean better. After a while the network starts memorising.
Remember: Iteration = one batch. Epoch = the whole dataset once.

## early-stopping
Idea: Stop training when the model stops getting better on data it has not trained on, even if the training loss is still falling.
How it works:
 1. After each epoch, test on a validation set.
 2. Save the model whenever the score improves.
 3. If it has not improved for, say, 5 epochs (the "patience"), stop.
 4. Go back to the best saved version.
Think of it like: taking rotis off the tawa at the right moment. A little longer does not make them more cooked, it makes them burnt.
Why it works: networks tend to learn general patterns first and memorise the odd details later.
Caution: the validation score wobbles. With no patience you may stop too soon.
Remember: Watch the validation score, keep the best, then stop.

## checkpointing
Idea: A checkpoint is a saved copy of training, so that a crash does not cost you days of work.
What to save:
 - The model's weights.
 - The optimizer's memory, such as Adam's averages.
 - The step number, the learning rate schedule and the random seed.
Think of it like: saving a video game before the boss fight.
Why weights alone are not enough: without the optimizer's memory, training continues with a jolt, because Adam has forgotten its averages.
How often: a balance. Saving too often wastes time and disk. Saving too rarely risks losing a lot of work.
Do not confuse it with: "gradient checkpointing", which is a trick to save memory by recomputing values during the backward pass.
Remember: Save weights, optimizer and step, not just weights.

## l1-regularization | regression/lasso
Idea: L1 regularization adds a penalty for the absolute size of the weights. It pushes many of them to exactly zero.
The formula: total loss = error + lambda x sum of |weight|.
Simple math: weights 3, -2 and 0.1 with lambda 0.1. Penalty = 0.1 x (3 + 2 + 0.1) = 0.51.
Why exact zeros: the push towards zero stays equally strong even when the weight is tiny, so small weights get all the way there.
Think of it like: paying rent for every item in your room, at the same rate per kilo. You soon throw out whatever is not useful.
Good for: finding which inputs matter, because unneeded ones drop out.
Limit: when two inputs say nearly the same thing, L1 tends to keep one almost at random.
Remember: L1 deletes weights. Steady push, all the way to zero.

## l2-regularization | regression/ridge
Idea: L2 regularization adds a penalty for the square of the weights. It keeps them all small, but rarely exactly zero.
The formula: total loss = error + lambda x sum of weight squared.
Simple math: one weight of 10 costs 100. Ten weights of 1 cost only 10. So L2 prefers sharing the work among many small weights.
Why small weights help: with huge weights, a tiny change in the input swings the output. Small weights give smoother, calmer predictions.
Think of it like: a tax that rises steeply with income. Nobody is pushed to zero, but nobody gets extreme.
Compared with L1: L1 removes weights, L2 shrinks them.
Caution: too much of it and the model becomes too simple to fit the data.
Remember: L2 hates big weights, and only shrinks small ones.

## weight-decay
Idea: Weight decay multiplies every weight by a number slightly below 1 at each step, so weights that are not needed slowly fade.
The rule: new weight = weight x (1 - learning rate x decay) - learning rate x gradient.
Simple math: learning rate 0.1 and decay 0.01. Each step keeps 99.9% of the weight, before the normal update.
Think of it like: skills you never practise. They fade a little every day, and only what you use stays strong.
Is it the same as L2: with plain SGD, yes. With Adam, no. Adam rescales the L2 penalty along with the gradient, which weakens it for some weights.
The fix: AdamW applies the decay directly to the weights, separately from Adam's scaling. That is why it became the usual choice for transformers.
Common habit: do not decay biases and normalization weights.
Remember: Weights fade a little each step unless they are useful.

## dropout
Idea: During training, dropout switches off a random set of neurons at every step. The network cannot lean on any single one.
How it works: with dropout 0.5, each neuron has a 50% chance of being silent in this step. Next step, a different set is silent.
Think of it like: a cricket team that practises with a few random players missing. Everyone learns to cover, and no one is irreplaceable.
At test time: all neurons are on. To keep the totals equal, the surviving values are scaled up during training.
Simple math: with dropout 0.2, 80% survive, so each survivor is divided by 0.8.
Why it works: it is a bit like training many smaller networks and averaging them.
Common mistake: forgetting to switch to evaluation mode. Predictions then change randomly each time.
Remember: Random players missing in training, full team on match day.

## dropconnect
Idea: Dropout silences whole neurons. DropConnect silences single connections, so a neuron still works, but with some of its inputs cut.
Compare:
 - Dropout: the neuron's output becomes zero.
 - DropConnect: random weights become zero for this step.
Simple math: a layer with 100 inputs and 50 outputs has 5,000 weights. Dropout picks among 50 neurons, DropConnect among 5,000 connections, so there are far more possible patterns.
Think of it like: dropout sends a colleague home for the day. DropConnect only cuts some of their phone lines.
Good side: finer randomness, and sometimes slightly better results in fully connected layers.
Weak point: it costs more, because a random pattern is needed for every weight. That is why plain dropout stayed more popular.
Remember: Dropout cuts neurons, DropConnect cuts wires.

## label-smoothing
Idea: Instead of telling the model "this is 100% a cat", say "90% a cat, and a little bit of everything else". It stops the model from becoming overconfident.
Simple math: 10 classes, smoothing 0.1. The right class gets 0.9 + 0.01 = 0.91. Each of the other nine gets 0.01.
Why it helps: to reach exactly 100%, the model would push its scores towards infinity. With a softer target it can stop at a sensible point.
Think of it like: a teacher who writes "very likely right" instead of "certainly right". Students stay a little humble.
Extra benefit: a few wrong labels in the data do less damage.
Caution: it can hurt knowledge distillation, because the teacher's fine differences between wrong classes get flattened.
Remember: Aim for 0.9, not 1.0, and the model stays humble.

## data-augmentation
Idea: Make new training examples by changing old ones in ways that do not change the meaning.
For images: flip, crop, rotate slightly, change brightness, add blur.
For text: swap words for similar ones, or translate to another language and back.
For sound: add noise, shift the pitch, change the speed.
Think of it like: learning to recognise a friend in sunlight, in the rain, from the side, and in a hat.
The golden rule: the label must still be true. Flipping a cat is fine. Flipping the digit 6 upside down gives a 9!
Why it works: the model sees endless variety, so it learns what really matters instead of memorising pictures.
Use it only on: the training data. Test on real, unchanged examples.
Remember: Change the picture, keep the meaning.

## mixup
Idea: Mixup blends two training examples, and blends their labels in the same way.
Simple math: 70% of a cat picture + 30% of a dog picture. The label becomes 0.7 cat and 0.3 dog.
How the share is chosen: at random for each pair. Most of the time one picture clearly dominates.
Think of it like: mixing 70% blue and 30% yellow paint, and asking for "mostly blue, some yellow" instead of a single name.
Why it helps: between two classes, the model learns to change its mind smoothly instead of jumping. It becomes less overconfident and copes better with wrong labels.
Looks strange: the images look like ghosts to us. That is fine, because the model still learns from them.
Limit: blended pictures are unnatural, so it can hurt tasks where the exact position matters.
Remember: Blend the pictures, blend the labels by the same share.

## cutmix
Idea: CutMix cuts a rectangle out of one image and pastes in a piece of another. The label is shared by area.
Simple math: the pasted dog piece covers 25% of the cat picture. The label is 0.75 cat and 0.25 dog.
Compare:
 - Cutout: a rectangle is simply blacked out, so information is wasted.
 - Mixup: the whole pictures are blended and look like ghosts.
 - CutMix: every pixel stays natural.
Think of it like: a photo collage where you must say how much of each person is in it.
Why it helps: the model cannot rely only on the face of the cat, because that part may be covered. It learns to use the whole body.
Caution: if the pasted piece shows only background, the label says "25% dog" although no dog is visible.
Remember: Paste a patch, share the label by area.

## stochastic-depth
Idea: Stochastic depth randomly skips whole layers during training, and uses all of them at test time.
Where it works: in networks with residual connections. If a block is skipped, the shortcut simply carries the signal past it.
How often: early layers are usually kept almost always, and later ones are skipped more. A common plan goes from 0% at the start to 20% or more at the end.
Think of it like: a relay race in practice where some runners sit out. The baton still reaches the finish, and every runner learns to manage without the others.
Two benefits:
 - Training is faster, because fewer layers run.
 - Gradients reach the early layers more easily.
Other name: "drop path". It is common in vision transformers and ConvNeXt.
Remember: Dropout for whole layers, thanks to the shortcut.

## batch-normalization
Idea: Batch normalization rescales the values inside a network, so that each feature has an average of about 0 and a spread of about 1 across the batch.
How it works:
 1. For each feature, take the mean and spread over the batch.
 2. Subtract the mean, divide by the spread.
 3. Multiply and shift by two learned numbers, so the network can undo it if that helps.
Simple math: values 2, 4, 6 have mean 4 and standard deviation 1.63. They become -1.22, 0 and 1.22.
Think of it like: marking on a curve, so a hard exam and an easy exam can be compared.
Benefits: higher learning rates, faster training, less worry about initialization.
At test time: it uses running averages saved during training, not the current batch.
Weak point: with very small batches the averages are unreliable.
Remember: Normalise each feature across the batch.

## layer-normalization
Idea: Layer normalization rescales the values of one example across all its features. It never looks at other examples in the batch.
Compare with batch normalization:
 - Batch norm: one feature, across many examples.
 - Layer norm: one example, across many features.
Think of it like: judging a student against their own average in all subjects, not against the rest of the class.
Why language models use it: sentences have different lengths, and batches can be small. Layer norm does not care about either.
Same at training and at test time: no saved averages are needed, which avoids a whole family of bugs.
A lighter version: RMSNorm skips subtracting the mean. Many recent language models use it because it is simpler and a bit faster.
Remember: One example, all its features. Batch size does not matter.

## group-normalization
Idea: Group normalization splits the channels of one image into groups and normalises each group by itself.
Simple math: 32 channels in 8 groups means 4 channels per group. Each group gets its own mean and spread.
Where it sits:
 - 1 group of all channels: that is layer normalization.
 - Every channel alone: that is instance normalization.
 - Something in between: group normalization.
Think of it like: grading by sports team. Not the whole school together, and not each player alone.
Why it was made: batch normalization fails with very small batches. In object detection or 3D scans, memory allows only 1 or 2 images at a time. Group norm gives the same quality at any batch size.
Limit: with large batches, batch normalization is often still slightly better for image classification.
Remember: Tiny batches? Normalise channels in groups.

## instance-normalization
Idea: Instance normalization treats every channel of every single image separately. It removes that image's own contrast and colour mood.
How it works: for one channel of one picture, subtract its mean and divide by its spread, over all positions.
Think of it like: adjusting brightness and contrast for each photo on its own, so a dark photo and a bright photo of the same scene look alike.
Where it shines: style transfer, turning a photo into a "painting". Much of an image's style sits in its contrast and colour statistics, so removing them clears the way for a new style.
Where it fails: when brightness or contrast is itself the clue, such as in some medical scans. Then useful information is wiped out.
Remember: One image, one channel. Wipes out style.

## weight-normalization
Idea: Weight normalization does not touch the data at all. It rewrites each weight vector as a direction times a length, and learns the two separately.
The formula: w = g x v / |v|. Here v gives the direction and g gives the length.
Simple math: v = (3, 4) has length 5. With g = 2, the weight becomes 2 x (0.6, 0.8) = (1.2, 1.6).
Think of it like: giving a driver two separate controls, one for steering and one for speed, instead of a single lever that changes both.
Good side: it is cheap, and it does not depend on the batch. It suits recurrent networks and reinforcement learning.
Weak point: it does not control the size of the activations themselves, so it needs careful initialization and is less common today than layer norm.
Remember: Split each weight into direction and length.

## feature-standardization | dataprep/standardization
Idea: Before training, rescale every input feature so it has mean 0 and standard deviation 1. Then no feature shouts louder just because of its units.
The formula: z = (value - mean) / standard deviation.
Simple math: age 50, mean 40, standard deviation 10. z = (50 - 40) / 10 = 1. The person is one step above average.
Think of it like: changing all prices to one currency before you compare them.
Why networks need it: if income is in lakhs and age in years, the loss surface becomes a long narrow valley, and gradient descent zigzags.
The classic mistake: computing the mean from all the data, including the test set. Take it from the training data only, then use the same numbers everywhere.
How it differs from batch norm: this happens once, to the inputs. Batch norm happens inside the network at every step.
Remember: Mean 0, spread 1, measured on training data only.

## internal-covariate-shift
Idea: While a network trains, every layer keeps changing. So each layer must keep adapting to inputs whose pattern keeps moving. This was named internal covariate shift.
Think of it like: learning to hit a ball while someone keeps moving the pitch.
Why the term matters: it was the original explanation, in 2015, for why batch normalization works so well. Normalising keeps each layer's inputs steady.
The twist: later experiments added random shifts after batch normalization on purpose, and training was still fast. So the original explanation is probably not the main one.
A better-supported view: batch normalization makes the loss surface smoother, so gradients are more reliable and bigger steps are safe.
The lesson: a method can work very well while the reason given for it turns out to be incomplete.
Remember: Famous reason for batch norm, probably not the real one.

## normalization-placement
Idea: Where you put the normalization layer changes how stable training is, even though the layer itself is the same.
Inside a simple block:
 - Original order: weights, batch norm, then activation.
 - Some people put it after the activation. Both can work.
Inside a residual block there are two main choices:
 - Post-norm: add the shortcut, then normalise.
 - Pre-norm: normalise first, then do the work, then add the shortcut.
Think of it like: washing vegetables before or after chopping. The same steps, but the order changes the mess.
What people learned: pre-norm leaves the shortcut completely clean, so very deep networks train without trouble. That is why most large language models use it.
Practical tip: when you copy an architecture, copy the order too. A small change here can break training.
Remember: Same layer, different place, different stability.

## pre-norm-networks
Idea: In a pre-norm block, the input is normalised before each sub-layer, and the shortcut carries the original, untouched signal.
The formula: output = x + Layer(Norm(x)).
Why it is stable: follow the x. It goes from the first layer to the last with nothing in its way except additions. Gradients flow back along the same open road.
Think of it like: a highway with service roads. Traffic that needs work goes off and comes back, but the highway itself never stops.
Benefits: often trains without a careful warmup, and scales to very deep networks.
One extra piece: because the main road is never normalised, its values grow with depth. So a final normalization is added at the very end.
Used in: GPT-2 and most large language models since.
Remember: x + Layer(Norm(x)). Keep the highway clear.

## post-norm-networks
Idea: In a post-norm block, the shortcut is added first and the sum is normalised after that. This was the order in the original 2017 transformer and in BERT.
The formula: output = Norm(x + Layer(x)).
The catch: the main signal passes through a normalization at every block, which disturbs the gradient on its way back. Deep versions are hard to start.
What it needs: a learning rate warmup. Without it, training often fails in the first steps.
Think of it like: a road with a checkpoint after every village. Every car is checked, so quality is high, but the journey is slow and jams are easy.
Good side: when it does train well, the results can be slightly better than pre-norm, and the values always stay in range.
Newer ideas: some models mix both styles, for example by normalising the layer's output before adding it.
Remember: Norm(x + Layer(x)). Good quality, needs a warmup.

## mean-squared-error
Idea: Mean squared error (MSE) measures how far number predictions are from the truth. It squares each miss and takes the average.
Simple math: truth 10, 20, 30. Predictions 12, 20, 25. Misses 2, 0 and -5. Squares 4, 0 and 25. MSE = 29 / 3 = 9.67.
Why square:
 - Minus and plus do not cancel out.
 - Big misses hurt much more than small ones.
Think of it like: a fine that grows with the square of your speed. 10 over costs 100, 20 over costs 400.
What it aims for: the average. If the truth is sometimes 0 and sometimes 10, the best answer under MSE is 5.
Limit: one wild outlier can dominate everything. Also, the units are squared, so people often report the square root (RMSE).
Remember: Square the miss. Big errors rule, outliers too.

## mean-absolute-error
Idea: Mean absolute error (MAE) is the average size of the miss, ignoring plus or minus. It is in the same units as the thing you predict.
Simple math: misses of 2, 0 and -5. MAE = (2 + 0 + 5) / 3 = 2.33. If you predict prices in rupees, you are off by 2.33 rupees on average.
Compared with MSE: a miss of 10 counts ten times as much as a miss of 1. Under MSE it would count a hundred times as much.
Think of it like: an auto fare. Every extra kilometre costs the same.
What it aims for: the median, the middle value. So a few extreme cases do not pull the answer away.
Weak point: its slope is the same for a tiny miss and a huge miss, so near the target the model tends to jitter. Huber loss repairs this.
Remember: Plain average miss. Calm about outliers.

## huber-loss
Idea: Huber loss behaves like squared error for small misses and like absolute error for big ones. You get a smooth finish without panic over outliers.
The rule, with a limit called delta:
 - Miss smaller than delta: half of the miss squared.
 - Miss bigger than delta: grows in a straight line.
Simple math, with delta = 1: a miss of 0.5 costs 0.5 x 0.25 = 0.125. A miss of 10 costs 1 x (10 - 0.5) = 9.5. Squared error would have charged 50.
Think of it like: a parent who is strict about daily habits but stays calm when something truly unusual happens.
Where it is used: predicting box corners in object detection (there it is called "smooth L1") and in reinforcement learning.
What to choose: delta decides which misses count as outliers.
Remember: Curve near zero, straight line far away.

## cross-entropy-loss | infotheory/cross-entropy
Idea: Cross-entropy is the standard loss for choosing a category. It looks at the probability the model gave to the right answer, and punishes low values hard.
The formula: loss = -log(probability given to the right class).
Simple math, with natural logs:
 - Said 0.9 for the right class: loss 0.105.
 - Said 0.5: loss 0.69.
 - Said 0.01: loss 4.6.
Think of it like: a quiz where you must bet on your answer. Being wrong is bad. Being wrong and very sure is a disaster.
Why not use plain accuracy: accuracy only says right or wrong, so it gives no direction to improve. Cross-entropy rewards moving from 0.5 to 0.6.
Language models too: they are trained with exactly this loss, on the next word.
Remember: -log of the chance given to the truth.

## binary-cross-entropy
Idea: Binary cross-entropy is the loss for yes-or-no questions. Is it spam? Is there a tumour?
The formula: if the truth is yes, loss = -log(p). If it is no, loss = -log(1 - p). Here p is the predicted chance of yes.
Simple math: truth is "no" and the model says p = 0.2. Loss = -log(0.8) = 0.22. If it had said 0.95, loss = -log(0.05) = 3.0.
Goes together with: a sigmoid at the end, which turns any score into a number between 0 and 1.
Think of it like: a weather forecaster scored each evening. "90% rain" on a dry day costs a lot, "55% rain" costs little.
More than one yes: a photo can contain a dog AND a car. Then you use one yes-or-no question per label, each with its own binary cross-entropy.
Practical tip: use the version that takes raw scores. It avoids taking the log of zero.
Remember: One yes-or-no question, one sigmoid, one log.

## categorical-cross-entropy | activation/softmax
Idea: Categorical cross-entropy is for picking exactly ONE of several classes, such as which digit from 0 to 9.
How it works: softmax turns the scores into probabilities that add up to 1. Then the loss is -log of the probability for the right class.
Simple math: scores 2, 1 and 0. Softmax gives 0.67, 0.24 and 0.09. If the first class is right, loss = -log(0.67) = 0.41.
Think of it like: dividing 100 votes among the candidates. Giving more to one means taking from the others.
A beautiful detail: the gradient is simply "predicted minus true". If you said 0.67 and the truth is 1, the push is 0.33.
"Sparse" version: the same maths, but the label is written as a number (7) instead of a long list of zeros and a one.
When not to use it: if several labels can be true at once, use binary cross-entropy for each.
Remember: Softmax shares 100%, one class wins.

## focal-loss
Idea: Focal loss turns down the volume of easy examples, so the model can concentrate on the hard ones.
The formula: loss = (1 - p)^gamma x normal cross-entropy. Here p is the probability given to the truth, and gamma is often 2.
Simple math, with gamma = 2:
 - Easy example, p = 0.9: multiplied by 0.1 x 0.1 = 0.01, so it almost disappears.
 - Hard example, p = 0.1: multiplied by 0.81, so it nearly keeps its weight.
Think of it like: a teacher who stops checking the sums you always get right and spends the time on those you get wrong.
Why it was invented: in object detection, a detector looks at about 100,000 places per image and nearly all are background. Together, those easy cases drown the few real objects.
Caution: wrongly labelled examples look "hard" too, so focal loss can chase mistakes in the data.
Remember: Easy ones whisper, hard ones speak.

## hinge-loss-dl | svm/hinge-loss
Idea: Hinge loss wants the right answer to win by a clear margin. Once it does, the loss is zero and the example is left alone.
The formula: loss = max(0, 1 - y x score), where y is +1 or -1.
Simple math, with the truth at +1:
 - Score 2.5: max(0, -1.5) = 0. Safe.
 - Score 0.3: loss 0.7. Right side, but too close.
 - Score -1: loss 2. Wrong side.
Think of it like: a goalkeeper who wants the ball well clear of the line, not just stopped on it. Once it is far away, they stop worrying.
Compared with cross-entropy: cross-entropy never stops pushing for more confidence. Hinge loss stops when the margin is reached.
Used in: support vector machines, and some GANs.
Limit: the scores are not probabilities.
Remember: Win by a margin, then stop caring.

## kl-divergence-loss | infotheory/kl-divergence
Idea: KL divergence measures how different one probability distribution is from another. As a loss, it pulls the model's distribution towards a target one.
The formula: sum over all outcomes of p x log(p / q), with p the target and q the model.
Simple math: target 0.5 and 0.5, model 0.9 and 0.1. 0.5 x log(0.5/0.9) + 0.5 x log(0.5/0.1) = -0.29 + 0.80 = 0.51. If they were equal, it would be 0.
Think of it like: packing for the wrong weather forecast. KL is the extra discomfort caused by trusting the wrong one.
Where it is used:
 - Variational autoencoders: keep the hidden codes close to a bell curve.
 - Knowledge distillation: match the teacher's probabilities.
 - Reinforcement learning from feedback: do not drift too far from the original model.
Careful: it is not symmetric. KL from p to q is not KL from q to p.
Remember: Zero when they match. Direction matters.

## contrastive-loss | contrastive/contrastive
Idea: Contrastive loss teaches by comparison. Pull things that belong together close, and push things that do not belong together apart.
The classic version, for a pair:
 - Same: loss = distance squared.
 - Different: loss = max(0, margin - distance) squared. Once they are far enough apart, no more pushing.
Simple math, with margin 1: two different people at distance 0.4 give (1 - 0.4) squared = 0.36. At distance 1.2 the loss is 0.
Think of it like: arranging guests at a wedding. Families sit together, and rivals get at least three tables between them.
What you get: a map where nearness means similarity. Then you can compare things never seen in training, such as a new face.
The popular modern version: compare one right partner against many wrong ones at once (InfoNCE). CLIP uses this idea.
What can go wrong: if all the wrong pairs are too easy, the model learns little.
Remember: Friends close, strangers at least a margin away.

## embeddings
Idea: An embedding turns a thing, such as a word, a film or a user, into a list of numbers, so that similar things get similar lists.
Before embeddings: each word was a long list of zeros with a single one. "Cat" and "kitten" were as different as "cat" and "bank".
How it works: a big table with one row per item. Looking up "cat" just fetches its row. The rows are learned in training like any other weights.
Simple math: a vocabulary of 50,000 words with 300 numbers each is a table of 15 million weights.
Think of it like: a city map for meaning. Each word has an address, and related words are neighbours.
How closeness is measured: usually with the angle between two lists (cosine similarity).
Used everywhere: search, recommendations, and the first layer of every language model.
Caution: embeddings also pick up prejudices from the text they learned from.
Remember: Meaning becomes an address. Similar things are neighbours.

## autoencoders
Idea: An autoencoder learns to squeeze its input into a small code and then rebuild the input from that code. To succeed, it must keep only what matters.
Three parts:
 - Encoder: input to code.
 - Bottleneck: the small code.
 - Decoder: code back to input.
Simple math: a 28 x 28 picture has 784 numbers. Squeezed to 32, the code is about 25 times smaller.
Think of it like: describing a photo to a friend by phone in ten words, and letting them draw it. You learn which ten words matter.
No labels needed: the input itself is the right answer.
Used for: cleaning up noise, and finding odd cases. An autoencoder trained on good machines rebuilds a broken one badly, and that gives it away.
Limit: the space of codes has holes, so a random code usually decodes to nonsense. Variational autoencoders fix that.
Remember: Squeeze, rebuild, and keep only what matters.

## variational-autoencoders
Idea: A variational autoencoder (VAE) does not give one exact code for an input. It gives a small cloud of possible codes. That makes the space smooth, so you can create new things from it.
How it works:
 1. The encoder gives a centre and a spread.
 2. Pick a random point from that cloud.
 3. The decoder builds an output from the point.
Two goals in the loss:
 - Rebuild the input well.
 - Keep all clouds close to a standard bell curve (KL divergence), so there are no holes.
Think of it like: marking a village on a map as a circle instead of a dot. If all circles touch, wherever you put your finger there is a village.
The clever trick: write the random point as centre + spread x noise. Then gradients can flow through (the "reparameterization trick").
Weak point: pictures often come out a bit blurry.
Used today: inside many image generators, to work in a small code space instead of pixels.
Remember: A cloud, not a dot. So you can invent new ones.

## denoising-autoencoders
Idea: A denoising autoencoder gets a damaged input and must return the clean original. Simply copying is no longer possible, so it has to understand the structure.
How it works: add noise, or hide parts, then compare the output with the clean version.
Think of it like: a radio operator who hears a message through static and writes down what was really said. That only works if you know the language.
Why it beats a plain autoencoder: with a big enough code, a plain one can cheat by copying. Here copying would copy the noise too.
The idea lives on:
 - BERT hides words and guesses them back.
 - Diffusion models remove noise step by step until a picture appears.
What to choose: too little noise teaches nothing, and too much makes the task impossible.
Remember: Damage it, repair it, and you learn what it is made of.

## self-supervised-learning
Idea: Self-supervised learning makes its own questions from raw data. No human labels are needed.
Examples of such questions:
 - Text: hide a word and guess it.
 - Text: read the beginning and guess the next word.
 - Images: hide patches and fill them in.
 - Images: are these two crops from the same photo?
Think of it like: a child covering parts of a page and testing itself, instead of waiting for a teacher.
Why it changed everything: labels are slow and costly, but raw text, images and sound are almost endless.
The usual two steps:
 1. Pretrain on huge unlabelled data.
 2. Fine-tune on a small labelled set.
How it differs from unsupervised learning: there IS a right answer. It just comes from the data itself.
Remember: Hide a piece, guess it. The data is its own teacher.

## contrastive-learning | contrastive/alignment
Idea: Contrastive learning learns useful features by asking one question many times: which of these belong together?
The usual recipe for images:
 1. Take a photo and make two changed versions (crop, colour).
 2. These two are a positive pair.
 3. Everything else in the batch is a negative.
 4. Make the pair similar and the rest different.
Think of it like: a matching game with cards. You never learn the names of the animals, but you learn very well which ones look alike.
Simple math: with a batch of 256 photos, each version has 1 partner and 510 wrong choices.
What the model learns: to ignore what the changes changed. If you always alter the colour, it learns that colour does not matter. That is bad if colour matters for your task!
Famous examples: SimCLR for images, CLIP for images with text.
Remember: Which ones belong together? Ask a million times.

## transfer-learning
Idea: Use a model that already learned one task as the starting point for another. You need far less data and time.
Why it works: the early layers of an image model learn edges, colours and textures. These are useful for almost any picture.
Two ways:
 - Freeze the old layers and train only a new last layer.
 - Fine-tune everything gently.
Simple math: a model trained on over a million photos can learn to tell 3 plant diseases from a few hundred pictures. From zero, that would hardly work.
Think of it like: a person who plays the violin learns the cello much faster than a beginner does.
When it fails: if the new task is too different, the old knowledge can even get in the way. This is called negative transfer.
Today: nearly all practical work starts from a pretrained model.
Remember: Do not start from zero. Start from a neighbour.

## fine-tuning
Idea: Fine-tuning continues the training of a finished model on your own, smaller dataset, so it becomes good at your task.
How to do it:
 - Use a small learning rate, often 10 to 100 times smaller than in the original training.
 - Train for a short time.
 - Sometimes unfreeze layers bit by bit, starting from the last.
Think of it like: an experienced cook joining your restaurant. You teach your menu, not how to hold a knife.
The main danger: "catastrophic forgetting". With too big a learning rate the model forgets what it knew.
Lighter methods: LoRA leaves the original weights alone and trains only small add-on matrices.
When not to: if a good prompt already solves your task, fine-tuning is unnecessary work.
Remember: Small steps, short time, so it does not forget.

## feature-extraction
Idea: Use a pretrained network as a fixed tool that turns raw data into useful numbers, then train a simple model on those numbers.
How it works:
 1. Cut off the last layer of a trained network.
 2. Run your pictures through it once, and save the outputs.
 3. Train something simple, such as logistic regression, on them.
Simple math: a 224 x 224 colour photo has about 150,000 numbers. ResNet-50 turns it into 2,048 meaningful ones.
Think of it like: hiring an expert to describe each painting in writing, then sorting the paintings by reading the descriptions.
Compared with fine-tuning: here the network itself never changes. That is fast, works without a GPU for the last step, and cannot destroy old knowledge.
Limit: if your data looks very different from the original training data, the descriptions may miss what you need.
Remember: Freeze the expert, train only the last step.

## manifold-learning | linalg/pca
Idea: Real data has many numbers, but it usually lies on a much simpler hidden surface inside that big space. Manifold learning tries to find it.
Example: photos of one face turning left to right. Each photo has thousands of pixels, yet only ONE thing changes: the angle. The photos form a curve.
Think of it like: a crumpled sheet of paper in a room. The room is 3D, but the paper is flat. Unfold it and you need only two numbers.
Common tools:
 - PCA: finds flat surfaces only.
 - t-SNE and UMAP: also follow curved ones, and are popular for pictures in 2D.
Caution with t-SNE and UMAP: the size of a cluster and the distance between clusters often mean little. Do not read too much into them.
Why it matters for deep learning: it is one reason deep networks can learn from so few examples in such huge spaces.
Remember: Big space, simple hidden surface. Unfold the paper.

## gpu-training
Idea: A GPU has thousands of small calculators that work at the same time. Neural networks are mostly huge matrix multiplications, which split up perfectly.
CPU versus GPU:
 - CPU: a few very clever cores, good at varied tasks in order.
 - GPU: thousands of simple cores, good at the same task on lots of data.
Think of it like: one professor versus a stadium full of students, each doing a single sum. For a million easy sums, the stadium wins.
What usually holds you back:
 - Memory: the model, the gradients and the activations must all fit.
 - Waiting for data: if images load slowly, the GPU sits idle.
How to check: watch the GPU use. If it stays at 30%, the GPU is probably waiting for your data, not calculating.
Remember: Many small workers, same job, at the same time.

## mixed-precision-training
Idea: Store most numbers with 16 bits instead of 32. Training becomes faster and needs about half the memory, with nearly the same result.
How it works: the heavy multiplications use 16 bits. Sensitive parts, such as the master copy of the weights and large sums, stay at 32.
The problem with FP16: very small gradients become zero.
The fix, loss scaling:
 1. Multiply the loss by a big number, such as 1,024.
 2. Compute the gradients, which are now big enough to store.
 3. Divide them by 1,024 before the update.
Think of it like: writing prices in paise instead of rupees, so that small amounts do not round to zero.
Newer format: bfloat16 has the same range as 32-bit numbers but fewer digits, so it usually needs no loss scaling.
Remember: Half the bits for the heavy work, full bits where it counts.

## gradient-accumulation
Idea: If a big batch does not fit in memory, split it into small pieces, add up their gradients, and update the weights only once at the end.
Simple math: you want a batch of 64, but only 16 fit. Run 4 pieces of 16, add up the gradients, divide by 4, and then take one step.
Think of it like: a small suitcase and a lot of luggage. Make four trips to the car, then drive off once.
What you gain: the same gradient as the big batch, without the memory.
What you do not gain: speed. Four pieces take about four times as long.
Common mistakes:
 - Forgetting to divide, so the step is 4 times too large.
 - Clearing the gradients after each piece.
One difference: batch normalization still sees only 16 examples at a time.
Remember: Many small passes, one update.

## distributed-training
Idea: Spread the training of one model over many GPUs, because one is too slow or too small.
Two reasons, two answers:
 - Too slow: give each GPU different data (data parallelism).
 - Too big: give each GPU a part of the model (model parallelism).
 - Very large models use both at once.
The price: GPUs must talk to each other, and that takes time.
Simple math: 8 GPUs that spend 10% of their time talking are about 7.2 times as fast, not 8.
Think of it like: cooking for a wedding. More cooks help, but they must agree on the salt, and that takes talking.
What becomes hard: with thousands of GPUs, one fails almost every day. So saving and restarting automatically is part of the job.
Remember: Split the data or split the model, and pay in talking.

## data-parallelism
Idea: Every GPU holds a full copy of the model and works on a different part of the batch. Then they average their gradients, so all copies stay the same.
One step:
 1. Batch 256 on 4 GPUs: 64 examples each.
 2. Each computes its own gradients.
 3. They share and average them (called "all-reduce").
 4. Each makes the same update.
Think of it like: four teachers marking one pile of exams with the same answer key, then agreeing on one change to the key.
Good side: simple, and almost as fast as you would hope.
Limit: the whole model must fit on each GPU. If not, you need sharding (such as FSDP or ZeRO) or model parallelism.
Do not forget: the total batch got 4 times bigger, so the learning rate usually needs adjusting.
Remember: Same model everywhere, different data, averaged gradients.

## model-parallelism
Idea: When a model is too big for one GPU, cut the model itself into pieces and put them on different GPUs.
Two ways to cut:
 - Pipeline: GPU 1 has layers 1-10, GPU 2 has layers 11-20, and so on. Data moves along like on an assembly line.
 - Tensor: one single layer's matrix is split across GPUs, and they combine their partial results.
Simple math: a model with 70 billion weights at 2 bytes each needs 140 GB just to store it. A GPU with 80 GB cannot hold it alone.
Think of it like: a piano too heavy for one person. Four people carry it, and they must step in time.
Weak point of the pipeline: GPU 2 waits until GPU 1 is done. Small "micro-batches" keep everybody busy.
Weak point of tensor splitting: lots of talking, so the GPUs need very fast links.
Remember: Too big for one? Cut the model, not the data.

## checkpoint-averaging
Idea: Save several versions of the model near the end of training, and average their weights. The average is often better than any single one.
How it works: take the last, say, 5 checkpoints, add up each weight, and divide by 5. The result is one normal model, so using it costs nothing extra.
Why it works: late in training the weights wander around the bottom of a valley. Their average lies closer to the middle.
Think of it like: five friends guessing the centre of a round field by standing in it. The average of their positions is better than most of the guesses.
Only works if: the checkpoints come from the SAME run. Averaging two separately trained networks usually gives rubbish, because their neurons are arranged differently.
Related: an exponential moving average (EMA) does this continuously during training. Diffusion models rely on it.
Remember: Average the last few saves from one run.

## learning-rate-warmup | optimization/warmup-strategies
Idea: Start with a tiny learning rate and raise it over the first steps. At the beginning the network knows nothing, and big steps would throw it off course.
Simple math: target 0.001 with 1,000 warmup steps. At step 100 the rate is 0.0001, at step 500 it is 0.0005, and from step 1,000 it is 0.001.
Think of it like: warming up before a sprint. Starting cold at full speed is how you get injured.
Why the start is risky:
 - Random weights give large, messy gradients.
 - Adam's averages are still based on very few steps.
What comes after: usually a slow decrease, often in the shape of a cosine curve.
When it matters most: for transformers, large batches and post-norm networks. Small, simple networks often do fine without it.
Remember: Walk, jog, then run.

## curriculum-learning
Idea: Show the easy examples first and the hard ones later, as in school.
How to decide what is easy:
 - Short sentences before long ones.
 - Clear pictures before blurry ones.
 - Examples on which a small model already does well.
Think of it like: learning to swim in the shallow end before the deep one.
Does it really help: sometimes. It can speed up learning and helps with very hard tasks, especially in reinforcement learning. For many standard tasks, random order works just as well.
The opposite also exists: "hard example mining" shows more of the difficult cases, because the easy ones teach nothing new any more.
Caution: if you show only easy cases for too long, the model gets used to a world that does not exist.
Remember: Shallow end first, when the deep end is too deep.

## residual-connections | pooling/residual
Idea: A residual connection adds a block's input to its output. The block only has to learn the CHANGE, not the whole thing.
The formula: output = x + F(x).
Why it was needed: in 2015 researchers saw that a 56-layer network did worse than a 20-layer one, even on the training data. Deeper should never be worse, because extra layers could simply do nothing. But "doing nothing" is hard to learn.
With a residual: doing nothing is easy. F(x) just becomes 0.
Simple math for gradients: the slope of x + F(x) is 1 + F'(x). That 1 means the signal does not vanish, even if F' is tiny.
Think of it like: correcting a draft. You write only the changes, not the whole letter again.
Result: networks with over 100 layers became normal. Nearly every modern network uses this, including transformers.
Remember: Learn the change, keep the original.

## skip-connections | pooling/skip
Idea: A skip connection sends information past one or more layers, straight to a later place in the network.
Two ways to join:
 - Add: as in ResNet. The sizes must match.
 - Concatenate: put the channels side by side, as in U-Net and DenseNet. Nothing is mixed, but there are more channels.
Think of it like: a message that goes through five departments, plus a photocopy of the original sent straight to the last one.
Why it helps:
 - Gradients get a short way back.
 - Fine details survive. In U-Net, the early layers know exactly WHERE an edge is, and the late layers know WHAT it is. The skip brings both together.
Residual versus skip: a residual connection is one kind of skip, the kind that adds.
Cost: the early results must be kept in memory until they are needed.
Remember: A photocopy of the original, sent ahead.

## attention-mechanisms
Idea: Attention lets a network look at all parts of the input and decide which ones matter for the current step.
Three roles:
 - Query: what am I looking for?
 - Key: what do I offer?
 - Value: what do I actually give?
How it works: compare the query with every key, turn the scores into shares that add up to 1, and mix the values by those shares.
Simple math: shares 0.7, 0.2 and 0.1 with values 10, 20 and 30. Result = 7 + 4 + 3 = 14.
Think of it like: a library. Your question is the query, the titles on the spines are the keys, the books are the values.
Example: "The cat did not eat because it was full." To understand "it", the model puts most of its attention on "cat".
Cost: every item looks at every other, so twice the length means four times the work.
Remember: Ask, compare, mix. Query, key, value.

## layer-scaling
Idea: LayerScale multiplies each block's output by a small learned number before adding it to the shortcut. At the start, every block whispers.
The formula: output = x + gamma x F(x). Gamma starts tiny, such as 0.0001, and there is one for each channel.
Why it helps: in a very deep network, dozens of untrained blocks all shouting random values would drown the signal. With tiny gammas, the network starts as almost "do nothing", and each block grows louder as it learns something useful.
Think of it like: new members in a meeting. They speak softly at first and louder as they gain experience.
Where it comes from: work on very deep vision transformers in 2021. ConvNeXt and DINOv2 use it too.
Cost: almost none, only one extra number per channel and block.
Remember: Start every block at a whisper.

## stochastic-weight-averaging
Idea: Stochastic weight averaging (SWA) keeps a fairly high learning rate at the end of training, lets the weights wander, and averages the places they visit.
How it works:
 1. Train normally for about 75% of the time.
 2. Then use a constant or a repeating learning rate.
 3. After each round, add the weights to a running average.
 4. At the end, refresh the batch normalization statistics.
Why it works: the average tends to land in a wide, flat valley. In a flat valley, small differences between training and real data matter less.
Think of it like: finding the middle of a lake bed by walking all over it, instead of stopping at the first low spot.
How it differs from checkpoint averaging: here you move around on purpose, so the points are more spread out.
Do not forget step 4. Without it, batch normalization uses wrong averages and the results are poor.
Remember: Wander on purpose, then take the middle.

## dl-ensemble-methods
Idea: Train several networks and combine their answers. Their mistakes differ, so they partly cancel out.
How to combine: average the predicted probabilities, or let the models vote.
Simple math: three models, each right 80% of the time, with independent errors. The majority is right 0.512 + 0.384 = 89.6% of the time.
Think of it like: asking three doctors instead of one.
How to make them different: different random starts, different data, different architectures.
Bonus: where the models disagree, they are unsure. That is a useful warning sign.
Price: five models cost five times the computing power, in training and in use.
Cheaper ways:
 - Average the weights of one run.
 - Distil the whole group into one small model.
Limit: in practice errors are never fully independent, so the gain is smaller than in the calculation.
Remember: Different mistakes cancel out. Same mistakes do not.

## knowledge-distillation
Idea: A small "student" network learns to imitate a big "teacher". It often gets better than if it had learned from the labels alone.
The secret is in the soft answers: the label only says "dog". The teacher says "90% dog, 9% wolf, 1% cat, 0% car". That tells the student a dog is more like a wolf than like a car.
Temperature: divide the scores by T before softmax. A higher T makes small differences visible.
The loss: part "match the teacher", part "match the true label".
Think of it like: an apprentice who learns not just the master's results, but also where the master hesitated.
Known example: DistilBERT is 40% smaller than BERT and 60% faster, and keeps about 97% of its language understanding.
Limit: the student also copies the teacher's mistakes.
Remember: Learn from the teacher's doubts, not just the answers.

## neural-architecture-search
Idea: Let a computer design the network, instead of a person trying out layers by hand.
Three ingredients:
 - Search space: which building blocks are allowed?
 - Search strategy: how do we choose the next candidate? Random, evolution, reinforcement learning, or gradients.
 - Judging: how good is a candidate, without training each one fully?
Think of it like: breeding mango trees. Cross the best ones, plant the seeds, keep the sweetest, repeat.
The cost problem: early work used hundreds of GPUs for weeks. Later methods share the weights among candidates and need only days or hours.
Known result: the base network of EfficientNet was found this way.
A sober lesson: with a well-chosen search space, even random search is often surprisingly close. Much of the skill lies in choosing the building blocks.
Remember: The search space matters more than the search.

## lottery-ticket-hypothesis
Idea: Inside a big, freshly started network hides a small one that could learn the task just as well on its own, if you keep its original starting weights. That is the "winning ticket".
How to find it:
 1. Train the big network.
 2. Remove the smallest weights.
 3. Put the remaining ones back to their ORIGINAL starting values.
 4. Train again, and repeat.
What was found in 2019: in small networks, versions with only 10-20% of the weights learned as well as the full network. With new random starting values they did worse. So the start matters!
Think of it like: buying a million lottery tickets. Big networks win because one of the tickets is good.
For larger networks: you need to go back to an early point in training, not to the very beginning.
Why it is not simply used: to find the ticket, you first have to train the big network.
Remember: Big networks win because they hold many tickets.

## dl-model-evaluation | evaluation/bias-variance-tradeoff
Idea: Evaluating a deep network means finding out how it will do on data it has never seen, not how well it remembers.
Three piles of data:
 - Training: to learn.
 - Validation: to choose settings.
 - Test: to look at ONCE, at the end.
Reading the two curves:
 - Both losses high: the model is too simple or has not trained long enough.
 - Training low, validation high: it is memorising.
Think of it like: practice questions, a mock exam, and the real exam. Whoever has seen the real exam beforehand proves nothing.
Beyond one number:
 - Look at each group separately. 95% on average can hide 60% for one group.
 - Repeat with several random starts. A difference of 0.3% may be luck.
 - Check whether its confidence can be trusted.
The most common mistake: nearly the same example in both training and test.
Remember: The test set is opened once.
