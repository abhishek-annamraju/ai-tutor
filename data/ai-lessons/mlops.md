## mlops-feature-stores
Idea: A feature store is a shared pantry for model inputs. Calculate a feature once, and every team and model can use it.
The problem it solves: "average purchase in 30 days" is calculated one way in training and another way in the live app. The model gets confused.
Two halves:
 - Offline: long history, for training.
 - Online: only the latest value, in milliseconds.
When you need one: several models share features, and some answer live. With one small model, a table is enough.
Think of it like: a restaurant's prep kitchen. Onions are chopped once, for all dishes.
Remember: Calculate once, same value in training and live.

## mlops-offline-features
Idea: Offline features are values from the past, in large tables, for training and for nightly calculations.
The most important rule: use only what was known AT THAT TIME. Otherwise the model peeks into the future.
Example: you predict for 1 March. A purchase on 5 March must not be counted. This is called point-in-time correct.
Simple math: 1 million customers x 365 days = 365 million rows. Speed per row does not matter, total amount does.
Where: data warehouse or files such as Parquet.
Think of it like: a diary. For a day in March you may only read up to that day.
Remember: Only what was known then. No peeking ahead.

## mlops-online-features
Idea: Online features are the newest values, ready in a few milliseconds, because someone is waiting for the answer.
Example: a card payment. In 100 ms must be known: how many payments in the last hour? Usual country?
Where: a fast store such as Redis or DynamoDB. One row per customer, only the latest value.
Simple math: 20 features fetched one by one at 5 ms = 100 ms. All in one go: 5 to 10 ms.
What if a value is missing? Decide beforehand on a replacement value, and train with it too.
Think of it like: spices next to the stove, not in the cellar.
Remember: Latest value, in milliseconds, with a fallback.

## mlops-feature-versioning
Idea: If you change how a feature is calculated, it gets a new number. The old one stays as long as a model needs it.
Example: avg_spend_v1 counts returns, avg_spend_v2 does not. Model A was trained on v1. If you secretly change it, A gets worse, and nobody knows why.
Rules:
 - Never change, always add.
 - Write down what is different.
 - Delete only when nobody uses it.
Simple math: average 100 becomes 90. For the model, all customers suddenly seem 10% poorer.
Think of it like: a recipe book. New version, new page, instead of writing over the old one.
Remember: New calculation, new name. Never change in secret.

## mlops-feature-monitoring
Idea: Watch the inputs of the model. If they break, the model goes wrong without any error message.
What to check daily:
 - Missing values: normally 1%, today 40%?
 - Range: an age of 200?
 - Distribution: average suddenly different?
 - Freshness: when was it last updated?
Typical case: an app update sends metres instead of kilometres. Everything runs, all predictions are wrong.
Simple math: 50 features x 4 checks = 200 checks. So automate them, and alarm only for the important ones.
Think of it like: a cook who smells the milk before putting it in the dough.
Remember: Missing, range, spread, freshness. Every day.

## mlops-feature-lineage
Idea: Lineage shows where a feature comes from and where it goes: which table, which calculation, which models.
Two questions it answers:
 - Backwards: this value looks odd. Where does it come from?
 - Forwards: I want to delete this column. Who will scream?
Example: payments table, then sum per day, then avg_spend_30d, then fraud model and credit model.
Also important for law: if a customer's data must be deleted, where is it everywhere?
Good: recorded automatically from the code, because drawings by hand are out of date after a month.
Think of it like: a family tree for data.
Remember: Where from, where to? Ask before you delete.

## mlops-feature-reuse
Idea: Before you build a feature, look whether it already exists. Saves work and prevents five versions of the same thing.
What is needed for it: a catalogue that can be searched, with a description, an owner, and who uses it.
Simple math: 3 days per feature, 100 features, 40% already exist: 120 days saved.
What prevents it:
 - Nobody finds them.
 - Nobody trusts them.
So: show quality and freshness beside each feature.
Limit: do not force everything. "Active customer" may mean something different in sales than in support.
Think of it like: a library instead of everyone buying the same book.
Remember: Search the catalogue before you build.

## mlops-feature-validation
Idea: Check features automatically before they go into training or to the model. Bad data is stopped at the door.
Rules look like this:
 - age: between 0 and 120
 - country: from a known list
 - amount: never empty
 - number of rows: between 90 and 110% of yesterday
What if a rule is broken? Serious: stop. Slight: warn and continue.
Tools: Great Expectations, Pandera, TFDV.
Begin with the rules that would have prevented your last three mishaps.
Think of it like: a bouncer with a guest list.
Remember: Written rules at the door. Bad data stays out.

## mlops-real-time-features
Idea: Features that are calculated from events that happened only just now. "5 login attempts in the last minute."
How: events flow through a stream (Kafka), and a program (Flink) counts along in windows.
Simple math, window of 60 s: events at 10, 30, 65 s. At second 70 only those from 10 onwards count: all 3. At second 75 only 2.
Difficulties:
 - Events arrive late or twice.
 - For training you need exactly the same calculation in the past.
Do you really need it? Fraud: yes. Film suggestions: every hour is often enough.
Think of it like: a live score, not tomorrow's newspaper.
Remember: Count as it happens, only if seconds matter.

## mlops-feature-serving
Idea: Deliver features to the model at the moment of the prediction: fast, complete and exactly as in training.
What happens: request with customer number, fetch features, put them in the right ORDER, give them to the model.
The worst error: training-serving skew. In training, missing values were 0, live they are -1. Nobody notices.
Protection: the same code for both, and compare live values with training values daily.
Simple math: budget 100 ms: features 20, model 30, network 30. 20 remain in reserve.
Think of it like: a waiter who brings exactly what was ordered, not something similar.
Remember: Same code for training and live, or silent errors.

## mlops-experiment-tracking
Idea: Write down every trial automatically: what was set, which data, what came out. Otherwise nobody knows after 50 trials which was the best.
What is recorded:
 - Settings.
 - Version of code and data.
 - Results and curves.
 - The finished model.
Bad: model_final_v2_really_final.pkl.
Simple math: 3 settings with 4 values each = 64 trials. Nobody remembers that.
Tools: MLflow, Weights & Biases. Often 3 lines of code are enough.
Think of it like: a chemist's lab notebook. Without it, a discovery cannot be repeated.
Remember: Log settings, data, code, results. Every run.

