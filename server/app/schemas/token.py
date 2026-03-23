#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: token.py
@time: 2024/12/31 14:05
"""

from pydantic import BaseModel


class Token(BaseModel):
    access_token: str
    token_type: str
    user_group: str