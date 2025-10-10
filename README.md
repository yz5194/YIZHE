# YIZHE

This repository demonstrates how to train a machine learning model that learns
patterns in historical stock data and predicts whether the close price will
increase on the next trading day.

## Getting Started

1. Install dependencies

```bash
pip install -r requirements.txt
```

2. Prepare a CSV file with the following columns:

- `Date`
- `Open`
- `High`
- `Low`
- `Close`
- `Volume`

Example command to train and persist a model:

```bash
python src/stock_predictor.py --data_path data/stock_prices.csv --model_path models/gbc.joblib
```

The script prints training and validation accuracy along with a classification
report on the validation subset and saves the trained pipeline with
`joblib`.