## mlops-hyperparameter-tracking
Idea: Record which settings lead to which result, and so find out what really matters.
Settings (hyperparameters) are chosen BEFORE training: learning rate, depth, batch size. Weights, on the other hand, are learned.
What often comes out: 1 or 2 settings matter a lot, the rest hardly at all.
How to search: random usually beats a grid. With 9 tries, a 3 x 3 grid tests only 3 learning rates, random tests 9.
Even smarter: Bayesian search (Optuna) learns from earlier tries.
Watch out: after 500 tries, the best result is also partly luck.
Think of it like: tuning a radio. One knob matters, the others hardly.
Remember: Random beats grid. Few settings really matter.

## mlops-model-registry
Idea: The registry is the official list of all models: which version is live, where does it come from, who approved it?
For each version:
 - The file itself.
 - Data, code and test results.
 - Status: trial, testing, live, retired.
The program asks: "Give me the live fraud model." So you can change the model without touching the program.
Simple example: version 7 live, 8 is being tested, 6 stays ready in case 7 makes trouble.
Without it: models lie on laptops, and if someone leaves, the knowledge goes too.
Think of it like: a land register. There it says what belongs to whom, and since when.
Remember: One official list: which version is live, and why.

## mlops-model-comparison
Idea: Is the new model really better than the old one? Compare fairly and not only by one number.
Fair means: same test data, same way of measuring, same point in time.
Look at:
 - Main measure and its uncertainty.
 - Single groups.
 - Speed and cost.
 - Cases on which they disagree. Read 50 of those.
Simple math: 1,000 test cases, 91.0% against 91.8%. Uncertainty is about +/- 1.8 points. So no proof.
And: if the new one is only slightly better but twice as complicated, keep the old one.
Think of it like: two runners. Same track, same day, and not just one race.
Remember: Same test, all groups, and is the gap real?

## mlops-reproducibility
Idea: Whoever repeats your trial should get the same result. Even you, half a year later.
What must be fixed:
 - Code (Git number).
 - Data (version).
 - Environment (library versions, Docker).
 - Settings.
 - Random number (seed).
Even so, small differences can remain, because GPUs add up in different order. So aim for "nearly the same".
Simple test: a colleague follows your instructions on a fresh computer. Does it work?
Where it usually fails: the data was changed in the meantime.
Think of it like: a recipe with grams and minutes, not "a bit of flour".
Remember: Pin code, data, environment, settings, seed.

## mlops-experiment-metadata
Idea: Metadata is information ABOUT the trial: who, when, why, on which machine. It helps to find and understand it later.
Particularly valuable and often missing: the reason. "Idea: fewer trees, because it is memorising."
Useful fields:
 - Question and expectation.
 - Person, date, project.
 - Duration, computer, cost.
 - Result in one sentence: "No gain, discard."
Write down failures too. Otherwise someone tries the same thing again next year.
Simple math: 300 trials, 20 minutes saved on every tenth = 10 hours.
Think of it like: the writing on the back of a photo.
Remember: Write WHY, and note the failures too.

## mlops-a-b-experimentation
Idea: A better test score does not guarantee better business. So let real users decide: half get model A, half B.
Example: model B predicts clicks better, but people buy less, because it recommends clickbait.
Steps:
 1. Set the goal: purchases per person.
 2. Work out how many people you need.
 3. Split by chance, each person always in the same group.
 4. Wait until the end, at least one full week.
Peeking is dangerous: if you look daily and stop at the first success, you are often fooled by chance.
Think of it like: a new medicine. The lab is good, the trial with people decides.
Remember: Offline better is not yet better for people.

## mlops-model-benchmarking
Idea: Measure models under the same conditions: quality, speed, memory, cost. Then you choose with numbers and not by feeling.
Always include a simple baseline: always the most common answer, or logistic regression. If your network is not clearly better, leave it.
Simple example:
 - Logistic regression: 86%, 1 ms
 - Gradient boosting: 90%, 5 ms
 - Neural network: 90.5%, 60 ms
Often the middle one wins.
Measure fairly: same machine, warm up first, realistic amounts.
For tables, tree models such as XGBoost are very often hard to beat.
Think of it like: a comparison test for washing machines: clean, but also power, noise and price.
Remember: Always include a simple baseline.

## mlops-model-selection | evaluation/k-fold-cross-validation
Idea: Choose the model that will work best on NEW data and fits your limits, not the one with the highest training score.
How:
 1. Limits first: maximum 50 ms, must be explainable.
 2. Compare the rest with cross-validation.
 3. If nearly equal: take the simpler one.
 4. Only then look at the test data, once.
Rule of thumb: of all models within one standard error of the best, take the simplest.
Simple math: 5 folds: 88, 90, 89, 91, 87 = 89 on average, spread about 1.6. A model with 89.5 is not clearly better.
Think of it like: choosing a flat. First budget and location, then beauty.
Remember: Limits first, then simplest among the best.

## mlops-research-to-production-workflow
Idea: The way from notebook to a running product. Most models get lost exactly there.
Steps:
 1. Clean the notebook: functions instead of cells.
 2. Add tests.
 3. Training as an automatic pipeline.
 4. Package the model and offer it as a service.
 5. Let it run along secretly, then for a few users, then for all.
 6. Watch.
Why it gets stuck: researcher and developer talk only at the end. Better: the later developer is there from the first week.
Simple math: 2 weeks for the model, 8 weeks for everything around it. Plan for that.
Think of it like: a good dish at home, and the same dish 500 times a day in a canteen.
Remember: The model is the small part. Plan for the rest.

## mlops-training-orchestration
Idea: A conductor makes sure the steps of a training run in the right order, and tries again if something fails.
Steps as a graph (DAG): load data, check, build features, train, test, register. Arrows say what waits for what.
What the conductor does:
 - Start steps when their predecessors are finished.
 - Independent ones at the same time.
 - Repeat after errors, only from the broken step.
 - Show and report.
Simple math: step 5 of 6 fails after 4 hours. With saved interim results: 30 minutes again instead of 4 hours.
Think of it like: a building site plan. The roof comes after the walls, but electrician and plumber can work at the same time.
Remember: Steps, arrows, retries. Resume from where it broke.

## mlops-distributed-training
Idea: From an operations point of view: several machines train together, and your job is to keep that reliable and affordable.
What needs care:
 - All must be there at the same time. 7 of 8 is useless and expensive.
 - One fails? Save regularly and continue.
 - Is the network fast enough?
 - Is data loading fast enough?
