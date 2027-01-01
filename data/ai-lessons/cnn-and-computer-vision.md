## cv-lenet | conv/convolution
Idea: LeNet-5 (1998) was one of the first convolutional networks to do a real job: reading handwritten digits on bank cheques.
The layout: convolution, shrink, convolution, shrink, then a few fully connected layers. Most later CNNs follow the same pattern.
Size: about 60,000 weights. Modern networks have millions.
Why it was clever: one small filter slides over the whole image, so a stroke is recognised wherever it appears.
Think of it like: the first Wright brothers' plane. Tiny by today's standards, but every later plane uses the same idea.
Remember: Convolve, shrink, repeat, decide. The 1998 blueprint.

## cv-alexnet
Idea: AlexNet won the 2012 ImageNet contest by a huge distance and started the deep learning boom.
Simple math: its top-5 error was about 15%. The runner-up had about 26%.
What made it work:
 - ReLU instead of tanh, so training was several times faster.
 - Two gaming GPUs.
 - Dropout and data augmentation against memorising.
 - Over a million labelled photos.
Think of it like: a runner who wins not by a step but by half a lap. Everyone changes their training the next day.
Lesson: most of the ideas already existed. Data and computing power finally caught up.
Remember: 2012, GPUs plus data plus ReLU. The turning point.

## cv-zfnet
Idea: ZFNet (2013) improved AlexNet by first looking inside it to see what each layer had learned.
The tool: a "deconvnet" traces a strong activation back to the pixels that caused it.
What they saw:
 - Early layers: edges and colours.
 - Middle layers: textures and patterns.
 - Late layers: faces, wheels, whole objects.
The repair: the first layer's filters were too big and jumped too far. Changing 11 x 11 with stride 4 to 7 x 7 with stride 2 kept more detail.
Think of it like: a mechanic who opens the bonnet before changing parts, instead of guessing.
Remember: Look inside first, then fix what you see.

## cv-vgg16 | conv/receptive-field
Idea: VGG16 showed that you can build a strong network from just one simple brick: the 3 x 3 convolution, stacked many times.
Why small filters: two 3 x 3 layers see a 5 x 5 area, and three see 7 x 7, with fewer weights and more non-linear steps.
Simple math, per channel pair: three 3 x 3 filters have 27 weights. One 7 x 7 filter has 49.
The 16: that is the number of layers with weights, 13 convolutional and 3 fully connected.
Weak point: about 138 million weights, most of them in the fully connected layers. It is heavy and slow.
Think of it like: building a castle from one kind of Lego brick.
Remember: Only 3 x 3 filters, stacked deep.

## cv-vgg19
Idea: VGG19 is VGG16 with three more convolutional layers. It is slightly deeper and only slightly better.
What it teaches: adding layers brought almost nothing here. Plain stacking had reached its limit, and gradients struggled to get through.
Where it still lives: in style transfer and "perceptual loss". Its features describe textures in a way that matches human taste quite well.
Think of it like: adding a 19th floor to a building without a lift. You gain little, because nobody gets up there easily.
What came next: GoogLeNet made networks wider and smarter, and ResNet made real depth possible.
Remember: Three layers more, hardly better. Stacking has limits.

## cv-googlenet
Idea: GoogLeNet won ImageNet in 2014 with 22 layers and only about 7 million weights, roughly 20 times fewer than VGG16.
How: its "inception" block looks at the image with several filter sizes at once and lets the network choose.
Two savings:
 - 1 x 1 convolutions reduce the channels before expensive filters.
 - Global average pooling replaces the huge fully connected layers.
Extra trick: small helper classifiers in the middle give early layers a stronger learning signal during training.
Think of it like: packing smart instead of buying a bigger suitcase.
Remember: Deeper than VGG, with about 20 times fewer weights.

## cv-inception-networks | pooling/1x1-conv
Idea: An inception block runs several filters side by side (1 x 1, 3 x 3, 5 x 5 and pooling) and joins the results. Objects come in all sizes, so why choose one filter size?
The cost trick: put a 1 x 1 convolution first to reduce the channels.
Simple math: 5 x 5 on 192 channels to 32 channels needs 25 x 192 x 32 = 153,600 weights. First down to 16 channels: 3,072 + 12,800 = 15,872. About ten times fewer.
Later versions: split 5 x 5 into two 3 x 3, and 3 x 3 into 1 x 3 and 3 x 1.
Think of it like: looking at a painting from close up, from two steps back and from across the room, all at once.
Remember: Several filter sizes side by side, 1 x 1 to save work.

## cv-resnet | pooling/residual
Idea: ResNet (2015) made networks with over 100 layers trainable by giving every block a shortcut around it.
The formula: output = F(x) + x. The block learns only what to change.
The surprise it solved: a plain 56-layer network was worse than a 20-layer one, even on training data. With shortcuts, deeper became better again.
Result: 152 layers and 3.6% top-5 error on ImageNet, better than the estimate for a trained human (about 5%).
In practice: ResNet-50, with about 25 million weights, is still a common starting point.
Think of it like: a staircase with a lift beside it. A message can take the lift when the stairs add nothing.
Remember: F(x) + x made very deep networks trainable.

## cv-resnext
Idea: ResNeXt splits a ResNet block into many parallel paths with the same shape, and adds up the results. The number of paths is called "cardinality".
Typical setting: 32 paths, each 4 channels wide (written 32x4d).
Why: at the same cost, more paths helped more than making the network deeper or wider.
How it is built: with a grouped convolution, where each group sees only its own channels.
Think of it like: 32 small teams that each work on a piece, instead of one big committee where everyone talks to everyone.
Compared with Inception: all paths are identical, so there is much less to design by hand.
Remember: Many identical small paths beat one wide path.

## cv-wide-resnet
Idea: Wide ResNet asks: why go deeper, if you can go wider? It uses fewer layers with many more channels.
Example: WRN-28-10 has 28 layers and 10 times the channels. It beat a ResNet with 1,000 layers on small image sets and trained several times faster.
Why it is fast: GPUs are good at wide layers, because all channels are computed at once. Layers must wait for each other.
Simple math: twice the channels means about four times the weights in each convolution.
Think of it like: opening more counters in a bank instead of making each customer visit more counters.
Remember: Fewer layers, more channels, happier GPU.

