#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: report.py
@time: 2024/12/31 14:16
"""

from pydantic import BaseModel
from typing import List, Optional


class FileNode(BaseModel):
    title: str
    key: str
    isLeaf: Optional[bool] = False
    children: Optional[List['FileNode']] = []

    class Config:
        from_attributes = True