Simple math: 8 GPUs, 80% efficient = 6.4 times faster. 10 hours become 1.6. But it costs 8 x 1.6 = 12.8 GPU hours instead of 10.
First question: is it really necessary? One modern GPU is enough for most models.
Think of it like: a rowing eight. Fast, but only if nobody misses a stroke.
Remember: Faster, not cheaper. Save often, all at once.

## mlops-batch-training
Idea: Train the model anew from time to time with a whole pile of data, for example every night or every month.
Good sides:
 - Simple and repeatable.
 - You can test in peace before it goes live.
 - Errors in the data show up in time.
Weak side: between two trainings it knows nothing new.
How often? Find out: how much worse does a model get after 1, 2, 4 weeks? If it is still good after 4, monthly is enough.
Simple math: 2% loss per month costs 10,000 dollars. A training costs 50. So train more often.
Think of it like: baking bread in the morning. Not warm every minute, but reliable.
Remember: Train on a schedule, test, then replace.

## mlops-incremental-training
Idea: Go on training from the old model with only the new data, instead of starting from the beginning.
Simple math: 3 years of data: 10 hours. Only the last week: 10 minutes.
Dangers:
 - It forgets old things: Christmas was 11 months ago.
 - Small errors pile up.
 - The result depends on the order.
Good practice:
 - Mix in a sample of old data.
 - Train completely anew every few months.
 - Always test against the same fixed test.
Not every method can do it: neural networks yes, a single classic decision tree hardly.
Think of it like: adding a chapter to a book instead of rewriting it. At some point it needs a new edition.
Remember: Fast updates, mix in old data, restart sometimes.

## mlops-online-learning
Idea: The model learns from every single event, immediately. It changes all the time.
Where useful: advertising, prices, news suggestions. What was right this morning may be wrong by noon.
How: one event comes, predict, see the result, adjust the weights a little.
Dangers:
 - Poisoning: bots click on purpose, and the model believes them.
 - A faulty hour spoils it.
 - Hard to repeat.
Protection: small steps, limits, a fixed comparison model beside it, and hourly backups.
Honest question: is every hour or every day not enough? Usually it is.
Think of it like: surfing. You adjust every second, and a moment of carelessness is enough.
Remember: Learns from every event, including the bad ones.

## mlops-automated-retraining
Idea: The model is renewed by itself, when a date comes or when it gets worse. But it only goes live if it passes the test.
Triggers:
 - Calendar: every Sunday.
 - Quality below a limit.
 - Data has changed strongly.
 - Enough new data.
Safety rules:
 - Check data first.
 - New model must beat the old one.
 - If not: keep the old one and report.
Example: a broken sensor delivered zeros for a week. Without checking, the system would have learned from that.
Simple math: 52 trainings a year, 4 rejected. These 4 show that the protection works.
Think of it like: automatic watering with a rain sensor.
Remember: Retrain by itself, replace only if better.

## mlops-pipeline-scheduling
Idea: Decide WHEN something runs: by the clock, by event or on request.
Kinds:
 - Clock: "0 3 * * *" means every day at 3.
 - Event: new file has arrived.
 - Dependency: when the other pipeline is done.
Traps:
 - 3 o'clock in which time zone? Use UTC.
 - Yesterday's run is not finished yet, and today's begins.
 - Everything starts at midnight, and the computer breaks down.
Catching up (backfill): if it failed for 3 days, each day must be run again with ITS data, not today's.
Think of it like: a bus timetable with connections. Leaving on time is no use if the train was late.
Remember: Clock, event, or dependency. Use UTC, allow catch-up.

## mlops-resource-management
Idea: Give each job as much computing power as it needs, and not more. GPUs are expensive and usually scarce.
Steps:
 - Measure what a job really uses.
 - Set a request (reserved) and a limit.
 - Priorities: live before trial.
 - Switch off what is idle.
Simple math: a GPU for 3 dollars an hour, forgotten over a weekend (60 h): 180 dollars. With 20 people once a month: 3,600.
Automatic: if a notebook has been idle for 2 hours, shut it down.
Cheaper: spot machines, often 60 to 90% less, but they can be taken away at any time. So save regularly.
Think of it like: light in the hallway with a motion sensor.
Remember: Measure, limit, switch off the idle.

## mlops-training-optimization
Idea: Make training faster and cheaper. First find the brake, then change something.
Where it is often stuck:
 - GPU under 50%: data comes too slowly. More loading workers, better file format.
 - GPU at 100%: 16-bit numbers, compile, larger batch.
 - Memory full: smaller batch with accumulation.
Simple math: loading 200 ms, calculating 100 ms per step. A GPU twice as fast: 250 instead of 300 ms. Loading in parallel: 100 ms.
And think: do you need all the data? Often 30% gives nearly the same result for trials.
Stop early: recognise hopeless trials after 10%.
Think of it like: a traffic jam. A faster car does not help.
Remember: Find the brake first. It's often data loading.

## mlops-training-infrastructure
Idea: Everything training needs around it: computers, storage, network, libraries, access. Good if nobody has to think about it.
Building blocks:
 - GPUs, own or rented.
 - Fast storage near the computer.
 - Ready-made environments (containers).
 - Conductor and lab notebook.
 - Access and costs per team.
Rent or buy: a card for 30,000 dollars against 3 dollars an hour: pays off after 10,000 hours, so over a year non-stop. Plus electricity and care.
Good test: how long does a new person need until the first training? A day is good, two weeks is bad.
Think of it like: a well-equipped workshop. The work begins at once, without looking for the drill.
Remember: From new laptop to first run in a day.

## mlops-model-packaging
Idea: Put the model in a box together with everything it needs, so that it runs the same everywhere.
What belongs in it:
 - The weights.
 - Code for preparing the inputs. Forgotten most often!
 - Exact library versions.
 - Description of inputs and outputs.
 - An example for testing.
Formats: ONNX (works across languages), MLflow, Docker image.
Typical error: it runs on your laptop with version 1.2, on the server with 1.4, and the numbers differ.
Be careful with pickle: loading strange files can run code.
Think of it like: furniture with screws, tool and instructions in the box.
Remember: Weights plus preprocessing plus exact versions.