## cv-densenet
Idea: In DenseNet, every layer receives the outputs of ALL earlier layers in its block, not just the last one.
Add or attach: ResNet adds the shortcut. DenseNet attaches it as extra channels, so nothing gets mixed up.
Simple math: a block of 5 layers has 5 x 6 / 2 = 15 connections instead of 5.
Good sides:
 - Features are reused, so few weights are needed.
 - The learning signal reaches every layer directly.
Weak point: all those earlier outputs must be kept, so it needs a lot of memory.
Think of it like: a group chat where everybody can read every earlier message, instead of passing notes.
Remember: Everyone hears everyone before them. Attach, do not add.

## cv-senet
Idea: SENet adds a small part that decides how important each channel is for the current image, and turns channels up or down.
Three steps:
 1. Squeeze: average each channel to one number.
 2. Excite: a tiny network gives each channel a score between 0 and 1.
 3. Scale: multiply each channel by its score.
Cost: about 10% more weights, for a clear gain. It won the last ImageNet contest in 2017 with 2.25% top-5 error.
Think of it like: a sound engineer at a mixing desk, turning up the singer and turning down the drums for this song.
Used inside: MobileNetV3 and EfficientNet.
Remember: A volume knob for every channel.

## cv-xception | pooling/separable
Idea: Xception replaces normal convolutions with "depthwise separable" ones. It looks at space and at channels separately.
Two steps:
 1. Depthwise: one 3 x 3 filter for each channel, on its own.
 2. Pointwise: a 1 x 1 convolution mixes the channels.
Simple math, 128 channels in and out: normal is 9 x 128 x 128 = 147,456 weights. Separable is 1,152 + 16,384 = 17,536. About 8 times fewer.
The name: "extreme Inception", the inception idea taken to its end.
Think of it like: first ironing each shirt by itself, then arranging all shirts in the wardrobe. Two simple jobs instead of one complicated one.
Remember: Look at space first, mix channels second.

## cv-mobilenet | pooling/depthwise
Idea: MobileNet was built to run on phones. It uses cheap depthwise separable convolutions all the way through.
Size: version 1 has about 4.2 million weights. VGG16 has 138 million, for a similar accuracy.
Two dials:
 - Width: use, say, half the channels.
 - Resolution: feed in smaller pictures.
Version 2: widen inside the block, work, then narrow again ("inverted residual"). Version 3: partly designed by automatic search.
Think of it like: a folding bicycle. Not the fastest, but it goes everywhere with you.
Why it matters: working on the phone means fast answers, no internet, and private photos stay private.
Remember: Cheap convolutions, so it fits in your pocket.

## cv-shufflenet
Idea: ShuffleNet makes even the 1 x 1 convolutions cheap by splitting the channels into groups, then shuffles the channels so the groups can share news.
The problem with groups: group 1 never learns what group 2 found.
The shuffle: reorder the channels so each new group gets some from every old one. It costs no weights at all.
Simple math: with 3 groups, a 1 x 1 convolution needs a third of the work.
Think of it like: seating at a wedding. After each course everyone changes tables, so news spreads through the whole hall.
Practical lesson from version 2: count real speed on the device, not only the number of calculations.
Remember: Split into groups, then shuffle so news spreads.

## cv-efficientnet
Idea: EfficientNet grows a network in three directions at once: deeper, wider, and with larger images, in a fixed balance.
Why together: a bigger image needs more layers to see it all, and more channels to catch the finer details.
Simple math, one step up: depth x 1.2, width x 1.1, resolution x 1.15. The work grows by 1.2 x 1.1 squared x 1.15 squared, which is about 1.9, so roughly double.
The family: B0 to B7, from small to large. B0 was found by automatic search.
Result at the time: similar accuracy to the best networks with about 8 times fewer weights.
Think of it like: enlarging a photo. Stretch only one side and it looks wrong.
Remember: Grow depth, width and resolution together.

## cv-convnext
Idea: ConvNeXt (2022) took an ordinary ResNet and updated it step by step with habits from transformers, using only convolutions. It matched them.
What changed:
 - Large 7 x 7 depthwise filters.
 - Layer normalization instead of batch normalization.
 - GELU instead of ReLU, and fewer activations.
 - Modern training: longer, with strong augmentation.
Big lesson: a good part of the transformer's lead came from better training, not only from attention.
Think of it like: renovating an old house with modern wiring. It turned out the walls had been fine all along.
Remember: An old ResNet with modern habits still competes.

## cv-regnet
Idea: RegNet does not search for one best network. It looks for a simple RULE that describes good networks.
How: train hundreds of random small networks, see what the good ones have in common, narrow the choices, repeat.
What came out: block widths should grow along a straight line from start to end. A few numbers then describe the whole network.
Surprise: in good networks the depth stayed at around 20 blocks, whatever the size.
Think of it like: studying a thousand good recipes until you find the ratio behind them, instead of copying one dish.
Good for: picking a network that fits your speed limit, because the whole family follows one formula.
Remember: Find the rule behind good networks, not just one.

## cv-mlp-mixer
Idea: MLP-Mixer (2021) has no convolution and no attention, only simple fully connected layers, and still works well with enough data.
How it works: cut the image into patches, then alternate two steps.
 - Mix across patches: what is where?
 - Mix across channels: what does this patch mean?
Simple math: a 224 x 224 image in 16 x 16 patches gives 14 x 14 = 196 patches.
The catch: nothing about images is built in, so it needs very large datasets. With little data, a CNN wins.
Think of it like: a spreadsheet where you first add up along the columns, then along the rows.
Remember: Mix patches, mix channels. Simple, but data-hungry.

## cv-vit-overview
Idea: A Vision Transformer (ViT) treats an image like a sentence. Patches are the words.
How it works:
 1. Cut the image into 16 x 16 patches.
 2. Turn each patch into a list of numbers and add its position.
 3. Run a normal transformer, in which every patch can look at every other.
Simple math: 224 / 16 = 14, so 14 x 14 = 196 "words".
Compared with a CNN: it sees the whole image from the first layer, but it must learn that neighbouring pixels belong together. So it needs more data.
Think of it like: a jigsaw puzzle where every piece can talk to every other piece.
Today: most large vision systems use ViTs, usually pretrained.
Remember: Patches are words. An image is a sentence.

## cv-imagenet
Idea: ImageNet is a giant labelled photo collection that drove progress in computer vision for a decade.
Numbers:
 - Full set: over 14 million images.
 - The contest set: about 1.28 million training photos in 1,000 classes.
