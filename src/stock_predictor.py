"""Stock movement prediction model.

This module provides a feature engineering pipeline and a Gradient Boosting
classifier that predicts whether the stock price will go up or down on the
following trading day.

Example
-------
python src/stock_predictor.py --data_path data/stock_prices.csv --model_path models/gbc.joblib
"""
from __future__ import annotations

import argparse
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable, Tuple

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.metrics import accuracy_score, classification_report
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler


def compute_technical_indicators(data: pd.DataFrame) -> pd.DataFrame:
    """Create common technical indicators used by traders.

    Parameters
    ----------
    data:
        A DataFrame with columns: ``Date``, ``Open``, ``High``, ``Low``,
        ``Close``, and ``Volume``.

    Returns
    -------
    pandas.DataFrame
        Dataframe augmented with indicator columns such as moving averages,
        RSI, and rolling volatility.
    """

    df = data.copy()
    df.sort_values("Date", inplace=True)
    df.set_index("Date", inplace=True)

    # Moving averages
    for window in (5, 10, 20):
        df[f"ma_{window}"] = df["Close"].rolling(window=window).mean()

    # Exponential moving average
    df["ema_12"] = df["Close"].ewm(span=12, adjust=False).mean()
    df["ema_26"] = df["Close"].ewm(span=26, adjust=False).mean()
    df["macd"] = df["ema_12"] - df["ema_26"]

    # Relative Strength Index (RSI)
    delta = df["Close"].diff()
    gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
    loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
    rs = gain / loss.replace({0: np.nan})
    df["rsi"] = 100 - (100 / (1 + rs))

    # Volatility
    df["volatility"] = df["Close"].pct_change().rolling(window=10).std()

    # Volume change
    df["volume_change"] = df["Volume"].pct_change()

    # Target: next day return direction (1 if up, 0 otherwise)
    df["future_close"] = df["Close"].shift(-1)
    df["target"] = (df["future_close"] > df["Close"]).astype(int)

    df.dropna(inplace=True)
    return df


@dataclass
class StockPredictor:
    """Gradient boosting based classifier for stock movement prediction."""

    features: Iterable[str]
    model: Pipeline

    @classmethod
    def create_default(cls, learning_rate: float = 0.05, n_estimators: int = 300) -> "StockPredictor":
        gbc = GradientBoostingClassifier(
            learning_rate=learning_rate,
            n_estimators=n_estimators,
            max_depth=3,
            random_state=42,
        )

        pipeline = Pipeline(
            steps=[
                ("scaler", StandardScaler()),
                ("clf", gbc),
            ]
        )

        default_features = [
            "Open",
            "High",
            "Low",
            "Close",
            "Volume",
            "ma_5",
            "ma_10",
            "ma_20",
            "ema_12",
            "ema_26",
            "macd",
            "rsi",
            "volatility",
            "volume_change",
        ]

        return cls(features=default_features, model=pipeline)

    def fit(self, data: pd.DataFrame) -> Tuple[float, float]:
        """Fit the model and return accuracy scores for train and validation sets."""
        X = data[self.features]
        y = data["target"]
        X_train, X_val, y_train, y_val = train_test_split(
            X, y, test_size=0.2, shuffle=False
        )

        self.model.fit(X_train, y_train)

        train_acc = accuracy_score(y_train, self.model.predict(X_train))
        val_acc = accuracy_score(y_val, self.model.predict(X_val))
        return train_acc, val_acc

    def evaluate(self, data: pd.DataFrame) -> str:
        X = data[self.features]
        y_true = data["target"]
        y_pred = self.model.predict(X)
        return classification_report(y_true, y_pred)

    def predict(self, features: pd.DataFrame) -> np.ndarray:
        return self.model.predict(features[self.features])

    def save(self, path: Path) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        joblib.dump(self.model, path)

    @staticmethod
    def load(path: Path) -> "StockPredictor":
        pipeline: Pipeline = joblib.load(path)
        features = StockPredictor.create_default().features
        return StockPredictor(features=features, model=pipeline)


def load_dataset(path: Path) -> pd.DataFrame:
    df = pd.read_csv(path, parse_dates=["Date"])
    required_columns = {"Date", "Open", "High", "Low", "Close", "Volume"}
    missing = required_columns - set(df.columns)
    if missing:
        missing_str = ", ".join(sorted(missing))
        raise ValueError(f"Missing required columns: {missing_str}")
    return compute_technical_indicators(df)


def main(data_path: str, model_path: str) -> None:
    dataset = load_dataset(Path(data_path))
    predictor = StockPredictor.create_default()
    train_acc, val_acc = predictor.fit(dataset)
    print(f"Training accuracy: {train_acc:.3f}")
    print(f"Validation accuracy: {val_acc:.3f}")

    print("Validation classification report:")
    print(predictor.evaluate(dataset.tail(int(len(dataset) * 0.2))))
    predictor.save(Path(model_path))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train a stock movement predictor.")
    parser.add_argument("--data_path", required=True, help="Path to CSV with stock OHLCV data")
    parser.add_argument("--model_path", required=True, help="Path to save the trained model")
    args = parser.parse_args()
    main(args.data_path, args.model_path)
