#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: __init__.py.py
@time: 2024/12/3 14:00
"""

from fastapi import APIRouter
from app.router import aging, user, report, llm, sample

api = APIRouter()

api.include_router(aging.router, prefix="/aging", tags=["Aging"])
api.include_router(user.router, prefix="/user", tags=["User"])
api.include_router(report.router, prefix="/report", tags=["Report"])
api.include_router(llm.router, prefix="/llm", tags=["LLM"])
api.include_router(sample.router, prefix="/sample", tags=["Sample"])