Top-1 and top-5: top-5 counts as right if the true label is among the five best guesses. It is kinder, because a photo may show several things.
Think of it like: the Olympics of image recognition. Everyone runs on the same track, so times can be compared.
Problems:
 - Some labels are wrong.
 - Over 100 classes are dog breeds, so it is not a fair picture of the world.
Today: mostly used to pretrain models and to compare them.
Remember: 1.28 million photos, 1,000 classes, one shared track.

## cv-transfer-learning
Idea: Start from a network that has already seen millions of photos, and adapt it to your own small set of images.
Why it works: edges, textures and shapes are the same in cats, cars and X-rays. Only the last layers are special.
Recipe:
 1. Load a pretrained network.
 2. Replace the last layer with one for your classes.
 3. Train only that layer.
 4. If you have enough data, gently train the rest.
Simple math: 500 photos of plant leaves can be enough. From scratch you would need many thousands.
Think of it like: hiring a trained photographer to shoot your product, instead of teaching a child what a camera is.
Remember: Keep the eyes, replace the last layer.

## cv-fine-tuning
Idea: Fine-tuning a vision network means continuing its training on your own pictures with small steps, so its eyes adjust to your world.
How much to train:
 - Few images, similar to the original: only the last layer.
 - Many images, similar: everything, gently.
 - Very different images, such as microscope slides: everything, with more data.
Layer-wise rates: use smaller steps for early layers and larger ones for late layers.
Do not forget: use the same resizing and colour normalization as in the original training. Getting this wrong quietly ruins results.
Think of it like: tuning a guitar. Small turns of the peg, not a new neck.
Remember: Small steps, same preprocessing as before.

## cv-multi-class-classification | activation/softmax
Idea: Every image belongs to exactly ONE class: cat, dog or bird. The network shares 100% among them.
How it works: the last layer gives one score per class, and softmax turns the scores into probabilities.
Simple math: scores 3, 1, 0 become about 0.84, 0.11, 0.04. The answer is the first class.
A hidden trap: softmax must always choose something. Show it a toaster, and it may say "dog, 80%".
What to check: a confusion matrix shows which classes get mixed up, for example wolves and huskies.
Think of it like: an election with one seat. Somebody always wins, even if nobody is good.
Remember: One seat, one winner, 100% shared out.

## cv-multi-label-classification
Idea: One photo can have several labels at once: beach, dog, sunset. So each label gets its own yes-or-no answer.
How it works: one sigmoid per label instead of one softmax for all. The numbers do not have to add up to 1.
Simple math: beach 0.9, dog 0.8, snow 0.02. With a limit of 0.5, the answer is beach and dog.
Choosing the limit: rare labels often need a lower one, so choose it for each label on validation data.
How to measure: use average precision per label. Plain accuracy looks great if you simply say "no" to everything.
Think of it like: a checklist, not a multiple-choice question.
Remember: A checklist. Each box gets its own yes or no.

## cv-class-activation-maps
Idea: A class activation map (CAM) shows WHERE in the picture the network looked when it chose a class.
How it works: the last convolutional layer gives many maps. Each has a weight for the class "dog". Add the maps with these weights, and you get a heat map.
Needs: a network that ends with global average pooling and one linear layer. Others must be changed and retrained.
Why it is useful: one classifier learned to spot "wolves" by the snow in the background. A heat map shows such a cheat at once.
Think of it like: asking a witness not just "who was it?" but "what did you look at?"
Remember: A heat map of where the evidence was.

## cv-grad-cam
Idea: Grad-CAM makes the same kind of heat map for almost any CNN, without changing or retraining it.
How it works:
 1. Choose a class and take its score.
 2. Compute how the score changes with each map of the last convolutional layer (the gradient).
 3. Average these gradients to get a weight for each map.
 4. Add the weighted maps, and keep only the positive part.
Limits:
 - The map is coarse, often just 7 x 7, and is then enlarged.
 - It shows where, not why.
Think of it like: finding out which lamps matter by asking how much darker the room gets when you dim each one.
Remember: Gradients say which maps mattered. Works on any CNN.

## cv-model-calibration | evaluation/calibration
Idea: A model is calibrated if its confidence can be trusted. Of all the cases where it says "80%", about 80% should be right.
The problem: modern networks are often too sure of themselves. They say 99% and are right 90% of the time.
How to check: sort predictions by confidence into groups, and compare confidence with real accuracy. The average gap is called ECE.
Easy repair: temperature scaling. Divide all scores by one number T, chosen on validation data. The ranking stays the same, only the confidence gets softer.
Why it matters: a doctor must know whether "90% sure" really means 90%.
Think of it like: a weather forecaster whose "70% chance of rain" turns out wet on 7 days out of 10.
Remember: 80% sure should be right 8 times out of 10.

## cv-knowledge-distillation
Idea: Train a small, fast vision network to copy a large, accurate one, so it can run on a phone or camera.
What to copy:
 - The final probabilities. "90% leopard, 8% cheetah" says more than "leopard".
 - Sometimes also the maps inside, so the student looks at the same places.
A real example: DeiT, a vision transformer, learned from a CNN teacher and no longer needed a giant private dataset.
Tip: give teacher and student the same cropped picture. Otherwise the teacher's answer does not fit what the student sees.
Think of it like: a birdwatcher teaching a beginner: "it is a kite, but it is easy to confuse with an eagle".
Remember: A small network learns where the big one looks.

## cv-ensemble-models
Idea: Let several image models answer and average their probabilities. Together they are usually more accurate than the best one alone.
Simple math: three models give "cat" 0.6, 0.9 and 0.3. The average is 0.6, so the answer stays "cat", even though one disagreed.
Mix different kinds: a CNN and a transformer make different mistakes, so they help each other more than two twins do.
A cheap cousin: test-time augmentation. One model looks at the image, its mirror image and a few crops, and averages the answers.
Price: more time and more memory for every picture.
Think of it like: several judges in figure skating. One strange score does not decide the result.
Remember: Average several judges, preferably different ones.

## cv-rcnn
Idea: R-CNN (2014) was the first to bring strong CNNs to object detection: what is in the picture, and where?
Three steps:
 1. An old-style method suggests about 2,000 regions that might contain something.
 2. Each region is resized and sent through the CNN.
 3. A classifier names it, and a small model adjusts the box.
The problem: 2,000 runs of the CNN per picture. That took around 47 seconds per image.
Think of it like: searching for a friend in a stadium photo by cutting out 2,000 faces and studying each with a magnifying glass.
Why it matters: accuracy jumped, and the next versions only had to make it fast.
Remember: 2,000 cut-outs, each through the CNN. Good but slow.

