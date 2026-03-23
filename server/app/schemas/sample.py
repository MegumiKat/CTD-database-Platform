#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: sample.py
@time: 2025-06-11
"""

from pydantic import BaseModel
from typing import List


class CategoryOptionsBase(BaseModel):
    value: str
    label: str


class CategoryOptionsCreate(CategoryOptionsBase):
    pass


# response model
class CategoryOptions(CategoryOptionsBase):
    id: int
    category_id: int

    class Config:
        from_attributes = True


class SampleInfoBase(BaseModel):
    category: str


class SampleInfoCreate(SampleInfoBase):
    pass


# response model
class SampleInfo(SampleInfoBase):
    id: int
    options: List[CategoryOptions] = []

    class Config:
        from_attributes = True