## mlops-model-serving
Idea: Offer the model as a service: a program asks, the model answers. Like a website, but for predictions.
Ways:
 - Own small service (FastAPI): simple, good to begin with.
 - Special server (TorchServe, Triton, KServe): fast, more features.
 - Directly in the app or on the device.
 - Ready in the cloud.
Load the model ONCE at the start, not with every request.
Simple math: 50 ms per answer: one process manages 20 per second. For 100 per second: at least 5, better 7.
It also needs: health check, time limits, records, several copies.
Think of it like: a food stall. Cooking well is not enough, the queue has to move.
Remember: Load once, answer fast, run several copies.

## mlops-batch-inference
Idea: Predict for very many cases at once and save the results, for example every night for all customers.
When: if nobody is waiting. Who will cancel next month? What goes in the newsletter?
Good sides:
 - Cheap: the GPU is well used, and it can run at night.
 - Simple: if something fails, just repeat.
Weak side: the result is hours old, and new customers are missing.
Simple math: 1 million customers, 1,000 per second: 17 minutes. Live, the service would have to stand ready all day.
Save with date and model version.
Think of it like: a baker who bakes at night, so that the shelf is full in the morning.
Remember: Nobody waiting? Predict in bulk at night.

## mlops-real-time-inference
Idea: The answer must come immediately, because someone or something is waiting: a payment, a search, a car.
The time budget: 100 ms in total. Network 20, features 20, model 40, 20 in reserve.
How to keep it:
 - Smaller model, fewer bits.
 - Keep features ready.
 - Warm machines. A cold start can take many seconds.
 - Plan B if time runs out: simple rule instead of the model.
Look at p99, not at the average: 1 in 100 waits longer.
Mixed form: calculate most at night, and only adjust live.
Think of it like: an emergency doctor. A good answer now beats a perfect one in an hour.
Remember: Set a time budget, and have a plan B.

## mlops-online-prediction-services
Idea: A complete service around the model that answers requests from outside, day and night.
What happens with each request:
 1. Check login.
 2. Check input: is everything there?
 3. Fetch features.
 4. Calculate.
 5. Turn into a clear answer: "risk 0.82, reasons: new device, high amount".
 6. Record.
Good error messages: "amount is missing" instead of "500".
Keep the interface stable: change it only with a new version (/v2), because others depend on it.
Simple math: 99.9% available = 43 minutes of failure a month.
Think of it like: a bank counter. Behind it is a lot of machinery, in front a friendly, clear answer.
Remember: Check, fetch, predict, explain, record.

## mlops-canary-deployment
Idea: The new model first gets only a small share of the real traffic. If it goes well, it gets more.
For ML watch two things:
 - Technology: errors, waiting time. Visible in minutes.
 - Predictions: does it say "fraud" twice as often as the old one? Visible in hours.
 - Real success: visible perhaps only after weeks.
Simple math: old: 2% flagged. New: 3.5%. Better or broken? Look at 50 cases before going from 5% to 25%.
Automatic back: errors above 1%, or the share of predictions is far off.
Think of it like: putting one foot in the water before you jump.
Remember: Small share first. Compare predictions, not just errors.

## mlops-blue-green-deployment
Idea: Old and new model each have their own complete environment. A switch decides who gets the traffic.
For models in particular:
 - Load and warm up green, because large models need minutes.
 - Send the same 1,000 test requests to both. Do they give sensible answers?
 - Switch over.
 - Keep blue for a day.
Be careful with features: if the new model needs new features, they must already be there BEFORE switching, and the old ones must still be there for the way back.
Price: double computers for a short time.
Think of it like: a second bridge beside the old one. Only when it holds does the traffic move over.
Remember: Two environments, features for both, one switch.

## mlops-shadow-deployment
Idea: The new model calculates along with real requests, but its answers only go into a log. Without any risk.
What you find out:
 - Are the live features the same as in training?
 - Does it manage the load?
 - Where does it disagree with the old one?
Simple math: 1 million requests, 3% different = 30,000 cases. Look at 100 by hand: who was right?
What you do NOT find out: how people react. If the shadow would recommend something else, nobody sees it. For that you need an A/B test.
Price: double computing time.
Think of it like: an apprentice who writes their own diagnosis next to the doctor's, and compares afterwards.
Remember: Runs along silently. Shows errors, not user reactions.

## mlops-model-rollback
Idea: Return to the previous model within minutes if the new one makes trouble.
What must be ready:
 - Old model in the registry, loaded or quickly loadable.
 - Its features are still being calculated.
 - Clear limits for when.
 - Tested. An untested way back is only a hope.
Afterwards: what about the predictions the bad model already made? Wrong credit decisions must be looked at again.
Simple math: 40,000 predictions in 2 hours, 5% wrong: 2,000 cases to check.
When it does not help: if the DATA is broken, the old model goes wrong too.
Think of it like: a save point in a game. Only useful if you saved.
Remember: Model and its features ready. Then fix past errors.

## mlops-deployment-automation
Idea: From "model is ready" to "model is live" without handwork. Same steps, every time, recorded.
Steps:
 1. New version in the registry.
 2. Tests: quality, speed, fairness.
 3. Build the package.
 4. Test environment.
 5. Shadow or 5% live.
 6. Widen or go back.
Who agrees: with low risk, nobody. With credit or medicine, a person with a name.
Simple math: by hand 1 day and 1 error in 10. Automatically 1 hour and the same every time. With 30 models, that decides everything.
Think of it like: a car wash. Every car goes through the same programme.
Remember: Same steps every time, a human gate for high risk.

## mlops-model-monitoring
Idea: After the start, the work begins. Watch whether the model still does what it should, because the world changes.
Four levels:
 1. Technology: is it running, is it fast?
 2. Data: do inputs look as before?
 3. Predictions: is the distribution normal?
 4. Success: was it right? Often known only later.
Why levels 2 and 3: with credit, you only know after a year whether someone repaid. You cannot wait that long.
Simple start: 5 numbers on one page, looked at every day.
Think of it like: regular check-ups at the doctor. You feel healthy, and look anyway.
Remember: Technology, inputs, predictions, results. Watch all four.

## mlops-data-drift-detection
Idea: The inputs look different from those in training. The model then works in a world it does not know.
Example: trained on customers aged 30 to 50. Now many students come.
How to notice: compare distributions.
 - PSI: below 0.1 quiet, 0.1 to 0.25 watch, above 0.25 act. (rule of thumb)
 - Statistical tests (KS).