## cv-fast-rcnn
Idea: Fast R-CNN runs the CNN once on the whole picture, and then cuts the regions out of the feature map, not out of the photo.
The key part: RoI pooling. Any region, whatever its size, is turned into a small fixed grid, such as 7 x 7.
Gains:
 - Around 2 seconds per image instead of 47, including the region proposals.
 - Everything is trained together with one loss.
What was still slow: suggesting the regions took most of the remaining time.
Think of it like: reading the book once and taking notes, instead of reading it again for each of 2,000 questions.
Remember: One CNN pass, then cut from the feature map.

## cv-faster-rcnn
Idea: Faster R-CNN lets the network suggest the regions itself. Nothing old-style is left, and it runs at about 5 images per second.
Two stages:
 1. A Region Proposal Network says: "there may be something here".
 2. A second part names each region and refines the box.
Both share the same feature map, so suggestions cost almost nothing.
Where it stands today: often more accurate than simple one-stage detectors on small objects, but slower. Still a solid choice when quality matters more than speed.
Think of it like: a scout who points out places worth digging, and an archaeologist who digs there.
Remember: The network suggests its own regions. Two stages.

## cv-rpn
Idea: A Region Proposal Network slides over the feature map and asks at every spot: is there an object here, and how should the box be adjusted?
How it works: at each spot there are, for example, 9 reference boxes (3 sizes x 3 shapes), called anchors. For each, it gives an object score and four numbers to move and stretch the box.
Simple math: a 60 x 40 map with 9 anchors gives 21,600 candidates. Only the best 300 or so move on.
It does not know WHAT it is: only object or background. Naming comes later.
Think of it like: a metal detector on a beach. It beeps, but you still have to dig to see whether it is a coin or a bottle cap.
Remember: Object or not, and where. Naming comes later.

## cv-ssd
Idea: SSD (Single Shot Detector) finds all objects in one pass, with no separate suggestion step. It looks at several feature maps of different sizes.
Why several maps:
 - Large, early maps: small objects.
 - Small, late maps: large objects.
Simple math: SSD300 checks 8,732 boxes per image and reached about 59 images per second, fast enough for video.
Weak point: small objects, because early layers see detail but do not yet understand much.
Training trick: most boxes are background, so it uses only the hardest ones, at most 3 for each real object.
Think of it like: fishing with several nets of different mesh size in one throw.
Remember: One pass, many map sizes, each for its object size.

## cv-yolov1
Idea: YOLO means "You Only Look Once". It treats detection as one single question: picture in, all boxes out.
How it works: divide the image into 7 x 7 cells. The cell that holds an object's centre is responsible for it.
Simple math: each cell gives 2 boxes with 5 numbers each, plus 20 class scores: 7 x 7 x 30 = 1,470 numbers.
Speed: 45 images per second in 2016, when others managed about 5.
Weak points: each cell can name only one class, so flocks of birds are hard. Boxes are less exact.
Good side: it sees the whole picture, so it rarely takes background for an object.
Think of it like: a quick glance around the room instead of inspecting every shelf.
Remember: One look, a 7 x 7 grid, all boxes at once.

## cv-yolov3
Idea: YOLOv3 (2018) predicts at three different scales, which fixed much of the older versions' weakness with small objects.
What was new:
 - Three grids: coarse for large objects, fine for small ones.
 - A deeper backbone with shortcuts, Darknet-53.
 - A yes-or-no score for each class, so "woman" and "person" can both be true.
Simple math, for a 416 x 416 image: grids of 13, 26 and 52 with 3 anchors each give (169 + 676 + 2,704) x 3 = 10,647 boxes.
Think of it like: looking at a map in three zoom levels: country, city, street.
Why people loved it: fast, open and easy to train on your own objects.
Remember: Three zoom levels for big, medium and small.

## cv-yolov5
Idea: YOLOv5 (2020) did not bring big new theory. It made training a detector EASY: a few commands in PyTorch, and your own model runs.
What helped:
 - Five sizes, from nano to extra large.
 - Mosaic augmentation: four pictures are glued into one, so objects appear small and in new surroundings.
 - Anchors adjust themselves to your data.
 - Export to phones and edge devices.
Note: it came from the company Ultralytics, without a scientific paper. Check the licence before commercial use.
Think of it like: a car you can drive straight away, without knowing how an engine works.
Remember: Not new theory, but detection made easy to use.

## cv-yolov8
Idea: YOLOv8 (2023) predicts box centres directly, without anchor boxes, and covers several jobs with one tool.
What changed:
 - Anchor-free: no box shapes to choose in advance.
 - Separate parts for "what is it?" and "where is it?", because these two questions need different information.
 - Also does segmentation, body poses, classification and tracking.
Why no anchors: fewer settings to adjust, and unusual shapes are easier.
Think of it like: drawing each frame freely, instead of picking from a box of ready-made frames.
Good to know: new YOLO versions come almost every year, from different teams. The number alone does not say which is best for you. Test on your own data.
Remember: No anchors, one tool for many vision jobs.

## cv-retinanet
Idea: RetinaNet (2017) was the first one-stage detector to be as accurate as two-stage ones. Its secret was not the network but the loss.
The problem: a one-stage detector checks about 100,000 places, and nearly all are background. These easy cases drowned everything else.
The solution: focal loss, which makes easy examples almost silent.
Second ingredient: a feature pyramid (FPN). It passes the understanding of late layers back to the detailed early maps, so small objects are seen AND understood.
Think of it like: a teacher in a noisy class who finally gets the loud, easy questions to quiet down and hears the hard ones.
Remember: One stage, pyramid, focal loss. As good as two.

## cv-focal-loss
Idea: In detection, background outnumbers objects about a thousand to one. Focal loss keeps those easy background boxes from drowning the real objects.
The formula: -(1 - p)^gamma x log(p), with p the probability given to the right answer.
Simple math, gamma = 2: an easy background box with p = 0.99 is multiplied by 0.0001. A missed bicycle with p = 0.2 is multiplied by 0.64. So the bicycle counts 6,400 times as much, before the log.
Extra weight alpha: usually 0.25, to balance the two sides further.
Practical tip: start the network so that it predicts "object" with only 1%. Otherwise the first steps are unstable.
Think of it like: noise-cancelling headphones for boring background.
Remember: Mute the easy background, hear the rare object.

