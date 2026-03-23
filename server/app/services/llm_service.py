#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: llm_service.py
@time: 2025/04/14 10:00
"""

import pandasai as pai
from fastapi import HTTPException
from typing import List
from pandasai_litellm import LiteLLM


# setup LiteLLM
llm = LiteLLM(model="ollama_chat/qwen3:8b", api_base="http://10.129.131.138:11434")
pai.config.set({"llm": llm})
# pai.api_key.set("PAI-83d34b98-efcd-48e7-b5af-f0fdcea6fcae")


def _load_dataset(path: str):
    df = pai.load(path)
    return df


def chat_db(prompt: str, path: List[str]):
    dataframes = []
    for table in path:
        try:
            df = _load_dataset(table)
            dataframes.append(df)
        except Exception as e:
            print(f"Failed to load dataset {table}: {str(e)}")
            continue

    if not dataframes:
        raise HTTPException(
            status_code=500,
            detail="Unable to load any data tables, please check if the paths are correct.",
        )

    try:
        response = pai.chat(prompt, *dataframes)
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PandaAI Error: {str(e)}")