Simple math for PSI, one group: 20% before, 30% now: (0.3 - 0.2) x ln(0.3 / 0.2) = 0.04. Add up over all groups.
Traps: with millions of rows, every test finds "significant" but harmless differences. And drift does not always mean it gets worse.
Think of it like: a shoe shop that suddenly gets only children as customers.
Remember: Inputs changed. Check whether it hurts.

## mlops-concept-drift-detection
Idea: The CONNECTION between input and answer has changed. The same inputs now mean something else.
Example: before 2020, "buys 50 masks" meant a builder. In 2020, it meant everyone.
Difference:
 - Data drift: different customers.
 - Concept drift: same customers, different behaviour.
Kinds: sudden (new law), slow (taste), returning (Christmas).
How to notice: only with true results. Error rate over time. If it rises although the inputs look the same, it is concept drift.
What helps: train with new data. Old data can even harm.
Think of it like: slang. The word "sick" is the same, the meaning has turned around.
Remember: Same inputs, new meaning. Needs fresh labels.

## mlops-prediction-drift
Idea: The model's answers are distributed differently from before. You see it at once, without knowing the truth.
Example: normally 5% of applications are rejected. Since Monday 11%.
Possible reasons:
 - The world really changed.
 - A feature is broken. Most common.
 - A new model version.
Simple test: 10,000 cases, expected 5% = 500, normal fluctuation about +/- 45. 1,100 is far outside.
First look at the inputs: which feature changed on Monday?
Cheap and fast: with just this one number per day you catch many breakdowns.
Think of it like: a thermostat. If it suddenly always says 35 degrees, either it is hot or it is broken.
Remember: Answers shift? First suspect a broken input.

## mlops-model-performance-monitoring | evaluation/f1-score
Idea: Compare predictions with what really happened. That is the only true proof of quality.
The problem: the truth comes late. Click: seconds. Return: weeks. Credit: years.
Ways to deal with it:
 - Save every prediction with a number, and add the truth later.
 - Use an early sign: first missed payment after 30 days.
 - Let people check a sample of 200 a week.
Simple math: 1,000 warnings, 700 right: precision 70%. Last month 82%. Something has changed.
A trap: rejected applicants never show whether they would have repaid.
Look at groups separately.
Think of it like: a weather service that checks every evening whether it was right in the morning.
Remember: Save predictions, add the truth later, compare.

## mlops-model-decay-detection
Idea: Almost every model gets worse over time, even if nobody touches it. Find out how fast.
How to estimate it BEFORE the start: train with data up to January, and test on February, March, April and so on.
Simple math: 90, 89, 87, 84%. If 86% is your limit, you need new training after about 3 months.
How fast depends on the field: fraud weeks, prices days, recognising cats years.
In operation: quality over time as a curve with a limit, and a comparison with a freshly trained model. If the gap is large, it is worth changing.
Think of it like: milk. It has a best-before date, and you can find out how long.
Remember: Test on later months to learn its shelf life.

## mlops-data-quality-monitoring
Idea: Most model problems are data problems. So check the data continuously, before it does damage.
Six questions:
 - Complete? Is anything missing?
 - Correct? Age 200?
 - Consistent? Same customer, two birthdays?
 - Current? From today or last week?
 - Unique? Counted twice?
 - Right form? Date as text?
Where to check: as early as possible, right at the source.
Simple math: 1 error found at the door costs 1 minute, in training 1 day, with the customer 1 month.
Write down an agreement with those who supply the data (data contract).
Think of it like: goods entrance in a restaurant. Rotten fish goes straight back.
Remember: Check at the source, where mistakes are cheap.

## mlops-anomaly-detection
Idea: Find what does not fit the normal picture: a strange payment, a hot machine, a sudden drop in sales.
Simple first: how many standard deviations from the mean? Above 3 is suspicious.
Simple math: mean 100, spread 10. 145 is (145 - 100) / 10 = 4.5. Alarm.
But pay attention to time: 50 orders at 3 in the morning are odd, at noon normal. So compare with the same weekday and hour.
More capable: Isolation Forest, autoencoders.
Main problem: false alarms. If only 1 in 1,000 is real, even a good detector mostly reports harmless things.
Think of it like: a dog that knows the postman and only barks at strangers.
Remember: Compare with the same hour last week. Mind false alarms.

## mlops-sla-monitoring
Idea: Measure whether the service keeps what it promised: availability, speed, freshness.
For ML there is more to promise:
 - 99.9% available.
 - 95% of answers under 100 ms.
 - Predictions no older than 24 hours.
 - Model no older than 30 days.
Error budget: 99.9% allows 43 minutes a month. 30 used on the 10th? Then no risky changes.
Measure from the USER'S view, not only on the server. The server says 20 ms, the user waits 400.
Think of it like: a parcel service with "delivered within 2 days". Count from the order, not from leaving the warehouse.
Remember: Measure from the user's side, and watch the error budget.

## mlops-alerting-systems
Idea: An alarm must mean: someone has to do something NOW. Everything else belongs on a page or in an email.
Good alarms say:
 - What is wrong?
 - How bad?
 - What to do first? (link to instructions)
The greatest enemy: too many alarms. If 50 come a day, nobody reads the 51st, the important one.
Levels: red wakes someone, yellow waits until the morning, green only goes on the page.
Simple math: 30 alarms a week, 3 were important. So delete or soften 27.
For models: do not alarm at every drift, but only if it can do damage.
Think of it like: a smoke detector. If it goes off at every toast, someone takes out the battery.
Remember: Alarm only if someone must act now.

## mlops-continuous-integration
Idea: Every change is tested automatically at once. So errors are found in minutes instead of weeks.
For normal software: does the code work? For ML additionally:
 - Is the data in order?
 - Does a mini training with 100 rows run through?
 - Does the model give sensible answers to known examples?
Not the whole training with every change, because that would take hours.
Simple math: 10 minutes of tests x 20 changes a day = a bit over 3 computer hours. An error found in production costs days.
Tool: GitHub Actions, GitLab CI, Jenkins.
Think of it like: tasting while cooking, not only when serving.
Remember: Test every change: code, data, tiny training.

## mlops-continuous-delivery
Idea: What has passed the tests can go live at any time, at the press of a button or by itself.
With ML there are two things to deliver:
 - The service with the model.
 - The PIPELINE that builds the model.