## cv-anchor-boxes
Idea: Anchor boxes are ready-made frames in several sizes and shapes, placed all over the image. The network only says how to adjust the best-fitting frame.
Why: guessing a box from nothing is hard. Correcting a good start is easy.
How they get labels: compare each anchor with the real box using IoU, the overlap divided by the total area.
 - Above about 0.7: object.
 - Below about 0.3: background.
Simple math: two boxes overlap in 50 and cover 150 in total. IoU = 50 / 150 = 0.33.
Weak point: you must choose the shapes. Anchors made for cars fit badly on long, thin ships. Newer detectors often drop them.
Think of it like: buying a suit off the rack and having it altered.
Remember: Ready-made frames, adjusted to fit.

## cv-nms
Idea: A detector often finds the same object many times. Non-maximum suppression (NMS) keeps the best box and removes its near-copies.
Steps:
 1. Take the box with the highest score.
 2. Delete all boxes of the same class that overlap it a lot, for example IoU above 0.5.
 3. Repeat with the next best box that is left.
Example: three boxes on one dog with scores 0.9, 0.8 and 0.7. Only the 0.9 box stays.
Weak point: two people standing close together may look like duplicates, and one disappears. "Soft-NMS" lowers the score instead of deleting.
Think of it like: ten photos of the same moment. Keep the sharpest, delete the rest.
Remember: Keep the best box, delete its twins.

## cv-detr
Idea: DETR (2020) finds objects with a transformer, without anchors and without NMS. It simply outputs a list of objects.
How it works: 100 learned "questions" look at the image. Each returns one object or "nothing here".
The key is in training: each real object is matched with exactly ONE answer, in the cheapest possible way (Hungarian matching). Duplicates are punished, so the network learns not to make them.
Weak points of the first version: about 500 rounds of training, and trouble with small objects. Later versions solved both.
Think of it like: 100 reporters at an event who agree among themselves who covers what, so no story is printed twice.
Remember: 100 questions, one object each, no clean-up.

## cv-dino-detr
Idea: DINO-DETR (2022) made detection transformers train fast and reach the top of the rankings.
What it improved:
 - Denoising: it gets real boxes with small errors and must repair them. This gives a clear learning signal from the start.
 - It also gets wrong boxes very close to objects and must reject them, so fewer duplicates appear.
 - Better starting points for the questions, taken from the image itself.
Result: good after 12 rounds instead of 500.
Careful with names: this DINO is a detector. Meta's DINO and DINOv2 are self-supervised ways to learn image features. They only share the name.
Think of it like: practising by correcting a friend's nearly right answers, instead of starting from a blank page.
Remember: Learn by repairing noisy boxes. Not Meta's DINO.

## cv-semantic-segmentation
Idea: Semantic segmentation gives EVERY pixel a class: road, car, tree, sky.
What it does not do: count. Two cars side by side become one "car" area.
Simple math: a 1,000 x 1,000 image means one million small decisions.
How to measure: mean IoU. For each class, divide the overlap by the total area covered, then average the classes. Plain pixel accuracy misleads, because sky and road fill most of the picture.
Example: 95% of pixels right sounds good, even if every thin pole is missed.
Think of it like: a colouring book where each kind of thing has its own colour.
Remember: Colour every pixel by kind. No counting.

## cv-instance-segmentation
Idea: Instance segmentation finds every single object and draws its exact outline. Three sheep give three separate masks.
Compared:
 - Detection: a box around each sheep.
 - Semantic: all sheep pixels in one colour.
 - Instance: each sheep in its own colour.
Two ways:
 - Detect first, then cut out the shape in each box (Mask R-CNN).
 - Predict masks directly, as newer transformer models do.
Used for: counting cells, robots picking objects from a box, cutting people out of photos.
What is hard: objects that cover each other.
Think of it like: cutting each person out of a group photo with scissors.
Remember: Each object gets its own outline.

## cv-panoptic-segmentation
Idea: Panoptic segmentation combines both: every pixel gets a class, and every countable object also gets its own number.
Two kinds of content:
 - Things: cars, people, dogs. Countable, so each gets an ID.
 - Stuff: sky, road, grass. Not countable, only a class.
Rule: every pixel belongs to exactly one piece. No overlaps, no gaps.
How to measure: panoptic quality = how well found pieces fit x how many were found correctly.
Who needs it: self-driving cars. They must know where the road is, and also that there are three separate pedestrians.
Think of it like: a complete seating plan. Every chair, every guest by name, and the floor too.
Remember: Things get numbers, stuff gets a label.

## cv-fcn
Idea: The Fully Convolutional Network (2015) turned a classifier into a segmenter by throwing away the fully connected layers.
Why that works: fully connected layers need a fixed size and forget where things are. Convolutions keep the map and accept any image size.
How the picture gets large again: the small map is enlarged with "transposed convolutions", a learned way of zooming in.
Fixing blurry edges: mix in maps from earlier layers, which still know the details. FCN-32 is coarse, FCN-16 is better, FCN-8 is the finest.
Think of it like: a low-resolution weather map, sharpened with notes from local stations.
Why it matters: nearly all later segmentation networks build on this.
Remember: Only convolutions, so every pixel gets an answer.

## cv-unet | pooling/skip
Idea: U-Net goes down to understand WHAT is in the image, goes up again to say WHERE, and has bridges between both sides.
The U:
 - Left side: shrink step by step, learn more meaning.
 - Right side: enlarge step by step.
 - Bridges: copy the detailed maps across at every level.
Why the bridges: shrinking loses fine edges. The bridge brings them back.
Known for: working with very little data. The original won a cell contest with 30 training images and strong augmentation.
Also used: inside many image generators, where it removes noise step by step.
Think of it like: diving down to understand the reef, with ropes so you always find your exact way up.
Remember: Down for what, up for where, bridges for detail.

## cv-unet-plus-plus
Idea: U-Net++ replaces the simple bridges of U-Net with small networks of their own, so both sides understand each other better.
The problem: the left side's maps are raw and detailed, the right side's are processed and meaningful. Joining them directly is like joining two languages.
The solution: several convolutions on the bridge bring the maps closer together before they meet.
Bonus: extra outputs at several depths. You can cut off deeper parts later and get a faster network with little loss.
Price: more weights and memory. On easy tasks, the plain U-Net is often just as good.
Think of it like: an interpreter on the bridge, instead of two people shouting in different languages.
Remember: Translators on the bridges of the U.

