#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: chat.py
@time: 2025/04/14 10:00
"""

from pydantic import BaseModel
from typing import List


class ChatRequest(BaseModel):
    prompt: str
    path: List[str]