Two words: "delivery" means a person presses the button. "Deployment" means it goes by itself.
Why often and small: 1 change a day is easy to understand. 30 at once: who was it?
Needs: same environment everywhere, way back, good tests.
Think of it like: a sushi belt. Small plates, continuously, instead of one huge buffet once a month.
Remember: Always ready to ship, small and often.

## mlops-continuous-training
Idea: The third "continuous", which only exists with ML: the model trains itself again when it is needed.
Flow: trigger, check data, train, compare with the live model, register, roll out carefully.
What makes it different from normal software: nobody changed a line of code, and yet something new goes live, because the DATA is new.
So: save for each model with which data it was made.
Simple math: 12 models, by hand 2 days a month each = 24 days. Automatic: 1 day for checking.
Google calls this level 1 of MLOps maturity. Level 2 is when the pipeline itself is also tested and delivered automatically.
Think of it like: a self-renewing subscription, with a check before each renewal.
Remember: New data, new model, with no code change.

## mlops-continuous-evaluation
Idea: Keep evaluating the live model all the time, not only once before the start.
How:
 - Every day a sample of real cases with the true result.
 - Always the same fixed test set as well.
Why both: if the sample gets worse but the fixed test does not, the WORLD has changed. If both get worse, something is broken.
Keep the sample alive: add new kinds of cases, but keep the old test for comparison.
Simple math: 200 cases a week, 88% right, uncertainty about +/- 4.5 points. So react to a trend over several weeks, not to one bad one.
Think of it like: checking your weight every week. One day says nothing, the curve does.
Remember: Fixed test plus fresh sample. Compare the two.

## mlops-ml-testing
Idea: Testing ML is more than testing code. Data and the model itself also need tests.
Three layers:
 - Data: ranges, missing values, no future in training.
 - Code: do the calculations do the right thing?
 - Model: does it behave sensibly?
Model tests that are easy to write:
 - Changing the name must not change the credit score.
 - More income must not make it worse.
 - Simple cases must always be right.
Simple math: 95% overall, but 3 of 10 "obviously easy" cases wrong: do not deliver.
Think of it like: testing a car: the parts, the assembly and a drive.
Remember: Test data, code and behaviour.

## mlops-unit-testing-for-ml
Idea: Test small parts one by one, fast and without a real model: one function, one rule.
Example: normalise([2, 4, 6]) must give mean 0. What happens with [5, 5, 5]? Division by zero! Such edge cases are found by tests.
Good candidates:
 - Feature calculations.
 - Empty lists, missing values, umlauts.
 - Shape: in 32 x 10, out 32 x 1.
 - Can the model memorise 5 examples? If not, something is wrong in the code.
Do not test "accuracy is exactly 0.8731", because that wobbles.
All together under a minute, so that everyone runs them.
Think of it like: checking each screw before building the cupboard.
Remember: Small, fast, edge cases. Can it memorise 5 rows?

## mlops-integration-testing-for-ml
Idea: Do the parts work TOGETHER? Each one can be fine, and the whole still fails.
Example: the feature part delivers the columns [age, income], the model expects [income, age]. Both tests are green, and the result is nonsense.
How: a small, complete run: 100 rows, 1 round of training, save, load, ask over the service.
What to check:
 - Same answer before saving and after loading?
 - Same features in training and live, for the same customer?
 - What happens if the feature store does not answer?
Simple math: 5 to 10 minutes per run, so before every merge, not with every key press.
Think of it like: a dress rehearsal. Everyone knows their lines, but do the entrances fit?
Remember: Run the whole path small. Same answer after reload?

## mlops-model-validation-gates
Idea: Gates that a model only passes if it meets fixed conditions. Decided in advance, not by mood.
Typical gates:
 1. Better than the live model, or at least as good.
 2. No group worse than 5 points below the average.
 3. Answer under 50 ms.
 4. No secret in the data.
 5. With high risk: a person signs.
Why in advance: whoever is under pressure finds a reason why 0.84 is "practically 0.85".
Simple math: new model 91%, but 78% for people over 60. Gate 2 stops it, although it is better on average.
Exceptions: possible, but in writing and with a name.
Think of it like: airport security. The rule applies even if you are in a hurry.
Remember: Set the bar before you see the score.

## mlops-pipeline-automation
Idea: Turn handwork into a chain of automatic steps that always runs the same way.
In what order: first what you do often, what is boring, and where mistakes happen.
Signs that it is time: "Only Meera knows how that works."
Simple math: 2 hours by hand every week = 100 hours a year. Automating takes 20. Pays off after 10 weeks.
Good steps:
 - Do one thing.
 - Can be repeated without damage.
 - Report clearly when something is wrong.
Do not automate: what you do once a year, and what you have not understood yet.
Think of it like: a dishwasher. Worth it for every day, not for one cup.
Remember: Automate the frequent, boring and error-prone first.

## mlops-infrastructure-as-code
Idea: Describe computers, networks and rights in text files instead of clicking them together. Then you can repeat, check and undo it.
Example: gpu_count = 4. Changed to 8, looked at by a colleague, applied.
Good sides:
 - Test and live environment are really the same.
 - You see who changed what, and when.
 - Rebuilt in an hour after a breakdown.
Tools: Terraform, Pulumi, CloudFormation.
Rules: nobody clicks by hand any more, otherwise file and reality differ (drift). And never put passwords in the files.
Always look at the plan first: "3 to add, 1 to destroy". What exactly is being destroyed?
Think of it like: a building plan instead of "a bit further to the left".
Remember: Written, reviewed, repeatable. Read the plan first.

## mlops-mlflow
Idea: MLflow is the most widely used open toolbox for the life of a model.
Four drawers:
 - Tracking: lab notebook for trials.
 - Models: one format for models from all libraries.
 - Registry: which version is live?
 - Projects: repeatable runs.
To start: mlflow.autolog(), then train. After that open "mlflow ui".
Good: free, runs on a laptop, works with everything. Less: it does not start the training itself and does not watch live models much.
For several people: a shared server with a database.
Think of it like: a multi-compartment folder for everything about a model.
Remember: Track, package, register. Start with autolog().

