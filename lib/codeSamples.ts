import type { ConceptSlug } from "@/lib/concepts";

/** One tab in the "In real code" block: a library, a one-line caption, and a real snippet. */
export type CodeSample = { lib: string; label: string; code: string };

/**
 * Real, idiomatic code for each curated concept — the same idea in the tools a practitioner
 * actually reaches for. Snippets are short and self-explanatory; API keys are read from the
 * environment (never inlined). Shown in the Use-it section via <UseItCode />.
 */
export const CODE_SAMPLES: Record<ConceptSlug, CodeSample[]> = {
  vectors: [
    {
      lib: "NumPy",
      label: "A vector is just an ordered list of numbers",
      code: `import numpy as np

apple = np.array([9.0, 1.0])   # (sweetness, sourness)
lemon = np.array([1.0, 8.0])

print(apple + lemon)           # element-wise: [10.  9.]
print(2 * apple)               # scale:        [18.  2.]
print(np.linalg.norm(apple))   # length (magnitude)`,
    },
    {
      lib: "OpenAI",
      label: "Real text becomes a vector you can do math on",
      code: `from openai import OpenAI

client = OpenAI()   # reads OPENAI_API_KEY from the environment

resp = client.embeddings.create(
    model="text-embedding-3-small",
    input="a crisp red apple",
)
vec = resp.data[0].embedding
print(len(vec))     # 1536 numbers = one point in "meaning space"`,
    },
    {
      lib: "Hugging Face",
      label: "Encode sentences into vectors locally",
      code: `from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")
vecs = model.encode(["a crisp red apple", "a sour yellow lemon"])
print(vecs.shape)   # (2, 384) — each sentence is a 384-dim vector`,
    },
  ],
  matrices: [
    {
      lib: "NumPy",
      label: "Y = XW + b, the core of a dense layer",
      code: `import numpy as np

X = np.array([[1., 2., 3.]])   # one input row (1x3)
W = np.random.randn(3, 4)      # weights (3x4)
b = np.zeros(4)

Y = X @ W + b                  # one matrix multiply -> (1x4)
print(Y.shape)                 # (1, 4)`,
    },
    {
      lib: "PyTorch",
      label: "A fully-connected layer is one matmul",
      code: `import torch
import torch.nn as nn

layer = nn.Linear(in_features=784, out_features=128)
x = torch.randn(32, 784)       # a batch of 32 flattened images
y = layer(x)                   # y = x @ W.T + b
print(y.shape)                 # torch.Size([32, 128])`,
    },
  ],
  "dot-product": [
    {
      lib: "NumPy",
      label: "Dot product, then cosine similarity",
      code: `import numpy as np

a = np.array([1.0, 2.0, 3.0])
b = np.array([2.0, 0.0, 1.0])

print(np.dot(a, b))            # 1*2 + 2*0 + 3*1 = 5
cos = np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))
print(cos)                     # direction-only similarity`,
    },
    {
      lib: "OpenAI",
      label: "Semantic search = cosine similarity of embeddings",
      code: `import numpy as np
from openai import OpenAI

client = OpenAI()

def embed(text):
    r = client.embeddings.create(model="text-embedding-3-small", input=text)
    return np.array(r.data[0].embedding)

a, b = embed("how do I reset my password"), embed("account recovery steps")
print(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))   # high = same meaning`,
    },
    {
      lib: "PyTorch",
      label: "Attention scores start as a dot product",
      code: `import torch
import torch.nn.functional as F

q = torch.randn(1, 64)         # a query vector
k = torch.randn(10, 64)        # 10 key vectors
scores = q @ k.T               # dot products = raw attention scores
weights = F.softmax(scores, dim=-1)   # who to pay attention to`,
    },
  ],
  derivatives: [
    {
      lib: "PyTorch",
      label: "Autograd computes derivatives for you",
      code: `import torch

x = torch.tensor(3.0, requires_grad=True)
y = x ** 2 + 2 * x             # y = x^2 + 2x
y.backward()                   # d y / d x
print(x.grad)                  # 2x + 2 = tensor(8.)`,
    },
    {
      lib: "SymPy",
      label: "Or derive it symbolically",
      code: `import sympy as sp

x = sp.symbols("x")
f = x**2 + 2*x
print(sp.diff(f, x))           # 2*x + 2
print(sp.diff(f, x).subs(x, 3))# 8`,
    },
  ],
  "probability-distributions": [
    {
      lib: "SciPy",
      label: "A distribution you can sample and query",
      code: `from scipy import stats

d = stats.norm(loc=0, scale=1) # mean 0, std 1
print(d.pdf(0.0))              # density at the peak
print(d.cdf(1.96))            # ~0.975
print(d.rvs(size=5))          # draw 5 samples`,
    },
    {
      lib: "PyTorch",
      label: "Softmax turns raw scores into a distribution",
      code: `import torch
import torch.nn.functional as F

logits = torch.tensor([2.0, 1.0, 0.1])   # raw model scores
probs = F.softmax(logits, dim=-1)        # -> valid probabilities
print(probs)                             # e.g. [0.66, 0.24, 0.10]
print(probs.sum())                       # tensor(1.)`,
    },
  ],
  "loss-functions": [
    {
      lib: "PyTorch",
      label: "The two workhorses: cross-entropy and MSE",
      code: `import torch
import torch.nn as nn

pred = torch.tensor([[2.0, 0.5, 0.1]])   # logits for 3 classes
target = torch.tensor([0])               # true class = 0
print(nn.CrossEntropyLoss()(pred, target))     # classification

print(nn.MSELoss()(torch.tensor([3.0]), torch.tensor([2.5])))  # regression`,
    },
    {
      lib: "scikit-learn",
      label: "Cross-entropy on predicted probabilities",
      code: `from sklearn.metrics import log_loss

y_true = [0, 1, 1, 0]
y_prob = [0.1, 0.9, 0.8, 0.3]   # predicted P(class = 1)
print(log_loss(y_true, y_prob)) # lower is better`,
    },
  ],
  "gradient-descent": [
    {
      lib: "NumPy",
      label: "The whole algorithm in a loop",
      code: `import numpy as np

# minimize f(w) = (w - 3)^2   ->   df/dw = 2(w - 3)
w, lr = 0.0, 0.1
for step in range(50):
    grad = 2 * (w - 3)
    w -= lr * grad             # step downhill
print(round(w, 3))            # -> ~3.0`,
    },
    {
      lib: "PyTorch",
      label: "The same loop with a real optimizer",
      code: `import torch

w = torch.zeros(1, requires_grad=True)
opt = torch.optim.SGD([w], lr=0.1)
for _ in range(50):
    loss = (w - 3) ** 2
    opt.zero_grad(); loss.backward(); opt.step()
print(w.item())               # -> ~3.0`,
    },
  ],
  "linear-regression": [
    {
      lib: "scikit-learn",
      label: "Fit a line and read off the coefficients",
      code: `from sklearn.linear_model import LinearRegression
import numpy as np

X = np.array([[650], [800], [1200], [1500]])  # square footage
y = np.array([120, 150, 210, 265])            # price ($k)

model = LinearRegression().fit(X, y)
print(model.coef_, model.intercept_)          # slope, intercept
print(model.predict([[1000]]))                # estimate a new home`,
    },
    {
      lib: "NumPy",
      label: "The closed-form normal equation",
      code: `import numpy as np

X = np.c_[np.ones(4), [650, 800, 1200, 1500]]  # add a bias column
y = np.array([120, 150, 210, 265])
beta = np.linalg.inv(X.T @ X) @ X.T @ y         # closed-form fit
print(beta)                                     # [intercept, slope]`,
    },
  ],
  classification: [
    {
      lib: "scikit-learn",
      label: "Logistic regression + the metrics that matter",
      code: `from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report

clf = LogisticRegression().fit(X_train, y_train)
pred = clf.predict(X_test)
print(clf.predict_proba(X_test)[:3])        # P(class) per row
print(classification_report(y_test, pred))  # precision / recall / F1`,
    },
    {
      lib: "PyTorch",
      label: "Logits -> probability -> decision boundary",
      code: `import torch

logits = model(x)              # raw scores
probs = torch.sigmoid(logits)  # -> probability in (0, 1)
pred = (probs > 0.5).long()    # decision boundary at 0.5`,
    },
  ],
  overfitting: [
    {
      lib: "scikit-learn",
      label: "Watch the train/val gap; close it with L2",
      code: `from sklearn.linear_model import Ridge
from sklearn.metrics import r2_score

model = Ridge(alpha=1.0).fit(X_train, y_train)   # alpha = L2 penalty
print("train:", r2_score(y_train, model.predict(X_train)))
print("val:  ", r2_score(y_val,   model.predict(X_val)))
# a big train-minus-val gap = overfitting; raise alpha to close it`,
    },
    {
      lib: "PyTorch",
      label: "Dropout makes memorizing harder",
      code: `import torch.nn as nn

net = nn.Sequential(
    nn.Linear(128, 64), nn.ReLU(),
    nn.Dropout(0.3),           # randomly zero 30% of units
    nn.Linear(64, 10),
)`,
    },
  ],
  "neural-networks": [
    {
      lib: "PyTorch",
      label: "An MLP: linear layers + nonlinearity",
      code: `import torch.nn as nn

mlp = nn.Sequential(
    nn.Linear(784, 128), nn.ReLU(),   # ReLU is what gives depth its power
    nn.Linear(128, 64),  nn.ReLU(),
    nn.Linear(64, 10),
)
print(sum(p.numel() for p in mlp.parameters()), "parameters")`,
    },
    {
      lib: "Keras",
      label: "The same network, Keras style",
      code: `from tensorflow import keras
from keras import layers

model = keras.Sequential([
    layers.Dense(128, activation="relu", input_shape=(784,)),
    layers.Dense(64, activation="relu"),
    layers.Dense(10, activation="softmax"),
])
model.compile(optimizer="adam", loss="categorical_crossentropy")`,
    },
  ],
  backpropagation: [
    {
      lib: "PyTorch",
      label: "One call runs backprop through every layer",
      code: `import torch
import torch.nn as nn

net = nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 1))
loss = ((net(x) - y) ** 2).mean()

loss.backward()                # autograd runs backprop for you
for name, p in net.named_parameters():
    print(name, p.grad.shape)  # d loss / d weight, every layer`,
    },
    {
      lib: "PyTorch",
      label: "Backprop = the chain rule, automated",
      code: `import torch

a = torch.tensor(2.0, requires_grad=True)
b = torch.tensor(3.0, requires_grad=True)
c = (a * b + a).sin()          # a compute graph is recorded
c.backward()                   # gradients flow backward through it
print(a.grad, b.grad)`,
    },
  ],
};

export function getCodeSamples(slug: ConceptSlug): CodeSample[] {
  return CODE_SAMPLES[slug] ?? [];
}
