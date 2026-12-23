# Step 2 of the training: writes lib/photo-head.json.
#   pip install scikit-learn numpy
#   python scripts/train-photos.py waste.jsonl trashnet.jsonl recycling.jsonl      (made by embed-photos.mjs)
# Photos, all with an open licence:
#   up to 2,060 per kind from "Garbage Classification" (huggingface.co/datasets/omasteam/waste-garbage-management-dataset, MIT)
#   all of TrashNet (huggingface.co/datasets/garythung/trashnet, MIT)
#   "recycling-dataset" (huggingface.co/datasets/viola77data/recycling-dataset, Apache 2.0), without its disposable plates
# The photos in test-photos.json are never used, and neither is any photo that is almost the same as one of them.
# C, trust, pull and shift were chosen on photos that are in neither group.
import json, os, sys
import numpy as np
from sklearn.linear_model import LogisticRegression

here = os.path.dirname(__file__)
tests = json.load(open(os.path.join(here, 'test-photos.json')))
held_out = set(tests['waste']) | set(tests['trashnet'])
rows = [json.loads(line) for path in sys.argv[1:] for line in open(path)]
X = np.array([r['vector'] for r in rows], np.float32)
X /= np.linalg.norm(X, axis=1, keepdims=True)
# The third set has its own names.
NAMES = {'aluminium': 'metal', 'batteries': 'battery', 'hard plastic': 'plastic', 'soft plastics': 'plastic', 'paper towel': 'trash', 'polystyrene': 'trash', 'takeaway cups': 'trash'}
kinds = np.array([NAMES.get(r['kind'], r['kind']) for r in rows])
test = np.array([r['photo'] in held_out for r in rows])
# Drop every training photo that is almost the same picture as a test photo.
twin = (X @ X[test].T).max(1) > 0.93 if test.any() else test
train = ~test & ~twin & (kinds != 'disposable plates')
print(train.sum(), 'photos to learn from,', test.sum(), 'kept for the test')

model = LogisticRegression(C=3, max_iter=2000, class_weight='balanced').fit(X[train], kinds[train])
print('right kind on the test photos:', round((model.predict(X[test]) == kinds[test]).mean(), 3))

path = os.path.join(here, '../lib/photo-head.json')
head = json.load(open(path))  # keeps the items of each kind, and how the two parts are mixed
scale = 127 / abs(model.coef_).max()
items = {c['name']: c['items'] for c in head['classes']}
head['scale'] = round(float(scale), 4)
head['classes'] = [{'name': c, 'items': items[c], 'weights': [round(float(w) * scale) for w in model.coef_[i]], 'bias': round(float(model.intercept_[i]), 3)} for i, c in enumerate(model.classes_)]
json.dump(head, open(path, 'w'), separators=(',', ':'))