## mlops-kubeflow
Idea: Kubeflow brings the whole ML work onto Kubernetes: notebooks, pipelines, training, serving.
What you get: each step runs in its own container, on as many computers as needed.
Good for: large teams that already have Kubernetes and people who know it well.
Price: complicated. Installing and looking after it needs real experts.
Simple question: who repairs it at night? If nobody, take a ready-made cloud service.
You can also use only parts, for example just the pipelines or the trainer.
Simple math: 1 to 2 people only for running it. Pays off with 30 data scientists, not with 3.
Think of it like: an industrial kitchen. Wonderful for 1,000 guests, too much for a family.
Remember: Powerful on Kubernetes, but needs its own crew.

## mlops-airflow
Idea: Airflow is the well-known conductor for data jobs. You describe steps in Python, and it runs them on time.
The heart is the DAG: steps with arrows, never in a circle. load >> clean >> train
What it can do: schedule, retries, catching up, clear overview, hundreds of ready connections.
What it is NOT: it does not calculate itself. It tells others to do it. Large data must not flow through Airflow.
Less good: for very short, constant events, and testing on your own computer is a bit laborious.
Airflow 3 (2025) brought, among other things, versions of DAGs and a new interface.
Think of it like: a stage manager with a list, who tells everyone when to go on.
Remember: Tells others when to run. Does not do the work.

## mlops-prefect
Idea: Prefect is a more modern conductor: you put a mark above normal Python functions, and a workflow is ready.
Example: @task above a function, @flow above the whole. Runs at once on the laptop.
Difference from Airflow: the path may be decided while running. Loops and if-conditions work as in normal Python.
Good: small teams, quick start, easy to test.
Less: fewer ready connections and a smaller community than Airflow.
How to choose: does your company already have Airflow? Stay with it. Are you starting new and want little effort? Try Prefect or Dagster.
Think of it like: a smart watch that reminds you, instead of a whole office for planning.
Remember: Plain Python with two marks. Easy to start.

## mlops-feast
Idea: Feast is an open feature store. It connects the storage you already have, instead of bringing its own.
How it works:
 - You describe features in Python files.
 - For training: get_historical_features gives correct values for that time.
 - "materialize" copies the newest values into the fast store.
 - Live: get_online_features in milliseconds.
What it does NOT do: calculate complicated features. You do this with SQL or Spark before.
Good: free, and no lock-in. Less: you run and watch it yourself.
First ask: do you have more than one live model? If not, wait.
Think of it like: a waiter between kitchen and table. Does not cook, but brings the right thing.
Remember: Connects your stores. Doesn't calculate features.

## mlops-dvc
Idea: DVC is Git for data and models. Git keeps a small note, the large file lies elsewhere.
How: dvc add data.csv makes data.csv.dvc, a few lines with a fingerprint. The note goes into Git, the data into cloud storage.
So: git checkout (old version) + dvc checkout = exactly the data of that time.
It can also do pipelines: if only the last step changed, only that one runs again.
Simple math: 10 GB with 20 versions in Git would be up to 200 GB for everyone. With DVC everyone fetches only what they need.
Limit: for tables that change every minute, other tools such as Delta Lake or lakeFS fit better.
Think of it like: a cloakroom ticket. You carry the small ticket, the coat hangs elsewhere.
Remember: Git keeps the ticket, storage keeps the data.

## mlops-weights-and-biases
Idea: Weights & Biases (W&B) shows your training live in the browser, with beautiful comparisons and little effort.
To start: wandb.init(), wandb.log({"loss": loss}). Done.
Strong at:
 - Curves of many trials on top of each other.
 - Sweeps: automatic search for settings.
 - Reports with living charts for the team.
 - Artifacts: versions of data and models.
Price: free for private use, paid for companies. Data lies in their cloud, or on your own servers for more money.
Compared with MLflow: W&B is nicer and ready at once, MLflow free and under your own control.
Think of it like: a fitness watch for your training, with charts and friends.
Remember: Live charts in two lines. Great for teams.

## mlops-sagemaker
Idea: SageMaker is Amazon's toolbox for the whole path from data to running model, without your own servers.
What is in it: notebooks, training on rented GPUs, automatic tuning, endpoints, pipelines, registry, monitoring.
Good if: your data already lies at AWS. Training machines start, work and switch off by themselves.
Watch out:
 - Many parts, and much to learn.
 - ENDPOINTS run on and on and cost, even without requests. The most common surprise on the bill.
 - Moving away later is work.
Simple math: one forgotten endpoint at 1.50 dollars an hour = 1,080 dollars a month.
Think of it like: a hotel with everything. Comfortable, and the minibar costs extra.
Remember: Everything in one place. Switch off idle endpoints.

## mlops-vertex-ai
Idea: Vertex AI is Google's platform for ML and for its Gemini models, in one place.
What is in it: AutoML, own training, pipelines, feature store, endpoints, and the Model Garden with models from Google and others.
Strong points:
 - Closely linked to BigQuery. Some models can be trained directly with SQL.
 - TPUs, Google's own chips.
 - Gemini with the same login and rights.
When: if your data is in BigQuery, or you want to use Gemini in a company setting.
Names and parts change fairly often. So check the current documentation.
Think of it like: a department store. ML on the second floor, language models on the third, one cash desk.
Remember: Best when your data lives in BigQuery.

## mlops-azure-ml
Idea: Azure Machine Learning is Microsoft's platform for training, managing and running models.
What is in it: workspace, notebooks, AutoML, a designer for dragging and dropping, pipelines, registry, endpoints. MLflow works directly with it.
Strong points: rights via the company login (Entra ID), good fit with Office, Power BI and strict company rules.
Do not confuse: for ready-made language models such as GPT there is a separate Azure service. Azure ML is above all for your own models.
Good habit: computers with "minimum 0 nodes". Then they switch off when nothing is going on.
Simple math: 4 nodes at 1 dollar, 16 h a day unused: about 1,900 dollars a month wasted.
Think of it like: a workshop in the company building. Your staff card already opens the door.
Remember: Fits Microsoft companies. Set minimum nodes to 0.

## mlops-model-registry-architecture
Idea: How do you build the registry so that it stays reliable with 500 models and 50 teams?
Three parts:
 - Database: names, versions, status, who, when.
 - File storage: the large weights. Never in the database.
 - Interface: for people and programs.
Rules:
 - A version can never be changed.
 - Only the pipeline may upload, not a laptop.
 - Moving to "live" needs approval and is recorded.
 - Fingerprint (hash) of each file.
