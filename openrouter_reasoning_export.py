import json
import os

import requests


DEFAULT_OPENROUTER_API_KEY = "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"
OPENROUTER_API_KEY = os.environ.get("OPENROUTER_API_KEY", DEFAULT_OPENROUTER_API_KEY)
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
MODEL = "google/gemma-4-31b-it:free"


def call_openrouter(messages):
    if not OPENROUTER_API_KEY:
        raise RuntimeError("Set OPENROUTER_API_KEY before running this script.")

    response = requests.post(
        url=OPENROUTER_URL,
        headers={
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "Content-Type": "application/json",
        },
        data=json.dumps(
            {
                "model": MODEL,
                "messages": messages,
                "reasoning": {"enabled": True},
            }
        ),
        timeout=60,
    )
    response.raise_for_status()
    return response.json()["choices"][0]["message"]


def main():
    first_messages = [
        {
            "role": "user",
            "content": "How many r's are in the word 'strawberry'?",
        }
    ]

    first_response = call_openrouter(first_messages)

    second_messages = [
        first_messages[0],
        {
            "role": "assistant",
            "content": first_response.get("content"),
            "reasoning_details": first_response.get("reasoning_details"),
        },
        {
            "role": "user",
            "content": "Are you sure? Think carefully.",
        },
    ]

    second_response = call_openrouter(second_messages)

    print("First response:")
    print(first_response.get("content"))
    print()
    print("Second response:")
    print(second_response.get("content"))


if __name__ == "__main__":
    main()