## cv-deeplab | conv/dilation
Idea: DeepLab keeps maps large and still sees far, by using filters with gaps in them: dilated (or atrous) convolutions.
Simple math: a 3 x 3 filter with dilation 2 covers a 5 x 5 area, still with only 9 weights. With dilation 6 it covers 13 x 13.
Why: shrinking loses detail, but without shrinking each filter sees too little. Gaps solve both.
ASPP: several gap sizes side by side, so small and large objects are both caught.
Version 3+: adds a small decoder for sharper edges.
Think of it like: a fishing net with wider meshes. It covers more water with the same amount of rope.
Remember: Filters with gaps see further for free.

## cv-mask-rcnn
Idea: Mask R-CNN is Faster R-CNN with one extra branch that draws a mask for each object it finds.
Three answers per region: the class, the box, and a small mask of 28 x 28 pixels, which is then enlarged to fit.
The important detail, RoIAlign: older versions rounded positions to whole cells and shifted the mask slightly. RoIAlign calculates the exact in-between values. For masks, this small change made a big difference.
Simple design: the mask branch does not decide the class. That job is already done.
Also works for: body points such as elbows and knees.
Think of it like: a detective who first puts a frame around each suspect and then traces the outline.
Remember: Faster R-CNN plus an outline, without rounding.

## cv-sam
Idea: The Segment Anything Model (Meta, 2023) cuts out whatever you point at, even things it was never told about.
How you ask: with a click, a box, or a rough mask.
How it is built: a heavy image encoder runs once. A tiny decoder then answers each click in about 50 milliseconds.
Unclear clicks: a click on a shirt could mean shirt or person. So it offers several masks.
Training data: 11 million images with over 1 billion masks, mostly made with the model's own help.
What it does not do: it does not tell you WHAT it cut out. SAM 2 also follows objects through video.
Think of it like: magic scissors. You point, they cut, but they do not know the name.
Remember: Point and it cuts, but it does not name.

## cv-medical-segmentation
Idea: Outline organs, tumours or cells in medical images, so they can be measured and treated.
What makes it special:
 - Few labelled images, because only experts can draw them.
 - The target is often tiny.
 - Scans are 3D.
 - Two experts do not always agree.
Better measure: the Dice score = 2 x overlap / (area A + area B).
Simple math: the model marks 100 pixels, the doctor 80, and 72 are shared. Dice = 144 / 180 = 0.8.
Why not accuracy: if a tumour fills 1% of the image, saying "nothing there" is 99% right and useless.
A strong standard tool: nnU-Net, which sets itself up for your dataset.
Think of it like: tracing a coin on a football field. Calling it all grass is nearly right, and misses the point.
Remember: Tiny targets, so use Dice, not accuracy.

## cv-contrastive-learning | contrastive/contrastive
Idea: Learn to see without labels, by learning which pictures belong together.
For images:
 1. Take one photo and make two versions: crop, recolour, blur.
 2. The network should give both nearly the same description.
 3. Descriptions of other photos should be different.
What it learns from this: what stays the same when light, colour and crop change. That is mostly the object itself.
How to test it: freeze the network, train one simple layer on top with labels, and measure.
Risk: two different photos may both show a dog, and are still pushed apart.
Think of it like: recognising the same person in two holiday snapshots among a hundred strangers.
Remember: Two views of one photo should match.

## cv-simclr
Idea: SimCLR (2020) showed that a very simple recipe is enough for contrastive learning, if you do it at large scale.
The recipe:
 1. Two random changes of each photo.
 2. A shared network.
 3. A small extra network on top (projection head), thrown away later.
 4. Matching pairs close, all others apart.
What they learned:
 - Cropping plus colour change is the best pair of changes.
 - Large batches help, up to 4,096 or more, because they give more wrong pairs.
Simple math: batch 4,096 gives 8,192 views, so 8,190 wrong partners for each.
Weak point: such batches need many GPUs or TPUs.
Think of it like: a memory game with 8,000 cards on the table. It makes you very good.
Remember: Simple recipe, strong changes, giant batches.

## cv-moco
Idea: MoCo gives you thousands of comparison images without a giant batch. It keeps a waiting line of descriptions from earlier batches.
Two parts:
 - A queue of, for example, 65,536 descriptions. New ones enter, the oldest leave.
 - A second network that changes only very slowly, so old and new descriptions still fit together.
Simple math: slow network = 0.999 x itself + 0.001 x the learning network.
Why slowly: if it changed quickly, the queue would contain descriptions in an old "language".
Result: works on normal machines with batches of 256.
Think of it like: a library of past visitors, kept by a librarian who changes habits very slowly.
Remember: A long queue and a slow twin replace big batches.

## cv-byol
Idea: BYOL learns without any wrong pairs. One network simply predicts what its slow twin says about another view of the same photo.
The puzzle: why not always give the same answer for everything? That would be a perfect score and useless. This is called collapse.
What prevents it:
 - The learning network has an extra prediction layer.
 - The twin receives no gradients. It is a slow average of the learner.
Good side: needs no giant batches, and it does not matter that other photos may show the same thing.
The name: Bootstrap Your Own Latent.
Think of it like: learning chess by guessing the next move of a slightly older, calmer version of yourself.
Remember: No wrong pairs, just predict your slow twin.

## cv-dino
Idea: DINO (Meta, 2021) trains a vision transformer without labels. A student must match a teacher, and the teacher is a slow average of the student.
How it works: the teacher sees large crops, the student also sees small ones. From a small piece, the student must guess the whole.
Against collapse: the teacher's output is centred and sharpened.
The surprise: nobody showed it outlines, yet its attention maps trace objects almost like a segmentation.
Also: simply comparing with the nearest neighbours already classifies well, without extra training.
Think of it like: recognising an elephant from a picture of its ear, because you must agree with someone who sees the whole animal.
Remember: See a piece, guess the whole. Outlines come free.

## cv-dinov2
Idea: DINOv2 (2023) gives ready-to-use image features. Freeze it, add one small layer, and you can often solve your task without fine-tuning.
What was new: scale and quality. 142 million carefully selected images, cleaned automatically, and up to about 1 billion weights.
It combines: matching the whole image (DINO) and filling in hidden patches (iBOT).
Good for: depth, segmentation, finding similar images, medical images. It knows about single patches, not only the whole picture.
Compared with CLIP: CLIP knows words. DINOv2 knows no words, but sees fine detail and geometry better.
Think of it like: a very good pair of glasses. They do not tell you what things are called, but everything is sharp.
Remember: Frozen, ready-made eyes. Sees detail, knows no words.