What if the registry fails? Running models must carry on. So they keep their copy.
Simple math: 500 models x 20 versions x 500 MB = 5 TB. So delete old trials after a time.
Think of it like: a library: catalogue, shelves and a librarian.
Remember: Catalogue in a database, weights in storage, never edited.

## mlops-feature-store-architecture
Idea: The inner structure: two stores with the same content, filled from one definition.
Parts:
 - Definitions: what is the feature, who owns it?
 - Calculation: nightly (Spark, SQL) or live (Flink).
 - Offline store: full history.
 - Online store: newest value.
 - Interface for training and live.
The most important decision: ONE definition feeds both stores. If there are two, they drift apart.
Simple math: 10 million customers x 200 features x 8 bytes = 16 GB online. Fits in memory. Offline with 2 years of days: about 12 TB.
Check daily: 1,000 random customers, do online and offline match?
Think of it like: a bank with a vault and a cash desk, and the amounts must always agree.
Remember: One definition, two stores, daily comparison.

## mlops-ml-platform-design
Idea: Build a platform with which teams can bring models live by themselves, without asking for help every time.
Begin with people, not with technology: what stops them most? Often waiting for access, GPUs and approvals.
The "golden path": one well-paved standard way for 80% of cases. Whoever needs something special may leave it.
Parts: data access, notebooks, training, registry, serving, monitoring.
Measure success: how long from the idea to live? 6 months before, 3 weeks after.
Common mistake: building everything yourself. Buy or take open tools, and only build the glue.
Think of it like: a road network. You do not drive for people, but make sure they get there.
Remember: Pave one good path for 80%. Measure time to live.

## mlops-multi-model-serving
Idea: Run many models on few computers, instead of one computer per model.
Why: 1,000 customers each with their own small model, and most are asked only now and then.
How: load models when needed, and throw out those that have not been used for the longest time.
Simple math: 1,000 models x 500 MB = 500 GB. But only 40 are active at the same time: 20 GB.
Price: the first request to a sleeping model waits for it to load (cold start), perhaps 2 to 10 s.
Also watch out: one busy model can slow down the neighbours. So set limits.
For language models: ONE base model with many small LoRA add-ons.
Think of it like: a shared office. Not everyone has a desk, because not everyone is there at once.
Remember: Keep active ones loaded, let the rest sleep.

## mlops-reliability-engineering
Idea: Make the ML system hold out when parts fail. The model is only one of many parts.
What can fail: feature store, model server, network, data source, GPU.
For each: what then?
 - Feature missing: replacement value.
 - Model does not answer: simple rule, or the last known prediction.
 - New model is bad: back to the old one.
Simple math: 4 parts in a row at 99.9% each = 99.6%. Two copies of each raise that a lot.
Practise: switch something off on purpose in the test environment. Does plan B really work?
Special with ML: "running" does not mean "right". So measure quality too.
Think of it like: a hospital with an emergency generator that is tested every month.
Remember: For each part, ask "what if it fails?"

## mlops-incident-management
Idea: When a model does damage, a clear procedure counts: who does what, in which order?
Steps:
 1. Recognise and give it a level of severity.
 2. One person leads.
 3. Stop the damage: old model, simple rule or switch off.
 4. Tell those affected.
 5. Find the cause: code, data or the world?
 6. Write down what changes, with a date and a name.
Special about ML: the damage may have been going on for weeks without anyone noticing. So also correct the PAST decisions.
Simple math: model wrong for 3 weeks, 500 decisions a day: 10,500 cases to check.
No blaming: otherwise people hide mistakes.
Think of it like: aviation. Every near miss is investigated, so that it does not happen again.
Remember: Lead, stop, inform, find cause, repair past decisions.

## mlops-compliance-and-auditability
Idea: Be able to prove how a decision came about, even years later. For banks and medicine it is a duty.
The question of the auditor: "Why was Ms Sharma rejected on 3 March?"
What you need for it:
 - Inputs at that time.
 - Model version and its training data.
 - Who approved it.
 - Reasons in understandable words.
Keep: in a store that cannot be changed, for as long as the law requires.
Conflict: proof wants to keep, data protection wants to delete. Settle this with lawyers beforehand.
Models also need a description: purpose, limits, known weaknesses (model card).
Think of it like: receipts for taxes. Boring, until someone asks.
Remember: Explain any past decision: inputs, model, approval.

## mlops-cost-optimization
Idea: ML costs hide in idle computers, old data and too frequent training. Look there first.
Where to look, usually in this order:
 1. Endpoints and notebooks without use.
 2. GPUs for what a CPU can do. For table models nearly always.
 3. Training too often or with too much data.
 4. Storage for old trials.
 5. Spot machines for training.
Make it visible: cost per model and team. Who sees their bill saves by themselves.
Simple math: model brings 2,000 dollars a month, costs 2,600. Switch off or shrink? Ask for EVERY model what it brings.
Think of it like: a home budget. First cancel the forgotten subscriptions.
Remember: Kill idle first. Ask what each model earns.

## mlops-enterprise-ml-platforms
Idea: Large companies have hundreds of models in many departments. The platform has to connect freedom and order.
What is different from a small team:
 - Strict separation: HR data is not for marketing.
 - Different laws per country.
 - Old systems that must be connected.
 - Proof for auditors.
Buy or build: mostly a mixture. Databricks, SageMaker, Vertex or Azure as a base, plus your own rules.
Common model: a small central team for the platform, experts in the departments.
Simple math: 300 models, 2 hours of care a month each: 600 hours = almost 4 full-time people.
Why many fail: too much technology, too little training of people.
Think of it like: city planning. Shared roads and water, but everyone builds their own house.
Remember: Shared base, local experts, clear separation.

## mlops-end-to-end-ml-system-design
Idea: Design the whole system, from the business question to monitoring. The model is a small box in the middle.
The order:
 1. What is the goal, and would a simple rule be enough?
 2. What do we predict, and when is it needed?
 3. Which data is there AT THAT MOMENT?
 4. Baseline, then model.
 5. Batch or live?
 6. Test, roll out carefully.
 7. Watch, retrain.
Example delivery time: live, under 100 ms, truth known after 30 minutes, so quick learning is possible.
Simple math: 1 minute more accurate for 1 million orders. What is that worth? That question comes first.
Think of it like: building a house. First who lives in it, then the plan, and the wallpaper last.
Remember: Goal first, baseline second, model third.