## cv-clip | contrastive/zero-shot
Idea: CLIP (OpenAI, 2021) learned from 400 million pictures with captions which text belongs to which picture.
How it works: one network for images, one for text. In each batch, the right pairs should be close, all others far apart.
Zero-shot: to classify, write "a photo of a cat" and "a photo of a dog", and choose the closer sentence. No training needed!
Result: as good as a ResNet-50 on ImageNet, without using a single one of its labels.
Weak points: counting, left and right, fine print, and prejudices from the internet.
Used in: image search and many image generators.
Think of it like: learning a language from a picture book with 400 million pages.
Remember: Pictures and captions in one space. Classify by words.

## cv-siglip
Idea: SigLIP trains like CLIP but asks a simpler question: does this picture go with this text, yes or no?
The difference: CLIP uses softmax and compares each picture with all texts in the batch. SigLIP uses a sigmoid and judges each pair by itself.
Simple math: a batch of 1,000 gives 1,000,000 yes-or-no questions, of which 1,000 are "yes".
Why that helps: no total over the whole batch is needed. So it saves memory and also works well with smaller batches.
Where you find it: as the "eye" in many open vision-language models, such as PaliGemma.
Think of it like: a bouncer who checks each ticket by itself, instead of comparing all the guests in the queue.
Remember: CLIP with a yes-or-no question for each pair.

## cv-openclip
Idea: OpenCLIP is the open rebuild of CLIP. OpenAI published the model but not its 400 million training pairs, so the community made its own.
Data: LAION, with up to 5 billion image-text pairs from the web.
What it gave us:
 - Free models in many sizes, some better than the original.
 - Training code anyone can check.
 - Research on how quality grows with data and size.
Well known: Stable Diffusion 2 used an OpenCLIP text encoder.
Be careful: web data contains harmful and private images. LAION-5B was taken offline in 2023 for that reason and later came back cleaned.
Think of it like: a secret recipe that the village cooks worked out and then wrote down for all.
Remember: CLIP rebuilt in the open, so anyone can check it.

## cv-visual-embeddings | multimodal/joint-embedding
Idea: A visual embedding is a list of numbers that describes an image. Similar images have similar lists.
How to get one: run the image through a pretrained network and take the output just before the last layer, for example 768 numbers.
What you can do:
 - Find similar products.
 - Find duplicates.
 - Group a photo collection.
 - Spot odd images.
Simple math: one million images x 768 numbers x 4 bytes is about 3 GB. That fits on a laptop.
Which network: CLIP for meaning and text search, DINOv2 for fine visual detail.
Think of it like: a fingerprint for pictures, except that similar pictures have similar fingerprints.
Remember: A picture becomes numbers. Alike means close.

## cv-action-recognition
Idea: Recognise what someone is DOING in a video: waving, falling, playing cricket.
Why one image is not enough: a photo of a half-open door does not say whether it is opening or closing.
Ways:
 - Two streams: one for pictures, one for movement (optical flow).
 - 3D convolutions over space and time.
 - Transformers over patches from many frames.
A common trap: the model sees a swimming pool and says "swimming", without looking at the movement. Test with cases where the background does not help.
Known dataset: Kinetics, with 400 to 700 kinds of action.
Think of it like: guessing a charade. You need the movement, not just the pose.
Remember: One frame shows a pose, several show an action.

## cv-temporal-modeling
Idea: Temporal modeling means understanding how things change from frame to frame, and in which order.
Simple math: 10 seconds at 30 frames per second are 300 images. Nobody processes them all, so you choose, for example, 8 or 16 spread over the clip.
Ways to connect frames:
 - Average them: cheap, but the order is lost.
 - Recurrent networks: read frame after frame.
 - Attention: every frame can look at every other.
The order test: play the video backwards. If the answer stays the same, the model ignores time. "Picking up" should become "putting down".
Think of it like: a flip book. Shuffle the pages, and the story is gone.
Remember: Shuffle the frames. If nothing changes, time is ignored.

## cv-3d-cnns
Idea: A 3D CNN slides its filter not only across the picture but also through time. So it sees movement directly.
The filter: 3 x 3 x 3, which means height, width and 3 frames.
Simple math: a 3 x 3 filter has 9 weights, a 3 x 3 x 3 filter has 27. Three times as many, and much more calculation.
Helpful tricks:
 - I3D: take a trained 2D network and "inflate" its filters into 3D.
 - R(2+1)D: first space, then time. Cheaper and easier to train.
Also for: CT and MRI scans, where the third direction is depth, not time.
Think of it like: cutting a loaf of bread in cubes instead of looking at single slices.
Remember: The filter also moves through time.

## cv-video-transformers
Idea: A video transformer cuts the video into small blocks of space and time and lets them look at each other.
The problem is the number: 8 frames with 196 patches are 1,568 pieces. Each looking at each gives about 2.5 million pairs.
Solutions:
 - Divided attention (TimeSformer): first the same place across time, then all places in one frame.
 - Tubelets (ViViT): one block covers several frames.
 - Windows (Video Swin): look only at the neighbourhood.
Simple math for divided: each piece looks at 8 + 196 = 204 others instead of 1,568.
Good side: connects moments far apart. Weak point: needs much data, so start from an image model.
Think of it like: first asking "what happened at this spot?", then "what is going on around it right now?"
Remember: Split attention into time and space to afford it.

## cv-videomae
Idea: VideoMAE learns from videos without labels: hide 90% of the video and rebuild it.
Why so much: neighbouring frames are nearly the same. If you hide only half, the network can copy from the frame next door and learns nothing.
Tube masking: the same places are hidden in ALL frames. So peeking at the neighbour does not work.
Simple math: of 1,568 pieces only about 157 go through the big encoder. So training is fast too.
Result: good even with only a few thousand videos.
Think of it like: guessing a film through a fence with a few thin gaps. You have to really understand what is going on.
Remember: Hide 90% in tubes, so copying is impossible.

## cv-medical-imaging
Idea: Networks help to read X-rays, CT, MRI, ultrasound and photos of skin or the eye.
Jobs:
 - Find: is there something suspicious?
 - Measure: how big is it, is it growing?
 - Sort: which patients should the doctor see first?
What goes wrong easily:
 - A model learned to recognise the HOSPITAL from marks on the X-ray instead of the illness.
 - Pictures of the same patient in both training and test. Always split by patient.
Two numbers: sensitivity (how many sick people are found) and specificity (how many healthy people are left in peace).
Think of it like: a second pair of eyes that never gets tired, but has never met a patient.
Good to know: real use needs approval and trials, not just a good score.
Remember: Split by patient, and test at another hospital.

## cv-radiology-ai
Idea: Radiology AI works alongside the radiologist. It points out suspicious places, sorts the queue and takes over measuring.
Where it is used today: bleeding in the brain, blood clots in the lung, breast cancer screening, broken bones.
Real evidence: in a large Swedish breast screening trial, AI support found at least as many cancers and cut the reading work by about 44%.
What is difficult:
 - Too many false alarms, and people stop listening.
 - Trusting it too much, and people stop looking.
 - New scanners can change the images and lower its quality.
Think of it like: a colleague who puts the urgent files on top of the pile. You still read them yourself.
Remember: Sorts and points. The doctor decides.

## cv-digital-pathology
Idea: Tissue slides are scanned at huge resolution, and networks look for cancer cells in them.
The size problem: one slide can be 100,000 x 100,000 pixels. That is 10 billion pixels, far too many for one network.
The solution: cut it into thousands of tiles, describe each one, and combine the descriptions.
Multiple instance learning: often only the whole slide has a label ("cancer"). The network finds out by itself which tiles matter.
Simple math: 100,000 / 256 is about 390 tiles per side, so around 150,000 tiles. Many are empty glass and can be thrown away.
Difficulty: every lab stains a bit differently, so colours vary.
Think of it like: searching a satellite photo of a whole city for one broken roof tile.
Remember: Billions of pixels, cut into tiles, one label.

## cv-ocr-systems | docproc/document-parsing
Idea: OCR (optical character recognition) turns pictures of text into text a computer can work with.
Two steps:
 1. Detect: where is text?
 2. Recognise: what does it say? Usually line by line.
CTC: a trick that lets the network read without being told where each letter sits. "hh-e-ll-l-oo" becomes "hello".
How to measure: character error rate. 2 wrong letters out of 100 is 2%.
Hard cases: handwriting, crooked photos, tables, mixed scripts such as Hindi and English on one page.
New: vision-language models read whole pages at once, but sometimes invent words. For amounts and names, always check.
Think of it like: a typist copying old letters. First find the line, then type it.
Remember: Find the text, then read it. Check the numbers.

## cv-face-recognition
Idea: The network turns a face into a list of numbers. Photos of the same person should be close together, others far away.
Two different tasks:
 - Verify: are you who you say you are? One comparison, like unlocking a phone.
 - Identify: who is this? A search among many, with much more risk of error.
Simple math: a false match rate of 1 in 10,000 sounds small. In a search through 1 million faces that means about 100 false hits.
How it is trained: with triplets or margin losses such as ArcFace.
Serious concerns:
 - Error rates differ between skin colours and genders.
 - Innocent people have been arrested.
 - Consent and law: in many places strict rules apply.
Think of it like: comparing two keys is easy. Searching for the owner of a key in a whole city is not.
Remember: Verifying is easy. Searching a crowd is risky.

## cv-industrial-vision
Idea: Cameras check products on the line: scratches, missing screws, wrong labels. All of them, all day long.
The data problem: there are thousands of good parts and hardly any broken ones, and new faults look different from all earlier ones.
The solution: anomaly detection. Learn only from good parts what "normal" looks like, and report everything that differs.
Light comes first: a good lamp and a fixed camera often help more than a better network.
Simple math: 10,000 parts a day with 1% false alarms means 100 good parts thrown out or checked by hand every day.
Think of it like: a cook who notices at once that something tastes off, without knowing what it is.
Remember: Learn what good looks like, report what differs.

## cv-autonomous-driving
Idea: A self-driving car must see everything around it: lanes, cars, people, traffic lights, and guess what they will do next.
Eyes:
 - Cameras: colour and signs, weak at night.
 - Lidar: exact distances, expensive.
 - Radar: speed, also in rain and fog, but coarse.
Bird's-eye view: modern systems combine all cameras into one map seen from above.
Simple math: at 100 km/h a car covers about 28 metres per second. A delay of 0.2 seconds costs over 5 metres.
The real problem: rare events. A person in a costume, a mattress on the road. You cannot collect them all.
Think of it like: a learner driver who has practised a million kilometres but has never seen a cow on the motorway.
Remember: The rare cases are the hard part.

## cv-remote-sensing
Idea: Analyse satellite and aerial images: fields, forests, floods, cities, ships.
What is different from normal photos:
 - More than three colours. Infrared shows how healthy plants are.
 - Everything is seen from above and has no "up".
 - Images are huge, and objects are tiny.
 - Clouds.
Simple math, plant health NDVI = (infrared - red) / (infrared + red). With 0.5 and 0.1: 0.4 / 0.6 = 0.67, a healthy field.
Uses: predicting harvests, finding illegal logging, helping after earthquakes.
Radar satellites: see at night and through clouds.
Be careful: a model trained on Europe may fail in India, because fields look different.
Think of it like: a doctor for the Earth, who checks its skin from 700 km away.
Remember: More than three colours, seen from above.

## cv-vlm | contrastive/vqa
Idea: A vision-language model looks at an image and answers in words. You can ask it questions.
The usual construction:
 1. An image encoder turns the picture into a few hundred "visual words".
 2. A small connector translates them into the language model's space.
 3. The language model reads picture and question together and writes the answer.
What it can do: describe, read charts, explain a photo, read receipts.
Weak points:
 - Invents objects that are not there.
 - Counting and exact positions.
 - May answer from experience without really looking.
How to test: ask about something that is NOT in the picture.
Think of it like: a clever friend on the phone to whom someone else describes the picture in 500 words.
Remember: Eyes plus connector plus language model. May invent.

## cv-frontier-vision
Idea: Large models such as GPT-4o and Gemini take images, text and sound in ONE system, instead of gluing separate tools together.
Why that matters: you can show a photo of your fridge and ask for a recipe, without training anything.
Good at: understanding documents, charts and scenes, and combining them with knowledge.
When a small special model is better:
 - Thousands of images per second.
 - Exact boxes or outlines.
 - Data must not leave the building.
 - Low cost per image.
Simple math: at 0.5 cents per image, one million images cost 5,000 dollars. Your own small model may cost a few dollars.
A good path: try the idea with a big model, then train a small one for daily use.
Think of it like: a general doctor who knows a lot about everything, and a specialist who does one thing all day.
Remember: Big model to explore, small model for the daily work.
